import { useEffect, useState } from 'react';
import { api } from '../api/api';
import Layout from '../components/Layout';
import './Customers.css';

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  mobile: '',
  email: '',
  address: '',
  city: '',
  state: '',
};

function getAge(dob) {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function validate(form) {
  const errors = {};
  if (!form.firstName.trim()) errors.firstName = 'First name is required';
  if (!form.lastName.trim()) errors.lastName = 'Last name is required';
  if (!form.dateOfBirth) {
    errors.dateOfBirth = 'Date of birth is required';
  } else {
    const age = getAge(form.dateOfBirth);
    if (age < 18 || age > 60) {
      errors.dateOfBirth = 'Customer must be between 18 and 60 years old';
    }
  }
  if (!form.gender) errors.gender = 'Please select a gender';
  if (!/^[0-9]{10}$/.test(form.mobile)) {
    errors.mobile = 'Mobile must be exactly 10 digits';
  }
  if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    errors.email = 'Enter a valid email address';
  }
  return errors;
}

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api
      .get('/customers')
      .then(setCustomers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const term = search.trim().toLowerCase();
  const filtered = customers.filter((c) =>
    `${c.firstName} ${c.lastName} ${c.customerNumber} ${c.mobile}`
      .toLowerCase()
      .includes(term)
  );

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openForm = () => {
    setShowForm(true);
    setSuccess('');
    setSaveError('');
  };

  const closeForm = () => {
    setShowForm(false);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setSaveError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate(form);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    setSaveError('');
    try {
      const saved = await api.post('/customers', {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        mobile: form.mobile,
        email: form.email.trim() || null,
        address: form.address.trim() || null,
        city: form.city.trim() || null,
        state: form.state.trim() || null,
      });
      setCustomers((prev) => [...prev, saved]);
      setSelected(saved);
      setSuccess(`Customer ${saved.customerNumber} created successfully.`);
      closeForm();
    } catch {
      setSaveError(
        'Could not save the customer. This mobile number may already be registered.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout title="Customers">
      <div className="cust-toolbar">
        <input
          className="search-box"
          type="text"
          placeholder="Search by name, customer number or mobile"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {!showForm && (
          <button className="btn-primary" onClick={openForm}>
            + Add Customer
          </button>
        )}
      </div>

      {success && <p className="cust-success">{success}</p>}

      {showForm && (
        <form className="form-card" onSubmit={handleSubmit} noValidate>
          <h3>Add New Customer</h3>
          <div className="form-grid">
            <label>
              First Name *
              <input name="firstName" value={form.firstName} onChange={handleChange} />
              {formErrors.firstName && <span className="field-error">{formErrors.firstName}</span>}
            </label>
            <label>
              Last Name *
              <input name="lastName" value={form.lastName} onChange={handleChange} />
              {formErrors.lastName && <span className="field-error">{formErrors.lastName}</span>}
            </label>
            <label>
              Date of Birth *
              <input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={handleChange} />
              {formErrors.dateOfBirth && <span className="field-error">{formErrors.dateOfBirth}</span>}
            </label>
            <label>
              Gender *
              <select name="gender" value={form.gender} onChange={handleChange}>
                <option value="">Select gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
              {formErrors.gender && <span className="field-error">{formErrors.gender}</span>}
            </label>
            <label>
              Mobile *
              <input name="mobile" value={form.mobile} onChange={handleChange} maxLength={10} />
              {formErrors.mobile && <span className="field-error">{formErrors.mobile}</span>}
            </label>
            <label>
              Email
              <input name="email" value={form.email} onChange={handleChange} />
              {formErrors.email && <span className="field-error">{formErrors.email}</span>}
            </label>
            <label className="span-2">
              Address
              <input name="address" value={form.address} onChange={handleChange} />
            </label>
            <label>
              City
              <input name="city" value={form.city} onChange={handleChange} />
            </label>
            <label>
              State
              <input name="state" value={form.state} onChange={handleChange} />
            </label>
          </div>
          {saveError && <p className="cust-error">{saveError}</p>}
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Customer'}
            </button>
            <button type="button" className="btn-secondary" onClick={closeForm}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && <p className="cust-error">Error: {error}</p>}
      {loading && <p>Loading customers...</p>}

      <div className="cust-content">
        <div className="table-card">
          <table className="cust-table">
            <thead>
              <tr>
                <th>Customer No.</th>
                <th>Name</th>
                <th>Mobile</th>
                <th>City</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  className={selected && selected.id === c.id ? 'row-selected' : ''}
                  onClick={() => setSelected(c)}
                >
                  <td>{c.customerNumber}</td>
                  <td>
                    {c.firstName} {c.lastName}
                  </td>
                  <td>{c.mobile}</td>
                  <td>{c.city}</td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan="4" className="empty-row">
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="details-card">
          {selected ? (
            <>
              <h3>
                {selected.firstName} {selected.lastName}
              </h3>
              <p className="details-sub">{selected.customerNumber}</p>
              <dl>
                <dt>Date of Birth</dt>
                <dd>{selected.dateOfBirth}</dd>
                <dt>Gender</dt>
                <dd>{selected.gender}</dd>
                <dt>Mobile</dt>
                <dd>{selected.mobile}</dd>
                <dt>Email</dt>
                <dd>{selected.email || '-'}</dd>
                <dt>Address</dt>
                <dd>
                  {[selected.address, selected.city, selected.state]
                    .filter(Boolean)
                    .join(', ') || '-'}
                </dd>
              </dl>
            </>
          ) : (
            <p className="details-empty">Click a customer to see details.</p>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default Customers;