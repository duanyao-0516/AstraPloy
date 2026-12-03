plugins {
    id("com.android.application")
}

val debugKey = rootProject.layout.projectDirectory.file(".local/signing/debug.keystore")
val generateDebugKey by tasks.registering(Exec::class) {
    val file = debugKey.asFile
    outputs.file(file)
    onlyIf { !file.exists() }
    doFirst { file.parentFile.mkdirs() }
    val keytool = File(System.getProperty("java.home"), "bin/keytool")
    commandLine(
        keytool.absolutePath, "-genkeypair", "-keystore", file.absolutePath,
        "-storepass", "android", "-keypass", "android", "-alias", "androiddebugkey",
        "-dname", "CN=Android Debug", "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000",
    )
}

tasks.matching { it.name == "validateSigningDebug" }.configureEach {
    dependsOn(generateDebugKey)
}

android {
    namespace = "com.duanyao.astraploy"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.duanyao.astraploy"
        minSdk = 29
        targetSdk = 36
        versionCode = 12
        versionName = "0.3.4"
    }

    signingConfigs {
        getByName("debug") {
            storeFile = debugKey.asFile
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation(project(":shared"))
    implementation("androidx.activity:activity-compose:1.11.0")
}
