import { useState } from "react";
import { Link, useLocation } from "wouter";
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [otp, setOtp] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setStep(2);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Login failed", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setStep(2);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Google login failed", description: error.message });
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: otp })
      });
      const data = await res.json();
      if (data.verified) {
        localStorage.setItem("is2FAVerified", "true");
        setLocation("/");
      } else {
        toast({ variant: "destructive", title: "Invalid Code", description: "The verification code is incorrect." });
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Verification failed." });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel2FA = async () => {
    await signOut(auth);
    setStep(1);
    setOtp("");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-black/90 z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      </div>
      
      <div className="z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-serif font-bold tracking-tight text-white mb-2">ACCESS <span className="text-primary italic">AURA</span></h1>
          <p className="text-muted-foreground font-light">Client Portal Authentication</p>
        </div>

        <Card className="bg-black/60 backdrop-blur-xl border-[#D4AF37]/20 rounded-2xl shadow-2xl overflow-hidden relative">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div 
                key="step1" 
                initial={{ opacity: 0, x: -20 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: 20 }}
              >
                <CardContent className="p-8">
                  <form onSubmit={handleEmailLogin} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">Email Address</Label>
                      <Input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className="bg-black/50 border-white/10 h-12 text-[#D4AF37] focus-visible:ring-[#D4AF37]/50" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="password" className="text-xs uppercase tracking-wider text-muted-foreground">Password</Label>
                      </div>
                      <Input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} className="bg-black/50 border-white/10 h-12 text-[#D4AF37] focus-visible:ring-[#D4AF37]/50" />
                    </div>
                    <Button type="submit" disabled={loading} className="w-full h-12 bg-[#D4AF37] text-black hover:bg-[#D4AF37]/90 text-sm tracking-[0.2em] uppercase font-bold rounded-lg">
                      {loading ? "Authenticating..." : "Sign In"}
                    </Button>
                  </form>

                  <div className="mt-6 flex items-center gap-4">
                    <div className="h-px bg-white/10 flex-grow" />
                    <span className="text-xs uppercase tracking-wider text-muted-foreground">Or</span>
                    <div className="h-px bg-white/10 flex-grow" />
                  </div>

                  <Button type="button" onClick={handleGoogleLogin} variant="outline" className="w-full mt-6 h-12 border-white/10 text-white hover:bg-white/5 text-sm tracking-wider rounded-lg">
                    Sign in with Google
                  </Button>

                  <div className="mt-8 text-center text-sm text-muted-foreground">
                    New to Aura? <Link href="/register" className="text-[#D4AF37] hover:underline ml-1">Create an account</Link>
                  </div>
                </CardContent>
              </motion.div>
            ) : (
              <motion.div 
                key="step2" 
                initial={{ opacity: 0, x: -20 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: 20 }}
              >
                <CardContent className="p-8 flex flex-col items-center">
                  <ShieldCheck className="w-16 h-16 text-[#D4AF37] mb-6" strokeWidth={1.5} />
                  <h2 className="text-2xl font-serif text-white mb-2">Two-Factor Auth</h2>
                  <p className="text-sm text-muted-foreground text-center mb-8">Enter the 6-digit code from your authenticator app.</p>
                  
                  <form onSubmit={handleVerify2FA} className="w-full space-y-6">
                    <div className="space-y-2">
                      <Input 
                        type="text" 
                        maxLength={6} 
                        required 
                        value={otp} 
                        onChange={e => setOtp(e.target.value)} 
                        className="bg-black/80 border-[#D4AF37]/40 h-16 text-center text-3xl tracking-[0.5em] text-[#D4AF37] focus-visible:ring-[#D4AF37] rounded-lg" 
                        placeholder="------"
                      />
                    </div>
                    <Button type="submit" disabled={loading} className="w-full h-12 bg-[#D4AF37] text-black hover:bg-[#D4AF37]/90 text-sm tracking-[0.2em] uppercase font-bold rounded-lg">
                      {loading ? "Verifying..." : "Verify Identity"}
                    </Button>
                    <Button type="button" onClick={handleCancel2FA} variant="ghost" className="w-full text-muted-foreground hover:text-white uppercase tracking-wider text-xs">
                      Cancel
                    </Button>
                  </form>
                </CardContent>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </div>
    </div>
  );
}
