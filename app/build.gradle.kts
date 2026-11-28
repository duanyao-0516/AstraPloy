import org.gradle.process.ExecOperations
import javax.inject.Inject

plugins {
    id("com.android.application") version "9.3.3"
}

abstract class BundleMiniProgram : DefaultTask() {
    @get:InputDirectory
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val sourceDirectory: DirectoryProperty

    @get:InputFile
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val bundler: RegularFileProperty

    @get:OutputDirectory
    abstract val outputDirectory: DirectoryProperty

    @get:Inject
    abstract val execOperations: ExecOperations

    @TaskAction
    fun bundle() {
        execOperations.exec {
            commandLine(
                "python3", bundler.get().asFile.absolutePath,
                "--input", sourceDirectory.get().asFile.absolutePath,
                "--output", outputDirectory.get().dir("www").asFile.absolutePath,
            )
        }
    }
}

val bundleMiniProgram by tasks.registering(BundleMiniProgram::class) {
    group = "build"
    description = "Package the offline mini program as WebView assets."
    sourceDirectory.set(rootProject.layout.projectDirectory.dir("miniProgram"))
    bundler.set(rootProject.layout.projectDirectory.file("scripts/bundle-mini.py"))
    outputDirectory.set(layout.buildDirectory.dir("generated/miniAssets"))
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
        versionCode = 1
        versionName = "0.1.0"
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

androidComponents.onVariants { variant ->
    variant.sources.assets?.addGeneratedSourceDirectory(
        bundleMiniProgram, BundleMiniProgram::outputDirectory,
    )
}

tasks.named("preBuild") {
    dependsOn(bundleMiniProgram)
}

dependencies {
    implementation("androidx.webkit:webkit:1.18.0")
}
