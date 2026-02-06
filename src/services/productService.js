import {
  collection,
  addDoc,
  getDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

// Collection reference
const productsCollection = collection(db, 'products');

/**
 * Fetch all products from Firestore
 * @returns {Promise<Array>} Array of products
 */
export const getProducts = async () => {
  try {
    const querySnapshot = await getDocs(productsCollection);
    const products = [];
    querySnapshot.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data()
      });
    });
    return products;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

/**
 * Fetch single product by ID
 * @param {string} id - Product ID
 * @returns {Promise<Object|null>} Product object or null
 */
export const getProduct = async (id) => {
  try {
    const docRef = doc(db, 'products', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching product:', error);
    throw error;
  }
};

/**
 * Create new product
 * @param {Object} product - Product data
 * @returns {Promise<string>} New product ID
 */
export const addProduct = async (product) => {
  try {
    const productData = {
      name: product.name,
      banner: product.banner,
      price: parseFloat(product.price),
      category: product.category,
      description: product.description || '',
      stock: parseInt(product.stock) || 0,
      rating: parseFloat(product.rating) || 0,
      images: product.images || [product.banner],
      isActive: product.isActive !== undefined ? product.isActive : true,
      tags: product.tags || [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    const docRef = await addDoc(productsCollection, productData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
};

/**
 * Update existing product
 * @param {string} id - Product ID
 * @param {Object} product - Updated product data
 * @returns {Promise}
 */
export const updateProduct = async (id, product) => {
  try {
    const docRef = doc(db, 'products', id);
    const updateData = {
      name: product.name,
      banner: product.banner,
      price: parseFloat(product.price),
      category: product.category,
      description: product.description || '',
      stock: parseInt(product.stock) || 0,
      rating: parseFloat(product.rating) || 0,
      images: product.images || [product.banner],
      isActive: product.isActive !== undefined ? product.isActive : true,
      tags: product.tags || [],
      updatedAt: serverTimestamp()
    };

    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

/**
 * Delete product
 * @param {string} id - Product ID
 * @returns {Promise}
 */
export const deleteProduct = async (id) => {
  try {
    const docRef = doc(db, 'products', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
};

/**
 * Subscribe to real-time product updates
 * @param {Function} callback - Callback function with products array
 * @returns {Function} Unsubscribe function
 */
export const subscribeToProducts = (callback) => {
  const q = query(productsCollection, orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const products = [];
    snapshot.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data()
      });
    });
    callback(products);
  }, (error) => {
    console.error('Error in real-time subscription:', error);
  });

  return unsubscribe;
};

/**
 * Search products by name
 * @param {string} searchTerm - Search term
 * @returns {Promise<Array>} Array of matching products
 */
export const searchProducts = async (searchTerm) => {
  try {
    // Note: Firestore doesn't support full-text search natively
    // This is a simple implementation. For production, consider using Algolia or Elasticsearch
    const products = await getProducts();
    const term = searchTerm.toLowerCase();

    return products.filter(product =>
      product.name.toLowerCase().includes(term) ||
      product.description.toLowerCase().includes(term) ||
      product.category.toLowerCase().includes(term)
    );
  } catch (error) {
    console.error('Error searching products:', error);
    throw error;
  }
};

/**
 * Filter products by category
 * @param {string} category - Category name
 * @returns {Promise<Array>} Array of products in category
 */
export const getProductsByCategory = async (category) => {
  try {
    const q = query(
      productsCollection,
      where('category', '==', category)
    );
    const querySnapshot = await getDocs(q);
    const products = [];
    querySnapshot.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data()
      });
    });
    return products;
  } catch (error) {
    console.error('Error filtering products by category:', error);
    throw error;
  }
};

/**
 * Get active products only
 * @returns {Promise<Array>} Array of active products
 */
export const getActiveProducts = async () => {
  try {
    const q = query(
      productsCollection,
      where('isActive', '==', true)
    );
    const querySnapshot = await getDocs(q);
    const products = [];
    querySnapshot.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data()
      });
    });
    return products;
  } catch (error) {
    console.error('Error fetching active products:', error);
    throw error;
  }
};

/**
 * Bulk delete products
 * @param {Array<string>} ids - Array of product IDs to delete
 * @returns {Promise}
 */
export const bulkDeleteProducts = async (ids) => {
  try {
    const deletePromises = ids.map(id => deleteProduct(id));
    await Promise.all(deletePromises);
  } catch (error) {
    console.error('Error bulk deleting products:', error);
    throw error;
  }
};

/**
 * Update product stock
 * @param {string} id - Product ID
 * @param {number} quantity - Quantity to add (can be negative)
 * @returns {Promise}
 */
export const updateProductStock = async (id, quantity) => {
  try {
    const docRef = doc(db, 'products', id);
    await updateDoc(docRef, {
      stock: quantity,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating stock:', error);
    throw error;
  }
};
