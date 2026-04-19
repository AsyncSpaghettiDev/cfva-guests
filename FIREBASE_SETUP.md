# 🔥 Firebase Setup Guide for CFVA Guests

This guide walks you through setting up Google Firebase (Cloud Firestore) for the CFVA Guests visitor registration system.

## 1. Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter a project name (e.g., `cfva-guests`)
4. (Optional) Enable Google Analytics
5. Click **"Create project"**

## 2. Add a Web App

1. In your Firebase project, click the **gear icon** > **Project Settings**
2. Scroll down to **"Your apps"** and click the **Web icon** (`</>`)
3. Register the app with a nickname (e.g., `cfva-guests-web`)
4. Copy the Firebase config object — you'll need these values for `.env.local`

## 3. Configure Environment Variables

Create a `.env.local` file in the project root (use `.env.example` as reference):

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=cfva-guests.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=cfva-guests
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=cfva-guests.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

## 4. Enable Cloud Firestore

1. In the Firebase Console, go to **Build** > **Firestore Database**
2. Click **"Create database"**
3. Choose a location closest to your users
4. Start in **test mode** for development (allows all reads/writes for 30 days)

## 5. Firestore Collections

The app uses two collections that are created automatically on first write:

### `visitors` collection
| Field | Type | Description |
|-------|------|-------------|
| `full_name` | string | Full name of the visitor |
| `age` | number | Age (1-120) |
| `civil_status` | string | `"single"` or `"married"` |
| `created_at` | string | ISO timestamp of creation |

### `visits` collection
| Field | Type | Description |
|-------|------|-------------|
| `visitor_id` | string | Reference to a visitor document ID |
| `visit_date` | string | ISO timestamp of the visit |
| `created_at` | string | ISO timestamp of creation |

## 6. Firestore Security Rules

For **development** (open access):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

For **production** (restrict writes, allow reads):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /visitors/{visitorId} {
      allow read: if true;
      allow create: if request.resource.data.full_name is string
                    && request.resource.data.age is int
                    && request.resource.data.civil_status in ['single', 'married'];
      allow update, delete: if false;
    }
    
    match /visits/{visitId} {
      allow read: if true;
      allow create: if request.resource.data.visitor_id is string
                    && request.resource.data.visit_date is string;
      allow update, delete: if false;
    }
  }
}
```

## 7. Firestore Composite Index

The `getTodayVisits()` query uses a compound filter (`visit_date >=` and `visit_date <`) with `orderBy`. Firestore will prompt you to create a composite index when you first run such a query. Follow the link in the browser console error to create it automatically, or create it manually:

- **Collection**: `visits`
- **Fields**: `visit_date` (Ascending), `visit_date` (Descending)

## 8. Deploy to Vercel

1. Push the project to a GitHub/GitLab/Bitbucket repository
2. Go to [vercel.com](https://vercel.com) and import the repository
3. Add the `NEXT_PUBLIC_FIREBASE_*` environment variables in the Vercel dashboard
4. Deploy — Vercel auto-detects Next.js and handles the build

That's it! Your CFVA Guests system is now running on Next.js + Firebase + Vercel. 🚀
