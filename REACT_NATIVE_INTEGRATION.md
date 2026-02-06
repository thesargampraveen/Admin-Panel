# React Native Integration Guide

This guide shows how to fetch and display products from Firestore in your React Native app.

## Installation in React Native

```bash
npm install firebase
# or
yarn add firebase
```

## Firebase Configuration

Create `src/firebase/firebaseConfig.js`:

```javascript
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD5xWfZ9iVORSaaBWbK3vpPPhLJN7q4GBI",
  authDomain: "admin-panel-176d5.firebaseapp.com",
  projectId: "admin-panel-176d5",
  storageBucket: "admin-panel-176d5.firebasestorage.app",
  messagingSenderId: "1042314744480",
  appId: "1:1042314744480:web:b737d559f8fc2512a3efc5"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
```

## Fetch Products Example

```javascript
import { collection, getDocs, query, where, onSnapshot } from 'firebase/firestore';
import { db } from './firebase/firebaseConfig';

// Get all products
export const getProducts = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "products"));
    const products = [];
    querySnapshot.forEach((doc) => {
      products.push({ id: doc.id, ...doc.data() });
    });
    return products;
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
};

// Get only active products
export const getActiveProducts = async () => {
  const q = query(
    collection(db, "products"),
    where("isActive", "==", true)
  );
  const querySnapshot = await getDocs(q);
  const products = [];
  querySnapshot.forEach((doc) => {
    products.push({ id: doc.id, ...doc.data() });
  });
  return products;
};

// Real-time updates (recommended for e-commerce apps)
export const subscribeToProducts = (callback) => {
  const q = query(
    collection(db, "products"),
    where("isActive", "==", true)
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const products = [];
    snapshot.forEach((doc) => {
      products.push({ id: doc.id, ...doc.data() });
    });
    callback(products);
  });

  return unsubscribe;
};
```

## React Native Product List Component

```javascript
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import { subscribeToProducts } from '../services/productService';

const ProductList = ({ navigation }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToProducts((data) => {
      setProducts(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  const renderProduct = ({ item }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
    >
      <Image
        source={{ uri: item.banner }}
        style={styles.productImage}
        resizeMode="cover"
      />
      <View style={styles.productInfo}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productCategory}>{item.category}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
          {item.stock > 0 ? (
            <Text style={styles.inStock}>In Stock: {item.stock}</Text>
          ) : (
            <Text style={styles.outOfStock}>Out of Stock</Text>
          )}
        </View>
        {item.rating > 0 && (
          <Text style={styles.rating}>⭐ {item.rating.toFixed(1)}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 10,
  },
  productCard: {
    flex: 1,
    margin: 5,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  productImage: {
    width: '100%',
    height: 150,
  },
  productInfo: {
    padding: 10,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  productCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
  },
  productPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  inStock: {
    fontSize: 12,
    color: '#4CAF50',
  },
  outOfStock: {
    fontSize: 12,
    color: '#F44336',
  },
  rating: {
    fontSize: 12,
    color: '#FF9800',
    marginTop: 5,
  },
});

export default ProductList;
```

## Product Detail Screen

```javascript
import React from 'react';
import { View, Text, Image, StyleSheet, ScrollView } from 'react-native';

const ProductDetail = ({ route }) => {
  const { product } = route.params;

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: product.banner }} style={styles.image} />
      <View style={styles.content}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
        <Text style={styles.rating}>⭐ {product.rating.toFixed(1)} / 5.0</Text>

        {product.description && (
          <>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </>
        )}

        <View style={styles.stockInfo}>
          <Text style={styles.stockLabel}>Stock: </Text>
          <Text style={styles.stockValue}>
            {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
          </Text>
        </View>

        {product.tags && product.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {product.tags.map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  image: {
    width: '100%',
    height: 300,
    resizeMode: 'cover',
  },
  content: {
    padding: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  category: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 5,
  },
  rating: {
    fontSize: 18,
    color: '#FF9800',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
  stockInfo: {
    flexDirection: 'row',
    marginTop: 20,
  },
  stockLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  stockValue: {
    fontSize: 16,
    color: product.stock > 0 ? '#4CAF50' : '#F44336',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 20,
  },
  tag: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    color: '#2196F3',
    fontSize: 14,
  },
});

export default ProductDetail;
```

## Add to Cart Example

```javascript
import { doc, updateDoc, increment } from 'firebase/firestore';
import { db } from './firebase/firebaseConfig';

export const decreaseStock = async (productId, quantity = 1) => {
  const productRef = doc(db, "products", productId);
  await updateDoc(productRef, {
    stock: increment(-quantity)
  });
};
```

## Benefits of This Setup:

✅ **Real-time Updates** - Products sync instantly when admin changes them
✅ **Offline Support** - Firestore caches data for offline viewing
✅ **Scalable** - Handles millions of products
✅ **Fast Queries** - Efficient filtering and searching
✅ **Secure** - Authentication-based access control
✅ **Dynamic** - Admin can update products instantly without app updates

Your React Native app is now ready to fetch and display products from Firestore!
