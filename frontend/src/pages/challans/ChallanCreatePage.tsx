import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

interface ChallanItem {
  productId: string;
  productName: string;
  sku: string;
  unitPrice: number;
  availableStock: number;
  quantity: number;
}

const ChallanCreatePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [items, setItems] = useState<ChallanItem[]>([]);
  
  // For the "Add Item" form
  const [selectedProductId, setSelectedProductId] = useState('');
  const [itemQuantity, setItemQuantity] = useState('1');

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      // Load all active customers and products (in a real app, you'd use searchable dropdowns with pagination)
      const [customersRes, productsRes] = await Promise.all([
        api.get('/customers?status=ACTIVE&limit=100'),
        api.get('/products?limit=200'),
      ]);
      setCustomers(customersRes.data.data || []);
      setProducts(productsRes.data.data || []);
    } catch (error) {
      toast.error('Failed to load necessary data');
      navigate('/challans');
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    if (!selectedProductId) {
      toast.error('Please select a product');
      return;
    }
    
    const qty = parseInt(itemQuantity, 10);
    if (isNaN(qty) || qty <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    // Check if already exists in list
    if (items.some(i => i.productId === selectedProductId)) {
      toast.error('Product already added to the challan');
      return;
    }

    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;

    if (qty > product.currentStock) {
      toast.error(`Warning: Quantity exceeds available stock (${product.currentStock})`);
      // We still allow adding it, but it might fail on confirmation
    }

    setItems([
      ...items,
      {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        unitPrice: product.unitPrice,
        availableStock: product.currentStock,
        quantity: qty,
      }
    ]);

    // Reset add form
    setSelectedProductId('');
    setItemQuantity('1');
  };

  const handleRemoveItem = (productId: string) => {
    setItems(items.filter(i => i.productId !== productId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedCustomerId) {
      toast.error('Please select a customer');
      return;
    }

    if (items.length === 0) {
      toast.error('Please add at least one product to the challan');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        customerId: selectedCustomerId,
        items: items.map(i => ({
          productId: i.productId,
          quantity: i.quantity
        }))
      };

      const res = await api.post('/challans', payload);
      toast.success('Challan saved as DRAFT');
      navigate(`/challans/${res.data.data.id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create challan');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner spinner-lg"></div>
      </div>
    );
  }

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Create Sales Challan</h1>
          <p className="page-subtitle">Create a new draft challan for a customer</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Select Customer *</label>
          <select
            className="form-select"
            value={selectedCustomerId}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
          >
            <option value="">-- Select a Customer --</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>
                {c.name} {c.businessName ? `(${c.businessName})` : ''} - {c.mobile}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h2 className="card-title">Add Products</h2>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px auto', gap: '1rem', alignItems: 'end', marginBottom: '1.5rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Product</label>
            <select
              className="form-select"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
            >
              <option value="">-- Select a Product --</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.sku} - {p.name} (Stock: {p.currentStock})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Quantity</label>
            <input
              type="number"
              min="1"
              className="form-input"
              value={itemQuantity}
              onChange={(e) => setItemQuantity(e.target.value)}
            />
          </div>
          <button type="button" className="btn btn-secondary" onClick={handleAddItem}>
            <Plus size={18} /> Add
          </button>
        </div>

        {items.length > 0 ? (
          <div>
            <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Added Items
            </div>
            {items.map(item => (
              <div key={item.productId} className="challan-item-row">
                <div>
                  <div style={{ fontWeight: 500 }}>{item.productName}</div>
                  <div className="font-mono text-muted" style={{ fontSize: 'var(--font-size-xs)' }}>{item.sku}</div>
                </div>
                <div>
                  <div className="text-muted" style={{ fontSize: 'var(--font-size-xs)' }}>Available</div>
                  <div className={`badge ${item.availableStock >= item.quantity ? 'badge-success' : 'badge-danger'}`}>
                    {item.availableStock}
                  </div>
                </div>
                <div>
                  <div className="text-muted" style={{ fontSize: 'var(--font-size-xs)' }}>Qty</div>
                  <div style={{ fontWeight: 600 }}>{item.quantity}</div>
                </div>
                <div>
                  <button 
                    type="button" 
                    className="btn btn-ghost" 
                    style={{ padding: '0.25rem', color: 'var(--color-danger)' }}
                    onClick={() => handleRemoveItem(item.productId)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}

            <div className="challan-summary">
              <span className="challan-total-label">Total Items</span>
              <span className="challan-total-value">{totalQuantity}</span>
            </div>
          </div>
        ) : (
          <div className="empty-state" style={{ padding: '2rem 1rem' }}>
            <p>No products added yet. Select a product above.</p>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/challans')}>
          Cancel
        </button>
        <button 
          type="button" 
          className="btn btn-primary" 
          onClick={handleSubmit} 
          disabled={saving || items.length === 0 || !selectedCustomerId}
        >
          {saving ? <div className="spinner"></div> : 'Save as Draft'}
        </button>
      </div>
    </div>
  );
};

export default ChallanCreatePage;
