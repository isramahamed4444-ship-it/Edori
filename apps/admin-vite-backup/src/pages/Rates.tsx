import React, { useEffect, useState } from 'react';
import { Percent, ShieldAlert, Check, RefreshCw, Edit3, ArrowRight } from 'lucide-react';
import { adminApi } from '../services/api';
import { ExchangeRate } from '../types';
import { useAuth } from '../context/AuthContext';

export const RatesPage: React.FC = () => {
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingRate, setEditingRate] = useState<ExchangeRate | null>(null);
  const [feePercent, setFeePercent] = useState<number>(1.5);
  const [flatFeeDollars, setFlatFeeDollars] = useState<number>(0.5);
  const [minAmountDollars, setMinAmountDollars] = useState<number>(1.0);
  const [maxAmountDollars, setMaxAmountDollars] = useState<number>(500000.0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const { isSuperAdmin } = useAuth();

  const fetchRates = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getRates();
      setRates(data);
    } catch (err) {
      console.error('Failed to load rates', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const openEdit = (rate: ExchangeRate) => {
    setEditingRate(rate);
    setFeePercent(rate.feePercent / 100);
    setFlatFeeDollars(rate.flatFee / 100);
    setMinAmountDollars(rate.minAmount / 100);
    setMaxAmountDollars(rate.maxAmount / 100);
    setSuccessMsg(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRate) return;
    setIsSubmitting(true);
    try {
      await adminApi.updateRate(editingRate.id, {
        feePercent: Math.round(feePercent * 100), // convert to basis points
        flatFee: Math.round(flatFeeDollars * 100), // convert to cents
        minAmount: Math.round(minAmountDollars * 100),
        maxAmount: Math.round(maxAmountDollars * 100),
      });
      setSuccessMsg(`Corridor ${editingRate.sourceWallet} → ${editingRate.destWallet} updated and logged.`);
      setEditingRate(null);
      fetchRates();
    } catch (err) {
      alert('Failed to update rate. Ensure you have SUPER_ADMIN permissions.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[#191626]">Exchange Rate & Fee Controls</h3>
          <p className="text-xs text-[#5C5677] mt-0.5">
            Deterministic corridor rates and transaction pricing schedules
          </p>
        </div>
        <button
          onClick={fetchRates}
          className="p-2 border border-[#DDD9EB] hover:bg-[#FAF9FD] rounded-xl text-[#5C5677] transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#462D81]' : ''}`} />
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2">
          <Check className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Corridor Rates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {rates.map((rate) => (
          <div key={rate.id} className="bg-white rounded-2xl border border-[#E5E3F0] p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0EEF7]">
              <div className="flex items-center space-x-2">
                <span className="font-bold text-sm text-[#191626]">{rate.sourceWallet}</span>
                <ArrowRight className="w-4 h-4 text-[#8C87A6]" />
                <span className="font-bold text-sm text-[#191626]">{rate.destWallet}</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                ACTIVE
              </span>
            </div>

            <div className="space-y-3 text-xs mb-6">
              <div className="flex justify-between py-1 border-b border-[#F8F7FC]">
                <span className="text-[#5C5677]">Exchange Rate Multiplier</span>
                <span className="font-mono font-bold text-[#191626]">
                  {(rate.rate / 10000).toFixed(4)} (1:1 Demo Parity)
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#F8F7FC]">
                <span className="text-[#5C5677]">Percentage Fee</span>
                <span className="font-mono font-bold text-[#462D81]">
                  {(rate.feePercent / 100).toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#F8F7FC]">
                <span className="text-[#5C5677]">Flat Surcharge Fee</span>
                <span className="font-mono font-bold text-[#462D81]">
                  ${(rate.flatFee / 100).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#F8F7FC]">
                <span className="text-[#5C5677]">Transaction Range</span>
                <span className="font-mono text-[#5C5677]">
                  ${(rate.minAmount / 100).toFixed(2)} – ${(rate.maxAmount / 100).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#5C5677]">Last Adjusted</span>
                <span className="text-[#8C87A6]">
                  {new Date(rate.updatedAt).toLocaleDateString([], {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>

            <button
              onClick={() => openEdit(rate)}
              className="w-full py-2.5 px-4 rounded-xl border border-[#462D81] text-[#462D81] hover:bg-[#462D81] hover:text-white font-medium text-xs transition-colors flex items-center justify-center space-x-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Modify Corridor Pricing & Limits</span>
            </button>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingRate && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5E3F0] shadow-2xl max-w-lg w-full p-6">
            <h4 className="text-base font-bold text-[#191626] mb-1">
              Adjust Pricing: {editingRate.sourceWallet} → {editingRate.destWallet}
            </h4>
            <p className="text-xs text-[#5C5677] mb-6">
              Changes take immediate effect for all new customer exchange quotes and are logged to the audit trail.
            </p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#191626] mb-1">
                  Percentage Fee (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="20"
                  required
                  value={feePercent}
                  onChange={(e) => setFeePercent(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-[#FAF9FD] border border-[#DDD9EB] rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191626] mb-1">
                  Flat Fee ($ USD)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  required
                  value={flatFeeDollars}
                  onChange={(e) => setFlatFeeDollars(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-[#FAF9FD] border border-[#DDD9EB] rounded-xl text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#191626] mb-1">
                    Min Limit ($)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    value={minAmountDollars}
                    onChange={(e) => setMinAmountDollars(parseFloat(e.target.value) || 1)}
                    className="w-full px-3 py-2 bg-[#FAF9FD] border border-[#DDD9EB] rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#191626] mb-1">
                    Max Limit ($)
                  </label>
                  <input
                    type="number"
                    step="100"
                    min="100"
                    value={maxAmountDollars}
                    onChange={(e) => setMaxAmountDollars(parseFloat(e.target.value) || 1000)}
                    className="w-full px-3 py-2 bg-[#FAF9FD] border border-[#DDD9EB] rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              {/* Sample Calculation Preview */}
              <div className="p-3 bg-[#FAF9FD] rounded-xl border border-[#ECE9F5] text-xs">
                <span className="font-semibold text-[#5C5677] block mb-1">Example: $100.00 Exchange</span>
                <div className="flex justify-between text-[#191626]">
                  <span>Fee Charged:</span>
                  <span className="font-mono font-bold text-rose-600">
                    ${((100 * feePercent) / 100 + flatFeeDollars).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-[#191626] mt-0.5">
                  <span>Customer Receives:</span>
                  <span className="font-mono font-bold text-emerald-700">
                    ${(100 - ((100 * feePercent) / 100 + flatFeeDollars)).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingRate(null)}
                  className="px-4 py-2 border border-[#DDD9EB] rounded-xl text-xs font-medium text-[#5C5677] hover:bg-[#FAF9FD]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-[#462D81] hover:bg-[#3B256E] text-white text-xs font-semibold rounded-xl shadow-sm"
                >
                  {isSubmitting ? 'Saving...' : 'Apply & Audit Log'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
