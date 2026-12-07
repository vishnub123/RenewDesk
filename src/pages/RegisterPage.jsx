import { useState } from 'react';
import { Inp, Sel, Btn } from '../components/ui/Atoms';
import useAuth from '../context/useAuth';
import { validatePassword } from '../utils/passwordValidator';
import { isFirebaseConfigured } from '../utils/firebaseClient';

export default function RegisterPage({ onBack }) {
  const { registerEmailOwner, owners } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailForm, setEmailForm] = useState({
    ownerName: '',
    businessName: '',
    businessType: 'gym',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const validateForm = () => {
    if (!emailForm.ownerName.trim() || !emailForm.businessName.trim() || !emailForm.email.trim() || !emailForm.password) {
      setError('Please fill in all required fields.');
      return false;
    }

    const passwordValidation = validatePassword(emailForm.password);
    if (!Object.values(passwordValidation).every(Boolean)) {
      setError('Password must contain 6+ characters, an uppercase letter, a number, and a special character.');
      return false;
    }
    if (emailForm.password !== emailForm.confirmPassword) {
      setError('Passwords do not match.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailForm.email)) {
      setError('Please enter a valid email address.');
      return false;
    }
    if (owners.some(owner => owner.email?.toLowerCase() === emailForm.email.trim().toLowerCase())) {
      setError('Email already registered. Please log in instead.');
      return false;
    }
    if (owners.some(owner => owner.businessName.toLowerCase() === emailForm.businessName.trim().toLowerCase())) {
      setError('Business name already exists.');
      return false;
    }
    return true;
  };

  const handleRegister = async () => {
    setError('');
    if (!validateForm()) return;

    setLoading(true);
    try {
      await registerEmailOwner(emailForm);
      setEmailForm({ ownerName: '', businessName: '', businessType: 'gym', email: '', password: '', confirmPassword: '' });
    } catch (registrationError) {
      const messages = {
        'auth/email-already-in-use': 'This email is already registered.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/weak-password': 'Choose a stronger password.',
        'auth/operation-not-allowed': 'Email/password sign-in is not enabled in Firebase.'
      };
      setError(messages[registrationError.code] || registrationError.message || 'Could not create your account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '56px 24px 32px' }}>
      <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', marginBottom: 24, fontSize: 14, fontFamily: 'inherit' }}>← Back</button>
      <h1 style={{ color: '#fff', fontSize: 24, fontWeight: 800, margin: '0 0 4px' }}>Create Account</h1>
      <p style={{ color: '#64748b', fontSize: 14, marginBottom: 28 }}>Set up your business to start tracking</p>

      {error && <div role="alert" style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)', color: '#fca5a5', padding: '10px 12px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>{error}</div>}
      {!isFirebaseConfigured() && <p style={{ color: '#fbbf24', fontSize: 12, margin: '0 0 14px' }}>Account creation requires Firebase configuration. See the Firebase setup instructions in README.</p>}

      <Inp label="Your Name *" placeholder="Owner's full name" value={emailForm.ownerName} onChange={event => setEmailForm({ ...emailForm, ownerName: event.target.value })} disabled={loading}/>
      <Inp label="Business Name *" placeholder="e.g. FitZone Gym" value={emailForm.businessName} onChange={event => setEmailForm({ ...emailForm, businessName: event.target.value })} disabled={loading}/>
      <Sel label="Business Type" value={emailForm.businessType} onChange={event => setEmailForm({ ...emailForm, businessType: event.target.value })} disabled={loading}>
        <option value="gym">💪 Gym / Fitness Center</option>
        <option value="hostel">🏠 PG / Hostel</option>
        <option value="coaching">📚 Coaching / Tuition</option>
        <option value="club">🎾 Sports Club</option>
        <option value="other">🏢 Other Business</option>
      </Sel>
      <Inp label="Email *" type="email" placeholder="your@email.com" value={emailForm.email} onChange={event => setEmailForm({ ...emailForm, email: event.target.value })} disabled={loading}/>
      <Inp label="Password *" type="password" placeholder="Create a strong password" value={emailForm.password} onChange={event => setEmailForm({ ...emailForm, password: event.target.value })} disabled={loading}/>

      {emailForm.password && <div style={{ background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 10, padding: '12px 14px', marginBottom: 13, fontSize: 12 }}>
        <div style={{ color: '#94a3b8', marginBottom: 8, fontWeight: 600 }}>Password Requirements:</div>
        <div style={{ color: (/.{6,}/).test(emailForm.password) ? '#10b981' : '#64748b', marginBottom: 4 }}>{(/.{6,}/).test(emailForm.password) ? '✓' : '○'} At least 6 characters</div>
        <div style={{ color: (/[A-Z]/).test(emailForm.password) ? '#10b981' : '#64748b', marginBottom: 4 }}>{(/[A-Z]/).test(emailForm.password) ? '✓' : '○'} One capital letter (A-Z)</div>
        <div style={{ color: (/[0-9]/).test(emailForm.password) ? '#10b981' : '#64748b', marginBottom: 4 }}>{(/[0-9]/).test(emailForm.password) ? '✓' : '○'} One numerical digit (0-9)</div>
        <div style={{ color: (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/).test(emailForm.password) ? '#10b981' : '#64748b' }}>{(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/).test(emailForm.password) ? '✓' : '○'} One special character (!@#$%^&*)</div>
      </div>}

      <Inp label="Confirm Password *" type="password" placeholder="Confirm your password" value={emailForm.confirmPassword} onChange={event => setEmailForm({ ...emailForm, confirmPassword: event.target.value })} disabled={loading}/>
      <Btn onClick={handleRegister} disabled={loading} sx={{ marginTop: 8 }}>{loading ? 'Creating Account...' : 'Create Account 🚀'}</Btn>
    </div>
  );
}
