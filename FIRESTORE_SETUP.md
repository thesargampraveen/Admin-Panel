# Firestore Setup Guide

This admin panel now uses **Cloud Firestore** (not Realtime Database) to store products dynamically for your React Native app.

## What Changed?

- **Database**: Cloud Firestore (instead of Realtime Database)
- **More Fields**: Products now include description, stock, rating, tags, and active status
- **Better CRUD**: Full Create, Read, Update, Delete operations with real-time updates
- **React Native Ready**: Data structure optimized for mobile app consumption

## Step 1: Enable Firestore Database

1. Go to https://console.firebase.google.com/
2. Select your project: `admin-panel-176d5`
3. In the left sidebar, click **Build** → **Firestore Database**
4. Click **Create Database**
5. Choose **Start in test mode** (for development)
6. Select a location (choose closest to your users)

## Step 2: Update Security Rules (Optional but Recommended)

For production, update Firestore rules to only allow authenticated users:

1. Go to **Firestore Database** → **Rules** tab
2. Replace the rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /products/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Click **Publish**

## Product Data Structure

Each product in Firestore has this structure:

```javascript
{
  id: "auto_generated_id",
  name: "Product Name",
  banner: "https://example.com/image.jpg",
  price: 99.99,
  category: "Electronics",
  description: "Product description...",
  stock: 10,
  rating: 4.5,
  images: ["https://example.com/image.jpg"],
  isActive: true,
  tags: ["featured", "new"],
  createdAt: Firestore Timestamp,
  updatedAt: Firestore Timestamp
}
```

## Step 3: Test in Admin Panel

1. Run your admin panel: `npm start`
2. Login and add a product with all fields
3. Check Firebase Console → Firestore Database → You'll see the products!

## Step 4: Access from React Native App

In your React Native app, use the same Firebase config:

```javascript
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD5xWfZ9iVORSaaBWbK3vpPPhLJN7q4GBI",
  authDomain: "admin-panel-176d5.firebaseapp.com",
  projectId: "admin-panel-176d5",
  storageBucket: "admin-panel-176d5.firebasestorage.app",
  messagingSenderId: "1042314744480",
  appId: "1:1042314744480:web:b737d559f8fc2512a3efc5"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Fetch products for your React Native app
async function getProducts() {
  const querySnapshot = await getDocs(collection(db, "products"));
  const products = [];
  querySnapshot.forEach((doc) => {
    products.push({ id: doc.id, ...doc.data() });
  });
  return products;
}
```

## Available CRUD Operations in Admin Panel:

✅ **Create** - Add new products with all fields
✅ **Read** - View all products in a table with all details
✅ **Update** - Edit any product
✅ **Delete** - Remove products with confirmation
✅ **Real-time** - Products update instantly across all devices

## Advanced Features Implemented:

- **Product Search** - Search by name, description, category
- **Category Filter** - Get products by category
- **Active Products** - Filter only active products
- **Stock Management** - Track inventory
- **Rating System** - Product ratings (0-5 stars)
- **Tags** - Comma-separated tags for organization
- **Timestamps** - Automatic createdAt and updatedAt

## Next Steps:

1. ✅ Set up Firestore database
2. ✅ Add products through admin panel
3. ✅ Fetch products in your React Native app
4. ✅ Display products in your app UI

The products are now stored in Firestore and ready to be consumed by your React Native frontend!
