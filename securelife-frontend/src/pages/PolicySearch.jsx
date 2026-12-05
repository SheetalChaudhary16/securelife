import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/api';
import Layout from '../components/Layout';
import './Customers.css';
import './PolicySearch.css';

const inr = (n) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });

function PolicySearch() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [policyNo, setPolicyNo] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/customers').then(setCustomers).catch(() => {});
  }, []);

  const searchByNumber = async () => {
    const no = policyNo.trim().toUpperCase();
    setCustomerId('');
    if (!no) {
      setError('Enter a policy number.');
      return;
    }
    setError('');
    try {
      setResults([await api.get(`/policies/number/${no}`)]);
    } catch {
      setResults([]);
      setError('No policy found with that number.');
    }
  };

  const searchByCustomer = async (id) => {
    setCustomerId(id);
    setPolicyNo('');
    setError('');
    if (!id) {
      setResults(null);
      return;
    }
    try {
      setResults(await api.get(`/policies/customer/${id}`));
    } catch {
      setResults([]);
      setError('Could not load policies for this customer.');
    }
  };

  return (
    <Layout title="Policy Search">
      <div className="ps-bar">
        <input
          className="search-box"
          placeholder="Policy number, e.g. POL100004"
          value={policyNo}
          onChange={(e) => setPolicyNo(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && searchByNumber()}
        />
        <button className="btn-primary" onClick={searchByNumber}>
          Search
        </button>
        <span className="ps-or">or</span>
        <select className="ps-select" value={customerId} onChange={(e) => searchByCustomer(e.target.value)}>
          <option value="">Select a customer</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.customerNumber} - {c.firstName} {c.lastName}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="cust-error">{error}</p>}

      {results && (
        <div className="table-card">
          <table className="cust-table">
            <thead>
              <tr>
                <th>Policy No.</th>
                <th>Customer</th>
                <th>Plan</th>
                <th>Sum Assured</th>
                <th>Premium</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {results.map((p) => (
                <tr key={p.id} onClick={() => navigate(`/policies/${p.policyNumber}`)}>
                  <td>{p.policyNumber}</td>
                  <td>
                    {p.customer?.firstName} {p.customer?.lastName}
                  </td>
                  <td>{p.plan?.planName}</td>
                  <td>{inr(p.sumAssured)}</td>
                  <td>{inr(p.premiumAmount)}</td>
                  <td>
                    <span className={`badge badge-${p.status}`}>{p.status}</span>
                  </td>
                </tr>
              ))}
              {results.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-row">
                    No policies found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}

export default PolicySearch;