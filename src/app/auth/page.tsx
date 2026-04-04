"use client";

import React, { useState } from "react";
import { 
  Zap, 
  Mail, 
  Lock, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles,
  Fingerprint,
  Cpu,
  Key
} from "lucide-react";
import { auth, db } from "@/lib/firebase/config";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile 
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { FIRESTORE_SCHEMA } from "@/lib/firebase/schema";
import { motion, AnimatePresence } from "framer-motion";
import { InteractiveButton } from "@/components/InteractiveButton";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;
    
    setLoading(true);
    setError("");

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        window.location.href = "/dashboard";
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        
        await setDoc(doc(db, FIRESTORE_SCHEMA.USERS, userCredential.user.uid), {
          uid: userCredential.user.uid,
          display_name: name,
          email: email,
          created_at: serverTimestamp(),
          meta_connected: false
        });
        
        window.location.href = "/dashboard";
      }
    } catch (err: unknown) {
      const error = err as Error;
      setError(error?.message || "Authentication failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0 }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 mesh-gradient relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none opacity-30">
        <div className="absolute top-[20%] left-[10%] w-64 h-64 bg-violet-600/20 blur-[100px] rounded-full animate-float" />
        <div className="absolute bottom-[20%] right-[10%] w-64 h-64 bg-rose-600/20 blur-[100px] rounded-full animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <motion.div 
        className="w-full max-w-md relative z-10"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Logo Section */}
        <div className="text-center mb-12 space-y-4">
           <motion.div 
             className="inline-flex p-4 rounded-[2rem] bg-gradient-to-br from-violet-600 to-fuchsia-600 shadow-2xl shadow-violet-500/40 relative group"
             whileHover={{ scale: 1.1, rotate: 10 }}
           >
              <Zap className="w-10 h-10 text-white animate-pulse" />
              <div className="absolute inset-0 rounded-[2rem] ring-4 ring-violet-500/20 animate-ping" />
           </motion.div>
           <div className="space-y-1">
              <h1 className="text-4xl font-black tracking-tighter italic">Vortex<span className="text-violet-600">Lite</span></h1>
              <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-50">
                 <Fingerprint className="w-3 h-3" />
                 Neural Access Point
              </div>
           </div>
        </div>

        {/* Auth Card */}
        <div className="card-premium p-8 md:p-10 bg-white/40 dark:bg-black/40 backdrop-blur-3xl glow-border">
          <div className="mb-10 text-center space-y-2">
            <h2 className="text-2xl font-black uppercase tracking-tighter italic">
              {isLogin ? "System Entry" : "Register Node"}
            </h2>
            <p className="text-muted-foreground text-xs font-bold">
              {isLogin ? "Authenticate to initiate automation" : "Provide credentials to provision a new account"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-4 rounded-2xl bg-rose-500/10 text-rose-500 text-[10px] font-black flex items-center gap-2 border border-rose-500/20 uppercase tracking-widest leading-relaxed"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" /> {error}
                </motion.div>
              )}
            </AnimatePresence>

            {!isLogin && (
              <motion.div variants={itemVariants} className="space-y-2 group">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] ml-1 group-focus-within:text-violet-500 transition-colors">Admin Name</label>
                <div className="relative">
                  <Fingerprint className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/30 group-focus-within:text-violet-500 transition-all" />
                  <input 
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your master name"
                    className="w-full pl-12 pr-6 py-4 rounded-2xl border border-transparent bg-gray-50/50 dark:bg-white/5 focus:bg-white dark:focus:bg-black/40 focus:border-violet-500/20 focus:ring-4 focus:ring-violet-500/5 outline-none transition-all placeholder:text-[10px] placeholder:font-black placeholder:uppercase font-bold text-sm"
                  />
                </div>
              </motion.div>
            )}

            <motion.div variants={itemVariants} className="space-y-2 group">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] ml-1 group-focus-within:text-violet-500 transition-colors">Access Email</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/30 group-focus-within:text-violet-500 transition-all" />
                <input 
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@vortexlite.com"
                  className="w-full pl-12 pr-6 py-4 rounded-2xl border border-transparent bg-gray-50/50 dark:bg-white/5 focus:bg-white dark:focus:bg-black/40 focus:border-violet-500/20 focus:ring-4 focus:ring-violet-500/5 outline-none transition-all placeholder:text-[10px] placeholder:font-black placeholder:uppercase font-bold text-sm"
                />
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-2 group">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] ml-1 group-focus-within:text-violet-500 transition-colors">Security Code</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/30 group-focus-within:text-violet-500 transition-all" />
                <input 
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-6 py-4 rounded-2xl border border-transparent bg-gray-50/50 dark:bg-white/5 focus:bg-white dark:focus:bg-black/40 focus:border-violet-500/20 focus:ring-4 focus:ring-violet-500/5 outline-none transition-all placeholder:text-[10px] placeholder:font-black placeholder:uppercase font-bold text-sm"
                />
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="pt-4">
              <InteractiveButton 
                type="submit" 
                disabled={loading}
                variant="premium"
                className="w-full py-5 text-[10px] uppercase tracking-[0.3em] shadow-violet-600/30 font-black"
              >
                {loading ? <Cpu className="w-5 h-5 animate-spin" /> : (
                  <>
                    {isLogin ? "Login to Engine" : "Create Master Account"}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </InteractiveButton>
            </motion.div>
          </form>

          <motion.div variants={itemVariants} className="mt-8 text-center space-y-4">
             <button 
                onClick={() => setIsLogin(!isLogin)}
                className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] hover:text-violet-500 transition-colors border-b border-transparent hover:border-violet-500/30 pb-1"
             >
               {isLogin ? "Need a new account? Register now" : "Already registered? Login to portal"}
             </button>
             
             <div className="flex items-center justify-center gap-6 pt-6 opacity-30">
                <ShieldCheck className="w-6 h-6 hover:text-violet-500 transition-colors" />
                <Sparkles className="w-6 h-6 hover:text-violet-500 transition-colors" />
                <Key className="w-6 h-6 hover:text-violet-500 transition-colors" />
             </div>
          </motion.div>
        </div>

        {/* Footer Info */}
        <motion.p variants={itemVariants} className="mt-8 text-center text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.4em]">
           VortexLite Neural Link © 2026
        </motion.p>
      </motion.div>
    </div>
  );
}
