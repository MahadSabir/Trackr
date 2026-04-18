import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Switch } from '../../components/ui/switch';
import { toast } from 'sonner';

export default function Settings({ session }: { session: any }) {
  const saveAction = () => toast.success("Settings saved successfully!");

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#374151] dark:text-[#F3F4F6]">Settings</h2>
        <p className="text-[#6B7280] dark:text-[#9CA3AF] mt-1">Manage your account and app preferences</p>
      </div>

      <Card className="rounded-2xl border-[#E5E7EB] dark:border-[#333333] shadow-sm">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Full Name</Label>
            <Input defaultValue={session?.user_metadata?.full_name} placeholder="Your name" />
          </div>
          <div className="space-y-2">
            <Label>Display Photo URL</Label>
            <Input defaultValue={session?.user_metadata?.avatar_url} placeholder="https://..." />
          </div>
          <Button onClick={saveAction} className="bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] hover:bg-[#333333] dark:hover:bg-[#E5E7EB]">Save Profile</Button>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#E5E7EB] dark:border-[#333333] shadow-sm">
        <CardHeader>
          <CardTitle>Google Calendar Integration</CardTitle>
          <CardDescription>Two-way sync your assignment deadlines</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" className="border-[#D1D5DB] dark:border-[#4B5563]">Connect Google Calendar</Button>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#E5E7EB] dark:border-[#333333] shadow-sm">
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="flex items-center justify-between">
             <div>
               <p className="font-medium">Email Notifications</p>
               <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Receive emails for new assignments</p>
             </div>
             <Switch defaultChecked />
           </div>
           <div className="flex items-center justify-between">
             <div>
               <p className="font-medium">Overdue Alerts</p>
               <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Get notified when a payment is overdue</p>
             </div>
             <Switch defaultChecked />
           </div>
           <Button onClick={saveAction} className="bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] hover:bg-[#333333] dark:hover:bg-[#E5E7EB]">Save Preferences</Button>
        </CardContent>
      </Card>
    </div>
  );
}
