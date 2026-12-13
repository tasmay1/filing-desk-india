#!/usr/bin/env bash
# Run only on the disposable Actions VM, never on a personal device.
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && -e /dev/kvm ]]
if [[ ! -w /dev/kvm ]]; then sudo setfacl -m "u:$(id -un):rw" /dev/kvm; fi
sdk="${ANDROID_HOME}/cmdline-tools/latest/bin"
image='system-images;android-36;default;x86_64'
"$sdk/sdkmanager" "emulator" "$image" >/dev/null
export ANDROID_AVD_HOME="$RUNNER_TEMP/avds"
mkdir -p "$ANDROID_AVD_HOME"
echo no | "$sdk/avdmanager" create avd -n DeskTest -k "$image" -d pixel_5 --force
if [[ ! -s "$ANDROID_AVD_HOME/DeskTest.ini" ]]; then
  avd=$(find "$HOME" "$RUNNER_TEMP" -name DeskTest.ini -print -quit)
  test -n "$avd"
  export ANDROID_AVD_HOME="$(dirname "$avd")"
fi
export PATH="$ANDROID_HOME/platform-tools:$PATH"
"$ANDROID_HOME/emulator/emulator" -list-avds | grep -x DeskTest
adb start-server
"$ANDROID_HOME/emulator/emulator" -avd DeskTest -no-window -no-audio -gpu swiftshader_indirect -no-snapshot -no-boot-anim -camera-back none -camera-front none >"$RUNNER_TEMP/desk-emulator.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for i in $(seq 1 110);do
  if ! kill -0 "$pid"; then tail -20 "$RUNNER_TEMP/desk-emulator.log";exit 1; fi
  if [[ "$(timeout 8 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" == 1 ]];then break;fi
  sleep 2
done
test "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1
# Let background package optimization finish before launching the reader.
sleep 25
adb shell input keyevent 82
adb shell wm dismiss-keyguard
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb install -r app/build/outputs/apk/debug/app-debug.apk
python3 checks/smoke.py
