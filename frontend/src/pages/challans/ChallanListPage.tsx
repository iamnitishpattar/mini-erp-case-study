import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Search, Plus, FileText } from 'lucide-react';

const ChallanListPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [challans, setChallans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);

  useEffect(() => {
    loadChallans();
  }, [page, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      loadChallans();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadChallans = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '10');
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);

      const res = await api.get(`/challans?${params}`);
      setChallans(res.data.data || []);
      setPagination(res.data.pagination || null);
    } catch (error) {
      console.error('Failed to load challans:', error);
    } finally {
      setLoading(false);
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

  const canCreate = user && ['ADMIN', 'SALES'].includes(user.role);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales Challans</h1>
          <p className="page-subtitle">Manage drafts and confirmed challans</p>
        </div>
        {canCreate && (
          <button className="btn btn-primary" onClick={() => navigate('/challans/new')}>
            <Plus size={18} />
            Create Challan
          </button>
        )}
      </div>

      <div className="toolbar">
        <div className="search-input-wrapper">
          <Search />
          <input
            className="search-input"
            placeholder="Search by challan number or customer name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner spinner-lg"></div>
        </div>
      ) : challans.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <FileText />
            <p>No sales challans found</p>
            {canCreate && (
              <button className="btn btn-primary" onClick={() => navigate('/challans/new')}>
                <Plus size={18} /> Create Your First Challan
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Challan #</th>
                  <th>Customer</th>
                  <th>Total Qty</th>
                  <th>Status</th>
                  <th>Created By</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {challans.map((challan: any) => (
                  <tr
                    key={challan.id}
                    className="clickable"
                    onClick={() => navigate(`/challans/${challan.id}`)}
                  >
                    <td className="font-mono" style={{ fontWeight: 600 }}>{challan.challanNumber}</td>
                    <td>
                      <div>{challan.customer?.name}</div>
                      {challan.customer?.businessName && (
                        <div className="text-muted" style={{ fontSize: 'var(--font-size-xs)' }}>
                          {challan.customer.businessName}
                        </div>
                      )}
                    </td>
                    <td>{challan.totalQuantity}</td>
                    <td>
                      <span className={`badge ${getStatusBadge(challan.status)}`}>
                        {challan.status}
                      </span>
                    </td>
                    <td className="text-muted">{challan.createdBy?.name}</td>
                    <td className="text-muted">
                      {new Date(challan.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="pagination">
              <span>
                Showing {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                {pagination.total}
              </span>
              <div className="pagination-buttons">
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ChallanListPage;
