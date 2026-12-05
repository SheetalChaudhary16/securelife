import { useEffect, useState } from 'react';
import { api } from '../api/api';
import Layout from '../components/Layout';
import './Customers.css';
import './CreatePolicy.css';

const STEPS = ['Customer', 'Plan & Coverage', 'Policy Details', 'Nominee', 'Premium & Review'];
const FREQUENCIES = [
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'QUARTERLY', label: 'Quarterly' },
  { value: 'HALF_YEARLY', label: 'Half-yearly' },
  { value: 'YEARLY', label: 'Yearly' },
];
const EMPTY_NOMINEE = { name: '', relationship: '', dateOfBirth: '', percentage: '' };

const inr = (n) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });

function getAge(dob) {
  const b = new Date(dob);
  const t = new Date();
  let age = t.getFullYear() - b.getFullYear();
  const m = t.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) age--;
  return age;
}

function errorText(err) {
  try {
    return JSON.parse(err.message).message || err.message;
  } catch {
    return err.message;
  }
}

function CreatePolicy() {
  const [step, setStep] = useState(0);
  const [customers, setCustomers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [coverages, setCoverages] = useState([]);
  const [termOptions, setTermOptions] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [planId, setPlanId] = useState('');
  const [selectedCoverageIds, setSelectedCoverageIds] = useState([]);
  const [sumAssured, setSumAssured] = useState('');
  const [termKey, setTermKey] = useState('');
  const [frequency, setFrequency] = useState('');
  const [nominees, setNominees] = useState([{ ...EMPTY_NOMINEE }]);
  const [premium, setPremium] = useState(null);
  const [created, setCreated] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [payResult, setPayResult] = useState(null);
  const [payError, setPayError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/customers'), api.get('/plans')])
      .then(([c, p]) => {
        setCustomers(c);
        setPlans(p.filter((x) => x.status === 'ACTIVE'));
      })
      .catch((e) => setError(errorText(e)));
  }, []);

  useEffect(() => {
    if (!planId) return;
    Promise.all([
      api.get(`/plans/${planId}/coverages`),
      api.get(`/plans/${planId}/term-options`),
    ])
      .then(([c, t]) => {
        setCoverages(c);
        setTermOptions(t);
      })
      .catch((e) => setError(errorText(e)));
  }, [planId]);

  const customer = customers.find((c) => c.id === Number(customerId));
  const plan = plans.find((p) => p.id === Number(planId));
  const age = customer ? getAge(customer.dateOfBirth) : null;
  const totalPct = nominees.reduce((s, n) => s + (Number(n.percentage) || 0), 0);

  const handlePlanChange = (value) => {
    setPlanId(value);
    setSelectedCoverageIds([]);
    setTermKey('');
    setCoverages([]);
    setTermOptions([]);
  };

  const toggleCoverage = (id) =>
    setSelectedCoverageIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const updateNominee = (i, field, value) =>
    setNominees((prev) => prev.map((n, idx) => (idx === i ? { ...n, [field]: value } : n)));

  const validate = () => {
    if (step === 0 && !customerId) return 'Please select a customer.';
    if (step === 1) {
      if (!plan) return 'Please select a plan.';
      if (age < plan.minEntryAge || age > plan.maxEntryAge)
        return `Customer age (${age}) is outside this plan's entry age range (${plan.minEntryAge}-${plan.maxEntryAge}).`;
    }
    if (step === 2) {
      if (!(Number(sumAssured) > 0)) return 'Enter a valid sum assured.';
      if (!termKey) return 'Select a premium paying term and policy term.';
      if (!frequency) return 'Select a payment frequency.';
    }
    if (step === 3) {
      if (
        nominees.some(
          (n) => !n.name.trim() || !n.relationship.trim() || !n.dateOfBirth || !(Number(n.percentage) > 0)
        )
      )
        return 'Fill in all nominee fields.';
      if (Math.abs(totalPct - 100) > 0.001)
        return `Nominee percentages must total 100 (currently ${totalPct}).`;
    }
    return '';
  };

  const baseBody = () => {
    const [ppt, pt] = termKey.split('-').map(Number);
    return {
      planId: Number(planId),
      age,
      sumAssured: Number(sumAssured),
      ppt,
      pt,
      paymentFrequency: frequency,
      coverageIds: selectedCoverageIds,
    };
  };

  const next = async () => {
    const msg = validate();
    setError(msg);
    if (msg) return;
    if (step === 3) {
      setBusy(true);
      try {
        setPremium(await api.post('/policies/calculate-premium', baseBody()));
        setStep(4);
      } catch (e) {
        setError(errorText(e));
      } finally {
        setBusy(false);
      }
    } else {
      setStep(step + 1);
    }
  };

  const back = () => {
    setError('');
    setStep(step - 1);
  };

  const createPolicy = async () => {
    setBusy(true);
    setError('');
    try {
      const body = {
        ...baseBody(),
        customerId: Number(customerId),
        nominees: nominees.map((n) => ({
          name: n.name.trim(),
          relationship: n.relationship.trim(),
          dateOfBirth: n.dateOfBirth,
          percentage: Number(n.percentage),
        })),
      };
      setCreated(await api.post('/policies', body));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

const payNow = async () => {
  setBusy(true);
  setPayError('');
  try {
    const amount = payAmount !== '' ? payAmount : premium.totalPremium;
    const payment = await api.post('/payments', {
      policyId: created.id,
      amountPaid: Number(amount),
      paymentMethod: payMethod,
    });
    const policy = await api.get(`/policies/number/${created.policyNumber}`);
    setPayResult({ payment, policy });
  } catch (e) {
    setPayError(errorText(e));
  } finally {
    setBusy(false);
  }
};

if (created) {
  return (
    <Layout title="Create Policy">
      <div className="form-card cp-card">
        <h3>Policy created successfully</h3>
        <p>
          Policy number: <strong>{created.policyNumber}</strong>
        </p>
        <p>
          Premium due: <strong>{inr(premium.totalPremium)}</strong>
        </p>

        <h3 style={{ marginTop: 24 }}>Make payment</h3>
        <label>
          Amount (₹)
          <input
            type="number"
            value={payAmount !== '' ? payAmount : premium.totalPremium}
            onChange={(e) => setPayAmount(e.target.value)}
          />
        </label>
        <label>
          Payment method
          <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
            <option value="UPI">UPI</option>
            <option value="CARD">Card</option>
            <option value="NET_BANKING">Net Banking</option>
          </select>
        </label>
        <button className="btn-primary" onClick={payNow} disabled={busy}>
          {busy ? 'Processing...' : 'Pay Now'}
        </button>

        {payError && <p className="step-error">{payError}</p>}
        {payResult && (
          <div className="pay-result">
            <p>
              Payment status:{' '}
              <strong>
                {String(payResult.payment.status ?? payResult.payment.paymentStatus ?? '')}
              </strong>
            </p>
            <p>
              Policy status: <strong>{String(payResult.policy.status ?? '')}</strong>
            </p>
          </div>
        )}

        <div style={{ marginTop: 24 }}>
          <button className="btn-secondary" onClick={() => window.location.reload()}>
            Create another policy
          </button>
        </div>
      </div>
    </Layout>
  );
}

  const chosenCoverages = coverages
    .filter((pc) => pc.mandatory || selectedCoverageIds.includes(pc.coverage.id))
    .map((pc) => pc.coverage.coverageName)
    .join(', ');

  return (
    <Layout title="Create Policy">
      <div className="stepper">
        {STEPS.map((s, i) => (
          <span key={s} className={`step ${i === step ? 'active' : i < step ? 'done' : ''}`}>
            {i + 1}. {s}
          </span>
        ))}
      </div>

      <div className="form-card cp-card">
        {step === 0 && (
          <>
            <h3>Select customer</h3>
            <label>
              Customer
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">Select a customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.customerNumber} - {c.firstName} {c.lastName}
                  </option>
                ))}
              </select>
            </label>
            {customer && <p className="pct-note">Age: {age} years</p>}
          </>
        )}

        {step === 1 && (
          <>
            <h3>Select plan & coverages</h3>
            <label>
              Plan
              <select value={planId} onChange={(e) => handlePlanChange(e.target.value)}>
                <option value="">Select a plan</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.planCode} - {p.planName}
                  </option>
                ))}
              </select>
            </label>
            {plan && (
              <p className="pct-note">
                {plan.description}. Entry age {plan.minEntryAge}-{plan.maxEntryAge}.
              </p>
            )}
            {coverages.map((pc) => (
              <div className="cov-row" key={pc.id}>
                <input
                  type="checkbox"
                  checked={pc.mandatory || selectedCoverageIds.includes(pc.coverage.id)}
                  disabled={pc.mandatory}
                  onChange={() => toggleCoverage(pc.coverage.id)}
                />
                <div className="cov-info">
                  <div>
                    {pc.coverage.coverageName} {pc.mandatory && <em>(included)</em>}
                  </div>
                  <div className="cov-desc">{pc.coverage.description}</div>
                </div>
                <div className="cov-cost">
                  {pc.mandatory ? 'Included' : `+ ${inr(pc.additionalCost)}`}
                </div>
              </div>
            ))}
          </>
        )}

        {step === 2 && (
          <>
            <h3>Policy details</h3>
            <label>
              Sum Assured (₹)
              <input
                type="number"
                min="1"
                value={sumAssured}
                onChange={(e) => setSumAssured(e.target.value)}
              />
            </label>
            <label>
              Premium Paying Term / Policy Term
              <select value={termKey} onChange={(e) => setTermKey(e.target.value)}>
                <option value="">Select term</option>
                {termOptions.map((t) => (
                  <option key={t.id} value={`${t.ppt}-${t.pt}`}>
                    Pay for {t.ppt} years, cover for {t.pt} years
                  </option>
                ))}
              </select>
            </label>
            <label>
              Payment Frequency
              <select value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                <option value="">Select frequency</option>
                {FREQUENCIES.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}

        {step === 3 && (
          <>
            <h3>Nominees</h3>
            {nominees.map((n, i) => (
              <div className="nominee-row" key={i}>
                <input placeholder="Name" value={n.name} onChange={(e) => updateNominee(i, 'name', e.target.value)} />
                <input placeholder="Relationship" value={n.relationship} onChange={(e) => updateNominee(i, 'relationship', e.target.value)} />
                <input type="date" value={n.dateOfBirth} onChange={(e) => updateNominee(i, 'dateOfBirth', e.target.value)} />
                <input type="number" placeholder="%" value={n.percentage} onChange={(e) => updateNominee(i, 'percentage', e.target.value)} />
                {nominees.length > 1 && (
                  <button className="btn-secondary" onClick={() => setNominees(nominees.filter((_, idx) => idx !== i))}>
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button className="btn-secondary" onClick={() => setNominees([...nominees, { ...EMPTY_NOMINEE }])}>
              + Add nominee
            </button>
            <p className="pct-note">Total: {totalPct}% (must be 100)</p>
          </>
        )}

        {step === 4 && premium && (
          <>
            <h3>Premium & review</h3>
            <table className="summary-table">
              <tbody>
                <tr><td>Customer</td><td>{customer.firstName} {customer.lastName} ({customer.customerNumber})</td></tr>
                <tr><td>Plan</td><td>{plan.planName}</td></tr>
                <tr><td>Coverages</td><td>{chosenCoverages}</td></tr>
                <tr><td>Sum Assured</td><td>{inr(sumAssured)}</td></tr>
                <tr><td>Term</td><td>Pay {termKey.split('-')[0]} yrs / Cover {termKey.split('-')[1]} yrs</td></tr>
                <tr><td>Frequency</td><td>{FREQUENCIES.find((f) => f.value === frequency).label}</td></tr>
                <tr><td>Nominees</td><td>{nominees.length}</td></tr>
                <tr><td>Base premium</td><td>{inr(premium.basePremium)}</td></tr>
                <tr><td>Coverage premium</td><td>{inr(premium.coveragePremium)}</td></tr>
                <tr><td>Frequency adjustment</td><td>{inr(premium.frequencyAdjustment)}</td></tr>
                <tr className="total"><td>Total premium</td><td>{inr(premium.totalPremium)}</td></tr>
              </tbody>
            </table>
          </>
        )}

        {error && <p className="step-error">{error}</p>}

        <div className="cp-actions">
          <button className="btn-secondary" onClick={back} disabled={step === 0 || busy}>
            Back
          </button>
          {step < 4 ? (
            <button className="btn-primary" onClick={next} disabled={busy}>
              {busy ? 'Calculating...' : step === 3 ? 'Calculate Premium' : 'Next'}
            </button>
          ) : (
            <button className="btn-primary" onClick={createPolicy} disabled={busy}>
              {busy ? 'Creating...' : 'Create Policy'}
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default CreatePolicy;