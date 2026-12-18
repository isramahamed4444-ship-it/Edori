import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle, ArrowRight, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DemoBanner } from '../components/common/DemoBanner';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@edori.so');
    setPassword('EdoriAdmin2024!');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FC]">
      <DemoBanner />
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl shadow-[#462D81]/5 border border-[#E5E3F0] p-8 sm:p-10">
          {/* Logo & Header */}
          <div className="text-center mb-8">
            <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-br from-[#462D81] to-[#6F55B5] items-center justify-center text-white font-bold text-2xl shadow-lg shadow-[#462D81]/25 mb-4">
              E
            </div>
            <h1 className="text-2xl font-bold text-[#191626] tracking-tight">EDORI Operations</h1>
            <p className="text-sm text-[#6F55B5] mt-1 font-medium">Somaliland Mobile Money Exchange Gateway</p>
          </div>

          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start space-x-3 text-rose-800 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#191626] uppercase tracking-wider mb-1.5">
                Operator Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8C87A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@edori.so"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FAF9FD] border border-[#DDD9EB] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#462D81] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#191626] uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8C87A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FAF9FD] border border-[#DDD9EB] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#462D81] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-[#462D81] hover:bg-[#3B256E] active:scale-[0.99] text-white font-medium text-sm transition-all shadow-md shadow-[#462D81]/25 flex items-center justify-center space-x-2 disabled:opacity-60"
            >
              <span>{isSubmitting ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Fill Helper */}
          <div className="mt-6 pt-6 border-t border-[#F0EEF7]">
            <div className="bg-[#FAF9FD] p-3.5 rounded-xl border border-[#ECE9F5]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#5C5677] flex items-center">
                  <Shield className="w-3.5 h-3.5 mr-1 text-[#6F55B5]" />
                  Demo Admin Credentials
                </span>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="text-xs font-semibold text-[#462D81] hover:underline"
                >
                  Auto-fill
                </button>
              </div>
              <p className="text-[11px] text-[#8C87A6] font-mono leading-relaxed">
                admin@edori.so • EdoriAdmin2024!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
