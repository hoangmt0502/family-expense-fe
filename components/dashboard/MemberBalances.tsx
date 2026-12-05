'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import TransferModal, { FamilyMember } from '@/components/transactions/TransferModal';
import {
  Users,
  ArrowRightLeft,
  ChevronRight,
  Loader2,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';

interface MemberBalancesProps {
  onTransferSuccess?: () => void;
}

export default function MemberBalances({ onTransferSuccess }: MemberBalancesProps) {
  const router = useRouter();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'MONTH' | 'ALL'>('ALL');
  const [currentUserId, setCurrentUserId] = useState<string>('');

  // Modal chuyển tiền
  const [transferModal, setTransferModal] = useState<{
    isOpen: boolean;
    receiverId: string;
  }>({ isOpen: false, receiverId: '' });

  useEffect(() => {
    const savedUser = localStorage.getItem('user_info');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed.id) setCurrentUserId(parsed.id);
      } catch (e) {}
    }
  }, []);

  const fetchMembersBalance = async () => {
    try {
      setLoading(true);
      const now = new Date();
      const params =
        period === 'MONTH'
          ? `?month=${now.getMonth() + 1}&year=${now.getFullYear()}`
          : '';
      const res = await api.get(`/dashboard/members-balance${params}`);
      setMembers(res.data);
    } catch (err) {
      console.error('Lỗi lấy số dư thành viên:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembersBalance();
  }, [period]);

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-2xs space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 grid place-items-center">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              Ví thành viên gia đình
            </h3>
            <p className="text-[11px] font-medium text-slate-400">
              Theo dõi số dư & thu chi từng thành viên
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Chuyển đổi kỳ thống kê */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setPeriod('ALL')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                period === 'ALL'
                  ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Lũy kế
            </button>
            <button
              type="button"
              onClick={() => setPeriod('MONTH')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                period === 'MONTH'
                  ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Tháng này
            </button>
          </div>

          {members.length > 1 && (
            <button
              type="button"
              onClick={() => setTransferModal({ isOpen: true, receiverId: '' })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-600 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 dark:text-indigo-400 px-3 py-1.5 text-xs font-extrabold transition-all active:scale-95"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Chuyển tiền</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid Thành viên */}
      {loading ? (
        <div className="flex h-28 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {members.map((member) => {
            const isMe = member.id === currentUserId;
            const totalFlow = member.totalIncome + member.totalExpense;
            const expenseRatio =
              member.totalIncome > 0
                ? Math.min(100, Math.round((member.totalExpense / member.totalIncome) * 100))
                : member.totalExpense > 0
                ? 100
                : 0;

            return (
              <div
                key={member.id}
                onClick={() => router.push(`/transactions?memberId=${member.id}`)}
                className="group relative flex flex-col justify-between p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:bg-white dark:hover:bg-slate-800/70 hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {member.avatar ? (
                      <img
                        src={member.avatar}
                        alt={member.fullName}
                        className="h-10 w-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-black text-sm grid place-items-center shrink-0">
                        {member.fullName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                          {member.fullName}
                        </p>
                        {isMe && (
                          <span className="px-1.5 py-0.5 rounded-md bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-300 text-[9px] font-extrabold shrink-0">
                            Bạn
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] font-semibold text-slate-400">
                        {member.role === 'ADMIN' ? 'Chủ gia đình' : 'Thành viên'}
                      </p>
                    </div>
                  </div>

                  {/* Nút chuyển tiền nhanh cho thành viên này */}
                  {!isMe && (
                    <button
                      type="button"
                      title={`Chuyển tiền cho ${member.fullName}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setTransferModal({ isOpen: true, receiverId: member.id });
                      }}
                      className="p-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-indigo-600 hover:border-indigo-300 transition-colors shrink-0"
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Số dư còn lại */}
                <div className="mt-3.5 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase">
                    <span>Số dư còn lại</span>
                    <span className="inline-flex items-center text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      Chi tiết <ChevronRight className="h-3 w-3" />
                    </span>
                  </div>
                  <p
                    className={`text-base font-black mt-0.5 ${
                      member.balance >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {member.balance.toLocaleString('vi-VN')} đ
                  </p>

                  {/* Thanh tiến độ Thu / Chi */}
                  {totalFlow > 0 && (
                    <div className="mt-2.5 space-y-1">
                      <div className="h-1.5 w-full rounded-full bg-emerald-100 dark:bg-emerald-950 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-rose-500 transition-all duration-300"
                          style={{ width: `${expenseRatio}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-semibold">
                        <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400">
                          <TrendingUp className="h-2.5 w-2.5" />
                          {member.totalIncome.toLocaleString('vi-VN')}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-rose-600 dark:text-rose-400">
                          <TrendingDown className="h-2.5 w-2.5" />
                          {member.totalExpense.toLocaleString('vi-VN')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Chuyển Tiền Nội Bộ */}
      <TransferModal
        isOpen={transferModal.isOpen}
        onClose={() => setTransferModal({ isOpen: false, receiverId: '' })}
        members={members}
        currentUserId={currentUserId}
        defaultReceiverId={transferModal.receiverId}
        onSuccess={() => {
          fetchMembersBalance();
          onTransferSuccess?.();
        }}
      />
    </div>
  );
}
