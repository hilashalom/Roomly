import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginUser } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const data = await loginUser(form);
      login(data.token, data.user);
      // go back to the page the user wanted, or to the home page
      navigate((location.state && location.state.from) || '/', { state: { flash: `Welcome back, ${data.user.name}!` } });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="form-page narrow">
      <h1>Log in</h1>
      {location.state && location.state.from && <div className="alert alert-info">Please log in to continue.</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Email
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Logging in...' : 'Log in'}</button>
      </form>
      <p className="form-switch">New to Roomly? <Link to="/register">Create an account</Link></p>
    </div>
  );
}
