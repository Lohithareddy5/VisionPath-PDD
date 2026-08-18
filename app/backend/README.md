# VisionGuide AI Mobile Backend

This directory contains the Firebase backend services, database configurations, and security rules for the VisionGuide AI mobile application.

## Structure
- `firebase.config.ts`: Firebase App, Auth, Firestore, and Realtime Database client initialization.
- `firestore.rules`: Security rules for user profiles, accessibility settings, saved routes, emergency alerts, and trusted caregiver registries.
- `database.rules.json`: Realtime Database rules for live GPS tracking and emergency siren telemetry.

## Deployment
To deploy security rules using Firebase CLI:
```bash
firebase deploy --only firestore:rules,database
```
