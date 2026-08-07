import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ProductFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    unitPrice: '',
    minStockAlert: '10',
    location: '',
  });

  useEffect(() => {
    if (isEditing) {
      loadProduct();
    }
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/products/${id}`);
      const p = res.data.data;
      setForm({
        name: p.name || '',
        sku: p.sku || '',
        category: p.category || '',
        unitPrice: p.unitPrice.toString() || '',
        minStockAlert: p.minStockAlert.toString() || '10',
        location: p.location || '',
      });
    } catch (error) {
      toast.error('Failed to load product');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...form,
        unitPrice: parseFloat(form.unitPrice),
        minStockAlert: parseInt(form.minStockAlert, 10),
      };

      if (isEditing) {
        await api.put(`/products/${id}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      navigate('/products');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner spinner-lg"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEditing ? 'Edit Product' : 'Add Product'}</h1>
          <p className="page-subtitle">
            {isEditing ? 'Update product information' : 'Create a new product in the catalog'}
          </p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Product Name *</label>
              <input
                name="name"
                className="form-input"
                placeholder="Enter product name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">SKU (Stock Keeping Unit) *</label>
              <input
                name="sku"
                className="form-input font-mono"
                placeholder="e.g., IBT-M10-001"
                value={form.sku}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <input
                name="category"
                className="form-input"
                placeholder="e.g., Fasteners, Plumbing"
                value={form.category}
                onChange={handleChange}
                required
              />
              <p className="form-error" style={{ color: 'var(--color-text-muted)' }}>
                Entering a new category will create it automatically.
              </p>
            </div>

            <div className="form-group">
              <label className="form-label">Unit Price (₹) *</label>
              <input
                name="unitPrice"
                type="number"
                step="0.01"
                min="0"
                className="form-input"
                placeholder="0.00"
                value={form.unitPrice}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Min. Stock Alert Level</label>
              <input
                name="minStockAlert"
                type="number"
                min="0"
                className="form-input"
                placeholder="10"
                value={form.minStockAlert}
                onChange={handleChange}
              />
              <p className="form-error" style={{ color: 'var(--color-text-muted)' }}>
                You will be alerted if stock falls below this number.
              </p>
            </div>

            <div className="form-group">
              <label className="form-label">Warehouse Location</label>
              <input
                name="location"
                className="form-input"
                placeholder="e.g., Rack A-1"
                value={form.location}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <div className="spinner"></div> : isEditing ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormPage;
