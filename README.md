# PocketBudget

A local-first personal budgeting prototype for iOS, Android, and Web, built with Expo, React Native, TypeScript, and Expo Router.

## Current status

- Transaction and income data are stored locally on the device using AsyncStorage.
- The app includes Home, Activity, Budget, Savings, and Settings screens.
- The Budget and Savings screens currently show starter/illustrative values. They are not yet connected to transaction data.
- Authentication, cloud persistence, shared workspaces, and cross-device synchronization are not implemented.
- This is an early prototype, not a production-ready financial application.

## Requirements

- Node.js 22 LTS (22.13 or newer)
- npm
- Android Studio for local Android emulators, or Expo Go / an EAS development build for a device
- EAS account for cloud builds

## Install and run

```bash
npm install
npx expo install --check
npm run typecheck
npx expo-doctor
npx expo start
```

For web:

```bash
npm run web
```

For a production-style web bundle:

```bash
npm run export:web
```

## Native builds

The `preview` EAS profile creates an installable Android APK:

```bash
npx eas-cli build --platform android --profile preview
```

The iOS build requires Apple signing credentials and an eligible Apple Developer team:

```bash
npx eas-cli build --platform ios --profile preview
```

## Important financial behavior

- PKR is the initial currency.
- Grocery payroll deductions are excluded from the budget.
- Rent and utilities are not currently allocated.
- Savings are intended to be tracked separately from expenses, but the current Savings screen is illustrative only.

## Before production

Implement a proper local database and migration strategy, recurring transactions, editable allocations, category-level calculations, backup/export, authentication, secure cloud sync, conflict handling, tests, and privacy/security review. Do not use the current prototype as the sole record of financial activity.
