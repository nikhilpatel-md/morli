#!/usr/bin/env python3
"""Answer export compliance and print TestFlight processing status. Never prints secrets."""

from __future__ import annotations

import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

import jwt

API = "https://api.appstoreconnect.apple.com"
APP_ID = json.loads((Path(__file__).resolve().parents[1] / "app-config.json").read_text())["appleAppId"]
BUILD_NUMBER = os.environ.get("MORLI_BUILD_NUMBER", "")


def token() -> str:
    key_id = os.environ["ASC_KEY_ID"]
    issuer = os.environ["ASC_ISSUER_ID"]
    key_path = Path(os.environ["KEY_PATH"])
    now = int(time.time())
    return jwt.encode(
        {"iss": issuer, "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
        key_path.read_text(),
        algorithm="ES256",
        headers={"kid": key_id, "typ": "JWT"},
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


def find_build() -> dict | None:
    query = urllib.parse.urlencode(
        {
            "filter[app]": APP_ID,
            "filter[version]": BUILD_NUMBER,
            "sort": "-uploadedDate",
            "limit": "5",
            "fields[builds]": "version,processingState,uploadedDate,usesNonExemptEncryption,expired",
            "include": "preReleaseVersion",
            "fields[preReleaseVersions]": "version",
        }
    )
    payload = request("GET", f"/v1/builds?{query}")
    builds = payload.get("data") or []
    if not builds:
        return None
    build = builds[0]
    included = {(item["type"], item["id"]): item for item in payload.get("included") or []}
    related = ((build.get("relationships") or {}).get("preReleaseVersion") or {}).get("data") or {}
    prerelease = included.get(("preReleaseVersions", related.get("id")))
    if prerelease:
        build["marketingVersion"] = (prerelease.get("attributes") or {}).get("version")
    return build


def set_export_compliance(build_id: str) -> None:
    try:
        request(
            "PATCH",
            f"/v1/builds/{build_id}",
            {
                "data": {
                    "type": "builds",
                    "id": build_id,
                    "attributes": {"usesNonExemptEncryption": False},
                }
            },
        )
    except SystemExit as error:
        if "already set" in str(error):
            print("Export compliance already set: usesNonExemptEncryption=false")
            return
        raise
    print("Export compliance set: usesNonExemptEncryption=false")


def report_internal_testers() -> None:
    query = urllib.parse.urlencode(
        {
            "filter[app]": APP_ID,
            "fields[betaGroups]": "name,isInternalGroup,hasAccessToAllBuilds",
            "limit": "50",
        }
    )
    groups = request("GET", f"/v1/betaGroups?{query}").get("data") or []
    internal = [group for group in groups if group.get("attributes", {}).get("isInternalGroup")]
    if not internal:
        print("Internal tester groups: none found")
        print("Account holder internal tester: unknown")
        return

    holder_ids = account_holder_ids()
    holder_found = False
    holder_known = bool(holder_ids)
    for group in internal:
        attrs = group["attributes"]
        testers = request(
            "GET",
            f"/v1/betaGroups/{group['id']}/betaTesters?limit=50&fields[betaTesters]=email,inviteType",
        ).get("data") or []
        print(
            f"Internal group: {attrs.get('name')} "
            f"testers={len(testers)} allBuilds={attrs.get('hasAccessToAllBuilds')}"
        )
        for tester in testers:
            tester_id = tester.get("id")
            email = (tester.get("attributes") or {}).get("email") or ""
            if tester_id in holder_ids or email.lower() in holder_ids:
                holder_found = True
    if not holder_known:
        print("Account holder internal tester: unknown")
    else:
        print(f"Account holder internal tester: {'yes' if holder_found else 'no'}")


def account_holder_ids() -> set[str]:
    ids: set[str] = set()
    try:
        users = request("GET", "/v1/users?limit=50&fields[users]=username,roles").get("data") or []
    except SystemExit as error:
        print(f"Could not read App Store Connect users: {error}")
        return ids
    for user in users:
        roles = (user.get("attributes") or {}).get("roles") or []
        if "ACCOUNT_HOLDER" in roles:
            ids.add(user.get("id") or "")
            username = ((user.get("attributes") or {}).get("username") or "").lower()
            if username:
                ids.add(username)
    return ids


def main() -> None:
    if not BUILD_NUMBER:
        raise SystemExit("MORLI_BUILD_NUMBER is required")

    build = None
    deadline = time.time() + 35 * 60
    while time.time() < deadline:
        build = find_build()
        if build:
            state = build["attributes"].get("processingState")
            version = build["attributes"].get("version")
            print(f"Build {version} processingState={state}")
            if state in {"VALID", "FAILED", "INVALID"}:
                break
        else:
            print(f"Build {BUILD_NUMBER} is not visible in App Store Connect yet")
        time.sleep(30)
    else:
        print("Timed out waiting for App Store Connect processing")

    if not build:
        raise SystemExit("Uploaded build was not found in App Store Connect")

    attrs = build["attributes"]
    print(f"Marketing version: {build.get('marketingVersion') or 'unknown'}")
    print(f"Build number: {attrs.get('version')}")
    print(f"Processing state: {attrs.get('processingState')}")
    if attrs.get("processingState") == "VALID":
        set_export_compliance(build["id"])
        refreshed = find_build()
        if refreshed:
            print(
                "usesNonExemptEncryption="
                f"{refreshed['attributes'].get('usesNonExemptEncryption')}"
            )
    else:
        print("Export compliance was not updated because processing is not VALID yet")

    if attrs.get("processingState") == "VALID":
        attach_internal_groups(build["id"])
    report_internal_testers()
    if attrs.get("processingState") != "VALID":
        raise SystemExit(f"Build processing ended in {attrs.get('processingState')}")


def attach_internal_groups(build_id: str) -> None:
    query = urllib.parse.urlencode(
        {
            "filter[app]": APP_ID,
            "fields[betaGroups]": "name,isInternalGroup,hasAccessToAllBuilds",
            "limit": "50",
        }
    )
    groups = request("GET", f"/v1/betaGroups?{query}").get("data") or []
    for group in groups:
        attrs = group.get("attributes") or {}
        if not attrs.get("isInternalGroup") or attrs.get("hasAccessToAllBuilds"):
            continue
        request(
            "POST",
            f"/v1/betaGroups/{group['id']}/relationships/builds",
            {"data": [{"type": "builds", "id": build_id}]},
        )
        print(f"Added build to internal group: {attrs.get('name')}")


if __name__ == "__main__":
    main()
