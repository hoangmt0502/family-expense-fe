'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { formatCurrencyInput, parseCurrencyInput } from '@/lib/format';
import Dropdown from '@/components/ui/Dropdown';
import { DayPicker } from 'react-day-picker';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import 'react-day-picker/dist/style.css';
import { X, Loader2, ArrowRightLeft, CalendarDays } from 'lucide-react';

export interface FamilyMember {
  id: string;
  fullName: string;
  email?: string;
  avatar?: string;
  role?: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  members: FamilyMember[];
  currentUserId?: string;
  defaultReceiverId?: string;
}

export default function TransferModal({
  isOpen,
  onClose,
  onSuccess,
  members,
  currentUserId,
  defaultReceiverId = '',
}: TransferModalProps) {
  const [toUserId, setToUserId] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState<Date>(new Date());

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Lọc bỏ chính người đang đăng nhập khỏi danh sách người nhận
  const availableReceivers = members.filter((m) => m.id !== currentUserId);

  useEffect(() => {
    if (isOpen) {
      setToUserId(defaultReceiverId || availableReceivers[0]?.id || '');
      setAmount('');
      setNote('');
      setDate(new Date());
      setIsDatePickerOpen(false);
    }
  }, [isOpen, defaultReceiverId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toUserId) {
      alert('Vui lòng chọn thành viên nhận tiền');
      return;
    }

    const numericAmount = parseCurrencyInput(amount);
    if (!numericAmount || numericAmount <= 0) {
      alert('Vui lòng nhập số tiền hợp lệ');
      return;
    }

    setSubmitLoading(true);
    try {
      await api.post('/transactions/transfer', {
        toUserId,
        amount: numericAmount,
        note: note.trim() || undefined,
        date: date.toISOString(),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Chuyển tiền thất bại');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
        <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-2xl relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="h-10 w-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 grid place-items-center">
              <ArrowRightLeft className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Chuyển tiền nội bộ
              </h3>
              <p className="text-[11px] font-medium text-slate-400">
                Cấp tiền tiêu vặt hoặc chuyển quỹ giữa các thành viên
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1 uppercase tracking-wider">
                Người nhận <span className="text-rose-500">*</span>
              </label>
              <Dropdown
                variant="field"
                title="Chọn thành viên nhận"
                placeholder="-- Chọn thành viên --"
                value={toUserId}
                onChange={setToUserId}
                options={availableReceivers.map((m) => ({
                  value: m.id,
                  label: m.fullName,
                  hint: `Dư: ${m.balance.toLocaleString('vi-VN')} đ`,
                }))}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1 uppercase tracking-wider">
                Số tiền chuyển (VNĐ) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  placeholder="Ví dụ: 1.000.000"
                  value={amount}
                  onChange={(e) => setAmount(formatCurrencyInput(e.target.value))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-4 pr-12 py-3 text-sm font-black text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-400 pointer-events-none">
                  VNĐ
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1 uppercase tracking-wider">
                Ngày chuyển
              </label>
              <button
                type="button"
                onClick={() => setIsDatePickerOpen(true)}
                className="w-full flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-900 focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white transition-all"
              >
                <span className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  {format(date, 'EEEE, dd/MM/yyyy', { locale: vi })}
                </span>
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/40 px-2 py-0.5 rounded-lg">
                  Đổi ngày
                </span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1 uppercase tracking-wider">
                Lời nhắn / Ghi chú
              </label>
              <input
                type="text"
                placeholder="Ví dụ: Tiền đi chợ tuần này, Tiền tiêu vặt..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-3 pt-3">
              <button
                type="button"
                onClick={onClose}
                className="w-1/2 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 font-bold text-xs transition-all"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={submitLoading || availableReceivers.length === 0}
                className="w-1/2 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang chuyển...</span>
                  </>
                ) : (
                  <span>Xác nhận chuyển</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {isDatePickerOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-fadeIn"
          onClick={() => setIsDatePickerOpen(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <DayPicker
              mode="single"
              selected={date}
              onSelect={(d) => {
                if (d) {
                  setDate(d);
                  setIsDatePickerOpen(false);
                }
              }}
              locale={vi}
              className="p-2"
            />
          </div>
        </div>
      )}
    </>
  );
}
