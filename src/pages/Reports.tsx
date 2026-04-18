import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { FileText, Download } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { supabase } from '../lib/supabase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Reports() {
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const fetchReportData = async () => {
      const { data: payments } = await supabase
        .from('payments')
        .select('amount, date_cleared, status, due_date');
      
      if (payments) {
        const monthlyMap: Record<string, { cleared: number, pending: number, overdue: number }> = {};
        
        // Setup initial structure for last 6 months so chart isn't empty
        for (let i = 5; i >= 0; i--) {
          const d = new Date();
          d.setMonth(d.getMonth() - i);
          const monthYear = d.toLocaleString('default', { month: 'short', year: '2-digit' });
          monthlyMap[monthYear] = { cleared: 0, pending: 0, overdue: 0 };
        }

        payments.forEach(p => {
           let d = null;
           if (p.status === 'cleared' && p.date_cleared) d = new Date(p.date_cleared);
           else if (p.due_date) d = new Date(p.due_date);
           
           if (!d) return;
           
           const monthYear = d.toLocaleString('default', { month: 'short', year: '2-digit' });
           
           if (monthlyMap[monthYear]) {
             if (p.status === 'cleared') {
               monthlyMap[monthYear].cleared += Number(p.amount);
             } else if (p.status === 'overdue' || (new Date(p.due_date) < new Date() && p.status !== 'cleared')) {
               monthlyMap[monthYear].overdue += Number(p.amount);
             } else {
               monthlyMap[monthYear].pending += Number(p.amount);
             }
           }
        });
        
        const cData = Object.keys(monthlyMap).map(k => ({
          name: k,
          Cleared: monthlyMap[k].cleared,
          Pending: monthlyMap[k].pending,
          Overdue: monthlyMap[k].overdue
        }));
        
        setChartData(cData);
      }
    };
    fetchReportData();
  }, []);

  const reportsList = [
    { title: "Monthly Revenue Report", desc: "Breakdown by client & category for the current month" },
    { title: "Outstanding Payments", desc: "Aging report for unpaid invoices" },
    { title: "Client Revenue Summary", desc: "All-time revenue ranked by top clients" },
    { title: "Institution Summary", desc: "Revenue grouped by university vs college" },
    { title: "Expense Report", desc: "Categorized expenses for accounting" },
  ];

  return (
    <div className="flex flex-col gap-[24px]">
      <div>
        <h2 className="text-[1.5rem] font-bold tracking-tight text-[#374151] dark:text-[#F3F4F6]">Reports</h2>
        <p className="text-[0.85rem] text-[#6B7280] dark:text-[#9CA3AF] mt-1">Generate and export financial and operational reports</p>
      </div>

      <Card className="rounded-[12px] border border-[#E5E7EB] dark:border-[#333333] shadow-none bg-[#FFFFFF] dark:bg-[#1E1E1E]">
        <CardHeader className="p-[20px] border-b border-[#E5E7EB] dark:border-[#333333]">
          <CardTitle className="text-[0.95rem] font-semibold text-[#374151] dark:text-[#F3F4F6]">Financial Overview (Last 6 Months)</CardTitle>
        </CardHeader>
        <CardContent className="p-[20px] h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} tickFormatter={(val) => `$${val}`} />
              <Tooltip 
                cursor={{ fill: '#F3F4F6' }} 
                contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', fontSize: '13px' }} 
              />
              <Bar dataKey="Cleared" fill="#10B981" radius={[2, 2, 0, 0]} stackId="a" />
              <Bar dataKey="Pending" fill="#000000" radius={[2, 2, 0, 0]} stackId="a" />
              <Bar dataKey="Overdue" fill="#EF4444" radius={[2, 2, 0, 0]} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-[20px]">
        {reportsList.map((rep, i) => (
          <Card key={i} className="rounded-[12px] border border-[#E5E7EB] dark:border-[#333333] shadow-[0_1px_3px_rgba(0,0,0,0.02)] bg-[#FFFFFF] dark:bg-[#1E1E1E]">
            <CardHeader className="p-[20px] flex flex-row items-start justify-between border-b border-[#E5E7EB] dark:border-[#333333]">
              <div>
                <CardTitle className="text-[0.95rem] font-semibold text-[#374151] dark:text-[#F3F4F6]">{rep.title}</CardTitle>
                <CardDescription className="text-[0.75rem] text-[#6B7280] dark:text-[#9CA3AF] mt-[4px]">{rep.desc}</CardDescription>
              </div>
              <FileText className="text-[#6B7280] dark:text-[#9CA3AF]" size={20} />
            </CardHeader>
            <CardContent className="p-[16px_20px]">
              <div className="flex gap-[8px]">
                <Button variant="outline" size="sm" className="bg-[#FFFFFF] dark:bg-[#1E1E1E] border-[#E5E7EB] dark:border-[#333333] text-[#374151] dark:text-[#F3F4F6] hover:bg-[#F3F4F6] hover:text-[#000000] dark:text-[#FFFFFF]">
                  <Download size={14} className="mr-[6px]"/> PDF
                </Button>
                <Button variant="outline" size="sm" className="bg-[#FFFFFF] dark:bg-[#1E1E1E] border-[#E5E7EB] dark:border-[#333333] text-[#374151] dark:text-[#F3F4F6] hover:bg-[#F3F4F6] hover:text-[#000000] dark:text-[#FFFFFF]">
                  <Download size={14} className="mr-[6px]"/> CSV
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
