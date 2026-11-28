# NEXORA LOVE

A global dating platform for adults (18+) to meet, connect and build meaningful relationships.

## Stack
- React + TypeScript + Vite
- Firebase Authentication (email/password)
- Cloud Firestore

## Firebase setup
1. Use Firebase project `nexora-love-8c415`.
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Create a Cloud Firestore database.
4. Publish the repository's `firestore.rules` in Firebase Console → Firestore Database → Rules.
5. Set the `VITE_FIREBASE_*` variables from `.env.example` in the hosting environment.

Keep the project on the Spark plan. Do not enable billing or Firebase Storage. Firebase Cloud Storage requires the Blaze plan, so profile photos are currently selected from the device, compressed to a maximum of 180 KB, and stored as a data URL in the member's Firestore profile document. This is a Spark-compatible early-stage workaround, not the recommended long-term storage design for a high-traffic global platform. Migrate photos to Cloud Storage or another object-storage service before scaling significantly.

## Security and owner verification
- Public profile documents contain only profile data; never store passwords or private account details in Firestore.
- Firestore rules restrict profile updates, matching, chat access and moderation reports.
- The official owner badge is restricted to the Firebase Auth account `estalistan@gmail.com` after Firebase email verification. The same verified identity is required for the owner moderation dashboard.
- Never commit service-account private keys, passwords or other credentials.

## Safety checks
The owner moderation screen reviews user reports and flags possible risk indicators such as self-described celebrity/official claims, financial-scam language, off-platform contact links and exact duplicate uploaded-photo hashes. These are screening signals, not proof of fraud or identity. They do not perform facial recognition or reverse-image searches and must be followed by human review.

## Local development
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Build and security checks
```bash
npm audit --audit-level=high
npm run build
```
