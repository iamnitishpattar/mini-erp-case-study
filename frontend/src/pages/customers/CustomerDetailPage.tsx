import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Edit2, MessageSquare, Package } from 'lucide-react';

const CustomerDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  useEffect(() => {
    loadCustomer();
  }, [id]);

  const loadCustomer = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/customers/${id}`);
      setCustomer(res.data.data);
    } catch (error) {
      toast.error('Failed to load customer details');
      navigate('/customers');
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    
    setAddingNote(true);
    try {
      await api.post(`/customers/${id}/notes`, { note: noteText });
      toast.success('Note added successfully');
      setNoteText('');
      loadCustomer(); // Reload to show new note
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add note');
    } finally {
      setAddingNote(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      LEAD: 'badge-warning',
      ACTIVE: 'badge-success',
      INACTIVE: 'badge-muted',
    };
    return map[status] || 'badge-muted';
  };

  const getTypeBadge = (type: string) => {
    const map: Record<string, string> = {
      RETAIL: 'badge-info',
      WHOLESALE: 'badge-accent',
      DISTRIBUTOR: 'badge-success',
    };
    return map[type] || 'badge-muted';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner spinner-lg"></div>
      </div>
    );
  }

  if (!customer) return null;

  const canEdit = user && ['ADMIN', 'SALES'].includes(user.role);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{customer.name}</h1>
          <div className="page-subtitle" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span>{customer.mobile}</span>
            <span>•</span>
            <span className={`badge ${getTypeBadge(customer.customerType)}`}>
              {customer.customerType}
            </span>
            <span className={`badge ${getStatusBadge(customer.status)}`}>
              {customer.status}
            </span>
          </div>
        </div>
        {canEdit && (
          <button className="btn btn-secondary" onClick={() => navigate(`/customers/${customer.id}/edit`)}>
            <Edit2 size={18} /> Edit Customer
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        
        {/* Customer Details Card */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Customer Details</h2>
          </div>
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Business Name</span>
              <span className="detail-value">{customer.businessName || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Email Address</span>
              <span className="detail-value">{customer.email || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">GST Number</span>
              <span className="detail-value font-mono">{customer.gstNumber || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Follow-Up Date</span>
              <span className="detail-value">
                {customer.followUpDate ? new Date(customer.followUpDate).toLocaleDateString() : '—'}
              </span>
            </div>
            <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
              <span className="detail-label">Address</span>
              <span className="detail-value">{customer.address || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Created At</span>
              <span className="detail-value text-muted">
                {new Date(customer.createdAt).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Recent Challans Card */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Package size={20} /> Recent Challans
            </h2>
          </div>
          
          {customer.challans && customer.challans.length > 0 ? (
            <div className="notes-list">
              {customer.challans.map((challan: any) => (
                <div 
                  key={challan.id} 
                  className="note-item clickable"
                  onClick={() => navigate(`/challans/${challan.id}`)}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div>
                    <div className="font-mono" style={{ fontWeight: 600 }}>{challan.challanNumber}</div>
                    <div className="text-muted" style={{ fontSize: 'var(--font-size-xs)' }}>
                      {new Date(challan.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div>Qty: {challan.totalQuantity}</div>
                    <span className="badge badge-muted" style={{ fontSize: '10px' }}>{challan.status}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <p>No challans for this customer</p>
            </div>
          )}
        </div>
      </div>

      {/* Follow-up Notes Section */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquare size={20} /> Follow-Up Notes
          </h2>
        </div>

        {canEdit && (
          <form onSubmit={handleAddNote} style={{ marginBottom: '2rem' }}>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <textarea
                className="form-textarea"
                placeholder="Add a new follow-up note..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                rows={3}
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={addingNote || !noteText.trim()}>
                {addingNote ? <div className="spinner"></div> : 'Add Note'}
              </button>
            </div>
          </form>
        )}

        <div className="notes-list">
          {customer.followUpNotes && customer.followUpNotes.length > 0 ? (
            customer.followUpNotes.map((note: any) => (
              <div key={note.id} className="note-item">
                <div className="note-header">
                  <span className="note-author">{note.createdBy.name}</span>
                  <span className="note-date">{new Date(note.createdAt).toLocaleString()}</span>
                </div>
                <div className="note-content">{note.note}</div>
              </div>
            ))
          ) : (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <p>No follow-up notes recorded yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerDetailPage;
