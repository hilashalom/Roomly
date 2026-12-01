// Lets the logged-in user change their name and phone number.
import { useState } from 'react';
import { updateProfile } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setSuccess('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const data = await updateProfile(form);
      updateUser(data.user);
      setSuccess('Your profile was updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="form-page narrow">
      <h1>My profile</h1>
      {success && <div className="alert alert-success" role="status">{success}</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Full name
          <input name="name" value={form.name} onChange={handleChange} maxLength={100} required />
        </label>
        <label>
          Phone (shown to buyers on your listings)
          <input name="phone" type="tel" value={form.phone} onChange={handleChange} required />
        </label>
        <label>
          Email (cannot be changed)
          <input value={user.email} disabled />
        </label>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
      </form>
    </div>
  );
}
