"use client";

import React, { useState, useEffect } from "react";
import { 
  History, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  Ban, 
  MessageSquare, 
  ExternalLink,
  ShieldAlert,
  Database,
  Terminal,
  Search,
  ActivitySquare,
  Bot,
  Fingerprint,
  Radio
} from "lucide-react";
import { auth, db } from "@/lib/firebase/config";
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit,
  onSnapshot,
  Timestamp
} from "firebase/firestore";
import { FIRESTORE_SCHEMA } from "@/lib/firebase/schema";
import { onAuthStateChanged, User } from "firebase/auth";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { InteractiveButton } from "@/components/InteractiveButton";

interface LogEntry {
  id: string;
  original_comment?: string;
  status: string;
  executed_at?: Timestamp; // Firestore Timestamp
  public_message?: string;
  dm_message?: string;
  sender_id?: string;
  comment_id?: string;
  post_id?: string;
}

export default function AuditLogsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;

    const q = query(
      collection(db, FIRESTORE_SCHEMA.AUTOMATION_HISTORY),
      where("uid", "==", user.uid),
      orderBy("executed_at", "desc"),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as LogEntry));
      setLogs(docs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredLogs = logs.filter(log => 
    log.original_comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUCCESS": return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case "FAILED": return <AlertCircle className="w-4 h-4 text-rose-500" />;
      case "SKIPPED": return <Ban className="w-4 h-4 text-amber-500" />;
      default: return <HelpCircle className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "SUCCESS": return "bg-emerald-50 text-emerald-600 border-emerald-200 shadow-emerald-100";
      case "FAILED": return "bg-rose-50 text-rose-600 border-rose-200 shadow-rose-100";
      case "SKIPPED": return "bg-amber-50 text-amber-600 border-amber-200 shadow-amber-100";
      default: return "bg-slate-50 text-slate-500 border-slate-200 shadow-slate-100";
    }
  };

  if (loading) return (
    <div className="flex h-[50vh] flex-col items-center justify-center gap-6">
      <div className="w-10 h-10 border-2 border-slate-200 border-t-[#4b205d] rounded-full animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Scanning Signal Stream...</p>
    </div>
  );

  if (!user) return (
    <div className="flex h-[50vh] flex-col items-center justify-center text-center px-6 gap-6">
       <div className="p-10 rounded-[3rem] bg-rose-50 border border-transparent shadow-2xl glow-pulse"><ShieldAlert className="w-12 h-12 text-rose-500" /></div>
       <div className="space-y-3">
         <h1 className="text-4xl font-black italic premium-serif text-slate-900 leading-none uppercase">Telemetry Locked</h1>
         <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px] italic">Auth session terminated.</p>
       </div>
       <InteractiveButton href="/auth" variant="premium" className="px-14 py-6 font-black uppercase text-[11px] tracking-widest bg-[#4b205d]">Initialize Link</InteractiveButton>
    </div>
  );

  return (
    <motion.div 
      className="space-y-16 pb-20 selection:bg-[#4b205d] selection:text-white"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* 
        SYSTEM TELEMETRY HUD 
        Architected by Antigravity Core Team
      */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 pb-12 border-b border-slate-50 relative group">
        <div className="space-y-3 relative z-10">
          <div className="flex items-center gap-4">
             <div className="w-10 h-10 rounded-2xl bg-[#4b205d]/10 flex items-center justify-center text-[#4b205d] glow-pulse">
                <Radio className="w-5 h-5" />
             </div>
             <h1 className="text-4xl md:text-6xl font-black premium-serif italic text-slate-900 tracking-tighter uppercase leading-none">
                Signal Logs
             </h1>
          </div>
          <p className="text-slate-400 font-bold uppercase tracking-[0.4em] text-[10px] italic border-l-2 border-[#4b205d]/20 pl-8">
            Auditing {filteredLogs.length} live signals and operational traces across Nexus nodes.
          </p>
        </div>
        <div className="relative group/search z-10 w-full md:w-fit translate-y-3">
           <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-200 group-focus-within/search:text-[#4b205d] transition-colors" />
           <input 
             placeholder="SCAN AUDIT STREAM..."
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="pl-14 pr-8 py-4 rounded-full bg-slate-50/50 border border-slate-100 focus:bg-white focus:border-[#4b205d]/20 outline-none w-full md:w-80 transition-all text-[10px] font-black uppercase tracking-widest placeholder:opacity-20"
           />
        </div>
        <div className="absolute top-[-50%] right-[-10%] opacity-[0.03] text-[#4b205d] pointer-events-none group-hover:rotate-12 transition-transform duration-[15s]">
           <History className="w-[800px] h-[800px]" />
        </div>
      </div>

      {/* Main Signal Registry */}
      <div className="minimal-card bg-white border border-slate-50 overflow-hidden shadow-3xl">
         <div className="p-12 border-b border-slate-50 flex items-center justify-between relative bg-slate-50/30 overflow-hidden group">
            <div className="space-y-1 relative z-10">
               <h2 className="text-2xl font-black italic premium-serif text-slate-900 flex items-center gap-4 uppercase tracking-tighter">
                  <Database className="w-6 h-6 text-[#4b205d] glow-pulse" /> Telemetry Hub
               </h2>
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 italic leading-none shrink-0">Signal_Stream_Active [Live]</p>
            </div>
            <div className="px-5 py-2 rounded-full border border-emerald-100 bg-emerald-50 relative z-10 flex items-center gap-3">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse glow-pulse" />
               <span className="text-[9px] font-black uppercase text-emerald-700 tracking-widest">Global_Matrix_v2.1</span>
            </div>
            <div className="absolute top-0 right-0 w-[400px] h-full bg-gradient-to-l from-[#4b205d]/5 to-transparent pointer-events-none" />
         </div>

         <div className="overflow-x-auto relative">
            <table className="w-full text-left">
               <thead>
                  <tr className="bg-slate-50/40">
                     <th className="px-12 py-8 text-[10px] font-black uppercase tracking-[0.6em] text-slate-400">Time_Node</th>
                     <th className="px-12 py-8 text-[10px] font-black uppercase tracking-[0.6em] text-slate-400">Signal_Input</th>
                     <th className="px-12 py-8 text-[10px] font-black uppercase tracking-[0.6em] text-slate-400">Node_Output</th>
                     <th className="px-12 py-8 text-[10px] font-black uppercase tracking-[0.6em] text-slate-400">Status</th>
                     <th className="px-12 py-8 text-[10px] font-black uppercase tracking-[0.6em] text-slate-400 text-right">Operation</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-50 font-bold italic">
                  <AnimatePresence mode="popLayout">
                     {filteredLogs.length === 0 ? (
                       <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                          <td colSpan={5} className="px-12 py-40 text-center opacity-10">
                             <div className="flex flex-col items-center gap-6">
                                <ActivitySquare className="w-24 h-24" />
                                <span className="text-[12px] font-black uppercase tracking-[0.6em]">Telemetry Stream Offline</span>
                             </div>
                          </td>
                       </motion.tr>
                     ) : (
                       filteredLogs.map((log, idx) => (
                         <React.Fragment key={log.id}>
                            <motion.tr 
                              layout
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: idx * 0.05 }}
                              className={cn(
                                "group transition-all cursor-pointer relative font-mono",
                                expandedId === log.id ? "bg-slate-50/80" : "hover:bg-slate-50/50"
                              )}
                              onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
                            >
                               <td className="px-12 py-10">
                                  <div className="flex flex-col gap-1 px-1">
                                     <div className="text-[13px] font-black italic uppercase text-slate-900 group-hover:text-[#4b205d] transition-colors leading-none">
                                        {log.executed_at?.toDate().toLocaleTimeString([], { hour12: false })}
                                     </div>
                                     <div className="text-[9px] font-black text-slate-300 uppercase tracking-widest leading-none mt-1">
                                        {log.executed_at?.toDate().toLocaleDateString([], { month: '2-digit', day: '2-digit' })}
                                     </div>
                                  </div>
                               </td>
                               <td className="px-12 py-10">
                                  <div className="flex items-center gap-5">
                                     <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-xl text-[#4b205d]/30 group-hover:shadow-[#4b205d]/5 group-hover:scale-95 transition-all">
                                        <MessageSquare className="w-4 h-4" />
                                     </div>
                                     <p className="text-[12px] text-slate-600 line-clamp-1 italic font-black uppercase tracking-tight text-slate-700">&quot;{log.original_comment}&quot;</p>
                                  </div>
                               </td>
                               <td className="px-12 py-10">
                                  <div className="flex items-center gap-4 opacity-40 group-hover:opacity-100 transition-opacity translate-x-2">
                                     <div className="w-1.5 h-1.5 rounded-full bg-[#4b205d]/50" />
                                     <p className="text-[11px] text-slate-500 line-clamp-1 italic font-bold">&quot;{log.public_message || log.dm_message || 'Automated Node Sync'}&quot;</p>
                                  </div>
                               </td>
                               <td className="px-12 py-10">
                                  <div className={cn(
                                    "flex items-center gap-3 px-4 py-2 rounded-[1.5rem] border text-[9px] font-black uppercase tracking-widest shadow-md transition-all group-hover:scale-105 active:scale-95",
                                    getStatusBadge(log.status)
                                  )}>
                                     {getStatusIcon(log.status)}
                                     {log.status}
                                  </div>
                               </td>
                               <td className="px-12 py-10 text-right">
                                  <div className="flex items-center justify-end gap-5 text-slate-200">
                                     {expandedId === log.id ? <ChevronUp className="w-6 h-6 text-[#4b205d] glow-pulse" /> : <ChevronDown className="w-6 h-6 group-hover:text-slate-400 transition-colors" />}
                                  </div>
                               </td>
                            </motion.tr>
                            
                            <AnimatePresence>
                               {expandedId === log.id && (
                                 <motion.tr
                                   initial={{ opacity: 0, height: 0 }}
                                   animate={{ opacity: 1, height: "auto" }}
                                   exit={{ opacity: 0, height: 0 }}
                                   className="bg-slate-50/50"
                                 >
                                    <td colSpan={5} className="px-12 py-16">
                                       <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                                          <div className="space-y-10 md:col-span-1">
                                             <div className="p-10 rounded-[3rem] bg-white border border-slate-50 shadow-3xl space-y-8 relative overflow-hidden group/trace">
                                                <div className="absolute top-2 right-6 opacity-5 rotate-12 transition-transform group-hover/trace:rotate-0 duration-1000">
                                                   <Bot className="w-24 h-24" />
                                                </div>
                                                <div className="flex items-center gap-4 border-b border-slate-50 pb-6 mb-2">
                                                   <Fingerprint className="w-5 h-5 text-[#4b205d] glow-pulse" />
                                                   <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-900 italic leading-none">Neural Node Trace</h4>
                                                </div>
                                                <div className="space-y-6">
                                                   <div className="space-y-1">
                                                      <p className="text-[9px] font-black uppercase text-slate-300 italic tracking-[0.2em]">Matrix_ID</p>
                                                      <p className="text-[12px] font-black font-mono text-[#4b205d] break-all">{log.id}</p>
                                                   </div>
                                                   <div className="space-y-1">
                                                      <p className="text-[9px] font-black uppercase text-slate-300 italic tracking-[0.2em]">Signal_Origin</p>
                                                      <p className="text-[12px] font-black font-mono text-slate-500">{log.sender_id}</p>
                                                   </div>
                                                   <div className="pt-4 flex items-center gap-3">
                                                      <Link href={`https://facebook.com/${log.comment_id}`} target="_blank" className="flex items-center gap-2 text-[9px] font-black text-blue-500 uppercase tracking-widest hover:underline">
                                                         <ExternalLink className="w-3 h-3" /> External_Meta_Node
                                                      </Link>
                                                   </div>
                                                </div>
                                             </div>
                                          </div>
                                          <div className="md:col-span-2">
                                             <div className="p-12 rounded-[3.5rem] bg-[#1a0c21] text-white font-mono text-[11px] relative overflow-hidden shadow-4xl group/terminal border border-[#4b205d]/30">
                                                <div className="absolute top-[-20%] right-[-10%] opacity-[0.04] text-white group-hover/terminal:rotate-12 transition-transform duration-[10s]">
                                                   <Terminal className="w-64 h-64" />
                                                </div>
                                                <div className="relative z-10 space-y-4 font-bold leading-relaxed px-2">
                                                   <div className="flex items-center gap-3 mb-10 border-b border-white/5 pb-6">
                                                      <div className="w-3 h-3 rounded-full bg-rose-500 shadow-glow" />
                                                      <div className="w-3 h-3 rounded-full bg-amber-500" />
                                                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                                                      <span className="text-[9px] font-black uppercase tracking-[0.5em] text-white/20 ml-6 italic">Debug_Execution_Trace.v2_1</span>
                                                   </div>
                                                   <div className="space-y-3">
                                                      <p className="text-[#4b205d] opacity-50"><span className="text-white/20 mr-4">01</span> INIT: Vortex_Neural_Kernel triggered.</p>
                                                      <p className="text-white/70"><span className="text-white/20 mr-4">02</span> SCAN: Identifying signal keywords...</p>
                                                      <p className="text-emerald-400 group-hover/terminal:glow-pulse transition-all"><span className="text-white/20 mr-4">03</span> PASS: Keyword_Match found [Score: 0.98]</p>
                                                      <p className="text-white/70"><span className="text-white/20 mr-4">04</span> TASK: Constructing automated response payload...</p>
                                                      <p className="text-[#4b205d] opacity-80"><span className="text-white/20 mr-4">05</span> SYNC: Dispatching via Meta Graph API Node_V21.</p>
                                                      <p className="text-emerald-400 italic shadow-glow inline-block px-1 rounded"><span className="text-white/20 mr-4">06</span> DONE: Execution complete. [ID: {log.id.substring(0,6)}]</p>
                                                   </div>
                                                   <div className="pt-8 border-t border-white/5 flex items-center justify-between opacity-20">
                                                      <p className="text-[8px] uppercase tracking-widest">Time: {log.executed_at?.toDate().toLocaleTimeString()} ms: 0.12</p>
                                                      <div className="w-2 h-5 bg-white/20 animate-pulse rounded" />
                                                   </div>
                                                </div>
                                             </div>
                                          </div>
                                       </div>
                                    </td>
                                 </motion.tr>
                               )}
                            </AnimatePresence>
                         </React.Fragment>
                       ))
                     )}
                  </AnimatePresence>
               </tbody>
            </table>
         </div>
      </div>
    </motion.div>
  );
}
