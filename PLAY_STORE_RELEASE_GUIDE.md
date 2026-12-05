# InterviewSaathi — Google Play release checklist

## Android project status
- Application ID: `com.interviewsaathi.app`
- Website loaded by the Android app: `https://jatnaresh88-create.github.io/Interviewsaathi/`
- Target SDK: check `app/build.gradle`; new apps submitted from 31 August 2026 must target API 36 or higher.
- Release bundle workflow: `.github/workflows/build-release-aab.yml`

## 1. Create and protect an upload key
Create an upload keystore on a trusted computer. Do not commit the keystore, passwords, or private key to this repository.

Example command (run locally; choose and securely save your own passwords):
```bash
keytool -genkeypair -v -keystore interviewsaathi-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias interviewsaathi
```

Convert the keystore to one-line Base64:
- Linux: `base64 -w 0 interviewsaathi-upload.jks`
- macOS: `base64 interviewsaathi-upload.jks | tr -d '\\n'`

Keep the resulting Base64 value and passwords private. Back up the keystore securely. Losing the upload key can complicate future updates.

## 2. Add GitHub Actions secrets
In GitHub open Settings → Secrets and variables → Actions → New repository secret. Add these four secrets:
- `ANDROID_KEYSTORE_BASE64`: the Base64 output from the keystore file
- `ANDROID_KEYSTORE_PASSWORD`: the keystore password
- `ANDROID_KEY_ALIAS`: `interviewsaathi` (or the alias you chose)
- `ANDROID_KEY_PASSWORD`: the key password

Never paste these values into an issue, chat, commit, or public file.

## 3. Build the Play Store bundle
Open Actions → Build InterviewSaathi Play Store AAB → Run workflow. A successful run uploads an artifact named `InterviewSaathi-Release-AAB` containing `app-release.aab`.

The workflow cannot sign a release until all four repository secrets are configured.

## 4. Play Console work still required
- Create/complete the store listing: app name, short and full descriptions, app icon, feature graphic, phone screenshots, category and contact details.
- Add the public privacy policy URL: `https://jatnaresh88-create.github.io/Interviewsaathi/privacy.html`.
- Complete App content declarations, Data safety, ads declaration, target audience, content rating and app access instructions accurately.
- Upload the signed AAB to Internal testing first; install and test it on real devices.
- If this is a personal developer account created after 13 November 2023, complete a Closed test with at least 12 testers opted in continuously for 14 days before applying for Production access.
- Review Play Console warnings and policy feedback before production submission.

## 5. Important product checks
The current privacy page describes a public-preview website and says member registration, OTP login, Google sign-in and paid subscriptions are not active. Ensure the app's actual features and the Play Console Data safety declarations match reality. Do not claim login, payment or subscription features are operational unless they have been implemented and tested.

A WebView app must provide useful, stable app functionality and a good mobile experience; a simple website wrapper may be rejected if it offers insufficient app-specific value. Test navigation, external links, offline/error states, accessibility, loading and back-button behaviour before submission.
