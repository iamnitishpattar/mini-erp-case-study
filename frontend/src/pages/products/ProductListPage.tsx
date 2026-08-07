import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Search, Plus, Package } from 'lucide-react';

const ProductListPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isLowStockView = location.pathname.includes('/low-stock');
  
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [page, categoryFilter, isLowStockView]);

  useEffect(() => {
    if (!isLowStockView) {
      const timer = setTimeout(() => {
        setPage(1);
        loadProducts();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [search]);

  const loadCategories = async () => {
    try {
      const res = await api.get('/products/categories');
      setCategories(res.data.data || []);
    } catch (error) {
      console.error('Failed to load categories');
    }
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      
      if (isLowStockView) {
        const res = await api.get('/products/low-stock');
        setProducts(res.data.data || []);
        setPagination(null); // No pagination for low stock view currently
      } else {
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('limit', '10');
        if (search) params.set('search', search);
        if (categoryFilter) params.set('category', categoryFilter);

        const res = await api.get(`/products?${params}`);
        setProducts(res.data.data || []);
        setPagination(res.data.pagination || null);
      }
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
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

  const canCreate = user && ['ADMIN', 'WAREHOUSE'].includes(user.role);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isLowStockView ? 'Low Stock Alerts' : 'Products & Inventory'}</h1>
          <p className="page-subtitle">
            {isLowStockView ? 'Products that need to be restocked' : 'Manage your product catalog and stock levels'}
          </p>
        </div>
        {canCreate && !isLowStockView && (
          <button className="btn btn-primary" onClick={() => navigate('/products/new')}>
            <Plus size={18} />
            Add Product
          </button>
        )}
      </div>

      {!isLowStockView && (
        <div className="toolbar">
          <div className="search-input-wrapper">
            <Search />
            <input
              className="search-input"
              placeholder="Search by name, SKU, or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="loading-container">
          <div className="spinner spinner-lg"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Package />
            <p>{isLowStockView ? 'No products are low on stock!' : 'No products found'}</p>
            {canCreate && !isLowStockView && (
              <button className="btn btn-primary" onClick={() => navigate('/products/new')}>
                <Plus size={18} /> Add Your First Product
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
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Unit Price</th>
                  <th>Current Stock</th>
                  <th>Location</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product: any) => (
                  <tr
                    key={product.id}
                    className="clickable"
                    onClick={() => navigate(`/products/${product.id}`)}
                  >
                    <td style={{ fontWeight: 500 }}>{product.name}</td>
                    <td className="font-mono text-muted">{product.sku}</td>
                    <td>
                      <span className="badge badge-muted">{product.category}</span>
                    </td>
                    <td className="font-mono">{formatCurrency(product.unitPrice)}</td>
                    <td>
                      <span className={`badge ${getStockBadge(product.currentStock, product.minStockAlert)}`}>
                        {product.currentStock}
                      </span>
                      {product.currentStock <= product.minStockAlert && (
                        <span className="text-muted" style={{ fontSize: '10px', marginLeft: '8px' }}>
                          (Min: {product.minStockAlert})
                        </span>
                      )}
                    </td>
                    <td className="text-muted">{product.location || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!isLowStockView && pagination && pagination.totalPages > 1 && (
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

export default ProductListPage;
