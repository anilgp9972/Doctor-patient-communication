import { useState } from 'react';
import './patient.css';

export default function Patient({ initialEmail = '', initialMessage = '', onVerified }) {
  const [message, setMessage] = useState(initialMessage);
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch(sent ? '/api/verify-otp' : '/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      setMessage(data.message);
            if (res.ok) {
        if (sent) onVerified(email);
        else setSent(true);
      }
    } catch {
      setMessage('Something went wrong. Check the server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="patient-page">
      <form className="patient-card" onSubmit={handleSubmit}>
       <h1>Patient Identity Verification</h1>
        <input type="email" placeholder="Email" aria-label="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} disabled={sent} required />
        {sent && (
          <input placeholder="6-digit OTP" aria-label="OTP" value={otp} maxLength={6}
            inputMode="numeric" autoComplete="one-time-code"
            onChange={(e) => setOtp(e.target.value)} required />
        )}
        <button type="submit" disabled={loading}>
          {loading ? 'Please wait...' : sent ? 'Verify' : 'Send OTP'}
        </button>
        {sent && (
          <button type="button" className="secondary"
            onClick={() => { setSent(false); setOtp(''); setMessage(''); }}>
            Start again
          </button>
        )}
        <p className="patient-message" role="status">{message}</p>
      </form>
    </div>
  );
}