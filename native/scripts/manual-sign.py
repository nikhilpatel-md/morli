#!/usr/bin/env python3
"""Create a temporary Apple Distribution identity and App Store profile for CI.

Never prints private keys, certificate passwords, or API secrets.
"""

from __future__ import annotations

import base64
import json
import os
import secrets
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

import jwt

API = "https://api.appstoreconnect.apple.com"
BUNDLE_ID = json.loads((Path(__file__).resolve().parents[1] / "app-config.json").read_text())["appId"]
PROFILE_PREFIX = "Morli CI App Store"
SIGN_DIR = Path(os.environ["RUNNER_TEMP"]) / "morli-signing"


def token() -> str:
    now = int(time.time())
    return jwt.encode(
        {
            "iss": os.environ["ASC_ISSUER_ID"],
            "iat": now,
            "exp": now + 1100,
            "aud": "appstoreconnect-v1",
        },
        Path(os.environ["KEY_PATH"]).read_text(),
        algorithm="ES256",
        headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"},
    )


def request(method: str, path: str, body: dict | None = None) -> dict:
    data = None if body is None else json.dumps(body).encode()
    req = urllib.request.Request(
        API + path,
        data=data,
        method=method,
        headers={
            "Authorization": f"Bearer {token()}",
            "Content-Type": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as response:
            raw = response.read().decode()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as error:
        detail = error.read().decode()
        raise SystemExit(f"App Store Connect {method} {path} failed: {error.code} {detail}") from error


def run(command: list[str]) -> None:
    subprocess.run(command, check=True)


def append_env(name: str, value: str) -> None:
    github_env = os.environ.get("GITHUB_ENV")
    if github_env:
        with open(github_env, "a", encoding="utf-8") as handle:
            handle.write(f"{name}={value}\n")


def mask(value: str) -> None:
    print(f"::add-mask::{value}")


def list_all(path: str) -> list[dict]:
    items: list[dict] = []
    next_path = path
    while next_path:
        payload = request("GET", next_path)
        items.extend(payload.get("data") or [])
        next_url = (payload.get("links") or {}).get("next")
        next_path = next_url.replace(API, "") if next_url else ""
    return items


def cleanup_previous_ci_signing() -> None:
    profiles = list_all("/v1/profiles?limit=200")
    ci_profiles = [
        profile
        for profile in profiles
        if str((profile.get("attributes") or {}).get("name") or "").startswith(PROFILE_PREFIX)
    ]
    cert_ids: set[str] = set()
    for profile in ci_profiles:
        related = request("GET", f"/v1/profiles/{profile['id']}/certificates").get("data") or []
        for item in related:
            if item.get("id"):
                cert_ids.add(item["id"])
        request("DELETE", f"/v1/profiles/{profile['id']}")
        print(f"Removed previous CI profile {profile['id']}")
    for cert_id in cert_ids:
        request("DELETE", f"/v1/certificates/{cert_id}")
        print(f"Revoked previous CI distribution certificate {cert_id}")


def bundle_id_resource() -> str:
    query = urllib.parse.urlencode({"filter[identifier]": BUNDLE_ID, "limit": "10"})
    matches = request("GET", f"/v1/bundleIds?{query}").get("data") or []
    exact = [
        item
        for item in matches
        if (item.get("attributes") or {}).get("identifier") == BUNDLE_ID
    ]
    if not exact:
        raise SystemExit(
            f"No App ID for {BUNDLE_ID}. The account holder needs to register this bundle ID."
        )
    return exact[0]["id"]


def distribution_cert_count() -> int:
    certs = list_all("/v1/certificates?limit=200")
    return sum(
        1
        for cert in certs
        if (cert.get("attributes") or {}).get("certificateType") in {"DISTRIBUTION", "IOS_DISTRIBUTION"}
    )


def create_certificate(csr_pem: str) -> tuple[str, bytes]:
    last_error = ""
    for certificate_type in ("DISTRIBUTION", "IOS_DISTRIBUTION"):
        try:
            payload = request(
                "POST",
                "/v1/certificates",
                {
                    "data": {
                        "type": "certificates",
                        "attributes": {
                            "certificateType": certificate_type,
                            "csrContent": csr_pem,
                        },
                    }
                },
            )
        except SystemExit as error:
            last_error = str(error)
            if "403" in last_error or "401" in last_error:
                raise SystemExit(
                    "The App Store Connect API key cannot create a distribution certificate. "
                    "An Admin key, or a certificate created by the account holder, is required. "
                    f"Apple response: {last_error}"
                ) from error
            continue
        data = payload["data"]
        content = (data.get("attributes") or {}).get("certificateContent")
        if not content:
            raise SystemExit("Apple created a certificate but returned no certificate content.")
        print(f"Created {certificate_type} certificate {data['id']}")
        return data["id"], base64.b64decode(content)
    raise SystemExit(f"Could not create a distribution certificate. {last_error}")


def create_profile(bundle_resource_id: str, certificate_id: str) -> tuple[str, str, bytes]:
    name = f"{PROFILE_PREFIX} {int(time.time())}"
    payload = request(
        "POST",
        "/v1/profiles",
        {
            "data": {
                "type": "profiles",
                "attributes": {"name": name, "profileType": "IOS_APP_STORE"},
                "relationships": {
                    "bundleId": {"data": {"type": "bundleIds", "id": bundle_resource_id}},
                    "certificates": {"data": [{"type": "certificates", "id": certificate_id}]},
                },
            }
        },
    )
    data = payload["data"]
    attributes = data.get("attributes") or {}
    content = attributes.get("profileContent")
    uuid = attributes.get("uuid")
    if not content or not uuid:
        raise SystemExit("Apple created a profile but returned no profile content.")
    print(f"Created App Store profile {uuid}")
    return name, uuid, base64.b64decode(content)


def install_identity(cert_der: bytes, key_path: Path, profile_uuid: str, profile_bytes: bytes) -> None:
    cert_der_path = SIGN_DIR / "distribution.cer"
    cert_pem_path = SIGN_DIR / "distribution.pem"
    p12_path = SIGN_DIR / "distribution.p12"
    cert_der_path.write_bytes(cert_der)
    run(["openssl", "x509", "-inform", "DER", "-in", str(cert_der_path), "-out", str(cert_pem_path)])

    p12_password = secrets.token_urlsafe(24)
    keychain_password = secrets.token_urlsafe(24)
    mask(p12_password)
    mask(keychain_password)
    export_cmd = [
        "openssl",
        "pkcs12",
        "-export",
        "-inkey",
        str(key_path),
        "-in",
        str(cert_pem_path),
        "-out",
        str(p12_path),
        "-passout",
        f"pass:{p12_password}",
    ]
    # macOS keychain import still expects the older PKCS#12 algorithms.
    legacy = subprocess.run(["openssl", "pkcs12", "-legacy", *export_cmd[2:]], capture_output=True)
    if legacy.returncode != 0:
        run(export_cmd)

    keychain = SIGN_DIR / "morli-signing.keychain-db"
    run(["security", "create-keychain", "-p", keychain_password, str(keychain)])
    run(["security", "set-keychain-settings", "-lut", "21600", str(keychain)])
    run(["security", "unlock-keychain", "-p", keychain_password, str(keychain)])
    run(["security", "list-keychains", "-d", "user", "-s", str(keychain)])
    run(
        [
            "security",
            "import",
            str(p12_path),
            "-k",
            str(keychain),
            "-P",
            p12_password,
            "-T",
            "/usr/bin/codesign",
            "-T",
            "/usr/bin/security",
        ]
    )
    run(
        [
            "security",
            "set-key-partition-list",
            "-S",
            "apple-tool:,apple:,codesign:",
            "-s",
            "-k",
            keychain_password,
            str(keychain),
        ]
    )

    for profile_dir in (
        Path.home() / "Library/MobileDevice/Provisioning Profiles",
        Path.home() / "Library/Developer/Xcode/UserData/Provisioning Profiles",
    ):
        profile_dir.mkdir(parents=True, exist_ok=True)
        (profile_dir / f"{profile_uuid}.mobileprovision").write_bytes(profile_bytes)

    append_env("MORLI_KEYCHAIN_PATH", str(keychain))
    append_env("MORLI_KEYCHAIN_PASSWORD", keychain_password)
    append_env("MORLI_PROFILE_UUID", profile_uuid)
    append_env("MORLI_P12_PATH", str(p12_path))
    append_env("MORLI_P12_PASSWORD", p12_password)


def main() -> None:
    SIGN_DIR.mkdir(parents=True, exist_ok=True)
    cleanup_previous_ci_signing()
    if distribution_cert_count() >= 3:
        raise SystemExit(
            "This Apple team already has 3 distribution certificates, and none are leftover Morli CI certificates. "
            "The account holder needs to revoke an unused distribution certificate."
        )

    key_path = SIGN_DIR / "distribution.key"
    csr_path = SIGN_DIR / "distribution.csr"
    run(
        [
            "openssl",
            "req",
            "-new",
            "-newkey",
            "rsa:2048",
            "-nodes",
            "-keyout",
            str(key_path),
            "-out",
            str(csr_path),
            "-subj",
            "/CN=Morli CI Distribution/O=Morli CI/C=US",
        ]
    )
    key_path.chmod(0o600)
    certificate_id, cert_der = create_certificate(csr_path.read_text())
    profile_name, profile_uuid, profile_bytes = create_profile(bundle_id_resource(), certificate_id)
    install_identity(cert_der, key_path, profile_uuid, profile_bytes)
    append_env("MORLI_PROFILE_NAME", profile_name)
    print(f"Manual signing is ready for {BUNDLE_ID}")


if __name__ == "__main__":
    main()
