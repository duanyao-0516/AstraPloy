#!/usr/bin/env bash
set -euo pipefail

caller_dir="$PWD"
project_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
output="${1:-$project_dir/.local/artifacts/AstraPloy.apk}"
if [[ "$output" != /* ]]; then
    output="$caller_dir/$output"
fi

sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [[ -z "$sdk" && -d "$HOME/Library/Android/sdk" ]]; then
    sdk="$HOME/Library/Android/sdk"
fi
if [[ -z "$sdk" && -d "$HOME/Android/Sdk" ]]; then
    sdk="$HOME/Android/Sdk"
fi
build_tools="$sdk/build-tools/36.0.0"
if [[ ! -x "$build_tools/apksigner" ]]; then
    printf 'Set ANDROID_HOME to an Android SDK with build-tools 36.0.0.\n' >&2
    exit 1
fi
export ANDROID_HOME="$sdk"

keytool="keytool"
if [[ -n "${JAVA_HOME:-}" ]]; then
    keytool="$JAVA_HOME/bin/keytool"
fi
cd "$project_dir"
./gradlew :app:assembleRelease

signing_dir="$project_dir/.local/signing"
key="$signing_dir/release.p12"
password="$signing_dir/release.password"
mkdir -p "$signing_dir" "$(dirname "$output")"
umask 077
temporary_signing=""
temporary_apk=""
cleanup() {
    if [[ -n "$temporary_signing" ]]; then
        rm -rf "$temporary_signing"
    fi
    if [[ -n "$temporary_apk" ]]; then
        rm -f "$temporary_apk"
    fi
}
trap cleanup EXIT

if [[ ! -f "$key" && ! -f "$password" ]]; then
    temporary_signing="$(mktemp -d "$signing_dir/.new-release.XXXXXX")"
    openssl rand -hex 32 >"$temporary_signing/password"
    "$keytool" -genkeypair -storetype PKCS12 -keystore "$temporary_signing/key.p12" \
        -storepass:file "$temporary_signing/password" -alias astraploy \
        -dname "CN=AstraPloy" -keyalg RSA -keysize 3072 -validity 10000
    mv -n "$temporary_signing/password" "$password"
    if [[ -f "$temporary_signing/password" ]]; then
        printf 'Another process created a signing password. Rerun the build.\n' >&2
        exit 1
    fi
    mv "$temporary_signing/key.p12" "$key"
fi
if [[ ! -f "$key" || ! -f "$password" ]]; then
    printf 'The project signing key and password must both be present in %s.\n' "$signing_dir" >&2
    exit 1
fi

unsigned="$project_dir/app/build/outputs/apk/release/app-release-unsigned.apk"
# The release ships the KMP application. Catch a reintroduced v0.1 web bundle.
jar_tool="${JAVA_HOME:+$JAVA_HOME/bin/}jar"
if ! "$jar_tool" tf "$unsigned" | awk '
    /^assets\/www\// || /\.(js|mjs|cjs|wxml|wxss)$/ { print "Unexpected web asset in APK: " $0 > "/dev/stderr"; found = 1 }
    END { exit found ? 1 : 0 }
'; then
    exit 1
fi
"$build_tools/zipalign" -c 4 "$unsigned"
temporary_apk="$(mktemp "$(dirname "$output")/.astraploy.XXXXXX")"
"$build_tools/apksigner" sign --ks "$key" --ks-key-alias astraploy \
    --ks-pass "file:$password" --v4-signing-enabled false --out "$temporary_apk" "$unsigned"
"$build_tools/apksigner" verify --print-certs "$temporary_apk"
mv -f "$temporary_apk" "$output"
printf 'APK: %s\n' "$output"
