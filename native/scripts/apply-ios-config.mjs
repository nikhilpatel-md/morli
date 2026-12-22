import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const nativeRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const appConfig = JSON.parse(readFileSync(join(nativeRoot, "app-config.json"), "utf8"));
const buildNumber = process.env.MORLI_BUILD_NUMBER || process.env.GITHUB_RUN_NUMBER || "1";
const pbxPath = join(nativeRoot, "ios", "App", "App.xcodeproj", "project.pbxproj");
const plistPath = join(nativeRoot, "ios", "App", "App", "Info.plist");

let pbx = readFileSync(pbxPath, "utf8");
pbx = pbx.replace(/PRODUCT_BUNDLE_IDENTIFIER = [^;]+;/g, `PRODUCT_BUNDLE_IDENTIFIER = ${appConfig.appId};`);
pbx = pbx.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${appConfig.version};`);
pbx = pbx.replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${buildNumber};`);
pbx = pbx.replace(/TARGETED_DEVICE_FAMILY = [^;]+;/g, 'TARGETED_DEVICE_FAMILY = "1,2";');

if (!pbx.includes("PrivacyInfo.xcprivacy")) {
  pbx = pbx.replace(
    "/* Begin PBXBuildFile section */",
    `/* Begin PBXBuildFile section */
		A1B2C3D41FED79650016851F /* PrivacyInfo.xcprivacy in Resources */ = {isa = PBXBuildFile; fileRef = A1B2C3D31FED79650016851F /* PrivacyInfo.xcprivacy */; };`
  );
  pbx = pbx.replace(
    "/* Begin PBXFileReference section */",
    `/* Begin PBXFileReference section */
		A1B2C3D31FED79650016851F /* PrivacyInfo.xcprivacy */ = {isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = "<group>"; };`
  );
  pbx = pbx.replace(
    "				504EC3131FED79650016851F /* Info.plist */,",
    "				504EC3131FED79650016851F /* Info.plist */,\n				A1B2C3D31FED79650016851F /* PrivacyInfo.xcprivacy */,"
  );
  pbx = pbx.replace(
    "				504EC30F1FED79650016851F /* Assets.xcassets in Resources */,",
    "				504EC30F1FED79650016851F /* Assets.xcassets in Resources */,\n				A1B2C3D41FED79650016851F /* PrivacyInfo.xcprivacy in Resources */,"
  );
}

writeFileSync(pbxPath, pbx);

let plist = readFileSync(plistPath, "utf8");
const extras = {
  CFBundleDisplayName: appConfig.appName,
  NSMicrophoneUsageDescription:
    "Morli uses the microphone only so your child can hear their own voice in Say It! and Compare. Recordings stay on this device and are never uploaded.",
  ITSAppUsesNonExemptEncryption: false,
  UIRequiresFullScreen: false,
};

function upsertPlist(xml, key, value) {
  const keyTag = `<key>${key}</key>`;
  if (typeof value === "boolean") {
    const block = `\t<key>${key}</key>\n\t<${value ? "true" : "false"}/>`;
    if (xml.includes(keyTag)) {
      return xml.replace(new RegExp(`\\t<key>${key}</key>\\s*<(true|false)\\s*/>`), block);
    }
    return xml.replace("</dict>\n</plist>", `${block}\n</dict>\n</plist>`);
  }
  const escaped = String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  const block = `\t<key>${key}</key>\n\t<string>${escaped}</string>`;
  if (xml.includes(keyTag)) {
    return xml.replace(new RegExp(`\\t<key>${key}</key>\\s*<string>[\\s\\S]*?</string>`), block);
  }
  return xml.replace("</dict>\n</plist>", `${block}\n</dict>\n</plist>`);
}

for (const [key, value] of Object.entries(extras)) {
  plist = upsertPlist(plist, key, value);
}

if (!plist.includes("CFBundleURLTypes")) {
  plist = plist.replace(
    "</dict>\n</plist>",
    `\t<key>CFBundleURLTypes</key>
	<array>
		<dict>
			<key>CFBundleURLName</key>
			<string>${appConfig.appId}</string>
			<key>CFBundleURLSchemes</key>
			<array>
				<string>morli</string>
			</array>
		</dict>
	</array>
</dict>
</plist>`
  );
}

if (!plist.includes("WKAppBoundDomains")) {
  plist = plist.replace(
    "</dict>\n</plist>",
    `\t<key>WKAppBoundDomains</key>
	<array>
		<string>localhost</string>
	</array>
</dict>
</plist>`
  );
}

writeFileSync(plistPath, plist);
console.log(`Applied iOS config ${appConfig.appId} version ${appConfig.version} (${buildNumber}).`);
