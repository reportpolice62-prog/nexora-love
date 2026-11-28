# NEXORA LOVE

A global dating platform for adults to meet, connect and build meaningful relationships.

## Stack
- React + TypeScript + Vite
- Firebase Authentication (email/password)
- Cloud Firestore

## Firebase setup
1. Create a separate Firebase project for NEXORA LOVE.
2. Register a Firebase Web App.
3. Enable **Authentication → Sign-in method → Email/Password**.
4. Create a Cloud Firestore database.
5. Copy the web app configuration into `.env.local` using `.env.example` as the template.

Keep the project on the Spark plan for now. Do not enable billing. Avoid phone/SMS authentication because it can incur charges.

Firebase web configuration is intended for browser apps, but it is not a security boundary. Enforce access with Firestore Security Rules before storing real member data. Never commit service-account private keys or passwords.

## Local development
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Current status
The frontend is a preview. Firebase initialization is being wired in; account flows, persistent profiles, matches and messaging must be implemented and tested before launch.
