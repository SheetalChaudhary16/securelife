import { useEffect, useState } from 'react';
import { api } from '../api/api';
import Layout from '../components/Layout';
import './Dashboard.css';

function Dashboard() {
  const [plans, setPlans] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/plans'), api.get('/customers')])
      .then(([plansData, customersData]) => {
        setPlans(plansData);
        setCustomers(customersData);
      })
      .catch((err) => setError(err.message));
  }, []);

  return (
    <Layout title="Dashboard">
      {error && <p className="dash-error">Error: {error}</p>}
      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-label">Total Plans</span>
          <span className="stat-value">{plans.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Customers</span>
          <span className="stat-value">{customers.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Plans Available to Sell</span>
          <span className="stat-value">{plans.filter((p) => p.status === 'ACTIVE').length}</span>
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;