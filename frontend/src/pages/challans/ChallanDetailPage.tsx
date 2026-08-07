import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Check, X, FileText, AlertTriangle } from 'lucide-react';

const ChallanDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [challan, setChallan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [stockErrors, setStockErrors] = useState<any[]>([]);

  useEffect(() => {
    loadChallan();
  }, [id]);

  const loadChallan = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/challans/${id}`);
      setChallan(res.data.data);
      setStockErrors([]); // Clear errors on reload
    } catch (error) {
      toast.error('Failed to load challan details');
      navigate('/challans');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!window.confirm('Are you sure you want to confirm this challan? This will permanently reduce product stock.')) {
      return;
    }

    setActionLoading(true);
    setStockErrors([]);

    try {
      await api.put(`/challans/${id}/confirm`);
      toast.success('Challan confirmed and stock updated');
      loadChallan();
    } catch (error: any) {
      if (error.response?.data?.errors) {
        setStockErrors(error.response.data.errors);
        toast.error('Insufficient stock for some products');
      } else {
        toast.error(error.response?.data?.message || 'Failed to confirm challan');
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this challan?')) {
      return;
    }

    setActionLoading(true);

    try {
      await api.put(`/challans/${id}/cancel`);
      toast.success('Challan cancelled');
      loadChallan();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to cancel challan');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      DRAFT: 'badge-info',
      CONFIRMED: 'badge-success',
      CANCELLED: 'badge-danger',
    };
    return map[status] || 'badge-muted';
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

  if (!challan) return null;

  const isDraft = challan.status === 'DRAFT';
  const canConfirm = isDraft && user && ['ADMIN', 'SALES'].includes(user.role);
  const canCancel = isDraft && user && user.role === 'ADMIN';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Challan {challan.challanNumber}</h1>
          <div className="page-subtitle" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span className={`badge ${getStatusBadge(challan.status)}`}>
              {challan.status}
            </span>
            <span>•</span>
            <span>Created by {challan.createdBy.name}</span>
            <span>•</span>
            <span>{new Date(challan.createdAt).toLocaleString()}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {canCancel && (
            <button className="btn btn-secondary" onClick={handleCancel} disabled={actionLoading}>
              <X size={18} /> Cancel Challan
            </button>
          )}
          {canConfirm && (
            <button className="btn btn-primary" onClick={handleConfirm} disabled={actionLoading}>
              {actionLoading ? <div className="spinner"></div> : <><Check size={18} /> Confirm Challan</>}
            </button>
          )}
        </div>
      </div>

      {stockErrors.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', borderColor: 'var(--color-warning)', background: 'var(--color-warning-soft)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-warning)', marginBottom: '1rem', fontWeight: 600 }}>
            <AlertTriangle size={20} /> Stock Validation Failed
          </div>
          <ul style={{ paddingLeft: '1.5rem', color: 'var(--color-text-primary)' }}>
            {stockErrors.map((err, idx) => (
              <li key={idx} style={{ marginBottom: '0.5rem' }}>
                <strong>{err.productName}</strong>: Requested {err.requested}, but only {err.available} available.
              </li>
            ))}
          </ul>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Customer Information</h2>
          </div>
          <div className="detail-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="detail-item">
              <span className="detail-label">Name</span>
              <span className="detail-value">{challan.customer.name}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Business Name</span>
              <span className="detail-value">{challan.customer.businessName || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Mobile</span>
              <span className="detail-value font-mono">{challan.customer.mobile}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Challan Summary</h2>
          </div>
          <div className="detail-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="detail-item">
              <span className="detail-label">Total Quantity</span>
              <span className="detail-value" style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700, color: 'var(--color-accent)' }}>
                {challan.totalQuantity} items
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Last Updated</span>
              <span className="detail-value text-muted">
                {new Date(challan.updatedAt).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={20} /> Products List
          </h2>
        </div>

        <div className="table-container" style={{ border: 'none' }}>
          <table className="table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product Name</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                {isDraft && <th>Current Stock</th>}
              </tr>
            </thead>
            <tbody>
              {challan.items.map((item: any) => (
                <tr key={item.id}>
                  <td className="font-mono text-muted">{item.snapshotSku}</td>
                  <td style={{ fontWeight: 500 }}>{item.snapshotName}</td>
                  <td className="font-mono">{formatCurrency(item.snapshotPrice)}</td>
                  <td style={{ fontWeight: 700 }}>{item.quantity}</td>
                  {isDraft && (
                    <td>
                      <span className={`badge ${item.product.currentStock >= item.quantity ? 'badge-success' : 'badge-danger'}`}>
                        {item.product.currentStock}
                      </span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ChallanDetailPage;
