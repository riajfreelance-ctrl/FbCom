"use client";

import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Settings, 
  Key, 
  ShieldCheck, 
  Trash2, 
  ExternalLink,
  ChevronRight,
  Database,
  Cloud,
  Layers,
  Lock,
  Cpu,
  Fingerprint,
  Activity,
  Bot,
  Zap,
  RefreshCcw,
  Terminal,
  Grid,
  Link2,
  Unlink,
  MessageSquare,
  Globe,
  HelpCircle
} from "lucide-react";
import { ConnectivityGuide } from "@/components/dashboard/ConnectivityGuide";
import { auth, db } from "@/lib/firebase/config";
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  deleteDoc, 
  doc, 
  onSnapshot 
} from "firebase/firestore";
import { FIRESTORE_SCHEMA } from "@/lib/firebase/schema";
import { onAuthStateChanged } from "firebase/auth";
import { motion, AnimatePresence } from "framer-motion";
import { InteractiveButton } from "@/components/InteractiveButton";
import { cn } from "@/lib/utils";

export default function SettingsDashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [connections, setConnections] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pageId, setPageId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser: any) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    const q = query(
      collection(db, FIRESTORE_SCHEMA.PAGE_CONNECTIONS),
      where("uid", "==", user.uid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
      setConnections(docs);
    });
    return () => unsubscribe();
  }, [user]);

  const handleAddConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageId || !accessToken || !user || !db) return;
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, FIRESTORE_SCHEMA.PAGE_CONNECTIONS), {
        uid: user.uid,
        page_id: pageId.trim(),
        access_token: accessToken.trim(),
        status: "ACTIVE",
        label: `Meta Node :: ${pageId.substring(0, 8)}`,
      });
      setPageId("");
      setAccessToken("");
    } catch (error) {
      console.error("Error adding connection:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConnection = async (id: string) => {
    if (!db) return;
    if (!confirm("Terminate this Meta Node link?")) return;
    try {
      await deleteDoc(doc(db, FIRESTORE_SCHEMA.PAGE_CONNECTIONS, id));
    } catch (error) {
      console.error("Error deleting connection:", error);
    }
  };

  if (loading) return (
    <div className="flex h-[50vh] flex-col items-center justify-center gap-6">
      <div className="w-10 h-10 border-2 border-slate-200 border-t-[#4b205d] rounded-full animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Loading Configuration Hub...</p>
    </div>
  );

  return (
    <motion.div 
      className="space-y-16 pb-20 selection:bg-[#4b205d] selection:text-white"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* 
        GLOBAL PROTOCOL SETTINGS 
        Architected by Antigravity Core Team
      */}
      <div className="space-y-3 relative group">
         <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-10 h-10 rounded-2xl bg-[#4b205d]/10 flex items-center justify-center text-[#4b205d] glow-pulse">
                  <Settings className="w-5 h-5" />
               </div>
               <h1 className="text-4xl md:text-6xl font-black premium-serif italic text-slate-900 tracking-tighter uppercase leading-none">
                  Core Logic Settings
               </h1>
            </div>
            <button 
              onClick={() => setShowGuide(true)}
              className="px-6 py-3 rounded-full bg-[#4b205d]/5 text-[#4b205d] text-[10px] font-black uppercase tracking-widest border border-[#4b205d]/10 hover:bg-[#4b205d] hover:text-white transition-all flex items-center gap-3 group/guide shadow-sm"
            >
               <HelpCircle className="w-4 h-4 group-hover/guide:rotate-12 transition-transform" /> Uplink Tutorial
            </button>
         </div>
         <p className="text-slate-400 font-bold uppercase tracking-[0.4em] text-[10px] italic border-l-2 border-[#4b205d]/20 pl-8">
            Global connection protocols and neural uplink configurations.
         </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* Connection Wizard Pillar */}
        <div className="lg:col-span-1 space-y-12">
           <div className="minimal-card p-12 bg-white border border-slate-50 space-y-10 shadow-3xl">
              <div className="flex items-center justify-between border-b border-slate-50 pb-8 mb-4">
                 <h2 className="text-2xl font-black italic premium-serif text-slate-900 flex items-center gap-4 uppercase tracking-tighter">
                    <Link2 className="w-6 h-6 text-[#4b205d]" /> Provision Node
                 </h2>
                 <div className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[8px] font-black uppercase tracking-widest italic border border-emerald-100">Ready_Scan</div>
              </div>

              <form onSubmit={handleAddConnection} className="space-y-10 relative z-10">
                 <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300 italic flex items-center gap-3"><Globe className="w-3 h-3" /> Meta_Page_ID</label>
                    <input 
                      value={pageId}
                      onChange={(e) => setPageId(e.target.value)}
                      placeholder="e.g. 1029384756..."
                      className="w-full px-8 py-5 rounded-[2.5rem] border border-slate-100 bg-slate-50 focus:bg-white focus:border-[#4b205d]/20 outline-none transition-all text-sm font-bold text-slate-900 placeholder:opacity-20 italic"
                    />
                 </div>

                 <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300 italic flex items-center gap-3"><Key className="w-3 h-3" /> Page_Uplink_Token</label>
                    <input 
                      type="password"
                      value={accessToken}
                      onChange={(e) => setAccessToken(e.target.value)}
                      placeholder="EAAB..."
                      className="w-full px-8 py-5 rounded-[2.5rem] border border-slate-100 bg-slate-50 focus:bg-white focus:border-[#4b205d]/20 outline-none transition-all text-sm font-bold text-slate-900 placeholder:opacity-20 italic font-mono"
                    />
                 </div>

                 <div className="p-8 rounded-[2rem] bg-[#4b205d]/5 border border-[#4b205d]/10 space-y-4 group/hint">
                    <div className="flex items-center gap-4 opacity-50">
                       <Bot className="w-4 h-4 text-[#4b205d]" />
                       <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#4b205d]">Nexus_Hint_Agent</span>
                    </div>
                    <p className="text-[10px] italic font-bold text-slate-400 group-hover:text-slate-600 transition-colors">
                       Ensure your Meta Node has `manage_comments` and `pages_messaging` permissions enabled in Meta Dev Hub.
                    </p>
                 </div>

                 <InteractiveButton 
                   type="submit"
                   disabled={isSubmitting || !pageId || !accessToken}
                   className="w-full py-8 text-[12px] font-black uppercase tracking-[0.6em] bg-[#4b205d] shadow-2xl"
                 >
                   {isSubmitting ? "SYNC_PENDING..." : "INITIALIZE LINK"}
                 </InteractiveButton>
              </form>
           </div>

           {/* Core Telemetry Display */}
           <div className="minimal-card p-10 bg-[#4b205d] text-white space-y-8 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-[-10%] right-[-10%] opacity-10 text-white group-hover:rotate-12 transition-transform duration-[10s]">
                 <Cpu className="w-40 h-40" />
              </div>
              <div className="flex items-center justify-between relative z-10">
                 <ShieldCheck className="w-8 h-8 text-emerald-400 glow-pulse" />
                 <span className="text-[9px] font-black uppercase tracking-[0.4em] text-white/40">Status: Encrypted</span>
              </div>
              <div className="space-y-1 relative z-10">
                 <h4 className="text-3xl font-black italic tracking-tighter premium-serif italic">Neural Protocol 2.1</h4>
                 <p className="text-[9px] font-black uppercase tracking-widest text-emerald-400/60 leading-none">Global Matrix Sync Ready</p>
              </div>
           </div>
        </div>

        {/* Existing Connections Matrix */}
        <div className="lg:col-span-2 space-y-12">
           <div className="minimal-card bg-white border border-slate-50 overflow-hidden shadow-3xl">
              <div className="p-12 border-b border-slate-50 flex items-center justify-between relative bg-slate-50/20">
                 <div className="space-y-1 relative z-10">
                    <h2 className="text-3xl font-black italic premium-serif text-slate-900 flex items-center gap-4 uppercase tracking-tighter">
                       <Layers className="w-8 h-8 text-[#4b205d] glow-pulse" /> Uplink Registry
                    </h2>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300 italic leading-none">{connections.length} Active System Nodes</p>
                 </div>
                 <div className="absolute top-0 right-0 w-[400px] h-full bg-gradient-to-l from-[#4b205d]/5 to-transparent pointer-events-none" />
              </div>

              <div className="p-12 grid grid-cols-1 md:grid-cols-2 gap-10">
                 <AnimatePresence>
                    {connections.length === 0 ? (
                       <motion.div 
                         initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                         className="col-span-full py-40 flex flex-col items-center justify-center opacity-10 gap-6"
                       >
                          <Unlink className="w-20 h-20" />
                          <span className="text-[12px] font-black uppercase tracking-[0.6em] italic">No Global Uplinks Initialized</span>
                       </motion.div>
                    ) : (
                       connections.map((conn, idx) => (
                          <motion.div 
                            key={conn.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: idx * 0.1 }}
                            className="p-10 rounded-[3rem] bg-slate-50 border border-slate-100 hover:border-[#4b205d]/30 hover:bg-white hover:shadow-4xl transition-all group/node relative overflow-hidden"
                          >
                             {/* Background Signal Decoration */}
                             <div className="absolute bottom-[-10%] right-[-10%] text-[#4b205d]/5 group-hover/node:rotate-45 transition-transform duration-[8s]">
                                <Globe className="w-32 h-32" />
                             </div>

                             <div className="flex items-center justify-between mb-8 relative z-10">
                                <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-xl text-[#4b205d] group-hover/node:-translate-y-1 transition-transform">
                                   <Database className="w-6 h-6" />
                                </div>
                                <div className="flex items-center gap-3">
                                   <div className="w-2 h-2 rounded-full bg-emerald-400 glow-pulse" />
                                   <span className="text-[9px] font-black uppercase text-emerald-600 tracking-widest">{conn.status}</span>
                                </div>
                             </div>

                             <div className="space-y-2 relative z-10">
                                <h4 className="text-sm font-black italic uppercase tracking-tighter text-slate-800 leading-none">{conn.label}</h4>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">{conn.page_id.substring(0, 16)}...</p>
                             </div>

                             <div className="mt-10 pt-8 border-t border-slate-200 flex items-center justify-between relative z-10">
                                <button className="flex items-center gap-3 text-[9px] font-black text-blue-500 uppercase tracking-widest hover:underline translate-x-1">
                                   <ExternalLink className="w-4 h-4" /> Trace_Link
                                </button>
                                <button 
                                  onClick={() => handleDeleteConnection(conn.id)}
                                  className="p-4 rounded-xl text-slate-200 hover:bg-rose-50 hover:text-rose-500 transition-all active:scale-90"
                                >
                                   <Trash2 className="w-5 h-5" />
                                </button>
                             </div>
                          </motion.div>
                       ))
                    )}
                 </AnimatePresence>
              </div>

              {/* Status Footer Terminal */}
              <div className="px-12 py-10 bg-slate-900 text-white font-mono text-[10px] flex items-center justify-between border-t border-white/5 font-bold italic">
                 <div className="flex items-center gap-6">
                    <span className="text-[#4b205d]/60 mr-4">SYS::LOG</span>
                    <span className="text-emerald-400">READY</span>
                    <span className="text-white/20">|</span>
                    <span className="text-white/40 uppercase tracking-widest">Global Matrix Hub Linked</span>
                 </div>
                 <div className="flex items-center gap-4">
                    <span className="text-white/40">Latency: 0ms</span>
                    <div className="w-1.5 h-4 bg-[#4b205d] animate-pulse" />
                 </div>
              </div>
           </div>
        </div>

      </div>

      <AnimatePresence>
        {showGuide && <ConnectivityGuide onClose={() => setShowGuide(false)} />}
      </AnimatePresence>
    </motion.div>
  );
}
