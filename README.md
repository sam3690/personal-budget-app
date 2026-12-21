# PocketBudget

An offline-first personal budgeting app for iOS, Android, and Web.

## Product principles

- Private workspaces by default; optional shared workspaces.
- Offline-first transaction entry with explicit synchronization.
- PKR as the initial default currency, configurable per workspace.
- Savings transfers are not counted as lifestyle expenses.
- No custom API server: Supabase provides authentication, PostgreSQL, and the client API.

## Planned stack

- Expo + React Native + TypeScript + Expo Router
- Supabase Auth + PostgreSQL + Row Level Security
- Expo SQLite on iOS/Android
- IndexedDB on Web
- EAS Build for native builds; Vercel for Web hosting

## Development status

The repository is being initialized. The first milestone establishes the app shell and design system before connecting authentication, cloud persistence, and offline synchronization.

## Local development

The full setup instructions will be added with the application scaffold.
