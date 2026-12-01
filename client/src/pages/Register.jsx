import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const data = await registerUser(form);
      login(data.token, data.user); // the new user is logged in right away
      navigate('/', { state: { flash: `Welcome to Roomly, ${data.user.name}!` } });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="form-page narrow">
      <h1>Create your account</h1>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Full name
          <input name="name" value={form.name} onChange={handleChange} maxLength={100} required />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} required />
        </label>
        <label>
          Phone (shown to buyers on your listings)
          <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="050-1234567" required />
        </label>
        <label>
          Password (at least 6 characters)
          <input name="password" type="password" minLength={6} value={form.password} onChange={handleChange} required />
        </label>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating account...' : 'Sign up'}</button>
      </form>
      <p className="form-switch">Already have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}
