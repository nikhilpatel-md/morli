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

if (!pbx.includes("MorliBridgeViewController.swift")) {
  pbx = pbx.replace(
    "/* Begin PBXBuildFile section */",
    `/* Begin PBXBuildFile section */
		D4E5F6A71FED79650016851F /* MorliBridgeViewController.swift in Sources */ = {isa = PBXBuildFile; fileRef = D4E5F6A61FED79650016851F /* MorliBridgeViewController.swift */; };`
  );
  pbx = pbx.replace(
    "/* Begin PBXFileReference section */",
    `/* Begin PBXFileReference section */
		D4E5F6A61FED79650016851F /* MorliBridgeViewController.swift */ = {isa = PBXFileReference; lastKnownFileType = sourcecode.swift; path = MorliBridgeViewController.swift; sourceTree = "<group>"; };`
  );
  pbx = pbx.replace(
    "				C3D4E5F51FED79650016851F /* MorliScreenshotsPlugin.swift */,",
    "				C3D4E5F51FED79650016851F /* MorliScreenshotsPlugin.swift */,\n				D4E5F6A61FED79650016851F /* MorliBridgeViewController.swift */,"
  );
  pbx = pbx.replace(
    "				C3D4E5F61FED79650016851F /* MorliScreenshotsPlugin.swift in Sources */,",
    "				C3D4E5F61FED79650016851F /* MorliScreenshotsPlugin.swift in Sources */,\n				D4E5F6A71FED79650016851F /* MorliBridgeViewController.swift in Sources */,"
  );
}

if (!pbx.includes("MorliScreenshotsPlugin.swift")) {
  pbx = pbx.replace(
    "/* Begin PBXBuildFile section */",
    `/* Begin PBXBuildFile section */
		C3D4E5F61FED79650016851F /* MorliScreenshotsPlugin.swift in Sources */ = {isa = PBXBuildFile; fileRef = C3D4E5F51FED79650016851F /* MorliScreenshotsPlugin.swift */; };`
  );
  pbx = pbx.replace(
    "/* Begin PBXFileReference section */",
    `/* Begin PBXFileReference section */
		C3D4E5F51FED79650016851F /* MorliScreenshotsPlugin.swift */ = {isa = PBXFileReference; lastKnownFileType = sourcecode.swift; path = MorliScreenshotsPlugin.swift; sourceTree = "<group>"; };`
  );
  pbx = pbx.replace(
    "				B2C3D4E41FED79650016851F /* MorliStorePlugin.swift */,",
    "				B2C3D4E41FED79650016851F /* MorliStorePlugin.swift */,\n				C3D4E5F51FED79650016851F /* MorliScreenshotsPlugin.swift */,"
  );
  pbx = pbx.replace(
    "				B2C3D4E51FED79650016851F /* MorliStorePlugin.swift in Sources */,",
    "				B2C3D4E51FED79650016851F /* MorliStorePlugin.swift in Sources */,\n				C3D4E5F61FED79650016851F /* MorliScreenshotsPlugin.swift in Sources */,"
  );
}

if (!pbx.includes("MorliStorePlugin.swift")) {
  pbx = pbx.replace(
    "/* Begin PBXBuildFile section */",
    `/* Begin PBXBuildFile section */
		B2C3D4E51FED79650016851F /* MorliStorePlugin.swift in Sources */ = {isa = PBXBuildFile; fileRef = B2C3D4E41FED79650016851F /* MorliStorePlugin.swift */; };
		B2C3D4E71FED79650016851F /* Morli.storekit in Resources */ = {isa = PBXBuildFile; fileRef = B2C3D4E61FED79650016851F /* Morli.storekit */; };
		B2C3D4E91FED79650016851F /* StoreKit.framework in Frameworks */ = {isa = PBXBuildFile; fileRef = B2C3D4E81FED79650016851F /* StoreKit.framework */; };`
  );
  pbx = pbx.replace(
    "/* Begin PBXFileReference section */",
    `/* Begin PBXFileReference section */
		B2C3D4E41FED79650016851F /* MorliStorePlugin.swift */ = {isa = PBXFileReference; lastKnownFileType = sourcecode.swift; path = MorliStorePlugin.swift; sourceTree = "<group>"; };
		B2C3D4E61FED79650016851F /* Morli.storekit */ = {isa = PBXFileReference; lastKnownFileType = text.json; path = Morli.storekit; sourceTree = "<group>"; };
		B2C3D4E81FED79650016851F /* StoreKit.framework */ = {isa = PBXFileReference; lastKnownFileType = wrapper.framework; name = StoreKit.framework; path = System/Library/Frameworks/StoreKit.framework; sourceTree = SDKROOT; };`
  );
  pbx = pbx.replace(
    "				504EC3071FED79650016851F /* AppDelegate.swift */,",
    "				504EC3071FED79650016851F /* AppDelegate.swift */,\n				B2C3D4E41FED79650016851F /* MorliStorePlugin.swift */,\n				B2C3D4E61FED79650016851F /* Morli.storekit */,"
  );
  pbx = pbx.replace(
    "				504EC3081FED79650016851F /* AppDelegate.swift in Sources */,",
    "				504EC3081FED79650016851F /* AppDelegate.swift in Sources */,\n				B2C3D4E51FED79650016851F /* MorliStorePlugin.swift in Sources */,"
  );
  pbx = pbx.replace(
    "				504EC30F1FED79650016851F /* Assets.xcassets in Resources */,",
    "				504EC30F1FED79650016851F /* Assets.xcassets in Resources */,\n				B2C3D4E71FED79650016851F /* Morli.storekit in Resources */,"
  );
  pbx = pbx.replace(
    "				4D22ABE92AF431CB00220026 /* CapApp-SPM in Frameworks */,",
    "				4D22ABE92AF431CB00220026 /* CapApp-SPM in Frameworks */,\n				B2C3D4E91FED79650016851F /* StoreKit.framework in Frameworks */,"
  );
}

if (!pbx.includes("com.apple.InAppPurchase")) {
  pbx = pbx.replace(
    "						ProvisioningStyle = Automatic;",
    `						ProvisioningStyle = Automatic;
						SystemCapabilities = {
							com.apple.InAppPurchase = {
								enabled = 1;
							};
						};`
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
