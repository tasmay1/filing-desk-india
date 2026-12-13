plugins { id("com.android.application") version "8.9.2" }
android {
    namespace = "in.filingdesk.beta"
    compileSdk = 36
    val signing = listOf("FDI_UPLOAD_STORE","FDI_UPLOAD_STORE_PASSWORD","FDI_UPLOAD_ALIAS","FDI_UPLOAD_KEY_PASSWORD").map { System.getenv(it) }
    if (signing.any { !it.isNullOrBlank() }) {
        require(signing.all { !it.isNullOrBlank() }) { "All four upload key settings are required" }
        signingConfigs.create("upload") {
            storeFile = file(signing[0]!!)
            storePassword = signing[1]
            keyAlias = signing[2]
            keyPassword = signing[3]
        }
        buildTypes.getByName("release").signingConfig = signingConfigs.getByName("upload")
    }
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
