# PillGuard — حارس الدواء

Offline-first Android app prototype using HTML5, CSS3, vanilla JavaScript and Capacitor 6.

## Implemented in this branch

- Arabic-first RTL layout with Arabic, English, Spanish, French and German language selection. Some less prominent messages may fall back to English; review all translations before release.
- Local IndexedDB storage for medicine names, prescription instructions, food relation, notes, reference package photos and multiple daily reminder times.
- Add, edit and delete medicine records.
- Optional daily local notifications for each user-entered time, including medicine name, saved instructions and food relation. Notification permission is requested only when reminders are configured.
- Dashboard with today's reminder list and a separate, explicitly manual confirmation action.
- Emergency information card stored locally on the device.
- Camera capture, optional torch where supported, visual comparison estimate and local comparison history.
- Large, high-contrast controls, visible text labels, responsive layout and vibration feedback where supported.

## Medical safety

PillGuard is **not a medical device**, medicine identifier, prescription checker, dose calculator, or clinical decision tool. The camera feature compares coarse average colours only. It is not OCR and cannot identify the medicine, ingredient, strength, authenticity or expiry. Lighting, packaging and camera changes can affect the score. Different medicines may look similar.

Never take, skip, repeat or change a medicine based on this app, a reminder, or a visual score. Check the printed medicine name and strength and follow the current prescription. Ask a pharmacist or clinician when uncertain. A dose confirmation is a manual user-entered record only; it is not inferred from a photo or notification.

## Notifications and reliability

Reminders are optional and use Android local notifications. Android notification permission, notification-channel settings, Doze, battery optimization and device vendor behaviour may affect delivery. This prototype uses repeating, inexact schedules and does not guarantee exact timing. Notifications must not be the only reminder for any medicine.

## Privacy

Medication details, photos, emergency-card fields and history are stored in the app WebView's local IndexedDB. They are not intentionally uploaded to a remote service. Clearing app data or uninstalling may erase records. Emergency-card details can be sensitive; use only a device you control and avoid entering information you do not want stored there.

## Build a debug APK

The current CI workflow uses Node.js 20 and Java 17 and builds the Android debug package on feature-branch pushes.

Requirements: Node.js 20, Java 17 and Android SDK command-line tools.

```bash
npm install
npm run build:web
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

The debug APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

GitHub Actions builds on pushes to `main`, `master`, or `feature/**`. Download the `PillGuard-debug-apk` artifact from the relevant workflow run.

## Not yet production-ready

This is a development prototype. It has not been validated as a medical product or tested across a representative set of physical Android devices. Full professional translation review, accessibility testing, backup/restore, automated tests, notification delivery testing, security review and signed release configuration remain outstanding. No OCR-based medicine identity claim is implemented.
