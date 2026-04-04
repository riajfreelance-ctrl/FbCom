"use client";

import React, { useState, useEffect } from "react";
import { 
  Zap, 
  Brain, 
  History, 
  TrendingUp, 
  MessageSquare, 
  CheckCircle2, 
  ArrowUpRight,
  Plus,
  Activity,
  ChevronRight,
  Sparkles,
  Search,
  Globe,
  Settings,
  ShieldCheck,
  ChevronDown,
  X,
  Bot,
  BrainCircuit,
  ActivitySquare,
  Cpu,
  Fingerprint,
  Layers,
  Database
} from "lucide-react";
import { auth, db } from "@/lib/firebase/config";
import { collection, query, where, getDocs, limit, orderBy } from "firebase/firestore";
import { FIRESTORE_SCHEMA } from "@/lib/firebase/schema";
import { onAuthStateChanged } from "firebase/auth";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { InteractiveButton } from "@/components/InteractiveButton";

export default function DashboardOverview() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    totalReplies: 0,
    activeRules: 0,
    successRate: 0, 
  });
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth || !db) return;
    const unsubscribe = onAuthStateChanged(auth, async (currentUser: any) => {
      setUser(currentUser);
      if (currentUser && db) {
        try {
          const rulesSnapshot = await getDocs(query(
            collection(db, FIRESTORE_SCHEMA.LEARNED_DATA),
            where("uid", "==", currentUser.uid)
          ));
          
          const logsQuery = query(
            collection(db, FIRESTORE_SCHEMA.AUTOMATION_HISTORY),
            where("uid", "==", currentUser.uid),
            orderBy("executed_at", "desc"),
            limit(5)
          );
          const logsSnapshot = await getDocs(logsQuery);

          const allLogsSnapshot = await getDocs(query(
            collection(db, FIRESTORE_SCHEMA.AUTOMATION_HISTORY),
            where("uid", "==", currentUser.uid)
          ));

          const successCount = allLogsSnapshot.docs.filter(d => d.data().status === "SUCCESS").length;
          const totalLogs = allLogsSnapshot.docs.length;

          setStats({
            totalReplies: totalLogs,
            activeRules: rulesSnapshot.docs.length,
            successRate: totalLogs > 0 ? Math.round((successCount / totalLogs) * 100) : 0,
          });

          setRecentLogs(logsSnapshot.docs.map(d => ({ id: d.id, ...d.data() })));
        } catch (error) {
          console.error("Dashboard Stats Fetch Error:", error);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  if (loading) return (
    <div className="flex h-[50vh] flex-col items-center justify-center gap-6">
      <div className="w-10 h-10 border-2 border-slate-200 border-t-[#4b205d] rounded-full animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Syncing Vortex Core...</p>
    </div>
  );

  return (
    <motion.div 
      className="space-y-16 pb-20 selection:bg-[#4b205d] selection:text-white"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* 
        EXECUTIVE TELEMETRY HERO 
        Architected by Antigravity Core Team
      */}
      <motion.div variants={itemVariants} className="space-y-3 relative">
         <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#4b205d]/10 flex items-center justify-center text-[#4b205d]">
               <Layers className="w-4 h-4" />
            </div>
            <h1 className="text-4xl md:text-6xl font-black premium-serif italic text-slate-900 tracking-tighter uppercase leading-none">
               Nexus Overview
            </h1>
         </div>
         <p className="text-slate-400 font-bold uppercase tracking-[0.4em] text-[10px] italic border-l-2 border-[#4b205d]/20 pl-8">
            Monitoring {stats.activeRules} active automation clusters across 100% encrypted neural nodes.
         </p>
      </motion.div>

      {/* Main Grid Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        
        {/* Left Primary Pillar */}
        <div className="lg:col-span-1 space-y-12">
           <motion.div variants={itemVariants} className="minimal-card p-12 bg-white border border-slate-50 space-y-10 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-[-10%] right-[-10%] opacity-5 text-[#4b205d] group-hover:rotate-12 transition-transform duration-[10s]">
                 <MessageSquare className="w-40 h-40" />
              </div>
              <div className="space-y-1">
                 <h3 className="text-2xl font-black italic premium-serif text-slate-900 leading-none">Signals Hub</h3>
                 <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest leading-none">Total Replies Sync</p>
              </div>
              <div className="text-7xl font-black italic tracking-tighter text-[#4b205d] relative z-10">
                 {stats.totalReplies}
              </div>
           </motion.div>

           <motion.div variants={itemVariants} className="minimal-card p-10 bg-[#4b205d] text-white space-y-8 shadow-xl shadow-[#4b205d]/30 group hover:scale-[1.02] transition-transform">
              <div className="flex items-center justify-between mb-8">
                 <div className="p-4 rounded-2xl bg-white/10 ring-1 ring-white/20 text-white shadow-xl glow-pulse">
                    <BrainCircuit className="w-6 h-6" />
                 </div>
                 <div className="px-3 py-1 bg-white/10 rounded-full border border-white/20 text-[8px] font-black uppercase tracking-widest text-emerald-400">Node_Active</div>
              </div>
              <div className="space-y-1">
                 <h4 className="text-5xl font-black italic tracking-tighter text-white leading-none">{stats.activeRules}</h4>
                 <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] leading-none italic mt-2">Active Neural Matrix Cluster</p>
              </div>
           </motion.div>
        </div>

        {/* Center Analysis Matrix */}
        <div className="lg:col-span-2">
           <motion.div variants={itemVariants} className="minimal-card p-14 bg-white border border-slate-50 h-full flex flex-col items-center justify-center text-center space-y-16 relative overflow-hidden shadow-2xl">
              <div className="absolute top-12 left-12 text-left space-y-1">
                 <h3 className="text-3xl font-black italic premium-serif text-slate-900 leading-none">Efficiency</h3>
                 <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.4em] italic leading-none">Response Accuracy & Precision</p>
              </div>

              {/* Holographic Gauge Node */}
              <div className="relative w-80 h-80 flex items-center justify-center">
                 <div className="absolute inset-0 bg-[#4b205d]/5 rounded-full blur-3xl opacity-40 animate-pulse" />
                 <svg className="w-full h-full -rotate-90 relative z-10">
                    <circle 
                       cx="160" cy="160" r="140" 
                       className="stroke-slate-50 fill-none" 
                       strokeWidth="24" 
                    />
                    <motion.circle 
                       cx="160" cy="160" r="140" 
                       className="stroke-[#4b205d] fill-none" 
                       strokeWidth="24"
                       strokeDasharray="879.65"
                       initial={{ strokeDashoffset: 879.65 }}
                       animate={{ strokeDashoffset: 879.65 - (879.65 * stats.successRate) / 100 }}
                       transition={{ duration: 2, ease: "easeOut" }}
                       strokeLinecap="round"
                    />
                 </svg>
                 <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2">
                    <span className="text-8xl font-black italic tracking-tighter text-slate-900">{stats.successRate}<span className="text-4xl text-slate-200">%</span></span>
                    <span className="text-[11px] font-black uppercase tracking-[0.5em] text-[#4b205d] glow-pulse italic">Optimal_Sync</span>
                 </div>
              </div>

              <div className="flex items-center gap-16 pt-10 border-t border-slate-50 w-full justify-center opacity-40 group-hover:opacity-100 transition-opacity">
                 <div className="flex items-center gap-4">
                    <div className="w-3 h-3 rounded-full bg-[#4b205d]" />
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Primary_Nexus</span>
                 </div>
                 <div className="flex items-center gap-4">
                    <div className="w-3 h-3 rounded-full bg-slate-100" />
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Signal_Deviation</span>
                 </div>
              </div>
           </motion.div>
        </div>

        {/* Right Status Pillar */}
        <div className="lg:col-span-1 space-y-12">
           {/* Member Registry Widget */}
           <motion.div variants={itemVariants} className="minimal-card p-10 bg-white border border-slate-50 space-y-8 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-50 pb-6 mb-8">
                 <h3 className="text-xl font-black italic premium-serif text-slate-900">Registry</h3>
                 <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center cursor-pointer hover:bg-slate-100 transition-all text-slate-300">
                    <Plus className="w-5 h-5" />
                 </div>
              </div>
              <div className="grid grid-cols-2 gap-8">
                 {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex flex-col items-center gap-3 group/member">
                       <div className="w-14 h-14 rounded-2xl border-2 border-white shadow-2xl bg-slate-50 overflow-hidden ring-4 ring-slate-50 ring-offset-2 transition-all group-hover/member:ring-[#4b205d]/10">
                          <img src={`https://i.pravatar.cc/100?img=${i+20}`} alt="Operator" className="w-full h-full object-cover grayscale group-hover/member:grayscale-0 transition-all duration-700" />
                       </div>
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic group-hover/member:text-[#4b205d] transition-colors">Active</span>
                    </div>
                 ))}
              </div>
           </motion.div>

           {/* Integrated Module Stats Widget */}
           <motion.div variants={itemVariants} className="minimal-card p-10 bg-white border border-slate-50 space-y-8 shadow-xl">
              <h3 className="text-xl font-black italic premium-serif text-slate-900 leading-none">Linking Status</h3>
              <div className="space-y-5">
                 {[
                   { n: "Meta Hub", s: true, c: "bg-emerald-500", i: Globe },
                   { n: "Vortex Intelligence", s: true, c: "bg-[#4b205d]", i: Bot },
                   { n: "Shadow Matrix", s: false, c: "bg-slate-200", i: Fingerprint },
                 ].map((mod, i) => (
                    <div key={i} className={cn(
                       "p-6 rounded-[2rem] flex items-center justify-between transition-all group/mod cursor-pointer relative overflow-hidden",
                       mod.s ? "bg-white border border-slate-100 shadow-sm" : "bg-slate-50/50 border border-transparent opacity-40 grayscale"
                    )}>
                       <div className="flex items-center gap-4 relative z-10">
                          <div className={cn("p-3 rounded-xl bg-slate-50 transition-colors group-hover/mod:bg-[#4b205d] group-hover/mod:text-white", mod.s ? 'text-[#4b205d]' : 'text-slate-300')}>
                             <mod.i className="w-4 h-4" />
                          </div>
                          <span className="text-[11px] font-black uppercase tracking-widest text-slate-900 italic">{mod.n}</span>
                       </div>
                       <div className={cn("w-2 h-2 rounded-full", mod.s ? "bg-emerald-400 glow-pulse" : "bg-slate-300")} />
                    </div>
                 ))}
              </div>
           </motion.div>
        </div>

      </div>

      {/* Audit Registry Terminal Footer */}
      <motion.div variants={itemVariants} className="minimal-card p-14 bg-white border border-slate-50 relative overflow-hidden shadow-2xl">
         <div className="absolute top-[-20%] right-[-10%] opacity-5 group-hover:rotate-12 transition-transform duration-[10s]">
            <Database className="w-80 h-80" />
         </div>
         <div className="flex items-center justify-between mb-16 relative z-10">
            <div className="space-y-1">
               <h3 className="text-3xl font-black italic premium-serif text-slate-900 uppercase tracking-tighter">Audit Registry</h3>
               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 italic">Centralized Neural Telemetry Storage</p>
            </div>
            <Link href="/dashboard/logs">
               <InteractiveButton variant="premium" className="px-10 py-4 text-[10px] font-black uppercase tracking-[0.5em] bg-[#4b205d]">Access Full History Hub <ArrowUpRight className="w-5 h-5 ml-3" /></InteractiveButton>
            </Link>
         </div>

         <div className="space-y-8 relative z-10">
            {recentLogs.map((log, idx) => (
               <div key={log.id} className="flex flex-col md:flex-row md:items-center justify-between p-8 rounded-[3rem] bg-slate-50 transition-all border border-transparent hover:border-[#4b205d]/10 hover:bg-white hover:shadow-2xl group/log cursor-default">
                  <div className="flex items-center gap-8">
                     <div className="w-16 h-16 rounded-[2rem] bg-white flex items-center justify-center text-[#4b205d] shadow-xl group-hover/log:scale-90 transition-transform ring-1 ring-slate-100">
                        <MessageSquare className="w-6 h-6" />
                     </div>
                     <div className="space-y-2">
                        <p className="text-sm font-bold text-slate-900 group-hover/log:text-[#4b205d] transition-colors line-clamp-1 italic">"{log.original_comment}"</p>
                        <div className="flex items-center gap-4">
                           <span className={cn(
                              "text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border shadow-sm",
                              log.status === "SUCCESS" ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-rose-50 text-rose-600 border-rose-100"
                           )}>NODE_{log.status}</span>
                           <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">{log.id.substring(0, 12)}</span>
                        </div>
                     </div>
                  </div>
                  <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest italic mt-6 md:mt-0 opacity-40 group-hover/log:opacity-100">
                     {log.executed_at?.toDate().toLocaleTimeString()} :: SIGNAL_SYNCED
                  </div>
               </div>
            ))}
         </div>
      </motion.div>

    </motion.div>
  );
}
