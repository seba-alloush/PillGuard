# PillGuard — حارس الدواء

Offline-first Android prototype built with HTML, CSS, vanilla JavaScript and Capacitor.

## Safety
The app stores a caregiver-provided package photo and compares a camera sample using a simple average-colour feature. It is not OCR, pill identification, medicine authentication, or a clinical decision tool. Lighting and camera changes can affect results, and different medicines may look similar. Always read the medicine name and strength on the labelled package and follow the prescription; ask a pharmacist or clinician if uncertain. Never decide to take a medicine from the visual score.

## Current prototype scope
- Local IndexedDB storage for medicine details, reference image and comparison history.
- Camera capture, optional torch where supported, visual similarity estimate and vibration.
- One optional daily Android reminder can be scheduled after notification permission is granted. The app creates a silent notification channel with vibration enabled; Android notification-channel settings, Doze/battery optimization and exact-alarm access can affect delivery time. It is a reminder, not a medical alarm, and must not be relied on as the only dose-safety measure.
- Language selector currently changes the interface direction and main heading only; full five-language translation is not complete.

## Build
Requires Node.js 20, Java 17 and Android SDK:
```bash
npm install
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```
GitHub Actions builds a debug APK on pushes to main/master or manual dispatch. Download the `PillGuard-debug-apk` artifact from the workflow run. This is a debug build, not a Play Store release.

## Privacy and limitations
No remote API is called. Data is stored locally in the app WebView's IndexedDB. Uninstalling or clearing app data may erase it. Camera permission and behaviour must be tested on a physical Android device.