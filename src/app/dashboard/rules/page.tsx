"use client";

import React, { useState, useEffect } from "react";
import { 
  Trash2, 
  Brain, 
  RefreshCcw, 
  ShieldAlert, 
  Globe,
  FileText,
  ChevronRight,
  Database,
  Search,
  Fingerprint,
  Cpu,
  Zap
} from "lucide-react";
import { auth, db } from "@/lib/firebase/config";
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  onSnapshot,
  Timestamp
} from "firebase/firestore";
import { FIRESTORE_SCHEMA } from "@/lib/firebase/schema";
import { onAuthStateChanged, User } from "firebase/auth";
import { motion, AnimatePresence } from "framer-motion";
import { InteractiveButton } from "@/components/InteractiveButton";
import { cn } from "@/lib/utils";

interface AutomationRule {
  id: string;
  keywords: string[];
  public_reply: string;
  private_reply: string;
  post_id?: string | null;
  createdAt?: Timestamp;
}

interface MetaPost {
  id: string;
  message?: string;
}

export default function RulesDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [keywords, setKeywords] = useState("");
  const [publicReply, setPublicReply] = useState("");
  const [privateReply, setPrivateReply] = useState("");
  const [posts, setPosts] = useState<MetaPost[]>([]);
  const [selectedPostId, setSelectedPostId] = useState("all");
  const [loadingPosts, setLoadingPosts] = useState(false);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    const q = query(
      collection(db, FIRESTORE_SCHEMA.LEARNED_DATA),
      where("uid", "==", user.uid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as AutomationRule));
      setRules(docs.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const fetchPosts = async () => {
      setLoadingPosts(true);
      try {
        const response = await fetch(`/api/meta/posts?uid=${user.uid}`);
        const data = await response.json();
        if (data.posts) setPosts(data.posts);
      } catch (error) {
        console.error("Error fetching posts:", error);
      } finally {
        setLoadingPosts(false);
      }
    };
    fetchPosts();
  }, [user]);

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keywords || !publicReply || !user || !db) return;
    setIsSubmitting(true);
    try {
      const keywordArray = keywords
        .split(",")
        .map((k) => k.trim().toLowerCase())
        .filter((k) => k !== "");

      await addDoc(collection(db, FIRESTORE_SCHEMA.LEARNED_DATA), {
        uid: user.uid,
        keywords: keywordArray,
        public_reply: publicReply,
        private_reply: privateReply,
        post_id: selectedPostId === "all" ? null : selectedPostId,
        createdAt: serverTimestamp(),
      });
      setKeywords("");
      setPublicReply("");
      setPrivateReply("");
    } catch (error) {
      console.error("Error saving rule:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRule = async (id: string) => {
    if (!db) return;
    if (!confirm("Are you sure you want to terminate this neural node?")) return;
    try {
      await deleteDoc(doc(db, FIRESTORE_SCHEMA.LEARNED_DATA, id));
    } catch (error) {
      console.error("Error deleting rule:", error);
    }
  };

  const filteredRules = rules.filter((r) => 
    r.keywords.some((k) => k.includes(searchTerm.toLowerCase()))
  );

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
  } as const;

  if (loading) return (
    <div className="flex h-[50vh] flex-col items-center justify-center gap-6">
      <div className="w-10 h-10 border-2 border-slate-200 border-t-[#4b205d] rounded-full animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Restructuring Matrix Hub...</p>
    </div>
  );

  if (!user) return (
     <div className="flex h-[50vh] flex-col items-center justify-center text-center px-6 gap-6">
        <div className="p-10 rounded-[4rem] bg-rose-50 border border-transparent shadow-2xl pulse-glow"><ShieldAlert className="w-12 h-12 text-rose-500" /></div>
        <h1 className="text-4xl font-black italic premium-serif text-slate-900 leading-none uppercase">Nexus Locked</h1>
        <InteractiveButton href="/auth" variant="premium" className="px-14 py-6 font-black uppercase text-[11px] tracking-widest bg-[#4b205d]">Re-Initialize Global Link</InteractiveButton>
     </div>
  );

  return (
    <motion.div 
      className="space-y-16 pb-20 selection:bg-[#4b205d] selection:text-white"
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
    >
      {/* 
        NEURAL MATRIX COMMAND CENTER 
        Architected by Antigravity Core Team
      */}
      <div className="space-y-3 relative group">
         <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-[#4b205d]/10 flex items-center justify-center text-[#4b205d] glow-pulse">
               <Cpu className="w-5 h-5" />
            </div>
            <h1 className="text-4xl md:text-6xl font-black premium-serif italic text-slate-900 tracking-tighter uppercase leading-none">
               Automation Matrix
            </h1>
         </div>
         <p className="text-slate-400 font-bold uppercase tracking-[0.4em] text-[10px] italic border-l-2 border-[#4b205d]/20 pl-8">
            Provisioning high-frequency response nodes and neural trigger logic.
         </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* Entry Configuration Pillar */}
        <motion.div variants={itemVariants} className="lg:col-span-1 space-y-10">
           <div className="minimal-card p-12 bg-white border border-slate-50 space-y-10 shadow-3xl">
              <div className="flex items-center justify-between border-b border-slate-50 pb-8 mb-4">
                 <h2 className="text-2xl font-black italic premium-serif text-slate-900 flex items-center gap-4 uppercase tracking-tighter">
                    <Database className="w-6 h-6 text-[#4b205d]" /> Node Config
                 </h2>
                 <div className="px-3 py-1 bg-[#4b205d]/10 text-[#4b205d] rounded-full text-[8px] font-black uppercase tracking-widest italic">Core_Link_v2</div>
              </div>

              <form onSubmit={handleSaveRule} className="space-y-10 relative z-10">
                 <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300 italic flex items-center gap-3"><Globe className="w-3 h-3" /> Target_Signal_Cluster</label>
                    <div className="relative group">
                       <select
                         value={selectedPostId}
                         onChange={(e) => setSelectedPostId(e.target.value)}
                         className="w-full px-8 py-5 rounded-[2.5rem] border border-slate-100 bg-slate-50 focus:bg-white focus:border-[#4b205d]/20 outline-none transition-all appearance-none cursor-pointer text-[10px] font-black uppercase tracking-widest text-slate-900 italic font-mono"
                       >
                         <option value="all">Global Matrix Hub</option>
                         {posts.map((post) => (
                           <option key={post.id} value={post.id}>
                             {post.message ? post.message.substring(0, 30) + "..." : `ID: ${post.id.substring(0, 8)}`}
                           </option>
                         ))}
                       </select>
                       <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[#4b205d]">
                         {loadingPosts ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4 rotate-90" />}
                       </div>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300 italic flex items-center gap-3"><Fingerprint className="w-3 h-3" /> Trigger_Signals</label>
                    <textarea 
                      value={keywords}
                      onChange={(e) => setKeywords(e.target.value)}
                      placeholder="e.g. price, cost, matrix..."
                      className="w-full px-8 py-5 rounded-[2.5rem] border border-slate-100 bg-slate-50 focus:bg-white focus:border-[#4b205d]/20 outline-none min-h-[120px] resize-none transition-all text-sm font-bold text-slate-900 placeholder:opacity-20 placeholder:italic italic"
                    />
                 </div>

                 <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300 italic flex items-center gap-3"><Zap className="w-3 h-3" /> Pulse_Output_Public</label>
                    <input 
                      value={publicReply}
                      onChange={(e) => setPublicReply(e.target.value)}
                      placeholder="Automated Public Signal..."
                      className="w-full px-8 py-5 rounded-[2.5rem] border border-slate-100 bg-slate-50 focus:bg-white focus:border-[#4b205d]/20 outline-none transition-all text-sm font-bold text-slate-900 placeholder:opacity-20 italic"
                    />
                 </div>

                 <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300 italic flex items-center gap-3"><ShieldAlert className="w-3 h-3" /> Private_Neural_Trace</label>
                    <input 
                      value={privateReply}
                      onChange={(e) => setPrivateReply(e.target.value)}
                      placeholder="Confidential Data Flow..."
                      className="w-full px-8 py-5 rounded-[2.5rem] border border-slate-100 bg-slate-50 focus:bg-white focus:border-[#4b205d]/20 outline-none transition-all text-sm font-bold text-slate-900 placeholder:opacity-20 italic"
                    />
                 </div>

                 <InteractiveButton 
                   type="submit"
                   disabled={isSubmitting || !keywords || !publicReply}
                   className="w-full py-8 text-[12px] font-black uppercase tracking-[0.6em] bg-[#4b205d] shadow-2xl shadow-[#4b205d]/30"
                 >
                   {isSubmitting ? "COMMIT_PENDING..." : "ACTIVATE NODE"}
                 </InteractiveButton>
              </form>
           </div>
        </motion.div>

        {/* Neural Hub Registry */}
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-12">
           <div className="minimal-card bg-white border border-slate-50 overflow-hidden shadow-3xl">
              <div className="p-12 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-12 bg-slate-50/20 relative">
                 <div className="space-y-1 relative z-10">
                    <h2 className="text-3xl font-black italic premium-serif text-slate-900 flex items-center gap-4 uppercase tracking-tighter">
                       <Zap className="w-8 h-8 text-[#4b205d] glow-pulse" /> Node Registry
                    </h2>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300 italic leading-none">{filteredRules.length} Active System Triggers</p>
                 </div>
                 <div className="relative group/search z-10 w-full md:w-fit">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-200 group-focus-within/search:text-[#4b205d] transition-colors" />
                    <input 
                      placeholder="SEARCH NEURAL NODES..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-14 pr-8 py-4 rounded-full bg-white border border-slate-100 focus:border-[#4b205d]/20 shadow-sm outline-none w-full md:w-80 transition-all text-[10px] font-black uppercase tracking-widest placeholder:opacity-20"
                    />
                 </div>
                 <div className="absolute top-0 right-0 w-[400px] h-full bg-gradient-to-l from-white/50 to-transparent pointer-events-none" />
              </div>

              <div className="overflow-x-auto relative">
                 <table className="w-full text-left">
                    <thead>
                       <tr className="bg-slate-50/50">
                          <th className="px-12 py-8 text-[10px] font-black uppercase tracking-[0.6em] text-slate-400">Signal_Triggers</th>
                          <th className="px-12 py-8 text-[10px] font-black uppercase tracking-[0.6em] text-slate-400">Registry_Scope</th>
                          <th className="px-12 py-8 text-[10px] font-black uppercase tracking-[0.6em] text-slate-400 text-right">Operation</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 font-bold italic">
                       <AnimatePresence mode="popLayout">
                          {filteredRules.length === 0 ? (
                            <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                               <td colSpan={3} className="px-12 py-40 text-center opacity-10">
                                  <div className="flex flex-col items-center gap-6">
                                     <Brain className="w-24 h-24" />
                                     <span className="text-[12px] font-black uppercase tracking-[0.6em] italic">No System Triggers Found</span>
                                  </div>
                               </td>
                            </motion.tr>
                          ) : (
                            filteredRules.map((rule, idx) => (
                              <motion.tr 
                                key={rule.id}
                                layout
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.98 }}
                                transition={{ delay: idx * 0.05 }}
                                className="group hover:bg-slate-50/80 transition-all cursor-default"
                              >
                                 <td className="px-12 py-10">
                                    <div className="flex flex-wrap gap-3">
                                       {rule.keywords.map((k: string, i: number) => (
                                         <span key={i} className="px-6 py-3 rounded-[2rem] bg-white border border-slate-100 text-[11px] font-black uppercase tracking-widest text-[#4b205d] shadow-sm group-hover:bg-[#4b205d] group-hover:text-white transition-all transform hover:scale-110">
                                            {k}
                                         </span>
                                       ))}
                                    </div>
                                 </td>
                                 <td className="px-12 py-10">
                                    <div className="flex items-center gap-5">
                                       <div className={cn("p-4 rounded-[1.5rem] shadow-xl group-hover:rotate-12 transition-transform", rule.post_id ? 'bg-orange-500 text-white' : 'bg-[#4b205d] text-white')}>
                                          {rule.post_id ? <FileText className="w-5 h-5" /> : <Globe className="w-5 h-5" />}
                                       </div>
                                       <div className="space-y-1">
                                          <p className="text-[13px] font-black uppercase text-slate-900 tracking-tighter leading-none">{rule.post_id ? "Spec_Module_01" : "Global_Matrix_v1"}</p>
                                          <p className="text-[9px] font-black uppercase tracking-widest text-[#4b205d]/40 group-hover:text-emerald-500 transition-colors">Neural_Stability: 100%</p>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-12 py-10 text-right">
                                    <button 
                                      onClick={() => handleDeleteRule(rule.id)}
                                      className="p-5 rounded-[1.5rem] text-slate-200 hover:bg-rose-50 hover:text-rose-500 transition-all active:scale-90 group-hover:text-[#4b205d]"
                                    >
                                       <Trash2 className="w-6 h-6" />
                                    </button>
                                 </td>
                              </motion.tr>
                            ))
                          )}
                       </AnimatePresence>
                    </tbody>
                 </table>
              </div>
           </div>
        </motion.div>

      </div>
    </motion.div>
  );
}
