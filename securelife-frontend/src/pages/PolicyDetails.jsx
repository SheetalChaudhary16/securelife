import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/api';
import Layout from '../components/Layout';
import './Customers.css';
import './PolicySearch.css';
import './PolicyDetails.css';

const TABS = ['Overview', 'Payments', 'Nominee', 'Transactions'];
const inr = (n) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const when = (d) => (d ? new Date(d).toLocaleString('en-IN') : '-');

function PolicyDetails() {
  const { policyNumber } = useParams();
  const [policy, setPolicy] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [nominees, setNominees] = useState([]);
  const [tab, setTab] = useState('Overview');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/policies/number/${policyNumber}`)
      .then(async (p) => {
        setPolicy(p);
        const [t, pay, nom] = await Promise.all([
          api.get(`/policies/${p.id}/transactions`),
          api.get(`/policies/${p.id}/payments`),
          api.get(`/policies/${p.id}/nominees`),
        ]);
        setTransactions([...t].reverse());
        setPayments([...pay].reverse());
        setNominees(nom);
      })
      .catch(() => setError('Could not load this policy.'));
  }, [policyNumber]);

  if (error) {
    return (
      <Layout title="Policy Details">
        <p className="cust-error">{error}</p>
        <Link to="/policies">Back to Policy Search</Link>
      </Layout>
    );
  }
  if (!policy) {
    return (
      <Layout title="Policy Details">
        <p>Loading...</p>
      </Layout>
    );
  }

  const nomineeTotal = nominees.reduce((s, n) => s + Number(n.percentage || 0), 0);

  return (
    <Layout title={`Policy ${policy.policyNumber}`}>
      <p>
        <Link to="/policies">← Back to Policy Search</Link>
      </p>
      <p>
        Status: <span className={`badge badge-${policy.status}`}>{policy.status}</span>
      </p>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      <div className="form-card">
        {tab === 'Overview' && (
          <table className="summary-table">
            <tbody>
              <tr><td>Customer</td><td>{policy.customer?.firstName} {policy.customer?.lastName} ({policy.customer?.customerNumber})</td></tr>
              <tr><td>Plan</td><td>{policy.plan?.planName} ({policy.plan?.planCode})</td></tr>
              <tr><td>Sum Assured</td><td>{inr(policy.sumAssured)}</td></tr>
              <tr><td>Premium</td><td>{inr(policy.premiumAmount)}</td></tr>
              <tr><td>Payment Frequency</td><td>{policy.paymentFrequency}</td></tr>
              <tr><td>Premium Paying Term</td><td>{policy.ppt} years</td></tr>
              <tr><td>Policy Term</td><td>{policy.pt} years</td></tr>
              <tr><td>Created</td><td>{when(policy.createdAt)}</td></tr>
            </tbody>
          </table>
        )}

        {tab === 'Payments' && (
          <table className="cust-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Reference</th>
                <th>Method</th>
                <th>Amount Due</th>
                <th>Amount Paid</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} style={{ cursor: 'default' }}>
                  <td>{when(p.paymentDate)}</td>
                  <td>{p.transactionReference}</td>
                  <td>{p.paymentMethod}</td>
                  <td>{inr(p.amountDue)}</td>
                  <td>{inr(p.amountPaid)}</td>
                  <td>
                    <span className={`badge badge-${p.status}`}>{p.status}</span>
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-row">No payments yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {tab === 'Nominee' && (
          <>
            <table className="cust-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Relationship</th>
                  <th>Date of Birth</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {nominees.map((n) => (
                  <tr key={n.id} style={{ cursor: 'default' }}>
                    <td>{n.name}</td>
                    <td>{n.relationship}</td>
                    <td>{n.dateOfBirth}</td>
                    <td>{n.percentage}%</td>
                  </tr>
                ))}
                {nominees.length === 0 && (
                  <tr>
                    <td colSpan="4" className="empty-row">No nominees.</td>
                  </tr>
                )}
              </tbody>
            </table>
            {nominees.length > 0 && <p className="pct-note">Total share: {nomineeTotal}%</p>}
          </>
        )}

        {tab === 'Transactions' && (
          <table className="cust-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} style={{ cursor: 'default' }}>
                  <td>{when(t.createdAt)}</td>
                  <td>{t.transactionType}</td>
                  <td>{t.description}</td>
                  <td>
                    <span className={`badge badge-${t.status}`}>{t.status}</span>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan="4" className="empty-row">No transactions yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}

export default PolicyDetails;