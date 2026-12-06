# Poultry Billing — React Native / Expo starter

## Run
1. Install Node.js LTS and Android Studio (Android SDK).
2. Extract this folder and run `npm install`.
3. Run `npx expo start`, then press `a` for Android.

## Build APK
Configure EAS Build, then run `npx eas build -p android --profile preview` after creating an Expo account and `eas.json`. Or use an Android local build setup.

## Important
This is a starter prototype source project, not a compiled APK or production-ready GST application. The image in `assets/company-logo.png` is a placeholder: replace it with your exact original company logo before release. The prototype stores entries in local SQLite and includes basic purchase/sales/stock flows and a sample PDF preview. It does not yet implement complete GST compliance, invoice numbering, CGST/SGST/IGST place-of-supply logic, returns, ledgers, backup/restore, or production testing. Do not use its sample invoices as statutory tax invoices.
