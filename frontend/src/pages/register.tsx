import { useState } from "react";
import { Link, useLocation } from "wouter";
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setLocation("/");
    } catch (error: any) {
      toast({ variant: "destructive", title: "Registration failed", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setLocation("/");
    } catch (error: any) {
      toast({ variant: "destructive", title: "Google login failed", description: error.message });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-black/90 z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      </div>
      
      <div className="z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-serif font-bold tracking-tight text-white mb-2">JOIN <span className="text-primary italic">AURA</span></h1>
          <p className="text-muted-foreground font-light">Apply for Client Privileges</p>
        </div>

        <Card className="bg-card/40 backdrop-blur-xl border-white/10 rounded-2xl shadow-2xl">
          <CardContent className="p-8">
            <form onSubmit={handleRegister} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">Email Address</Label>
                <Input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className="bg-black/50 border-white/10 h-12 focus-visible:ring-primary/50" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-xs uppercase tracking-wider text-muted-foreground">Password</Label>
                <Input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} className="bg-black/50 border-white/10 h-12 focus-visible:ring-primary/50" />
              </div>
              <Button type="submit" disabled={loading} className="w-full h-12 bg-primary text-black hover:bg-primary/90 text-sm tracking-[0.2em] uppercase font-bold rounded-lg">
                {loading ? "Processing..." : "Create Account"}
              </Button>
            </form>

            <div className="mt-6 flex items-center gap-4">
              <div className="h-px bg-white/10 flex-grow" />
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Or</span>
              <div className="h-px bg-white/10 flex-grow" />
            </div>

            <Button type="button" onClick={handleGoogleLogin} variant="outline" className="w-full mt-6 h-12 border-white/10 hover:bg-white/5 text-sm tracking-wider rounded-lg">
              Sign up with Google
            </Button>

            <div className="mt-8 text-center text-sm text-muted-foreground">
              Already a client? <Link href="/login" className="text-primary hover:underline ml-1">Sign in</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
