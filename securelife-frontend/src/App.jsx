import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import CreatePolicy from './pages/CreatePolicy';
import PolicySearch from './pages/PolicySearch';
import PolicyDetails from './pages/PolicyDetails';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/customers" element={<Customers />} />
      <Route path="/policies" element={<PolicySearch />} />
      <Route path="/policies/new" element={<CreatePolicy />} />
      <Route path="/policies/:policyNumber" element={<PolicyDetails />} />
    </Routes>
  );
}

export default App;