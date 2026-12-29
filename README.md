# PillGuard — حارس الدواء

Offline-first Android prototype built with HTML5, CSS3, vanilla JavaScript and Capacitor 6.

> **Important:** PillGuard is an organizational reminder and visual-comparison prototype. It is not a medical device, medicine identifier, prescription checker, or substitute for a pharmacist or clinician. Never take, skip, repeat, or change a medicine based on this app's visual score or notification.

## What is currently implemented

- Arabic-first RTL interface with a language selector for Arabic, English, Spanish, French and German. The current selector translates only the main verification heading and switches direction; full localization is still planned.
- Local IndexedDB storage for medication name, prescription instructions, one optional daily reminder time, package reference photo and colour signature.
- Camera capture with rear-camera preference and optional torch where supported.
- A simple average-colour image similarity estimate. It is **not OCR**, does not read medicine packaging, and cannot identify a medicine or dose. Similar-looking packages can produce misleading scores.
- A local verification history. Saving a comparison records only that a comparison was performed; it does not record that a dose was taken.
- Optional daily local notification with vibration. Android notification settings, battery optimization, Doze, exact-alarm access and device vendor behaviour may affect delivery. Notifications are not guaranteed and must not be the only reminder.

## Safety and verification

1. Read the medicine name, active ingredient and strength directly from the labelled package.
2. Follow the current prescription and the instructions supplied by the prescriber or pharmacist.
3. If the package, medicine, strength, or instructions are unclear, do not rely on the similarity score; ask a pharmacist or clinician.
4. Never infer that a medicine is correct from a green/high-similarity result. The app deliberately does not mark a dose as taken from a camera match.
5. Keep a separate reliable medication plan. Do not rely on PillGuard for urgent or life-critical reminders.

## Build a debug APK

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

GitHub Actions runs the Android debug build on pushes to `main`, `master`, or `feature/**`, and on manual dispatch. Download the `PillGuard-debug-apk` artifact from the workflow run.

## Android permissions

The workflow injects camera, vibration, notification and exact-alarm declarations into the generated manifest. Runtime notification permission is requested by the app when a reminder is configured. Exact alarms may require additional user approval on some Android versions; the app currently uses an inexact repeating schedule and does not promise exact delivery.

## Privacy

The app does not intentionally send medication details or photos to a remote service. Records are stored in the app WebView's local IndexedDB. Clearing app data or uninstalling may erase them. Use a test device and non-sensitive sample data during development.

## Development status

This repository is an early prototype, not a production-ready medical application. Full five-language localization, richer schedules, in-app dose workflow, emergency card, OCR-assisted text extraction, accessibility review, automated tests and physical-device validation remain future work. Any future OCR feature must be explicitly labelled as assistive only and must never establish medicine identity or automatically mark a dose taken.
