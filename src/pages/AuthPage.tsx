import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { toast } from 'sonner';

export default function AuthPage() {
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName }
          }
        });
        if (error) throw error;
        toast.success("Account created successfully!");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        toast.success("Logged in successfully!");
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F9FB] dark:bg-[#111111] p-4 transition-colors duration-200">
      <Card className="w-full max-w-md shadow-[0_1px_3px_rgba(0,0,0,0.02)] border-[#E5E7EB] dark:border-[#333333] rounded-[12px] bg-[#FFFFFF] dark:bg-[#1E1E1E] transition-colors duration-200">
        <CardHeader className="space-y-1 text-center pb-6">
          <div className="flex items-center justify-center gap-0 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" className="w-[32px] h-[32px]">
              <path d="M 34 18 L 34 92 L 52 76 L 64 100 L 76 94 L 64 70 L 88 68 Z" className="fill-[#000000] dark:fill-[#FFFFFF] stroke-[#000000] dark:stroke-[#FFFFFF]" strokeWidth="2" strokeLinejoin="round"></path>
            </svg>
            <CardTitle className="text-3xl font-black tracking-tighter text-[#000000] dark:text-[#FFFFFF] uppercase pt-1 transition-colors duration-200">Trackr</CardTitle>
          </div>
          <CardDescription className="text-[#6B7280] dark:text-[#9CA3AF]">
            {isSignUp ? "Create a new account to join your team" : "Sign in to your account"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAuth} className="space-y-4">
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-[#374151] dark:text-[#F3F4F6]">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required={isSignUp}
                  className="rounded-[8px] border-[#E5E7EB] dark:border-[#333333] bg-[#FFFFFF] dark:bg-[#1E1E1E] dark:bg-[#1A1A1A] shadow-transparent text-[#374151] dark:text-[#F3F4F6] focus-visible:ring-[#000000] dark:focus-visible:ring-[#FFFFFF] transition-colors duration-200"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#374151] dark:text-[#F3F4F6]">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="rounded-[8px] border-[#E5E7EB] dark:border-[#333333] bg-[#FFFFFF] dark:bg-[#1E1E1E] dark:bg-[#1A1A1A] shadow-transparent text-[#374151] dark:text-[#F3F4F6] focus-visible:ring-[#000000] dark:focus-visible:ring-[#FFFFFF] transition-colors duration-200"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-[#374151] dark:text-[#F3F4F6]">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="rounded-[8px] border-[#E5E7EB] dark:border-[#333333] bg-[#FFFFFF] dark:bg-[#1E1E1E] dark:bg-[#1A1A1A] shadow-transparent text-[#374151] dark:text-[#F3F4F6] focus-visible:ring-[#000000] dark:focus-visible:ring-[#FFFFFF] transition-colors duration-200"
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-[#000000] dark:bg-[#FFFFFF] hover:bg-[#333333] dark:hover:bg-[#E5E7EB] text-[#FFFFFF] dark:text-[#000000] rounded-[8px] mt-2 font-semibold transition-colors duration-200"
              disabled={loading}
            >
              {loading ? "Loading..." : isSignUp ? "Sign Up" : "Sign In"}
            </Button>
          </form>
          <div className="mt-6 text-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">
            {isSignUp ? "Already have an account? " : "Don't have an account? "}
            <button
              type="button"
              className="font-medium text-[#000000] dark:text-[#FFFFFF] hover:underline"
              onClick={() => setIsSignUp(!isSignUp)}
            >
              {isSignUp ? "Sign in" : "Sign up"}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
