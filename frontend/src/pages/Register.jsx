import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

export default function Register() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    organizationName: '',
    email: '',
    password: '',
  });
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!agreed) {
      setError('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="auth-page">
      {/* Left Panel */}
      <div className="auth-branding">
        <div className="auth-logo">
          <div className="auth-logo-icon">⚡</div>
          <div className="auth-logo-text">OrgaFlow</div>
        </div>

        <h1 className="auth-headline">
          Set up your<br />workspace today.
        </h1>

        <p className="auth-subtitle">
          Create your organization, invite your team, and start managing tasks in minutes.
        </p>

        <div className="auth-features">
          <div className="auth-feature">
            <div className="auth-feature-icon green">✓</div>
            Role-based access control
          </div>
          <div className="auth-feature">
            <div className="auth-feature-icon blue">✓</div>
            Multi-team collaboration
          </div>
          <div className="auth-feature">
            <div className="auth-feature-icon purple">✓</div>
            Real-time analytics & reports
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="auth-form-panel">
        <div className="auth-form-container">
          <h2 className="auth-form-title">Create your account</h2>
          <p className="auth-form-desc">Free forever for up to 5 members</p>

          {error && <div className="auth-error">{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="input-row">
              <div className="input-group">
                <label>First Name</label>
                <input
                  id="reg-firstname"
                  type="text"
                  className="input-field"
                  placeholder="John"
                  value={form.firstName}
                  onChange={set('firstName')}
                  required
                />
              </div>
              <div className="input-group">
                <label>Last Name</label>
                <input
                  id="reg-lastname"
                  type="text"
                  className="input-field"
                  placeholder="Doe"
                  value={form.lastName}
                  onChange={set('lastName')}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Organization Name</label>
              <div className="input-with-icon">
                <span className="icon">🏢</span>
                <input
                  id="reg-org"
                  type="text"
                  className="input-field"
                  placeholder="Acme Corp"
                  value={form.organizationName}
                  onChange={set('organizationName')}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Work Email</label>
              <div className="input-with-icon">
                <span className="icon">✉️</span>
                <input
                  id="reg-email"
                  type="email"
                  className="input-field"
                  placeholder="john@acme.com"
                  value={form.email}
                  onChange={set('email')}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="input-with-icon">
                <span className="icon">🔒</span>
                <input
                  id="reg-password"
                  type="password"
                  className="input-field"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set('password')}
                  required
                  minLength={8}
                />
              </div>
            </div>

            <div className="auth-checkbox">
              <input
                type="checkbox"
                id="agree"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <label htmlFor="agree">
                I agree to the <a href="#">Terms of Service</a> & <a href="#">Privacy Policy</a>
              </label>
            </div>

            <button type="submit" className="auth-submit" disabled={loading} id="register-submit"
              style={{ background: '#ef4444' }}>
              {loading ? 'Creating...' : 'Create Free Account'}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
