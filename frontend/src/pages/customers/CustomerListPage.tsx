import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Search, Plus, Users } from 'lucide-react';

const CustomerListPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);

  useEffect(() => {
    loadCustomers();
  }, [page, statusFilter, typeFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      loadCustomers();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '10');
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      if (typeFilter) params.set('customerType', typeFilter);

      const res = await api.get(`/customers?${params}`);
      setCustomers(res.data.data || []);
      setPagination(res.data.pagination || null);
    } catch (error) {
      console.error('Failed to load customers:', error);
    } finally {
      setLoading(false);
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

  const canCreate = user && ['ADMIN', 'SALES'].includes(user.role);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-subtitle">Manage your customer relationships</p>
        </div>
        {canCreate && (
          <button className="btn btn-primary" onClick={() => navigate('/customers/new')}>
            <Plus size={18} />
            Add Customer
          </button>
        )}
      </div>

      <div className="toolbar">
        <div className="search-input-wrapper">
          <Search />
          <input
            className="search-input"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Status</option>
          <option value="LEAD">Lead</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
        <select
          className="filter-select"
          value={typeFilter}
          onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Types</option>
          <option value="RETAIL">Retail</option>
          <option value="WHOLESALE">Wholesale</option>
          <option value="DISTRIBUTOR">Distributor</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner spinner-lg"></div>
        </div>
      ) : customers.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Users />
            <p>No customers found</p>
            {canCreate && (
              <button className="btn btn-primary" onClick={() => navigate('/customers/new')}>
                <Plus size={18} /> Add Your First Customer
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
                  <th>Name</th>
                  <th>Business</th>
                  <th>Mobile</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Follow-Up</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer: any) => (
                  <tr
                    key={customer.id}
                    className="clickable"
                    onClick={() => navigate(`/customers/${customer.id}`)}
                  >
                    <td style={{ fontWeight: 500 }}>{customer.name}</td>
                    <td className="text-muted">{customer.businessName || '—'}</td>
                    <td className="font-mono">{customer.mobile}</td>
                    <td>
                      <span className={`badge ${getTypeBadge(customer.customerType)}`}>
                        {customer.customerType}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadge(customer.status)}`}>
                        {customer.status}
                      </span>
                    </td>
                    <td className="text-muted">
                      {customer.followUpDate
                        ? new Date(customer.followUpDate).toLocaleDateString()
                        : '—'}
                    </td>
                    <td>{customer._count?.followUpNotes || 0}</td>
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

export default CustomerListPage;
