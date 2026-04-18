import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { supabase } from '../lib/supabase';
import { isPast, isToday, addDays, isBefore, startOfMonth, endOfMonth } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

export default function Dashboard({ session }: { session: any }) {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState({
    monthlyRevenue: 0,
    outstandingBalance: 0,
    overdueCount: 0,
    activeAssignments: 0,
  });
  
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [duePayments, setDuePayments] = useState<any[]>([]);
  const [overdue, setOverdue] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, [session]);

  const fetchDashboardData = async () => {
    try {
      const now = new Date();
      const monthStart = startOfMonth(now).toISOString();
      const monthEnd = endOfMonth(now).toISOString();

      const { data: clearedPayments } = await supabase
        .from('payments')
        .select('amount')
        .eq('status', 'cleared')
        .gte('date_cleared', monthStart)
        .lte('date_cleared', monthEnd);
        
      const { data: pendingPayments } = await supabase
        .from('payments')
        .select('amount, status, due_date, clients(name)')
        .in('status', ['pending', 'overdue', 'partially_cleared']);

      const { data: assignments } = await supabase
        .from('assignments')
        .select('title, deadline, status')
        .in('status', ['new', 'brief_received', 'in_progress', 'under_review', 'revision']);

      let mr = 0;
      clearedPayments?.forEach(p => mr += Number(p.amount));
      
      let ob = 0;
      let oc = 0;
      const today = new Date();
      const nextWeek = addDays(today, 7);
      
      const dueP: any[] = [];
      const overP: any[] = [];

      pendingPayments?.forEach(p => {
        ob += Number(p.amount);
        const pDate = p.due_date ? new Date(p.due_date) : null;
        if (pDate && isPast(pDate) && !isToday(pDate)) {
          oc += 1;
          overP.push(p);
        } else if (pDate && isBefore(pDate, nextWeek)) {
          dueP.push(p);
        }
      });

      const upcAss: any[] = [];
      assignments?.forEach(a => {
        if (a.deadline) {
          const dDate = new Date(a.deadline);
          if (isBefore(dDate, nextWeek) && !isPast(dDate)) {
            upcAss.push(a);
          }
        }
      });

      setMetrics({
        monthlyRevenue: mr,
        outstandingBalance: ob,
        overdueCount: oc,
        activeAssignments: assignments?.length || 0
      });

      setUpcoming(upcAss.slice(0, 5));
      setDuePayments(dueP.slice(0, 5));
      setOverdue(overP.slice(0, 5));

    } catch (e) {
      console.log('Using fallback dashboard data', e);
    }
  };

  return (
    <div className="flex flex-col gap-[24px]">
      
      {/* Ticker */}
      <div className="bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] overflow-hidden relative py-[10px] rounded-[10px] shadow-sm flex items-center transition-colors duration-200">
        <div className="absolute left-0 top-0 bottom-0 z-10 w-[40px] bg-gradient-to-r from-[#000000] dark:from-[#FFFFFF] to-transparent pointer-events-none"></div>
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: "-100%" }}
          transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
          className="whitespace-nowrap text-[0.85rem] font-semibold tracking-wide inline-block w-full"
        >
          Trackr CRM is currently under active development. Visual functionality, placeholders, and tracking metrics are subject to ongoing improvements and changes.
        </motion.div>
        <div className="absolute right-0 top-0 bottom-0 z-10 w-[40px] bg-gradient-to-l from-[#000000] dark:from-[#FFFFFF] to-transparent pointer-events-none"></div>
      </div>

      {/* Top row */}
      <div className="grid grid-cols-4 gap-[20px]">
        <MetricCard title="Revenue (Month)" value={`$${metrics.monthlyRevenue.toFixed(2)}`} />
        <MetricCard title="Outstanding" value={`$${metrics.outstandingBalance.toFixed(2)}`} />
        <MetricCard title="Overdue" value={`$${metrics.overdueCount > 0 ? (overdue[0]?.amount || 0) : '0.00'}`} className="text-[#EF4444]" onClick={() => navigate('/payments/pending')} />
        <MetricCard title="Active Jobs" value={metrics.activeAssignments.toString()} onClick={() => navigate('/assignments')} />
      </div>

      {/* Middle row: Dashboard Layout */}
      <div className="grid md:grid-cols-[2fr_1fr] gap-[24px] flex-1">
        <div className="bg-[#FFFFFF] dark:bg-[#1E1E1E] rounded-[12px] border border-[#E5E7EB] dark:border-[#333333] flex flex-col overflow-hidden shadow-none transition-colors duration-200">
          <div className="p-[16px_20px] border-b border-[#E5E7EB] dark:border-[#333333] flex justify-between items-center transition-colors duration-200">
            <div className="text-[0.95rem] font-semibold text-[#374151] dark:text-[#F3F4F6]">Upcoming Deadlines</div>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/assignments'); }} className="text-[0.75rem] text-[#000000] dark:text-[#FFFFFF] no-underline hover:underline transition-colors duration-200">View All</a>
          </div>
          <table className="w-full border-collapse">
            <thead className="bg-[#FAFAFA] dark:bg-[#111111] transition-colors duration-200">
              <tr>
                <th className="text-left text-[0.75rem] text-[#6B7280] dark:text-[#9CA3AF] p-[12px_20px] border-b border-[#E5E7EB] dark:border-[#333333] font-normal transition-colors duration-200">Assignment</th>
                <th className="text-left text-[0.75rem] text-[#6B7280] dark:text-[#9CA3AF] p-[12px_20px] border-b border-[#E5E7EB] dark:border-[#333333] font-normal transition-colors duration-200">Deadline</th>
                <th className="text-left text-[0.75rem] text-[#6B7280] dark:text-[#9CA3AF] p-[12px_20px] border-b border-[#E5E7EB] dark:border-[#333333] font-normal transition-colors duration-200">Status</th>
              </tr>
            </thead>
            <tbody>
              {upcoming.length === 0 ? (
                <tr>
                  <td colSpan={3} className="p-[14px_20px] text-[0.85rem] text-[#6B7280] dark:text-[#9CA3AF]">No upcoming deadlines.</td>
                </tr>
              ) : upcoming.map((u, i) => (
                <tr key={i} className="hover:bg-[#F3F4F6] dark:hover:bg-[#2A2A2A] transition-colors duration-200">
                  <td className="p-[14px_20px] text-[0.85rem] border-b border-[#E5E7EB] dark:border-[#333333] font-bold text-[#374151] dark:text-[#F3F4F6] transition-colors duration-200">{u.title}</td>
                  <td className="p-[14px_20px] text-[0.85rem] border-b border-[#E5E7EB] dark:border-[#333333] text-[#374151] dark:text-[#F3F4F6] transition-colors duration-200">{new Date(u.deadline).toLocaleDateString()}</td>
                  <td className="p-[14px_20px] text-[0.85rem] border-b border-[#E5E7EB] dark:border-[#333333] transition-colors duration-200">
                    <span className="bg-[#E0E7FF] dark:bg-[#1e1b4b] text-[#4338CA] dark:text-[#818cf8] px-[10px] py-[4px] rounded-full text-[0.7rem] font-semibold capitalize transition-colors duration-200">
                      {u.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="bg-[#FFFFFF] dark:bg-[#1E1E1E] rounded-[12px] border border-[#E5E7EB] dark:border-[#333333] flex flex-col overflow-hidden shadow-none transition-colors duration-200">
          <div className="p-[16px_20px] border-b border-[#E5E7EB] dark:border-[#333333] flex justify-between items-center transition-colors duration-200">
            <div className="text-[0.95rem] font-semibold text-[#374151] dark:text-[#F3F4F6]">Critical Payments</div>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/payments'); }} className="text-[0.75rem] text-[#000000] dark:text-[#FFFFFF] no-underline hover:underline transition-colors duration-200">Resolve</a>
          </div>
          <div className="p-[10px_20px] flex-1">
            {overdue.map((p, i) => (
              <div key={i} className="border-l-[3px] border-[#EF4444] p-[12px] bg-[#FFF5F5] dark:bg-[#7f1d1d]/10 mb-[12px] rounded-[4px] transition-colors duration-200">
                <div className="text-[0.8rem] font-bold text-[#EF4444] dark:text-[#fca5a5]">OVERDUE: ${p.amount}</div>
                <div className="text-[0.75rem] text-[#374151] dark:text-[#F3F4F6] mt-[2px]">{p.clients?.name}</div>
                <div className="text-[0.7rem] text-[#6B7280] dark:text-[#9CA3AF] dark:text-[#9ca3af] mt-[2px]">Status: Overdue</div>
              </div>
            ))}
            {duePayments.map((p, i) => (
              <div key={i} className="border-l-[3px] border-[#F59E0B] p-[12px] bg-[#FFFBEB] dark:bg-[#78350f]/10 mb-[12px] rounded-[4px] transition-colors duration-200">
                <div className="text-[0.8rem] font-bold text-[#F59E0B] dark:text-[#fcd34d]">DUE SOON: ${p.amount}</div>
                <div className="text-[0.75rem] text-[#374151] dark:text-[#F3F4F6] mt-[2px]">{p.clients?.name}</div>
                <div className="text-[0.7rem] text-[#6B7280] dark:text-[#9CA3AF] dark:text-[#9ca3af] mt-[2px]">Status: Pending</div>
              </div>
            ))}
            {duePayments.length === 0 && overdue.length === 0 && (
              <div className="text-[0.85rem] text-[#6B7280] dark:text-[#9CA3AF] mt-[10px]">No critical payments.</div>
            )}
          </div>
          {/* Dynamic Workload */}
          <div className="mt-auto p-[20px] border-t border-[#E5E7EB] dark:border-[#333333] bg-[#fcfcfc] dark:bg-[#1A1A1A] transition-colors duration-200">
              <div className="flex justify-between items-center mb-[10px]">
                  <span className="text-[0.8rem] text-[#6B7280] dark:text-[#9CA3AF]">Team Workload</span>
                  <span className="text-[0.7rem] font-semibold text-[#374151] dark:text-[#F3F4F6]">{Math.round(Math.min((metrics.activeAssignments / 10) * 100, 100))}%</span>
              </div>
              <div className="w-full h-[6px] bg-[#EEE] dark:bg-[#333333] rounded-[3px] overflow-hidden transition-colors duration-200">
                  <div className="h-full bg-[#000000] dark:bg-[#FFFFFF] transition-all duration-500" style={{ width: `${Math.min((metrics.activeAssignments / 10) * 100, 100)}%` }}></div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, className = "", onClick }: { title: string, value: string, className?: string, onClick?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`bg-[#FFFFFF] dark:bg-[#1E1E1E] p-[20px] rounded-[12px] border border-[#E5E7EB] dark:border-[#333333] shadow-[0_1px_3px_rgba(0,0,0,0.02)] transition-colors duration-200 ${onClick ? 'cursor-pointer hover:border-[#000000] dark:hover:border-[#FFFFFF]' : ''}`}
    >
      <div className="text-[0.75rem] text-[#6B7280] dark:text-[#9CA3AF] uppercase tracking-[0.05em] mb-[8px] transition-colors duration-200">{title}</div>
      <div className={`text-[1.5rem] font-bold text-[#374151] dark:text-[#F3F4F6] transition-colors duration-200 ${className}`}>{value}</div>
    </div>
  );
}
