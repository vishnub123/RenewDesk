import { useState, useEffect, useRef } from 'react';
import { Inp, Btn } from '../components/ui/Atoms';
import useAuth from '../context/useAuth';
import { validatePassword } from '../utils/passwordValidator';
import { isFirebaseConfigured } from '../utils/firebaseClient';

const authErrorMessage = error => {
  const messages = {
    'auth/email-already-in-use': 'This email is already registered.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/invalid-credential': 'Invalid email or password.',
    'auth/invalid-login-credentials': 'Invalid email or password.',
    'auth/user-not-found': 'No account was found for this email.',
    'auth/wrong-password': 'Invalid email or password.',
    'auth/weak-password': 'Choose a stronger password.',
    'auth/too-many-requests': 'Too many attempts. Please wait and try again.',
    'auth/network-request-failed': 'Network error. Check your connection and try again.',
    'auth/operation-not-allowed': 'Email/password sign-in is not enabled in Firebase.'
  };
  return messages[error?.code] || error?.message || 'Authentication failed. Please try again.';
};

export default function LoginPage({ onRegister }) {
  const {
    setRememberMe,
    rememberMe,
    handleGoogleSignIn,
    signInWithEmail,
    migratePinOwner,
    resetPassword
  } = useAuth();
  const [mode, setMode] = useState('login');
  const [emailForm, setEmailForm] = useState({ email: '', password: '' });
  const [resetEmail, setResetEmail] = useState('');
  const [migrationForm, setMigrationForm] = useState({
    businessName: '',
    pin: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoaded, setGoogleLoaded] = useState(false);
  const googleButtonRef = useRef(null);
  const googleInitializedRef = useRef(false);

  useEffect(() => {
    loadGoogleButton();
  }, []);

  useEffect(() => {
    if (window.google && googleButtonRef.current) {
      renderGoogleButton();
    }
  }, [googleLoaded, mode]);

  const changeMode = nextMode => {
    setMode(nextMode);
    setError('');
    setSuccess('');
  };

  const loadGoogleButton = () => {
    if (window.google) {
      setGoogleLoaded(true);
      return;
    }

    if (document.querySelector('script[src="https://accounts.google.com/gsi/client"]')) {
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => setGoogleLoaded(true);
    script.onerror = () => console.error('Failed to load Google Sign-In script');
    document.head.appendChild(script);
  };

  const renderGoogleButton = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || !clientId.trim() || !window.google || !googleButtonRef.current) return;

    try {
      if (!googleInitializedRef.current) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleGoogleCallback
        });
        googleInitializedRef.current = true;
      }
      window.google.accounts.id.renderButton(
        googleButtonRef.current,
        { theme: 'outline', size: 'large', width: '100%' }
      );
    } catch (renderError) {
      console.error('Error rendering Google button:', renderError);
    }
  };

  const handleGoogleCallback = response => {
    setError('');
    setLoading(true);
    try {
      if (!response?.credential) {
        setError('Google did not return credentials. Please try again.');
        return;
      }
      if (!handleGoogleSignIn(response)) {
        setError('Could not sign in with this Google account.');
      }
    } catch (signInError) {
      setError(authErrorMessage(signInError));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    setError('');
    setLoading(true);
    try {
      if (!emailForm.email.trim() || !emailForm.password) {
        throw new Error('Please enter your email and password.');
      }
      await signInWithEmail(emailForm.email, emailForm.password);
      setEmailForm({ email: '', password: '' });
    } catch (signInError) {
      setError(authErrorMessage(signInError));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      if (!resetEmail.trim()) throw new Error('Enter your email address.');
      await resetPassword(resetEmail);
      setSuccess('Password reset email sent. Check your inbox and spam folder.');
    } catch (resetError) {
      setError(authErrorMessage(resetError));
    } finally {
      setLoading(false);
    }
  };

  const handlePinMigration = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const { businessName, pin, email, password, confirmPassword } = migrationForm;
      if (!businessName.trim() || !pin.trim() || !email.trim() || !password) {
        throw new Error('Please fill in all fields.');
      }
      if (password !== confirmPassword) throw new Error('Passwords do not match.');
      const passwordRules = validatePassword(password);
      if (!Object.values(passwordRules).every(Boolean)) {
        throw new Error('Password must contain 6+ characters, an uppercase letter, a number, and a special character.');
      }
      await migratePinOwner({ businessName, pin, email, password });
      setMigrationForm({ businessName: '', pin: '', email: '', password: '', confirmPassword: '' });
    } catch (migrationError) {
      setError(authErrorMessage(migrationError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '64px 24px 32px', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{ width: 72, height: 72, background: 'linear-gradient(135deg,#10b981,#059669)', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, margin: '0 auto 16px' }}>🔔</div>
        <h1 style={{ color: '#fff', fontSize: 30, fontWeight: 800, margin: '0 0 6px' }}>SubTrack</h1>
        <p style={{ color: '#64748b', margin: 0, fontSize: 14 }}>Smart subscription and payment tracker</p>
      </div>

      <div style={{ background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 20, padding: '24px 20px', marginBottom: 16 }}>
        {mode === 'login' && <>
          <Inp
            label="Email"
            type="email"
            placeholder="your@email.com"
            value={emailForm.email}
            onChange={event => setEmailForm({ ...emailForm, email: event.target.value })}
            disabled={loading}
          />
          <Inp
            label="Password"
            type="password"
            placeholder="Your password"
            value={emailForm.password}
            onChange={event => setEmailForm({ ...emailForm, password: event.target.value })}
            disabled={loading}
          />
          {error && <div role="alert" style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)', color: '#fca5a5', padding: '10px 12px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>{error}</div>}
          {!isFirebaseConfigured() && <p style={{ color: '#fbbf24', fontSize: 12, margin: '0 0 14px' }}>Email login and password reset require Firebase configuration. See the Firebase setup instructions in README.</p>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button type="button" onClick={() => changeMode('forgot')} disabled={loading} style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', fontSize: 12, fontFamily: 'inherit' }}>Forgot password?</button>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, cursor: 'pointer', color: '#cbd5e1' }}>
            <input type="checkbox" checked={rememberMe} onChange={event => setRememberMe(event.target.checked)} disabled={loading} style={{ cursor: 'pointer', width: 16, height: 16 }}/>
            <span style={{ fontSize: 13 }}>Remember me on this device</span>
          </label>
          <Btn onClick={handleEmailLogin} disabled={loading}>{loading ? 'Signing in...' : 'Login →'}</Btn>
        </>}

        {mode === 'forgot' && <>
          <button type="button" onClick={() => changeMode('login')} style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', marginBottom: 18, fontSize: 13, fontFamily: 'inherit' }}>← Back to login</button>
          <h2 style={{ color: '#fff', fontSize: 18, margin: '0 0 8px' }}>Reset your password</h2>
          <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 18px' }}>Enter your account email and we’ll send you a password reset link.</p>
          <Inp label="Email" type="email" placeholder="your@email.com" value={resetEmail} onChange={event => setResetEmail(event.target.value)} disabled={loading}/>
          {error && <div role="alert" style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)', color: '#fca5a5', padding: '10px 12px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>{error}</div>}
          {success && <div role="status" style={{ background: 'rgba(16,185,129,.1)', border: '1px solid rgba(16,185,129,.3)', color: '#6ee7b7', padding: '10px 12px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>{success}</div>}
          <Btn onClick={handlePasswordReset} disabled={loading}>{loading ? 'Sending...' : 'Send reset email'}</Btn>
        </>}

        {mode === 'migrate' && <>
          <button type="button" onClick={() => changeMode('login')} style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', marginBottom: 18, fontSize: 13, fontFamily: 'inherit' }}>← Back to login</button>
          <h2 style={{ color: '#fff', fontSize: 18, margin: '0 0 8px' }}>Move PIN account to email</h2>
          <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 18px' }}>Verify your existing business and PIN, then add email sign-in. Your clients and settings on this device will be kept.</p>
          <Inp label="Business name" placeholder="Your business name" value={migrationForm.businessName} onChange={event => setMigrationForm({ ...migrationForm, businessName: event.target.value })} disabled={loading}/>
          <Inp label="Existing PIN" type="password" placeholder="Your current PIN" value={migrationForm.pin} onChange={event => setMigrationForm({ ...migrationForm, pin: event.target.value })} disabled={loading}/>
          <Inp label="New email" type="email" placeholder="your@email.com" value={migrationForm.email} onChange={event => setMigrationForm({ ...migrationForm, email: event.target.value })} disabled={loading}/>
          <Inp label="Create password" type="password" placeholder="Create a strong password" value={migrationForm.password} onChange={event => setMigrationForm({ ...migrationForm, password: event.target.value })} disabled={loading}/>
          <Inp label="Confirm password" type="password" placeholder="Confirm your password" value={migrationForm.confirmPassword} onChange={event => setMigrationForm({ ...migrationForm, confirmPassword: event.target.value })} disabled={loading}/>
          {error && <div role="alert" style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)', color: '#fca5a5', padding: '10px 12px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>{error}</div>}
          <Btn onClick={handlePinMigration} disabled={loading}>{loading ? 'Moving account...' : 'Continue with email'}</Btn>
        </>}
      </div>

      {mode === 'login' && <>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <span style={{ color: '#64748b', fontSize: 14 }}>New owner? </span>
          <button style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', fontWeight: 700, fontSize: 14, fontFamily: 'inherit' }} onClick={onRegister} disabled={loading}>Create Account</button>
        </div>
        {googleLoaded && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div style={{ textAlign: 'center', width: '100%' }}><span style={{ color: '#64748b', fontSize: 12 }}>or sign in with:</span></div>
            <div ref={googleButtonRef} style={{ maxWidth: '100%', width: '100%' }}></div>
          </div>
        )}
      </>}
    </div>
  );
}
