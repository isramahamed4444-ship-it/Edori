import React, { useEffect, useState } from 'react';
import { Settings, Shield, Sliders, AlertTriangle, Check, RefreshCw } from 'lucide-react';
import { adminApi } from '../services/api';

export const SettingsPage: React.FC = () => {
  const [quoteExpirationSeconds, setQuoteExpirationSeconds] = useState(300);
  const [demoMode, setDemoMode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const configs = await adminApi.getConfig();
        if (configs) {
          const ttlConfig = configs.find((c: any) => c.key === 'quote_expiration_seconds');
          if (ttlConfig) {
            setQuoteExpirationSeconds(JSON.parse(ttlConfig.value).value || 300);
          }
          const demoConfig = configs.find((c: any) => c.key === 'demo_mode');
          if (demoConfig) {
            setDemoMode(JSON.parse(demoConfig.value).enabled ?? true);
          }
        }
      } catch (err) {
        console.error('Failed to load platform configuration', err);
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.updateConfig('quote_expiration_seconds', { value: quoteExpirationSeconds });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert('Failed to save configuration settings.');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h3 className="text-base font-bold text-[#191626]">Platform Parameters & Environment Configuration</h3>
        <p className="text-xs text-[#5C5677] mt-0.5">
          Global financial timeouts, demo mode flags, and provider gateway settings
        </p>
      </div>

      {saved && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2">
          <Check className="w-4 h-4" />
          <span>Platform configuration updated successfully.</span>
        </div>
      )}

      {/* Demo Mode Status Card */}
      <div className="bg-amber-50/70 border border-amber-200 p-6 rounded-2xl">
        <div className="flex items-center space-x-2 text-amber-900 font-bold text-sm mb-2">
          <AlertTriangle className="w-5 h-5 text-amber-700" />
          <span>Demo Simulation Mode Active</span>
        </div>
        <p className="text-xs text-amber-800 leading-relaxed mb-3">
          All financial movement is currently routed to the Demo Provider Adapter. Real money movement via Telesom Zaad and Dahabshiil eDahab is disabled until official regulatory authorization and bilateral API credentials are configured.
        </p>
        <span className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-200/60 text-amber-900 border border-amber-300">
          PROVIDER_ADAPTER: DEMO_MOCK_ACTIVE
        </span>
      </div>

      {/* Config Form */}
      <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-[#E5E3F0] shadow-sm space-y-6">
        <div>
          <label className="block text-xs font-bold text-[#191626] uppercase tracking-wider mb-1.5">
            Quote Validity Expiration Window (Seconds)
          </label>
          <p className="text-xs text-[#5C5677] mb-2">
            The duration for which an exchange quote rate is guaranteed to the customer before auto-expiring.
          </p>
          <input
            type="number"
            min="30"
            max="1800"
            value={quoteExpirationSeconds}
            onChange={(e) => setQuoteExpirationSeconds(parseInt(e.target.value) || 300)}
            className="w-48 px-3 py-2 bg-[#FAF9FD] border border-[#DDD9EB] rounded-xl text-xs font-mono font-bold"
          />
          <span className="text-xs text-[#5C5677] ml-2">seconds ({Math.round(quoteExpirationSeconds / 60)} minutes)</span>
        </div>

        <div className="pt-4 border-t border-[#F0EEF7] flex items-center justify-between">
          <span className="text-xs text-[#5C5677]">Requires administrative privileges to update.</span>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#462D81] hover:bg-[#3B256E] text-white text-xs font-semibold rounded-xl shadow-sm transition-colors"
          >
            Save Platform Settings
          </button>
        </div>
      </form>
    </div>
  );
};
