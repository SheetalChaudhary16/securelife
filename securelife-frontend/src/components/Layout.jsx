import { NavLink, useNavigate } from 'react-router-dom';
import './Layout.css';

function Layout({ title, children }) {
  const navigate = useNavigate();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">🛡️ SecureLife</div>
        <nav className="sidebar-nav">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/customers">Customers</NavLink>
          <NavLink to="/policies/new">Create Policy</NavLink>
          <NavLink to="/policies" end>Policy Search</NavLink>
        </nav>
        <button className="sidebar-logout" onClick={() => navigate('/')}>
          Log Out
        </button>
      </aside>
      <main className="main">
        <h1 className="page-title">{title}</h1>
        {children}
      </main>
    </div>
  );
}

export default Layout;