# Filing Desk India Android
- Alpha CI 49068192957 failed before Java compilation. Use the runner SDK path directly and skip installation when API 36 is present.
- Repaired workflow 49068435222 produced an APK and passed lint. API 36 matches Google Play phone requirements for 31 August 2026.
- Desk parsing, publication and timestamp checks and lot math passed 5 JVM tests plus a read-only API check against 14 stories, 9 IPOs, 3 filings and 72 events. Next wire these helpers into native navigation and alerts.
- Native 0.3.0 signed test build passed local compilation and Android signature checks. Added five-section navigation, reader, comparison and lot tool, agenda, locally saved IDs, notification settings and browser-based Supabase account actions. No FCM configuration or native account sync. Next run emulator and release checks.
- b1e4f3d passed Gradle build, lint and unit tests. Emulator could not locate the generated AVD. Pin its directory and retry. Added disabled-by-default test ad source set isolated from release, plus document page references.
- The runner created the AVD but its inspection command lacked an absolute emulator path. Corrected it and added cold-start checks. Added private backup exclusions, themed icon, signing and Play materials. Await device results.
