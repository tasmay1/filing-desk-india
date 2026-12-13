plugins { id("com.android.application") version "8.9.2" }
android {
    namespace = "in.filingdesk.beta"
    compileSdk = 36
    defaultConfig {
        applicationId = "in.filingdesk.beta"
        minSdk = 24
        targetSdk = 36
        versionCode = 3
        versionName = "0.3.0"
    }
}


dependencies {
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20250517")
}
