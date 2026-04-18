import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, FileText, CreditCard, 
  Calendar, Receipt, PieChart, Settings, Search, LogOut, Moon, Sun, Bell
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Button } from '../../../components/ui/button';
import { useEffect, useState } from 'react';
import { useTheme } from '../ThemeProvider';

export default function AppLayout() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [profile, setProfile] = useState<{full_name: string, role: string, initials: string} | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('user_profiles').select('*').eq('id', user.id).single();
        const fullName = data?.full_name || user.user_metadata?.full_name || 'User Name';
        const role = data?.role || 'Team Member';
        const initials = fullName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
        
        setProfile({ full_name: fullName, role, initials });

        // Dynamic notifications for overdue payments or pending tasks
        const { data: payments } = await supabase.from('payments').select('*').eq('status', 'overdue');
        if (payments && payments.length > 0) {
          setNotifications(payments.map(p => ({ id: p.id, title: 'Overdue Payment', desc: `$${p.amount} overdue`, type: 'urgent' })));
        }
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  return (
    <div className="flex h-screen bg-[#F8F9FB] dark:bg-[#111111] text-[#374151] dark:text-[#F3F4F6] font-sans transition-colors duration-200">
      {/* Sidebar */}
      <aside className="w-[240px] border-r border-[#E5E7EB] dark:border-[#333333] bg-[#FFFFFF] dark:bg-[#1E1E1E] flex flex-col py-[20px] transition-colors duration-200">
        <div className="px-[24px] pb-[32px] flex items-center gap-0">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" className="w-[28px] h-[28px]">
            <path d="M 34 18 L 34 92 L 52 76 L 64 100 L 76 94 L 64 70 L 88 68 Z" className="fill-[#000000] dark:fill-[#FFFFFF] stroke-[#000000] dark:stroke-[#FFFFFF]" strokeWidth="2" strokeLinejoin="round"></path>
          </svg>
          <h1 className="text-[1.25rem] font-black tracking-tighter text-[#000000] dark:text-[#FFFFFF] uppercase pt-1 transition-colors duration-200">Trackr</h1>
        </div>
        
        <nav className="flex-1 overflow-y-auto">
          <div className="space-y-0.5">
            <NavItem to="/dashboard" icon={<LayoutDashboard size={18} />} label="Dashboard" />
            
            <div className="pt-[16px] pb-[4px] text-[0.7rem] font-semibold text-[#6B7280] uppercase tracking-wider px-[24px]">Work</div>
            <NavItem to="/assignments" icon={<FileText size={18} />} label="Assignments" badge="2" />
            <NavItem to="/clients" icon={<Users size={18} />} label="Clients" />
            <NavItem to="/calendar" icon={<Calendar size={18} />} label="Calendar" />
            <NavItem to="/workload" icon={<PieChart size={18} />} label="Workload" />
            
            <div className="pt-[16px] pb-[4px] text-[0.7rem] font-semibold text-[#6B7280] uppercase tracking-wider px-[24px]">Finance</div>
            <NavItem to="/payments" icon={<CreditCard size={18} />} label="Payments" badge="5" />
            <NavItem to="/expenses" icon={<Receipt size={18} />} label="Expenses" />
            <NavItem to="/reports" icon={<PieChart size={18} />} label="Reports" />
          </div>
        </nav>

        <div className="mt-auto space-y-0.5">
          <NavItem to="/settings" icon={<Settings size={18} />} label="Settings" />
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-[12px] px-[24px] py-[10px] text-[0.9rem] text-[#6B7280] hover:text-[#EF4444] transition-colors"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden px-[32px] py-[32px] gap-[24px]">
        {/* Header */}
         <header className="flex items-center justify-between bg-transparent">
          <div className="relative">
            <Search className="absolute left-[10px] top-[10px] text-[#6B7280] dark:text-[#9CA3AF]" size={16} />
            <input 
              type="text" 
              placeholder="Search clients, assignments, or notes..." 
              className="w-[320px] pl-[32px] pr-[16px] py-[8px] bg-[#FFFFFF] dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#333333] rounded-[8px] text-[0.85rem] text-[#6B7280] dark:text-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#000000] dark:focus:ring-[#FFFFFF] transition-colors duration-200"
            />
          </div>
          <div className="flex items-center gap-[16px]">
             
             {/* Theme Toggle */}
             <button onClick={toggleTheme} className="flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#000000] dark:hover:text-[#FFFFFF] transition-colors">
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
             </button>

             {/* Notifications */}
             <div className="relative flex items-center justify-center">
               <button onClick={() => setShowNotifications(!showNotifications)} className="relative flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#000000] dark:hover:text-[#FFFFFF] transition-colors">
                  <Bell size={20} />
                  {notifications.length > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#F8F9FB] dark:border-[#111111]"></span>}
               </button>
               {showNotifications && (
                 <div className="absolute top-[30px] right-0 w-[240px] bg-[#FFFFFF] dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#333333] shadow-lg rounded-[8px] overflow-hidden z-50">
                    <div className="p-3 border-b border-[#E5E7EB] dark:border-[#333333] font-semibold text-[0.8rem] dark:text-[#FFFFFF]">Notifications</div>
                    <div className="max-h-[200px] overflow-y-auto">
                       {notifications.length === 0 ? (
                         <div className="p-3 text-[0.8rem] text-[#6B7280] dark:text-[#9CA3AF]">No new notifications</div>
                       ) : (
                         notifications.map(n => (
                           <div key={n.id} className="p-3 border-b border-[#E5E7EB] dark:border-[#333333] text-[0.8rem]">
                              <div className="font-semibold text-red-500">{n.title}</div>
                              <div className="text-[#6B7280] dark:text-[#9CA3AF]">{n.desc}</div>
                           </div>
                         ))
                       )}
                    </div>
                 </div>
               )}
             </div>

             <div className="w-[1px] h-[24px] bg-[#E5E7EB] dark:bg-[#333333]"></div>

             <div className="text-right">
                <div className="text-[0.85rem] font-semibold text-[#374151] dark:text-[#F3F4F6]">{profile ? profile.full_name : 'Loading...'}</div>
                <div className="text-[0.7rem] text-[#6B7280] dark:text-[#9CA3AF]">{profile ? profile.role : '...'}</div>
             </div>
             <div className="w-[36px] h-[36px] rounded-full bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] flex items-center justify-center font-bold text-sm transition-colors duration-200">
                {profile ? profile.initials : ''}
             </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <div className="flex-1 overflow-auto">
          <div className="w-full h-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ to, icon, label, badge }: { to: string; icon: React.ReactNode; label: string, badge?: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-[12px] px-[24px] py-[10px] text-[0.9rem] transition-colors duration-200 ${
          isActive 
            ? 'bg-[#F3F4F6] dark:bg-[#2A2A2A] text-[#000000] dark:text-[#FFFFFF] font-medium border-r-[3px] border-[#000000] dark:border-[#FFFFFF]' 
            : 'text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F8F9FB] dark:hover:bg-[#1A1A1A] border-r-[3px] border-transparent'
        }`
      }
    >
      {icon}
      <span>{label}</span>
      {badge && (
        <span className="ml-auto bg-[#EF4444] text-white text-[0.7rem] px-[6px] py-[2px] rounded-[10px] font-semibold">
          {badge}
        </span>
      )}
    </NavLink>
  );
}
