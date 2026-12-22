import UIKit
import Capacitor

class MorliBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(MorliStorePlugin())
        bridge?.registerPluginInstance(MorliScreenshotsPlugin())
    }
}
