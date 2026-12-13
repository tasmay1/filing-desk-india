# Filing Desk India for Android

Native Java application for Android 7.0 and later. The five main tabs are Home, News, IPOs, Filings and Calendar. The profile icon opens Library, appearance, alerts and account links.

## Install the test build

1. On a trusted test phone, download the Android artifact from the successful [Android workflow](https://github.com/tasmay1/filing-desk-india/actions/workflows/android-alpha.yml?query=branch%3Aandroid-native-v1). GitHub may require sign-in. Extract the ZIP. The installer is `outputs/apk/debug/app-debug.apk`. The separate handoff package names the same file `FilingDeskIndia.apk`.
2. Compare its SHA-256 with the supplied checksums. Open the APK from Files and tap Install. If Android asks, allow installation from that file manager for this install only and revoke it afterward. Leave Play Protect on. Do not install the AAB on the phone.
3. Alternatively, use a connected test device with USB debugging enabled and run `adb install -r FilingDeskIndia.apk`. Open Filing Desk India from the launcher.
4. Builds signed with different test keys cannot replace each other. If Android reports a signature conflict, use a separate test device or preserve local selections before removing an older test build. Removing the app erases local data.

## Use the app

- Open an article to read the full brief, save it, open original sources or share the public link.
- In IPOs, use All boards for the segment and swipe the filter row for status. Select Compare on two or three offers, then tap Compare in the filter row. Tap an issue for its calculator. Missing terms stay blank.
- Open a filing to watch its company. In Calendar, open a future event to request a reminder. Library shows saved items and optional alerts.
- Account links use your browser and the existing Supabase sign-in flow. Authenticated web saves are managed there. On-device selections do not sync. See [privacy and deletion](PRIVACY.md).

## Runtime and limitations

- IPO screens read eligible subscription observations from the desk feed and link to the website for history. Times display in IST, and lower bounds are marked ≥. Publication and mobile rights control whether observations appear.
- The only feed is the existing HTTPS `/api/v1/desk`. The public site enforces publication rights and RLS. The app also checks status, verification and source metadata. Only returned categories and schedules are available. No fabricated quotes, accounts or news.
- The reader refreshes on foreground after three minutes and checks every three minutes while open. Manual refresh coalesces requests within ten seconds. No permanent content archive. On failure the current process can show the last successful response for up to one hour. Cold offline starts offer retry and local settings.
- Optional Android jobs check approximately hourly with a network connection. They use the same feed for recent breaking news, the day before selected events and tracked IPO closing dates. All-day dates are calendar milestones, not bid cutoffs. Delivery depends on Android and the network. No Firebase keys, FCM sender, scraping, background collection pipeline, paid service or privileged database key are used.
- Debug and release builds are ad-free. See [Play release gates](PLAY_RELEASE.md) for the separate Google test-ad configuration. This build is for controlled evaluation only. Do not redistribute content until mobile rights have been confirmed.

## Build from source

Run from `apps/android` with JDK 17, Gradle 8.11.1, Android SDK platform 36 and its build tools. Configure `ANDROID_HOME`. The GitHub workflow provisions the toolchain.

```sh
gradle :app:testDebugUnitTest :app:assembleDebug :app:lintDebug :app:bundleRelease --no-daemon
```

The APK is in `app/build/outputs/apk/debug/`. The default release AAB is unsigned in `app/build/outputs/bundle/release/`. It is not an upload-ready artifact. To sign privately, inject `FDI_UPLOAD_STORE` (absolute keystore path outside Git), `FDI_UPLOAD_STORE_PASSWORD`, `FDI_UPLOAD_ALIAS` and `FDI_UPLOAD_KEY_PASSWORD` via a secure environment or secret manager. All four are required together. Keep the upload key and recovery copy separate from builds. Never sign a release with a debug key.

The CI emulator scripts change system settings on a disposable test machine. Do not run them on a personal device. See [Android progress](ANDROID_PROGRESS.md) for test evidence and blockers.

## Market widgets · controlled test build

Debug build 0.4.4 adds the official branded ticker, interactive chart and S&P 500 heatmap to Home, and a native in-app Markets dashboard. It opens a fixed HTTPS presentation route on the existing website; it does not retrieve or store vendor quotes in the native API or a database. The route obeys the website's free-beta switch. BSE is end-of-day; other prices may be delayed. NSE and NSEIX are excluded. The heatmap is S&P 500, not India. The widgets are debug-only until mobile distribution rights have been reviewed. Release builds remain unchanged in this respect. No advertisements or paid services are enabled.
