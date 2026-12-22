import Foundation
import Capacitor

@objc(MorliScreenshotsPlugin)
public class MorliScreenshotsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MorliScreenshotsPlugin"
    public let jsName = "MorliScreenshots"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isEnabled", returnType: CAPPluginReturnPromise)
    ]

    @objc func isEnabled(_ call: CAPPluginCall) {
        let enabled = ProcessInfo.processInfo.arguments.contains("-MorliScreenshots")
        call.resolve(["enabled": enabled])
    }
}
