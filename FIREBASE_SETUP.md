# Firebase Setup Guide

This admin panel requires Firebase configuration to work. Follow these steps to set up your Firebase project.

## Step 1: Create Firebase Project

1. Go to https://console.firebase.google.com/
2. Click "Add project" or create a new one
3. Follow the setup wizard
   - You can disable Google Analytics for this project (not required)

## Step 2: Enable Authentication

1. In Firebase Console, go to **Authentication** → **Get Started**
2. Click **Sign-in method**
3. Select **Email/Password**
4. Enable it and click **Save**

## Step 3: Create Realtime Database

1. Go to **Realtime Database** → **Create Database**
2. Choose **Start in test mode** (for development)
3. Select a location (choose closest to your users)

## Step 4: Get Firebase Configuration

1. Go to **Project Settings** (gear icon near "Project Overview")
2. Scroll to **Your apps** section
3. Click web icon `</>` (Add app)
4. Register app:
   - App nickname: `admin-panel` (or any name)
   - **Do not** check "Firebase Hosting"
5. Copy the `firebaseConfig` object

## Step 5: Update Firebase Config in Your Project

1. Open `src/firebase/firebaseConfig.js`
2. Replace the placeholder config with your actual Firebase credentials:

```javascript
const firebaseConfig = {
  apiKey: "your_actual_api_key",
  authDomain: "your_project_id.firebaseapp.com",
  databaseURL: "https://your_project_id-default-rtdb.firebaseio.com",
  projectId: "your_project_id",
  storageBucket: "your_project_id.appspot.com",
  messagingSenderId: "your_messaging_sender_id",
  appId: "your_app_id"
};
```

## Step 6: Create a Test User

1. In Firebase Console, go to **Authentication** → **Users** tab
2. Click **Add user**
3. Enter email and password
4. Click **Add user**

Alternatively, you can create a user from the login page if you implement the registration flow.

## Step 7: Update Security Rules (Optional but Recommended)

For production, update your Realtime Database rules to only allow authenticated users:

1. Go to **Realtime Database** → **Rules** tab
2. Replace the rules with:

```json
{
  "rules": {
    "products": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

3. Click **Publish**

## Troubleshooting

### "Firebase: No Firebase App '[DEFAULT]' has been created"
- Make sure you've updated `src/firebase/firebaseConfig.js` with your actual credentials

### "Permission denied"
- Check that your database rules allow read/write access
- Make sure you're logged in (check Authentication tab in Firebase Console)

### "Invalid email or password"
- Make sure you've created a user in the Firebase Authentication section
- Double-check the email and password

### "Failed to load products"
- Check that Realtime Database is created
- Verify the database URL in your config
- Check browser console for specific errors

## Development Mode vs Production

The app starts in **test mode** which allows full read/write access. This is fine for development.

For production, make sure to:
1. Set proper database rules (see Step 7)
2. Enable Email/Password authentication
3. Consider adding additional security measures (email verification, password reset, etc.)

## Environment Variables (Optional)

For better security, you can use environment variables instead of hardcoding config:

1. Create a `.env` file in the project root:
```
REACT_APP_API_KEY=your_api_key
REACT_APP_AUTH_DOMAIN=your_auth_domain
REACT_APP_DATABASE_URL=your_database_url
REACT_APP_PROJECT_ID=your_project_id
REACT_APP_STORAGE_BUCKET=your_storage_bucket
REACT_APP_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_APP_ID=your_app_id
```

2. Update `src/firebase/firebaseConfig.js`:
```javascript
const firebaseConfig = {
  apiKey: process.env.REACT_APP_API_KEY,
  authDomain: process.env.REACT_APP_AUTH_DOMAIN,
  // ... etc
};
```

3. Restart the development server
