# VisionGuide AI Web Backend

This directory contains the Firebase backend services, Firestore database rules, Realtime Database telemetry rules, and Firebase hosting configurations for the VisionGuide AI web application.

## Files
- `firebase.json`: Firebase deployment configuration for Cloud Firestore, Realtime Database, and Hosting.
- `firestore.rules`: Security rules protecting user profiles, emergency alerts, saved routes, and trusted contact records.
- `database.rules.json`: Realtime database rules for live GPS tracking and emergency status.
- `.firebaserc`: Firebase project aliases and binding.

## Deployment
To deploy the backend rules:
```bash
firebase deploy --only firestore:rules,database
```
