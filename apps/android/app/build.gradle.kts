plugins { id("com.android.application") version "8.9.2" }
android {
    namespace = "in.filingdesk.beta"
    compileSdk = 35
    defaultConfig {
        applicationId = "in.filingdesk.beta"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "0.1-beta"
    }
}
dependencies { implementation("androidx.browser:browser:1.8.0") }
