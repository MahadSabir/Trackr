import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";

export default function Workload() {
  const [users, setUsers] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkload();
  }, []);

  const fetchWorkload = async () => {
    try {
      const { data: usersData } = await supabase.from('user_profiles').select('*');
      const { data: assData } = await supabase.from('assignments').select('*, clients(name)').in('status', ['new', 'brief_received', 'in_progress', 'under_review', 'revision']);
      
      setUsers(usersData || []);
      setAssignments(assData || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8">Loading workload...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#374151] dark:text-[#F3F4F6]">Workload Capacity</h2>
        <p className="text-[#6B7280] dark:text-[#9CA3AF] mt-1">Side-by-side view of active assignments for the team.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {users.map(user => {
          const userAss = assignments.filter(a => a.assigned_to === user.id);
          
          return (
            <Card key={user.id} className="rounded-2xl border-[#E5E7EB] dark:border-[#333333] shadow-sm">
              <CardHeader className="bg-[#FAFAFA] dark:bg-[#111111] border-b border-[#E5E7EB] dark:border-[#333333] flex flex-row items-center gap-4">
                <Avatar>
                  <AvatarImage src={user.display_photo_url} />
                  <AvatarFallback className="bg-[#000000] text-white">
                    {user.full_name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-lg">{user.full_name || 'Team Member'}</CardTitle>
                  <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">{userAss.length} active assignments</p>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-[#E5E7EB] dark:divide-[#333333]">
                  {userAss.length === 0 ? (
                    <div className="p-6 text-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">No active assignments</div>
                  ) : (
                    userAss.map(a => (
                      <div key={a.id} className="p-4 hover:bg-[#FAFAFA] dark:bg-[#111111] transition-colors">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-[#374151] dark:text-[#F3F4F6] line-clamp-1">{a.title}</h4>
                          <Badge variant="outline" className="bg-[#FFFFFF] dark:bg-[#1E1E1E] whitespace-nowrap capitalize">{a.status?.replace('_', ' ')}</Badge>
                        </div>
                        <div className="flex justify-between items-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                          <span>{a.clients?.name}</span>
                          <span className={a.deadline ? 'text-amber-600 font-medium' : ''}>
                            {a.deadline ? new Date(a.deadline).toLocaleDateString() : 'No deadline'}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {users.length === 0 && (
          <div className="col-span-2 p-8 text-center text-[#6B7280] dark:text-[#9CA3AF] border border-dashed border-[#D1D5DB] dark:border-[#4B5563] rounded-xl">
            No team members found. Check your Supabase auth and profiles table setup.
          </div>
        )}
      </div>
    </div>
  );
}
