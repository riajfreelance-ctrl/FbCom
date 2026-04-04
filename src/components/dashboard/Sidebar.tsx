"use client";

import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Brain, 
  History, 
  Settings, 
  LogOut,
  BrainCircuit,
  Zap,
  Activity,
  ShieldCheck,
  ChevronRight,
  Menu,
  X,
  User,
  Fingerprint
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { auth, db } from "@/lib/firebase/config";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { FIRESTORE_SCHEMA } from "@/lib/firebase/schema";

const navItems = [
  { name: "Executive Hub", href: "/dashboard", icon: LayoutDashboard, tag: "LIVE" },
  { name: "Neural Matrix", href: "/dashboard/rules", icon: Brain, tag: "AI" },
  { name: "Audit Stream", href: "/dashboard/logs", icon: History, tag: "SYNC" },
  { name: "System Logic", href: "/dashboard/settings", icon: Settings, tag: "CORE" },
];

export const Sidebar = () => {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!auth) return;
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribeAuth();
  }, []);

  const handleLogout = async () => {
    if (confirm("Terminate neural uplink session?")) {
      if (auth) await signOut(auth);
      window.location.href = "/";
    }
  };

  if (!mounted) return null;

  return (
    <>
      {/* 
        WORLD-CLASS NEURAL NEXUS SIDEBAR 
        Architected by Antigravity Core Team
      */}
      <motion.aside
        initial={false}
        animate={{ 
          width: isExpanded ? 280 : 80,
        }}
        transition={{ type: "spring", damping: 30, stiffness: 300, mass: 0.8 }}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => setIsExpanded(false)}
        className={cn(
          "sculpted-sidebar nexus-glass hidden lg:flex flex-col border-r border-white/5",
          "h-[calc(100vh-48px)] fixed top-6 left-6 z-[1000] group overflow-hidden"
        )}
      >
        {/* Dynamic Logo Area */}
        <div className="h-24 flex items-center px-5 gap-4 border-b border-white/5">
           <div className="w-12 h-12 shrink-0 rounded-2xl bg-white text-[#4b205d] flex items-center justify-center shadow-2xl relative transition-transform group-hover:rotate-6">
              <BrainCircuit className="w-7 h-7 glow-pulse" />
           </div>
           <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex-1 flex flex-col"
                >
                   <span className="text-sm font-black tracking-tighter premium-serif italic">Vortex<span className="text-white/40 not-italic ml-0.5">Lite</span></span>
                   <span className="text-[8px] font-black uppercase tracking-[0.4em] text-white/20">Protocol_v2.1</span>
                </motion.div>
              )}
           </AnimatePresence>
        </div>

        {/* Telemetry Gauge Mini (Expands) */}
        <div className="px-5 py-8 space-y-6">
           <AnimatePresence>
              {isExpanded && (
                 <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="p-5 rounded-[2rem] bg-white/5 border border-white/5 space-y-4"
                 >
                    <div className="flex items-center justify-between">
                       <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Core_Stability</span>
                       <Activity className="w-3 h-3 text-emerald-400" />
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                       <motion.div 
                          className="h-full bg-emerald-400" 
                          initial={{ width: 0 }}
                          animate={{ width: "94%" }}
                       />
                    </div>
                 </motion.div>
              )}
           </AnimatePresence>
        </div>

        {/* Navigation Grid */}
        <nav className="flex-1 px-3 space-y-3 mt-4 flex flex-col items-center">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "w-full py-6 flex items-center justify-center group relative z-10 transition-all duration-500",
                  isActive ? "text-[#4b205d]" : "text-white/40 hover:text-white"
                )}
              >
                <div className="w-[80px] flex items-center justify-center shrink-0">
                   <item.icon className={cn("w-6 h-6 transition-transform group-hover:scale-110", isActive ? "glow-pulse" : "")} />
                </div>
                
                <AnimatePresence>
                   {isExpanded && (
                     <motion.div
                       initial={{ opacity: 0, x: -10 }}
                       animate={{ opacity: 1, x: 0 }}
                       exit={{ opacity: 0, x: -10 }}
                       className="flex-1 flex items-center justify-between pr-4 overflow-hidden whitespace-nowrap"
                     >
                        <span className="text-[10px] font-black uppercase tracking-widest">{item.name}</span>
                        <span className={cn(
                           "text-[7px] font-black px-1.5 py-0.5 rounded-md border",
                           isActive ? "bg-[#4b205d] border-[#4b205d] text-white" : "bg-white/5 border-white/10 text-white/40"
                        )}>
                           {item.tag}
                        </span>
                     </motion.div>
                   )}
                </AnimatePresence>

                {isActive && (
                  <motion.div 
                    layoutId="desktopActiveNexus"
                    transition={{ type: "spring", damping: 15, stiffness: 100 }}
                    className="absolute inset-y-1.5 inset-x-3 bg-white rounded-3xl -z-10 shadow-2xl"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Identity Matrix */}
        <div className={cn(
           "mt-auto p-3 border-t border-white/5 transition-all",
           isExpanded ? "bg-white/5" : "bg-transparent"
        )}>
          <div className="flex items-center gap-4 px-2 py-3 rounded-2xl hover:bg-white/5 transition-all cursor-pointer group/user">
             <div className="w-10 h-10 shrink-0 rounded-2xl bg-white/10 flex items-center justify-center relative overflow-hidden">
                {user?.photoURL ? (
                   <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
                ) : (
                   <User className="w-5 h-5 text-white/40" />
                )}
                {/* Online Indicator */}
                <div className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-emerald-400 border border-black shadow-glow" />
             </div>
             
             <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex-1 overflow-hidden"
                  >
                     <p className="text-[10px] font-black text-white/90 truncate leading-none uppercase tracking-tighter">
                        {user?.displayName || "Operator_61"}
                     </p>
                     <p className="text-[8px] font-black text-white/20 uppercase tracking-[0.2em] mt-1 italic">Vortex_Elite_Plan</p>
                  </motion.div>
                )}
             </AnimatePresence>

             {isExpanded && (
                <button onClick={handleLogout} className="p-2 rounded-xl text-white/20 hover:text-rose-400 transition-colors">
                   <LogOut className="w-4 h-4" />
                </button>
             )}
          </div>
        </div>
      </motion.aside>

      {/* 
         MOBILE NEURAL BOTTOM NAV 
         High-End Glassmorphism Variant
      */}
      <nav className="lg:hidden fixed bottom-6 left-6 right-6 h-20 nexus-glass !bg-[#4b205d]/90 rounded-[2.5rem] z-[1000] px-8 flex items-center justify-around shadow-2xl border-white/10 ring-1 ring-white/10">
        <AnimatePresence>
          {navItems.map((item) => {
             const isActive = pathname === item.href;
             return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  className={cn(
                     "flex flex-col items-center justify-center transition-all duration-500 relative py-2",
                     isActive ? "text-white" : "text-white/30"
                  )}
                >
                   {isActive && (
                      <motion.div 
                        layoutId="mobileActiveNexus"
                        transition={{ type: "spring", damping: 12, stiffness: 100 }}
                        className="absolute inset-0 -top-1 bottom-1 bg-white/10 rounded-2xl -z-10 ring-1 ring-white/20" 
                      />
                   )}
                   <item.icon className={cn("w-6 h-6", isActive ? "glow-pulse" : "")} />
                   <span className={cn(
                      "text-[7px] font-black uppercase tracking-[0.2em] mt-1.5 transition-all",
                      isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
                   )}>{item.name.split(' ')[0]}</span>
                </Link>
             );
          })}
        </AnimatePresence>
        <button onClick={handleLogout} className="text-white/20 p-2">
           <LogOut className="w-5 h-5" />
        </button>
      </nav>
    </>
  );
};
