"use client";

import React, { useState, useEffect } from "react";
import { 
  Zap, 
  Mail, 
  Lock, 
  ArrowRight, 
  CheckCircle2, 
  Loader2, 
  ShieldCheck,
  UserPlus,
  LogIn,
  Ban
} from "lucide-react";
import { 
  auth 
} from "@/lib/firebase/config";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup,
  onAuthStateChanged,
  User
} from "firebase/auth";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  // Auth Redirect if already logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        router.push("/dashboard/rules");
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      router.push("/dashboard/rules");
    } catch (err: any) {
      setError(err?.message || "Authentication failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      router.push("/dashboard/rules");
    } catch (err: any) {
      setError(err?.message || "Google Sign-In failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 bg-[hsl(var(--background))] overflow-hidden">
      {/* Animated Glow Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-violet-600/20 blur-[150px] rounded-full" 
        />
        <motion.div 
          animate={{ scale: [1, 1.3, 1], opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 10, repeat: Infinity, delay: 1 }}
          className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-fuchsia-600/20 blur-[150px] rounded-full" 
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-lg"
      >
        <div className="card-premium p-8 md:p-12 bg-white/80 dark:bg-black/40 backdrop-blur-3xl shadow-2xl space-y-10">
          
          {/* Logo & Toggle */}
          <div className="text-center space-y-3">
            <div className="inline-flex p-3 rounded-2xl bg-violet-600 shadow-xl shadow-violet-500/20 mb-4 animate-float">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {isLogin ? "Welcome Back to " : "Join "} 
              <span className="gradient-text">VortexLite</span>
            </h1>
            <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest flex items-center justify-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Secure Authentication Suite
            </p>
          </div>

          <AnimatePresence mode="wait">
            <form onSubmit={handleAuth} className="space-y-6">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }} 
                  animate={{ opacity: 1, x: 0 }}
                  className="p-4 rounded-xl bg-rose-100 dark:bg-rose-900/30 text-rose-600 text-xs font-bold ring-1 ring-rose-500/20 flex items-center gap-2"
                >
                  <Ban className="w-4 h-4" /> {error}
                </motion.div>
              )}

              <div className="space-y-4">
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-violet-500" />
                  <input 
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Admin Email"
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border bg-white dark:bg-black/20 focus:ring-2 focus:ring-violet-500 outline-none transition-all placeholder:text-muted-foreground/50 font-medium"
                  />
                </div>

                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-violet-500" />
                  <input 
                    type="password"
                    required
                    min={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Security Credential"
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border bg-white dark:bg-black/20 focus:ring-2 focus:ring-violet-500 outline-none transition-all placeholder:text-muted-foreground/50 font-medium"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-lg transition-all shadow-xl shadow-violet-500/20 flex items-center justify-center gap-3 disabled:opacity-50 active:scale-[0.98]"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                  <>
                    {isLogin ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                    {isLogin ? "Authenticate Engine" : "Create Master Account"}
                  </>
                )}
              </button>
            </form>
          </AnimatePresence>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-100 dark:border-white/5" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-white dark:bg-black/0 px-4 text-muted-foreground font-bold tracking-widest">Or Continue With</span></div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <button 
              onClick={handleGoogleSignIn}
              className="flex items-center justify-center gap-3 py-4 rounded-2xl border border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5 transition-all font-bold text-sm"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
              Sign in with Google Matrix
            </button>
          </div>

          <div className="text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm font-bold text-violet-600 hover:text-violet-500 underline underline-offset-8 decoration-violet-500/30 transition-all"
            >
              {isLogin ? "New user? Create a Master Account" : "Registered? Access the Engine Gateway"}
            </button>
          </div>

          <div className="pt-4 flex items-center justify-center gap-3 opacity-50 px-8 text-[10px] uppercase font-extrabold tracking-[0.2em] text-center leading-loose">
            <ShieldCheck className="w-3 h-3" /> Encrypted Endpoint Protection Active
          </div>
        </div>
      </motion.div>
    </div>
  );
}
