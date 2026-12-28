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
        let markURL = dir.appendingPathComponent("morli-shot.txt")
        let ackURL = dir.appendingPathComponent("morli-shot-ack.txt")
        do {
            try? FileManager.default.removeItem(at: ackURL)
            try step.write(to: markURL, atomically: true, encoding: .utf8)
        } catch {
            call.reject(error.localizedDescription)
            return
        }

        let enabled = ProcessInfo.processInfo.arguments.contains("-MorliScreenshots")
        if !enabled || step.hasPrefix("failed-") || step == "done" {
            call.resolve(["step": step, "acked": true])
            return
        }

        // Hold the tour on this screen until CI writes the matching ack.
        DispatchQueue.global(qos: .userInitiated).async {
            let deadline = Date().addingTimeInterval(60)
            while Date() < deadline {
                if let ack = try? String(contentsOf: ackURL, encoding: .utf8),
                   ack.trimmingCharacters(in: .whitespacesAndNewlines) == step {
                    call.resolve(["step": step, "acked": true])
                    return
                }
                Thread.sleep(forTimeInterval: 0.2)
            }
            call.resolve(["step": step, "acked": false])
        }
    }
}
