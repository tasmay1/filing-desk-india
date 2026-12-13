plugins { id("com.android.application") version "8.9.2" }
android {
    namespace = "in.filingdesk.beta"
    compileSdk = 36
    defaultConfig {
        applicationId = "in.filingdesk.beta"
        minSdk = 24
        targetSdk = 36
        versionCode = 2
        versionName = "0.2-alpha"
    }
}


dependencies {
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20250517")
}
