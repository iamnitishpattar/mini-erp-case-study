import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Users, Package, FileText, AlertTriangle } from 'lucide-react';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalProducts: 0,
    totalChallans: 0,
    lowStockCount: 0,
  });
  const [recentChallans, setRecentChallans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [customersRes, productsRes, challansRes, lowStockRes] = await Promise.all([
        api.get('/customers?limit=1'),
        api.get('/products?limit=1'),
        api.get('/challans?limit=5'),
        api.get('/products/low-stock'),
      ]);

      setStats({
        totalCustomers: customersRes.data.pagination?.total || 0,
        totalProducts: productsRes.data.pagination?.total || 0,
        totalChallans: challansRes.data.pagination?.total || 0,
        lowStockCount: lowStockRes.data.data?.length || 0,
      });

      setRecentChallans(challansRes.data.data || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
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
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name}</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card clickable" onClick={() => navigate('/customers')}>
          <div className="stat-icon accent">
            <Users size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.totalCustomers}</div>
            <div className="stat-label">Total Customers</div>
          </div>
        </div>

        <div className="stat-card clickable" onClick={() => navigate('/products')}>
          <div className="stat-icon success">
            <Package size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.totalProducts}</div>
            <div className="stat-label">Total Products</div>
          </div>
        </div>

        <div className="stat-card clickable" onClick={() => navigate('/challans')}>
          <div className="stat-icon info">
            <FileText size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.totalChallans}</div>
            <div className="stat-label">Sales Challans</div>
          </div>
        </div>

        <div className="stat-card clickable" onClick={() => navigate('/products/low-stock')}>
          <div className="stat-icon warning">
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.lowStockCount}</div>
            <div className="stat-label">Low Stock Alerts</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Challans</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/challans')}>
            View All
          </button>
        </div>
        {recentChallans.length > 0 ? (
          <div className="table-container" style={{ border: 'none' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Challan #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Qty</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentChallans.map((challan: any) => (
                  <tr
                    key={challan.id}
                    className="clickable"
                    onClick={() => navigate(`/challans/${challan.id}`)}
                  >
                    <td className="font-mono">{challan.challanNumber}</td>
                    <td>{challan.customer?.name}</td>
                    <td>{challan._count?.items || 0}</td>
                    <td>{challan.totalQuantity}</td>
                    <td>
                      <span className={`badge ${getStatusBadge(challan.status)}`}>
                        {challan.status}
                      </span>
                    </td>
                    <td className="text-muted">
                      {new Date(challan.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <FileText />
            <p>No challans yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
