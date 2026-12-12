# Android beta scaffold

The supported install is the PWA. This optional Custom Tabs launcher opens only the HTTPS beta origin and ignores incoming URLs. The browser owns cookies, credentials, and offline behavior. The existing website uses the same data and invitation controls. The launcher does not store data, read or inject script, or request device permissions.

For a local experiment open this directory in Android Studio with JDK 17, Android SDK 35 and Gradle 8.11.1. With those tools installed, run `gradle :app:assembleDebug` and check sign-in, back navigation, offline behavior and the missing-browser case on an emulator. The Cloud workspace did not have the Android SDK or Gradle. Only source files and XML validation are supplied. Review the application ID, production domain, SDK target, store policy, signing and owner approval before considering distribution. No Play submission or signing credentials are included.
