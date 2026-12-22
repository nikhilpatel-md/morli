import Foundation
import Capacitor

@objc(MorliScreenshotsPlugin)
public class MorliScreenshotsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MorliScreenshotsPlugin"
    public let jsName = "MorliScreenshots"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isEnabled", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "mark", returnType: CAPPluginReturnPromise)
    ]

    @objc func isEnabled(_ call: CAPPluginCall) {
        let enabled = ProcessInfo.processInfo.arguments.contains("-MorliScreenshots")
        call.resolve(["enabled": enabled])
    }

    @objc func mark(_ call: CAPPluginCall) {
        let step = call.getString("step") ?? ""
        let dir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        let url = dir.appendingPathComponent("morli-shot.txt")
        do {
            try step.write(to: url, atomically: true, encoding: .utf8)
            call.resolve(["step": step])
        } catch {
            call.reject(error.localizedDescription)
        }
    }
}
