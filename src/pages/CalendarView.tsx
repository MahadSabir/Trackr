import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameMonth, isToday, parseISO } from 'date-fns';
import { Briefcase, DollarSign, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function CalendarView() {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, [currentDate]);

  const fetchEvents = async () => {
    setLoading(true);
    const start = startOfMonth(currentDate).toISOString();
    const end = endOfMonth(currentDate).toISOString();

    try {
      // Fetch assignments
      const { data: assignments } = await supabase
        .from('assignments')
        .select('id, title, deadline')
        .gte('deadline', start)
        .lte('deadline', end);

      // Fetch payments
      const { data: payments } = await supabase
        .from('payments')
        .select('id, amount, due_date, clients(name)')
        .gte('due_date', start)
        .lte('due_date', end);

      const computedEvents: any[] = [];
      
      assignments?.forEach(a => {
         if (a.deadline) {
           computedEvents.push({
             id: `a_${a.id}`,
             date: parseISO(a.deadline),
             title: a.title,
             type: 'assignment',
             nav: `/assignments/${a.id}`
           });
         }
      });

      payments?.forEach(p => {
         if (p.due_date) {
           computedEvents.push({
             id: `p_${p.id}`,
             date: parseISO(p.due_date),
             title: `Payment: $${p.amount} (${p.clients?.name})`,
             type: 'payment',
             nav: '/payments'
           });
         }
      });

      setEvents(computedEvents);
    } catch {
      /* Removed loading error toast */
    } finally {
      setLoading(false);
    }
  };

  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  const nextMonth = () => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)));
  const prevMonth = () => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#374151] dark:text-[#F3F4F6]">Calendar</h2>
          <p className="text-[#6B7280] dark:text-[#9CA3AF] mt-1">Assignments, payments, and deadlines overview</p>
        </div>
        <div className="flex gap-2">
           {/* Future feature: Google Calendar Connect */}
           <Button variant="outline" className="bg-[#FFFFFF] dark:bg-[#1E1E1E]">Sync Google Calendar</Button>
           <Button className="bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] hover:bg-[#333333] dark:hover:bg-[#E5E7EB]">+ Event</Button>
        </div>
      </div>

      <Card className="rounded-2xl border-[#E5E7EB] dark:border-[#333333] shadow-sm overflow-hidden">
        <CardHeader className="bg-[#FAFAFA] dark:bg-[#111111] border-b border-[#E5E7EB] dark:border-[#333333] flex flex-row items-center justify-between py-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={prevMonth} className="h-8 w-8 bg-[#FFFFFF] dark:bg-[#1E1E1E]"><ChevronLeft size={16} /></Button>
            <h3 className="text-lg font-semibold min-w-[150px] text-center">{format(currentDate, 'MMMM yyyy')}</h3>
            <Button variant="outline" size="icon" onClick={nextMonth} className="h-8 w-8 bg-[#FFFFFF] dark:bg-[#1E1E1E]"><ChevronRight size={16} /></Button>
          </div>
          <div className="flex gap-4 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
             <div className="flex items-center gap-1"><Briefcase size={14} className="text-purple-500"/> Assignment</div>
             <div className="flex items-center gap-1"><DollarSign size={14} className="text-green-500"/> Payment Due</div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
           {/* Fast calendar grid build */}
           <div className="grid grid-cols-7 border-b border-[#E5E7EB] dark:border-[#333333] bg-[#FAFAFA] dark:bg-[#111111]/50">
             {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
               <div key={d} className="py-2 text-center text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">{d}</div>
             ))}
           </div>
           <div className="grid grid-cols-7 auto-rows-[120px]">
             {/* Offset logic if month doesn't start on Sunday */}
             {Array.from({ length: days[0].getDay() }).map((_, i) => (
               <div key={`empty-${i}`} className="border-r border-b border-[#E5E7EB] dark:border-[#333333] bg-[#FAFAFA] dark:bg-[#111111]/30"></div>
             ))}
             
             {days.map(day => {
               const dayEvents = events.filter(e => e.date.toDateString() === day.toDateString());
               
               return (
                 <div key={day.toISOString()} className={`border-r border-b border-[#E5E7EB] dark:border-[#333333] p-2 overflow-y-auto ${isToday(day) ? 'bg-[#000000]/5' : ''}`}>
                   <div className={`text-xs font-medium mb-1 ${isToday(day) ? 'text-[#000000] dark:text-[#FFFFFF] font-bold' : 'text-[#6B7280] dark:text-[#9CA3AF]'}`}>
                     {format(day, 'd')}
                   </div>
                   <div className="space-y-1">
                     {dayEvents.map(e => (
                       <div 
                         key={e.id} 
                         onClick={() => navigate(e.nav)}
                         className={`text-xs p-1 rounded cursor-pointer truncate ${e.type === 'assignment' ? 'bg-purple-100 text-purple-800 hover:bg-purple-200' : 'bg-green-100 text-green-800 hover:bg-green-200'}`}
                       >
                         {e.title}
                       </div>
                     ))}
                   </div>
                 </div>
               );
             })}
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
