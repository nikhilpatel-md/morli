import Foundation
import Capacitor
import StoreKit

@objc(MorliStorePlugin)
public class MorliStorePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MorliStorePlugin"
    public let jsName = "MorliStore"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getOffer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise)
    ]

    @objc func getOffer(_ call: CAPPluginCall) {
        let productId = call.getString("productId") ?? "com.nikhilpatel.morli.unlockall"
        Task {
            do {
                let offer = try await Self.loadOffer(productId: productId)
                call.resolve(offer)
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func purchase(_ call: CAPPluginCall) {
        let productId = call.getString("productId") ?? "com.nikhilpatel.morli.unlockall"
        Task {
            do {
                let products = try await Product.products(for: [productId])
                guard let product = products.first else {
                    call.reject("The unlock product is not available yet.")
                    return
                }
                let result = try await product.purchase()
                switch result {
                case .success(let verification):
                    let transaction = try Self.checkVerified(verification)
                    await transaction.finish()
                    call.resolve(try await Self.loadOffer(productId: productId))
                case .userCancelled:
                    call.reject("Purchase cancelled.")
                case .pending:
                    call.reject("The purchase is waiting for a grown-up to approve it.")
                @unknown default:
                    call.reject("The purchase could not be completed.")
                }
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        let productId = call.getString("productId") ?? "com.nikhilpatel.morli.unlockall"
        Task {
            do {
                try await AppStore.sync()
                call.resolve(try await Self.loadOffer(productId: productId))
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    private static func loadOffer(productId: String) async throws -> [String: Any] {
        let products = try await Product.products(for: [productId])
        let product = products.first
        let unlocked = await isUnlocked(productId: productId)
        return [
            "productId": productId,
            "title": product?.displayName ?? "Unlock all of Morli",
            "price": product?.displayPrice ?? "$4.99",
            "unlocked": unlocked
        ]
    }

    private static func isUnlocked(productId: String) async -> Bool {
        for await entitlement in Transaction.currentEntitlements {
            if case .verified(let transaction) = entitlement,
               transaction.productID == productId,
               transaction.revocationDate == nil {
                return true
            }
        }
        return false
    }

    private static func checkVerified<T>(_ result: VerificationResult<T>) throws -> T {
        switch result {
        case .unverified:
            throw NSError(domain: "MorliStore", code: 1, userInfo: [NSLocalizedDescriptionKey: "The App Store could not verify this purchase."])
        case .verified(let safe):
            return safe
        }
    }
}
