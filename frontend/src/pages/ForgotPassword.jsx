import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../components/Toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setSuccess('If your email is registered in our system, you will receive a password reset link shortly.');
      addToast('Reset instructions dispatched.', 'success');
      setLoading(false);
    }, 1200);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-purple-100/40 p-6 relative overflow-hidden">
      
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-[420px] bg-white/95 backdrop-blur-xl border border-neutral-150 rounded-3xl p-10 shadow-xl shadow-purple-500/5 relative z-10 animate-fade-in">
        
        <div className="text-center mb-8">
          <div className="inline-flex w-12 h-12 rounded-xl bg-purple-600 items-center justify-center text-white font-extrabold text-xl mb-4">
            C
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900">
            Recover Password
          </h2>
          <p className="text-sm text-neutral-500 mt-2">
            Enter your email to request recovery.
          </p>
        </div>

        {success && (
          <div className="bg-emerald-50 text-emerald-600 p-4 rounded-xl text-xs font-semibold border border-emerald-100 mb-6">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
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

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 transition-all text-sm mt-2 disabled:opacity-50"
          >
            {loading ? 'Dispatched request...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-xs text-neutral-500">
            Remembered your access?{' '}
            <Link to="/login" className="text-purple-600 font-bold hover:underline">
              Sign In Here
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default ForgotPassword;
