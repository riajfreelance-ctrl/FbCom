"use client";

import React, { useState, useEffect } from "react";
import { 
  Search, 
  Bell, 
  User, 
  ChevronDown, 
  Zap, 
  Activity, 
  Globe,
  Settings,
  ShieldCheck,
  Cpu,
  Fingerprint
} from "lucide-react";
import { auth, db } from "@/lib/firebase/config";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { FIRESTORE_SCHEMA } from "@/lib/firebase/schema";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export const Header = () => {
  const [user, setUser] = useState<any>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => {
      unsubscribe();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header className="w-full flex items-center justify-between transition-all duration-500">
      {/* 
        NEURAL NEXUS FLOATING HEADER 
        Detached Island Architecture
      */}
      <div className="flex-1 flex items-center justify-between nexus-glass !bg-[#4b205d]/60 rounded-3xl h-16 px-6 border-white/5 shadow-2xl relative overflow-hidden group">
        
        {/* Holographic Signal Pulse */}
        <div className="absolute top-0 right-0 w-24 h-full bg-gradient-to-l from-white/5 to-transparent pointer-events-none" />
        
        {/* Search Logic */}
        <div className="flex-1 max-w-md relative group/search">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within/search:text-white transition-colors" />
          <input 
            placeholder="SCAN NEURAL DATA..."
            className="w-full bg-white/5 border border-white/5 rounded-2xl pl-12 pr-4 py-2 text-[10px] font-black uppercase tracking-widest text-white placeholder:text-white/10 focus:bg-white/10 focus:border-white/10 outline-none transition-all"
          />
        </div>

        {/* Global Telemetry Node */}
        <div className="hidden md:flex items-center gap-8 px-10 border-x border-white/5 h-1/2 mx-10">
           {[
             { label: "SYNC", value: "READY", icon: Cpu, color: "text-emerald-400" },
             { label: "LATENCY", value: "0ms", icon: Activity, color: "text-blue-400" },
           ].map((stat, i) => (
             <div key={i} className="flex items-center gap-3">
                <stat.icon className={cn("w-3 h-3", stat.color)} />
                <div className="flex flex-col">
                   <span className="text-[7px] font-black uppercase tracking-widest text-white/20">{stat.label}</span>
                   <span className={cn("text-[9px] font-black uppercase tracking-widest leading-none", stat.color)}>{stat.value}</span>
                </div>
             </div>
           ))}
        </div>

        {/* System Actions */}
        <div className="flex items-center gap-5">
           <div className="p-2.5 rounded-xl bg-white/5 text-white/40 hover:text-white cursor-pointer transition-all hover:bg-white/10 relative">
              <Bell className="w-4 h-4" />
              <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-rose-500 ring-2 ring-[#4b205d] shadow-glow" />
           </div>
           
           {/* User Proxy Node */}
           <div className="flex items-center gap-3 pl-5 border-l border-white/5 group/profile cursor-pointer">
              <div className="flex flex-col items-end">
                 <span className="text-[9px] font-black text-white uppercase tracking-widest italic">{user?.displayName?.split(' ')[0] || "Operator"}</span>
                 <span className="text-[7px] font-black uppercase text-white/20 tracking-[0.2em]">Tier_Elite</span>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/10 shadow-inner group-hover:scale-95 transition-transform">
                 <User className="w-5 h-5 text-white/40 group-hover:text-white" />
              </div>
           </div>
        </div>
      </div>
    </header>
  );
};
