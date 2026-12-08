import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (token) {
    return (
      <Navigate
        to={role === 'doctor' ? '/doctor' : '/my-appointments'}
        replace
      />
    );
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
  };

  const fillDemo = (demoEmail, demoPass) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const body =
        mode === 'login'
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), phone: phone.trim(), password };

      const result = await apiRequest(endpoint, { method: 'POST', body });
      login(result.user, result.token);

      if (result.user?.role === 'doctor') {
        navigate('/doctor', { replace: true });
      } else {
        navigate('/my-appointments', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-layout" aria-labelledby="auth-hero-heading">
      <div className="auth-hero">
        <span className="hero-badge">MediSlot Multi-Speciality Clinic</span>
        <h1 id="auth-hero-heading" className="hero-title">
          Calm, clash-free clinic booking in seconds.
        </h1>
        <p className="hero-desc">
          Reserve verified in-person or video consultations, track live visit progress, and
          avoid double-booked waiting rooms.
        </p>

        <ul className="hero-highlights">
          <li>
            <span className="hero-check" aria-hidden="true">✓</span>
            <span>Real-time slot conflict protection (09:00 – 12:30)</span>
          </li>
          <li>
            <span className="hero-check" aria-hidden="true">✓</span>
            <span>20% instant savings on video consultations</span>
          </li>
          <li>
            <span className="hero-check" aria-hidden="true">✓</span>
            <span>Live status tracking from check-in to completion</span>
          </li>
        </ul>

        <div className="demo-box">
          <div>
            <strong>Quick Demo Accounts</strong> (available after running{' '}
            <code>npm run seed</code>):
          </div>
          <div className="demo-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemo('khushi@medislot.in', 'Patient@123')}
            >
              Fill Patient (Khushi)
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => fillDemo('doctor@medislot.in', 'Doctor@123')}
            >
              Fill Doctor Account
            </button>
          </div>
        </div>
      </div>

      <div className="surface-card">
        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            className="tab-btn"
            aria-selected={mode === 'login'}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            className="tab-btn"
            aria-selected={mode === 'register'}
            onClick={() => switchMode('register')}
          >
            Register Patient
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate={false}>
          {errorMsg && (
            <div className="alert alert-error" role="alert" aria-live="polite">
              {errorMsg}
            </div>
          )}

          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-name" className="form-label">
                Full Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                className="form-control"
                autoComplete="name"
                placeholder="e.g. Khushi Marathe"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                required
                minLength={2}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email" className="form-label">
              Email Address <span aria-hidden="true">*</span>
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              className="form-control"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              required
            />
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-phone" className="form-label">
                Phone Number (10 digits) <span aria-hidden="true">*</span>
              </label>
              <input
                id="auth-phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                pattern="\d{10}"
                className="form-control"
                autoComplete="tel-national"
                placeholder="9876543210"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                required
              />
              <span className="form-hint">Enter a 10-digit mobile number without +91.</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-password" className="form-label">
              Password <span aria-hidden="true">*</span>
            </label>
            <div className="password-wrap">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                required
                minLength={6}
              />
              <button
                type="button"
                className="password-toggle"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting
              ? mode === 'login'
                ? 'Signing in…'
                : 'Creating account…'
              : mode === 'login'
              ? 'Sign In to MediSlot'
              : 'Create Patient Account'}
          </button>
        </form>
      </div>
    </section>
  );
}
