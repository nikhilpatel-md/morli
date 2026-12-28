# Morli App Store submission notes

Draft listing and review answers for the iPhone/iPad app. Bundle ID: `com.nikhilpatel.morli`. Version `7.1.1`. Build number comes from the GitHub Actions run number.

Seller name and copyright are placeholders until the planned move from an individual Apple Developer account to a new LLC before public launch:

- Seller name: `SELLER_NAME_PLACEHOLDER` (`native/app-config.json`)
- Copyright: `COPYRIGHT_PLACEHOLDER` (`native/app-config.json`)

Do not publish the listing with the individual seller name if the LLC transfer will happen first.

## Before the first upload

1. In [Apple Developer Identifiers](https://developer.apple.com/account/resources/identifiers/list), register App ID `com.nikhilpatel.morli` and enable the In-App Purchase capability.
2. The App Store Connect record already exists: **Morli: Learn Gujarati**, bundle `com.nikhilpatel.morli`, SKU `morli-ios-001`, Apple ID `6850492249`.
3. Create a non-consumable in-app purchase:
   - Product ID: `com.nikhilpatel.morli.unlockall`
   - Reference name: Unlock all of Morli
   - Price: $4.99
   - Family Sharing: on
   - Display name: Unlock all of Morli
3. Add GitHub repository secrets: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `APPLE_TEAM_ID`.
4. Merge the CORS update so `https://localhost` (the Capacitor origin) can call `https://morli.netlify.app/.netlify/functions/accounts`. Then confirm Netlify has deployed.
5. Confirm the privacy page is live at [https://morli.netlify.app/privacy](https://morli.netlify.app/privacy).
6. Run the **iOS** workflow with **Run workflow**, or push a `testflight-*` tag, to archive and upload to TestFlight. The release build sets `MORLI_UNLOCK_ALL=1`, so this family TestFlight build opens every unit and hides the paywall while the Paid Apps Agreement is unsigned. Leave that flag off for the later App Store build. Export compliance is answered as no non-exempt encryption (`ITSAppUsesNonExemptEncryption` is false). Do not submit that build for App Review or external testing.

## Draft listing

**Name:** Morli: Learn Gujarati

**Subtitle:** Gujarati letters for kids

**Promotional text:** Hear natural Gujarati, trace letters, read short stories, and play offline games with Morli the peacock.

**Description:**

Morli helps children learn Gujarati with short, friendly lessons.

Kids meet letters with a natural Gujarati voice, trace stroke by stroke, tap words in read-along stories, and play picture-and-sound games. Families can start immediately with no account. Progress stays on the device unless a parent chooses free cloud sync.

What kids can do:
- Learn vowels and consonants in small units
- Trace Gujarati letters with stroke guidance
- Hear 380+ built-in Gujarati voice clips, even offline
- Read interactive stories and tap any word to hear it
- Play Balloon Pop, Memory Flip, Kite Catch, and other games
- Practice speaking with Say It! and Compare, recorded only on the device

What parents get:
- Optional parent account with recovery-code password reset
- Grown-up math check before parent settings
- Permanent account deletion inside the app
- No ads, no third-party analytics, and no tracking

Morli is a free download. Unit 1 is fully free. A grown-up can unlock the rest of the app with one purchase, Unlock all of Morli, including Family Sharing and Restore Purchases.

Morli is designed for families who want a calm, ad-free way to share Gujarati with young children.

**Keywords:** Gujarati,kids,letters,trace,learn,peacock,alphabet,story,offline,family

**Support URL:** https://github.com/nikhilpatel-md/morli

**Privacy Policy URL:** https://morli.netlify.app/privacy

**Marketing URL:** https://morli.netlify.app

**App Store URL:** https://apps.apple.com/app/id6850492249

**Copyright:** COPYRIGHT_PLACEHOLDER

**Primary category:** Education

**Secondary category:** Kids (age band 6–8)

The web app currently offers ages 4–12. For the Kids Category, pick one Apple age band. **6–8** is the closest match to the requested 5–8 audience. If you want the listing to emphasize preschool, use **5 and under** instead and keep the same binary.

## Suggested age rating answers

Answer the App Store Connect questionnaire conservatively:

- Cartoon or fantasy violence: None
- Realistic violence: None
- Prolonged graphic or sadistic violence: None
- Profanity or crude humor: None
- Mature or suggestive themes: None
- Horror or fear themes: None
- Medical or treatment information: None
- Alcohol, tobacco, or drug use: None
- Simulated gambling: None
- Sexual content or nudity: None
- Contests: None
- Unrestricted web access: No
- Gambling or contests: No
- Age assurance / parental gates: Yes, a grown-up math check protects parent settings, account screens in the iOS app, and any future outbound links

Expected rating: **4+**

## App Privacy (nutrition label)

Morli does **not** track users. It does **not** use the advertising identifier. It does **not** include third-party analytics or ads.

If the family never creates an account, nothing is collected off the device.

If a parent creates an optional account, declare:

| Data type | Collected | Linked to user | Used for tracking | Purpose |
| --- | --- | --- | --- | --- |
| Email Address | Yes, optional parent account | Yes | No | App Functionality |
| Name (child nickname or first name) | Yes, when a parent syncs profiles | Yes | No | App Functionality |
| Other User Content (learning progress, avatar, age, track) | Yes, when a parent syncs profiles | Yes | No | App Functionality |
| User ID (account session) | Yes, for signed-in sync | Yes | No | App Functionality |
| Audio Data | No. Say It! recordings stay in temporary memory on the device and are never uploaded | — | — | — |
| Product Interaction / analytics | No | — | — | — |
| Location, photos, contacts, browsing history | No | — | — | — |

Privacy Nutrition choices in App Store Connect:

- Data used to track you: **No**
- Contact Info → Email Address: collected, linked, not tracking, App Functionality
- Contact Info → Name: collected, linked, not tracking, App Functionality
- User Content → Other User Content: collected, linked, not tracking, App Functionality
- Identifiers → User ID: collected, linked, not tracking, App Functionality
- Everything else: not collected

Account deletion is in the app: Parent Guide (grown-up math check) → **Delete Account & All Data**.

## Review notes to paste into App Store Connect

Morli is a fully offline Gujarati learning app. All lessons, stories, games, fonts, and Gujarati voice clips are bundled in the binary.

The app can be used with no account. Optional parent accounts talk to `https://morli.netlify.app/.netlify/functions/accounts` for register, login, password reset, recovery codes, sync, and deletion.

Kids Category notes:
- No ads and no third-party analytics
- Parent settings sit behind a multiplication gate
- In the iOS app, Free Account and Sign In also sit behind that gate
- Say It! microphone use is on-device only; the purpose string is in Info.plist
- Account deletion is inside Parent Guide after the grown-up check
- The purchase screen is behind the same grown-up math gate
- Restore Purchases is on the unlock screen
- Locked units show a gentle lock and do not interrupt lessons

Demo: tap **Try it now, no account**, add a child, then open the first lesson. To review the purchase, tap a locked Unit 2 lesson, choose Ask a grown-up, solve the math check, then use the StoreKit sandbox or the included `Morli.storekit` file.

## How to test the purchase

1. Create `com.nikhilpatel.morli.unlockall` in App Store Connect as a $4.99 non-consumable with Family Sharing.
2. For simulator testing, open the Xcode project and run with `Morli.storekit`.
3. For TestFlight, use a Sandbox Apple ID.
4. Unlock path: locked unit → Ask a grown-up → math gate → Unlock for $4.99, or Restore Purchases.

## Rejection risks to watch

- **Guideline 4.2:** the binary is a Capacitor wrap. Mitigations: all assets and 380+ voice clips are bundled, the app launches into a native shell with its own icon and splash, and it works offline. Reviewers still sometimes treat WebView apps skeptically.
- **Kids 1.3 parental gates:** account screens are gated in the iOS app. The public website is unchanged and still shows Free Account without that extra gate.
- **Kids age band vs in-app ages:** the child editor still offers ages 4–12. That can look broader than a 6–8 Kids band.
- **Microphone on a kids app:** the first Say It! tap triggers the system mic prompt. Recordings never leave the device, but a reviewer may ask why a child can grant mic access without a second parental gate.
- **Privacy policy URL:** `/privacy` is new. It must be deployed on Netlify before submission.
- **CORS / accounts:** native origin is `https://localhost`. The accounts function must allow that origin, and Netlify must be redeployed after merge.
- **Sign in with Apple:** not required here because the app has its own optional parent email login and a full no-account mode. If Apple later treats the parent account as a third-party login, revisit 4.8.
- **Parent panel still says Morli v6.1** in one heading. Harmless, but slightly stale versus web v6.2.
- **In-app purchase metadata:** create the product and a sandbox tester before review. The paywall shows StoreKit’s localized price when the product loads.
- **Seller transfer:** keep `SELLER_NAME_PLACEHOLDER` and `COPYRIGHT_PLACEHOLDER` until the LLC account is the seller of record.
