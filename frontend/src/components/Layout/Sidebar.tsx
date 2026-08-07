import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Package,
  FileText,
  LogOut,
  AlertTriangle,
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    {
      section: 'Main',
      items: [
        { to: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
      ],
    },
    {
      section: 'CRM',
      items: [
        { to: '/customers', icon: Users, label: 'Customers', roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
      ],
    },
    {
      section: 'Inventory',
      items: [
        { to: '/products', icon: Package, label: 'Products', roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
        { to: '/products/low-stock', icon: AlertTriangle, label: 'Low Stock', roles: ['ADMIN', 'WAREHOUSE'] },
      ],
    },
    {
      section: 'Sales',
      items: [
        { to: '/challans', icon: FileText, label: 'Sales Challans', roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
      ],
    },
  ];

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">E</div>
        <div>
          <div className="sidebar-title">Mini ERP</div>
          <div className="sidebar-subtitle">Operations Portal</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((section) => {
          const filteredItems = section.items.filter(
            (item) => user && item.roles.includes(user.role)
          );

          if (filteredItems.length === 0) return null;

          return (
            <div className="nav-section" key={section.section}>
              <div className="nav-section-title">{section.section}</div>
              {filteredItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  <item.icon />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            {user ? getInitials(user.name) : '?'}
          </div>
          <div className="user-details">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role?.toLowerCase()}</div>
          </div>
          <button className="btn btn-ghost" onClick={handleLogout} title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
