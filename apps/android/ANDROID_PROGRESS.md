# Filing Desk India Android · 13 December 2026

Branch `android-native-v1` · app `in.filingdesk.beta` · v0.3.0 (3) · API 24–36

## Complete

- Repaired alpha SDK discovery. [Alpha build](https://github.com/tasmay1/filing-desk-india/actions/runs/49068435222) passed.
- Native home, searchable reader, verified offer details, comparison, calculator, filing filters, calendar, library and device reminders. Supabase account links use the secure website. No private keys, server changes or paid services.
- Five JVM tests and an independent live contract check passed for 14 articles, nine IPOs, three filings and 72 events. Sources and timestamps verified for presence. Anonymous browser checks passed for sign-in fields, settings redirect, watchlist and policy URLs.
- [Android build](https://github.com/tasmay1/filing-desk-india/actions/runs/49069668849) produced the signed debug APK and unsigned release AAB. Verified artifact digest, APK signature and bundletool validation. Lint passed with three warnings covering AGP version, legacy backup rules and the older adaptive icon. App backup is disabled and the API 33 resource supplies a monochrome layer.
- [Website checks](https://github.com/tasmay1/filing-desk-india/actions/runs/49069668909) passed without a website deployment.
- The APK installed successfully on Android 16. Initial job timed out during UI checks after the emulator download consumed most of the build time. Split emulator, optional test ads and build checks. The emulator now installs the exact uploaded APK.
- [Android 16](https://github.com/tasmay1/filing-desk-india/actions/runs/49071083126) passed APK installation, navigation, article/save, larger text, dark mode and offline retry. The ad sandbox compiled independently. Android 7 installed and launched in software emulation, with the feed unavailable. Adjusted button spacing, tap targets and lot field state after that check. Added a comparison smoke test.
