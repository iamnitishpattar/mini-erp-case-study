import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Edit2, Package, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [stockForm, setStockForm] = useState({
    movementType: 'IN',
    quantityChanged: '',
    reason: '',
  });
  const [recordingStock, setRecordingStock] = useState(false);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/products/${id}`);
      setProduct(res.data.data);
    } catch (error) {
      toast.error('Failed to load product details');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const handleStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockForm.quantityChanged || Number(stockForm.quantityChanged) <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }
    if (!stockForm.reason.trim()) {
      toast.error('Please provide a reason');
      return;
    }

    setRecordingStock(true);
    try {
      await api.post(`/products/${id}/stock`, {
        movementType: stockForm.movementType,
        quantityChanged: Number(stockForm.quantityChanged),
        reason: stockForm.reason,
      });
      toast.success('Stock updated successfully');
      setStockForm({ movementType: 'IN', quantityChanged: '', reason: '' });
      loadProduct(); // Reload to show new stock and movement
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update stock');
    } finally {
      setRecordingStock(false);
    }
  };

  const getStockBadge = (current: number, min: number) => {
    if (current <= 0) return 'badge-danger';
    if (current <= min) return 'badge-warning';
    return 'badge-success';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner spinner-lg"></div>
      </div>
    );
  }

  if (!product) return null;

  const canEdit = user && ['ADMIN', 'WAREHOUSE'].includes(user.role);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{product.name}</h1>
          <div className="page-subtitle" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span className="font-mono text-muted">{product.sku}</span>
            <span>•</span>
            <span className="badge badge-muted">{product.category}</span>
          </div>
        </div>
        {canEdit && (
          <button className="btn btn-secondary" onClick={() => navigate(`/products/${product.id}/edit`)}>
            <Edit2 size={18} /> Edit Product
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        
        {/* Product Details Card */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Product Details</h2>
          </div>
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Unit Price</span>
              <span className="detail-value font-mono">{formatCurrency(product.unitPrice)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Current Stock</span>
              <span className="detail-value">
                <span className={`badge ${getStockBadge(product.currentStock, product.minStockAlert)}`}>
                  {product.currentStock} units
                </span>
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Min Stock Alert</span>
              <span className="detail-value">{product.minStockAlert} units</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Warehouse Location</span>
              <span className="detail-value">{product.location || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Created At</span>
              <span className="detail-value text-muted">
                {new Date(product.createdAt).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Stock Adjustment Form */}
        {canEdit && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Package size={20} /> Record Stock Movement
              </h2>
            </div>
            
            <form onSubmit={handleStockSubmit}>
              <div className="form-group">
                <label className="form-label">Movement Type</label>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="movementType" 
                      value="IN"
                      checked={stockForm.movementType === 'IN'}
                      onChange={(e) => setStockForm({...stockForm, movementType: e.target.value})}
                    />
                    <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <ArrowUpRight size={14} /> Stock IN
                    </span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="movementType" 
                      value="OUT"
                      checked={stockForm.movementType === 'OUT'}
                      onChange={(e) => setStockForm({...stockForm, movementType: e.target.value})}
                    />
                    <span className="badge badge-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <ArrowDownRight size={14} /> Stock OUT
                    </span>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Quantity</label>
                <input
                  type="number"
                  min="1"
                  className="form-input"
                  placeholder="Enter quantity"
                  value={stockForm.quantityChanged}
                  onChange={(e) => setStockForm({...stockForm, quantityChanged: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Reason</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Purchase Order, Damage, Adjustment"
                  value={stockForm.reason}
                  onChange={(e) => setStockForm({...stockForm, reason: e.target.value})}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={recordingStock}>
                  {recordingStock ? <div className="spinner"></div> : 'Record Movement'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Stock Movement History */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Stock Movements</h2>
        </div>

        {product.stockMovements && product.stockMovements.length > 0 ? (
          <div className="table-container" style={{ border: 'none' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Reason</th>
                  <th>Recorded By</th>
                </tr>
              </thead>
              <tbody>
                {product.stockMovements.map((movement: any) => (
                  <tr key={movement.id}>
                    <td className="text-muted">
                      {new Date(movement.createdAt).toLocaleString()}
                    </td>
                    <td>
                      {movement.movementType === 'IN' ? (
                        <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', width: 'fit-content', gap: '0.25rem' }}>
                          <ArrowUpRight size={12} /> IN
                        </span>
                      ) : (
                        <span className="badge badge-danger" style={{ display: 'flex', alignItems: 'center', width: 'fit-content', gap: '0.25rem' }}>
                          <ArrowDownRight size={12} /> OUT
                        </span>
                      )}
                    </td>
                    <td className="font-mono">
                      {movement.movementType === 'IN' ? '+' : '-'}{movement.quantityChanged}
                    </td>
                    <td>{movement.reason}</td>
                    <td className="text-muted">{movement.createdBy.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state" style={{ padding: '2rem' }}>
            <p>No stock movements recorded yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
