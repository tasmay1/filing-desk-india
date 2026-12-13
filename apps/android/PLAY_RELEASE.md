# Google Play preparation

## Store listing draft

**Title**  Filing Desk India

**Short description**
Read financial news, compare Indian IPOs and track filings and economic events.

**Full description**

Follow the developments that matter to Indian markets. Read financial news with source links, publication times and context. Browse company announcements and keep your own list of companies to follow.

Explore mainboard and SME public offers. Compare up to three IPOs, check the price band and lot size, calculate the amount at the upper price and open available offer documents.

Check the economic calendar in India Standard Time. Save articles, track IPOs or request event reminders on your phone. Notifications are optional and can arrive late.

News, IPO research and the calendar are free to read. Coverage depends on available verified sources. Filing Desk India provides information only. It does not execute trades, recommend investments or guarantee returns.

## Release gates

- [x] Target and compile SDK 36. [Play target API policy](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en) checked 13 December 2026. New phone apps and updates require Android 16 / API 36 or higher from 31 August 2026. Recheck at submission.
- [x] Retain the alpha identity `in.filingdesk.beta`, version code 3, version name 0.3.0, minimum Android 7.0 / API 24. Launcher, monochrome mark and splash use the desk artwork.
- [ ] Confirm permanent package ID before first publication, owned domain, publisher legal name, developer verification, contact details and grievance process. Confirm Play account and any applicable closed testing requirements. No account purchase or upload authorized.
- [ ] Obtain mobile display rights per source, including offer data, article text, alerts, shared headlines and store screenshots. Document provider, scope and expiry. Exclude any uncleared material in a server-enforced mobile response before public distribution. The public website feed does not establish mobile rights.
- [ ] Review [Android privacy and financial copy](PRIVACY.md), confirm retention with hosting and Supabase, publish the notice on a stable public URL, add the URL to the app and listing, and provide an accessible outside-app account deletion page. Check email, recovery, MFA, optional Google login and permanent deletion using a disposable authorized account.
- [ ] Complete Play Data safety against actual network traffic, SDKs and account data. File financial features, news and magazine, ads, target audience, content rating and app access declarations accurately. Explain calculator assumptions, editorial accountability and publisher contact. Review Indian securities and digital publishing obligations with counsel.
- [ ] Supply a 512 × 512 Play icon and 1024 × 500 feature graphic. Capture at least two real phone screenshots in JPEG or 24-bit PNG without alpha, each side 320–3840 px and longest side at most twice the shortest. Aim for four or more 1080 × 1920 shots showing Home, article and source, comparison, and calendar. Avoid account details, uncleared data, investment claims and simulated returns. Add tablet captures if claiming tablet support. Check [asset rules](https://support.google.com/googleplay/android-developer/answer/9866151).
- [ ] Run device QA on API 24 and 36, large text, TalkBack, narrow and landscape screens, flaky network, background restrictions, reboot, alert denial and delivery. Check low-end device performance, notification timing, app links and accessibility manually. Verify the final package with Play pre-launch tests after authorization.
- [ ] Owner supplies a protected upload key and offline recovery copy. Build from the reviewed commit, validate the signed AAB with bundletool and jarsigner, increase the version code for each subsequent upload and obtain explicit authorization before Play App Signing or distribution.

## Optional monetization

The normal app has no ad dependency. For an isolated engineering test only, build `gradle -PtestAds=true :app:assembleDebug` to use the separate .adtest app and Google's [test IDs](https://developers.google.com/admob/android/test-ads). This build places a native slot after item five and a banner after item thirteen only in unfiltered News. No slots appear in the reader, Home, IPOs or calendar. Never distribute this test variant.

Keep ads disabled until licensing, consent, UMP, privacy, Play declarations and placement review are complete. For future ad-free access, verify Google Play Billing entitlements on a trusted backend, restore purchases on sign-in, and withhold ad loading when entitlement or consent is unknown. An ad-free purchase should remove only advertising. Never gate core information. No billing or subscription has been activated.
