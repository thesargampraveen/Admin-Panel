import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Container,
  Paper,
  Box,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CardMedia
} from '@mui/material';
import { addProduct, getProduct, updateProduct } from '../../services/productService';

const CATEGORIES = [
  'Electronics',
  'Clothing',
  'Books',
  'Home & Garden',
  'Sports',
  'Other'
];

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    banner: '',
    price: '',
    category: '',
    description: '',
    stock: '',
    rating: '',
    tags: '',
    isActive: true
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);

  useEffect(() => {
    const fetchProduct = async () => {
      if (isEditMode) {
        try {
          setFetchLoading(true);
          const product = await getProduct(id);
          if (product) {
            setFormData({
              name: product.name || '',
              banner: product.banner || '',
              price: product.price || '',
              category: product.category || '',
              description: product.description || '',
              stock: product.stock || 0,
              rating: product.rating || 0,
              tags: product.tags ? product.tags.join(', ') : '',
              isActive: product.isActive !== undefined ? product.isActive : true
            });
          } else {
            setError('Product not found');
          }
        } catch (error) {
          console.error('Error fetching product:', error);
          setError('Failed to load product. Please try again.');
        } finally {
          setFetchLoading(false);
        }
      }
    };

    fetchProduct();
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Product name is required.');
      return false;
    }
    if (!formData.banner.trim()) {
      setError('Banner URL is required.');
      return false;
    }
    try {
      new URL(formData.banner);
    } catch {
      setError('Please enter a valid URL for the banner image.');
      return false;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      setError('Please enter a valid price greater than 0.');
      return false;
    }
    if (!formData.category) {
      setError('Please select a category.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Prepare product data
      const productData = {
        ...formData,
        tags: formData.tags
          .split(',')
          .map(tag => tag.trim())
          .filter(tag => tag.length > 0)
      };

      if (isEditMode) {
        await updateProduct(id, productData);
      } else {
        await addProduct(productData);
      }
      navigate('/');
    } catch (error) {
      console.error('Error saving product:', error);
      setError('Failed to save product. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/');
  };

  if (fetchLoading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        <Typography>Loading product...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          {isEditMode ? 'Edit Product' : 'Add New Product'}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Product Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            margin="normal"
            required
            disabled={loading}
            autoFocus={!isEditMode}
          />

          <TextField
            fullWidth
            label="Banner Image URL"
            name="banner"
            value={formData.banner}
            onChange={handleChange}
            margin="normal"
            required
            disabled={loading}
            placeholder="https://example.com/image.jpg"
            helperText="Enter a valid URL for the product image"
          />

          {/* Image Preview */}
          {formData.banner && (
            <Box sx={{ mt: 2, mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Image Preview:
              </Typography>
              <CardMedia
                component="img"
                sx={{
                  width: '100%',
                  maxWidth: 300,
                  height: 200,
                  objectFit: 'contain',
                  border: '1px solid #e0e0e0',
                  borderRadius: 1
                }}
                image={formData.banner}
                alt="Preview"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </Box>
          )}

          <TextField
            fullWidth
            label="Price"
            name="price"
            type="number"
            value={formData.price}
            onChange={handleChange}
            margin="normal"
            required
            disabled={loading}
            inputProps={{ min: 0, step: '0.01' }}
          />

          <FormControl fullWidth margin="normal" required>
            <InputLabel>Category</InputLabel>
            <Select
              name="category"
              value={formData.category}
              onChange={handleChange}
              label="Category"
              disabled={loading}
            >
              {CATEGORIES.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            margin="normal"
            multiline
            rows={4}
            disabled={loading}
            placeholder="Enter product description..."
          />

          <TextField
            fullWidth
            label="Stock Quantity"
            name="stock"
            type="number"
            value={formData.stock}
            onChange={handleChange}
            margin="normal"
            disabled={loading}
            inputProps={{ min: 0 }}
            helperText="Number of items in stock"
          />

          <TextField
            fullWidth
            label="Rating"
            name="rating"
            type="number"
            value={formData.rating}
            onChange={handleChange}
            margin="normal"
            disabled={loading}
            inputProps={{ min: 0, max: 5, step: '0.1' }}
            helperText="Product rating (0-5)"
          />

          <TextField
            fullWidth
            label="Tags"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            margin="normal"
            disabled={loading}
            placeholder="e.g. featured, new, sale (comma-separated)"
            helperText="Separate multiple tags with commas"
          />

          <Box sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              disabled={loading}
              style={{ marginRight: 8 }}
            />
            <Typography variant="body1">Active (visible in app)</Typography>
          </Box>

          <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ minWidth: 120 }}
            >
              {loading ? 'Saving...' : isEditMode ? 'Update' : 'Create'}
            </Button>
            <Button
              type="button"
              variant="outlined"
              size="large"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default ProductForm;
