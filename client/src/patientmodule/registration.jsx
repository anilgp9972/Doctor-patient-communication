import { useState } from 'react';
import './patient.css';

const empty = { firstName: '', lastName: '', address: '', phone: '', email: '' };

export default function Registration({ onDone }) {
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const field = (name, label, props = {}) => (
    <input name={name} placeholder={label} aria-label={label}
      value={form[name]} onChange={handleChange} required {...props} />
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.status === 429) {
        setMessage('Too many attempts. Try again later.');
        return;
      }
      const data = await res.json();
      if (res.ok) onDone(form.email);
      else setMessage(data.message);
    } catch {
      setMessage('Something went wrong. Check the server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="patient-page">
      <form className="patient-card" onSubmit={handleSubmit}>
        <h1>Patient Registration</h1>
        {field('firstName', 'First name', { maxLength: 50 })}
        {field('lastName', 'Last name', { maxLength: 50 })}
        {field('address', 'Address', { maxLength: 250 })}
        {field('phone', 'Phone', { type: 'tel', maxLength: 10, pattern: '[6-9][0-9]{9}' })}
        {field('email', 'Email', { type: 'email' })}

        <button type="submit" disabled={loading}>
          {loading ? 'Please wait...' : 'Register'}
        </button>
        <button type="button" className="secondary" onClick={() => onDone('')}>
          Already registered? Login
        </button>
        <p className="patient-message" role="status">{message}</p>
      </form>
    </div>
  );
}