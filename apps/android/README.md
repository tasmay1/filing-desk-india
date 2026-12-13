# Filing Desk India — native Android alpha

A native Android reader (not a WebView) using the website's public HTTPS endpoint /api/v1/desk. Four sections: news, IPOs, corporate filings and economic calendar; section search, IPO status filters, source links, verification times and manual refresh. Last successfully loaded content is kept in memory during a failed refresh and explicitly labeled. No credentials, personal data, tracking, trading, push notifications or database writes. Only Internet permission. The app uses the existing beta origin until a permanent HTTPS domain is chosen. No paid services.

## Build and test

Open apps/android in Android Studio with JDK 17, SDK 36 and Gradle 8.11.1. Run:

    gradle :app:assembleDebug :app:lintDebug

The debug APK is under app/build/outputs/apk/debug/. Do not distribute a debug APK as production. Verify public API access, four sections, source attribution, date rendering, status filters, search, refresh failures, rotation, dark mode, accessibility, and API 24 and 36 device behavior. Use official source-permission controls for app distribution; confirm whether the data licenses include mobile app use before public release.

The existing application ID in.filingdesk.beta remains unchanged for alpha. Confirm the permanent domain/application ID, privacy policy, financial features declaration, news policy, publisher information, content permissions, developer identity, signing and Play testing before any release bundle. Account sync, saved items, notifications, ads and in-app full article reader are future work. No Play submission or signing keys included.
