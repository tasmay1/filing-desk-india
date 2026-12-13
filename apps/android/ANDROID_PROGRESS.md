# Android handoff · 13 December 2026
## v0.4.2 (6) · source confidence

- Added the source verification time to every native article, filing and calendar reader, formatted in IST. Next run the Android alpha build and verify the displayed timestamp against the API.


## v0.4.1 (5) · verified schedules

- Added Allotted filter and status-specific date labels. Unconfirmed allotment and listing dates remain marked in cards and comparisons. Six JVM tests passed. [Android CI](https://github.com/tasmay1/filing-desk-india/actions/runs/49097629770) passed on retry after a Maven rate limit. Verified signed APK and AAB, navigation, saving, IPO comparison, large text, night mode and offline startup on Android 16. Lint had zero errors and two warnings. No payment SDK added.

## v0.4.0 (4) · Android 7+ · target 36

- Matched the web palette and type hierarchy in both modes. Added tabular figures, a clearer lead story link and selected states for tracking and comparing IPOs.
- Local JVM tests, desk integration, APK signing check and bundletool validation passed. [GitHub build for dec1382](https://github.com/tasmay1/filing-desk-india/actions/runs/49094854674) passed, including test ad compilation. Lint reported zero errors and two warnings about plugin version and monochrome icon (v33 already has one).
- Verified the downloaded artifact digest, APK v2 signature and AAB. Android 16 installed the exact debug APK and passed navigation, article save, IPO tracking and comparison, large text, dark mode and offline cold launch. This is a private test build. No Play publication.
- APK SHA-256 `b2967601ab3c2a67615026258fcef70de7330ed98c1d4c232132ebcf4b099094`.

## Previous build


`android-native-v1` · app commit `17c42a4` · `in.filingdesk.beta` · v0.3.0 (3) · Android 7.0+ · target 36

- [x] Repaired the alpha SDK path. Five native sections, article and IPO details, tracking, comparison, lot tool, search, local library, reminders, themes, adaptive launcher and secure browser account links. No changes to the hosted app, database, publication rules or service plans.
- [x] [Android build](https://github.com/tasmay1/filing-desk-india/actions/runs/49071547424) produced the debug APK and unsigned release AAB. Unit tests, compilation, isolated AdMob demo compilation and lint passed. Zero errors and two lint warnings for AGP update availability and the older launcher resource. The Android 13+ layer has a monochrome icon. No ad SDK in delivered builds.
- [x] Confirmed GitHub artifact SHA-256, APK v2 signature, package, SDK levels and bundletool validation. APK SHA-256 `05b55d5a6c8639e54bb3a10f2032ee43bcd18658a5b91fdd6b33ac74c12ec4a9`.
- [x] All five JVM tests passed. Read-only integration checks retained 14 published articles, 9 IPOs, 3 filings and 72 events. Checked lot calculations against the response. No financial fixture or cached feed in Git.
- [x] [Website regression](https://github.com/tasmay1/filing-desk-india/actions/runs/49071547423) passed. Checked signed-out email form, account redirect and watchlist and policy links at mobile width. Browser Supabase sessions remain separate from device saves.
- [x] Installed and launched the final APK on Android 7 in software emulation. Verified offline retry UI, IPO tab and Library. Network unavailable there. [Earlier Android 16 run](https://github.com/tasmay1/filing-desk-india/actions/runs/49071083126) passed installation, all tabs, article saving, larger text, night and offline tests.
- [x] [Exact APK verification](https://github.com/tasmay1/filing-desk-india/actions/runs/49072680881) matched the digest, installed on Android 16 and passed all five tabs, article and save, two-IPO tracking and comparison, library, larger fonts, night mode, cold offline startup and retry. Initial combined runs had system startup interference. The test harness now waits for the OS. Maven Central rate-limited a test-only rebuild, so the final emulator check used the existing signed binary. No app source changes after 17c42a4.
- [x] [Install package on GitHub](https://github.com/tasmay1/filing-desk-india/actions/runs/49071547424/artifacts/16658446489) available until 12 January 2027. See [README](README.md) for installation.

## Next steps

1. Confirm mobile rights per source and publish publisher and privacy disclosures. Keep controlled test builds private to testers and do not promote to Play.
2. Test signed-in Supabase flows, MFA, deletion, TalkBack, Android 7 online behavior and notification delivery on authorized devices. Google login and FCM are unconfigured. Local jobs are approximate. Native account synchronization would need an approved mobile authentication flow.
3. Confirm the permanent ID and domain, then use an owner-controlled upload key. Complete [Play release gates](PLAY_RELEASE.md). Never commit keys. No paid infrastructure, ads, subscriptions or public releases were activated.

## v0.4.4 (8) · market widgets

- Native Home has an embedded ticker and a dedicated chart and S&P 500 heatmap section. The Markets dashboard opens inside the app with the same website-hosted widgets and attribution.
- Debug-only private evaluation; HTTPS fixed-route navigation, no native quote collection, no JavaScript bridge, no file/content access, no mixed content. No new provider accounts, public Play release or paid services. Mobile rights and vendor rendering still need validation. CI requested, not yet verified.
