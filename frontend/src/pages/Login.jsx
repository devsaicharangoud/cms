import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { Info } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      if (rememberMe) {
        localStorage.setItem('remember_user_email', email);
      } else {
        localStorage.removeItem('remember_user_email');
      }
      addToast('Session authorized successfully!', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to authenticate. Please check your credentials.');
      addToast('Authentication failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-purple-100/40 p-6 relative overflow-hidden">
      
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Login Card Container */}
      <div className="w-full max-w-[440px] min-h-fit bg-white border border-neutral-150 rounded-3xl p-8 sm:p-10 shadow-xl shadow-purple-500/5 relative z-10 flex flex-col gap-6 animate-fade-in overflow-visible">
        
        {/* Logo and Headings Section */}
        <div className="text-center flex flex-col items-center gap-3">
          <div className="inline-flex w-12 h-12 rounded-xl bg-purple-600 items-center justify-center text-white font-extrabold text-xl shadow-md">
            C
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 leading-tight">
            Content Management System
          </h2>
          <p className="text-sm text-neutral-500">
            Welcome back! Please sign in to your dashboard.
          </p>
        </div>

        {/* Error message neatly displayed above fields */}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl text-xs font-semibold border border-red-200 w-full animate-fade-in">
            {error}
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 min-h-fit overflow-visible">
          
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-neutral-600">Email Address</label>
            <input
              type="email"
              className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-500/15 outline-none transition-all text-neutral-800"
              placeholder="name@company.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-neutral-600">Password</label>
            <input
              type="password"
              className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-500/15 outline-none transition-all text-neutral-800"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Remember Me Checkbox (Forgot Password Link completely removed) */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="remember-me"
              className="w-4 h-4 text-purple-600 border-neutral-300 rounded focus:ring-purple-500 cursor-pointer"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <label htmlFor="remember-me" className="text-xs font-medium text-neutral-600 cursor-pointer select-none">
              Remember Me
            </label>
          </div>

          {/* Sign In CTA Button with Loading State */}
          <button
            type="submit"
            disabled={loading}
            style={{
              display: 'flex',
              backgroundColor: 'var(--primary)',
              color: 'white',
              cursor: 'pointer'
            }}
            className="w-full mt-6 py-3.5 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* Register Link Area */}
        <div className="text-center">
          <p className="text-xs text-neutral-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-purple-600 font-bold hover:underline">
              Register Here
            </Link>
          </p>
        </div>

        {/* Demo Credentials Box */}
        <div className="p-5 rounded-xl border border-neutral-150 bg-neutral-50 text-xs w-full flex flex-col gap-3">
          <div className="flex items-center gap-1.5 font-bold text-neutral-800 border-b border-neutral-200 pb-1.5">
            <Info size={14} className="text-purple-600" />
            <span>Demo Credentials</span>
          </div>
          
          <div className="flex flex-col gap-2.5 text-neutral-600">
            <div>
              <p className="font-bold text-neutral-800">Admin</p>
              <p>admin@cms.com</p>
              <p>Password: admin123</p>
            </div>
            
            <div className="border-t border-neutral-200/60 pt-2">
              <p className="font-bold text-neutral-800">Manager</p>
              <p>manager@cms.com</p>
              <p>Password: manager123</p>
            </div>

            <div className="border-t border-neutral-200/60 pt-2">
              <p className="font-bold text-neutral-800">Developer</p>
              <p>user@cms.com</p>
              <p>Password: user123</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
