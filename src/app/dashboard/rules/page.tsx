"use client";

import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Trash2, 
  Search, 
  Brain, 
  Save, 
  RefreshCcw, 
  ShieldAlert, 
  CheckCircle2,
  ListFilter,
  Globe,
  LayoutGrid,
  FileText,
  MessageSquarePlus,
  SendHorizontal
} from "lucide-react";
import { auth, db } from "@/lib/firebase/config";
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  onSnapshot 
} from "firebase/firestore";
import { FIRESTORE_SCHEMA } from "@/lib/firebase/schema";
import { onAuthStateChanged } from "firebase/auth";
import { motion, AnimatePresence } from "framer-motion";

export default function RulesDashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [rules, setRules] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Form State
  const [keywords, setKeywords] = useState("");
  const [publicReply, setPublicReply] = useState("");
  const [privateReply, setPrivateReply] = useState("");
  const [posts, setPosts] = useState<any[]>([]);
  const [selectedPostId, setSelectedPostId] = useState("all");
  const [loadingPosts, setLoadingPosts] = useState(false);

  // 1. Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser: any) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Fetch Learned Data (Realtime)
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, FIRESTORE_SCHEMA.LEARNED_DATA),
      where("uid", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setRules(docs.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
    });

    return () => unsubscribe();
  }, [user]);

  // 2.2 Fetch Posts
  useEffect(() => {
    if (!user) return;

    const fetchPosts = async () => {
      setLoadingPosts(true);
      try {
        const response = await fetch(`/api/meta/posts?uid=${user.uid}`);
        const data = await response.json();
        if (data.posts) {
          setPosts(data.posts);
        }
      } catch (error) {
        console.error("Error fetching posts:", error);
      } finally {
        setLoadingPosts(false);
      }
    };

    fetchPosts();
  }, [user]);

  // 3. Save Rule Handler
  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keywords || !publicReply || !user) return;

    setIsSubmitting(true);
    try {
      // AI-Free: Convert keywords string to a clean array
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

      // Clear Form
      setKeywords("");
      setPublicReply("");
      setPrivateReply("");
      
      console.log("AI-FREE: New rule learned and stored.");
    } catch (error) {
      console.error("Error saving rule:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Delete Rule Handler
  const handleDeleteRule = async (id: string) => {
    try {
      await deleteDoc(doc(db, FIRESTORE_SCHEMA.LEARNED_DATA, id));
    } catch (error) {
      console.error("Error deleting rule:", error);
    }
  };

  const filteredRules = rules.filter((r: any) => 
    r.keywords.some((k: string) => k.includes(searchTerm.toLowerCase()))
  );

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-[hsl(var(--background))]">
       <RefreshCcw className="w-8 h-8 text-violet-600 animate-spin" />
    </div>
  );

  if (!user) return (
    <div className="flex h-screen flex-col items-center justify-center bg-[hsl(var(--background))] px-6 text-center">
       <ShieldAlert className="w-16 h-16 text-rose-500 mb-4" />
       <h1 className="text-2xl font-bold mb-2">Access Restricted</h1>
       <p className="text-muted-foreground mb-6">Please sign in to access your Shadow Learning Dashboard.</p>
       <button className="px-6 py-2 rounded-full bg-primary text-white font-medium">Return Home</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-extrabold tracking-tight flex items-center gap-3">
              <Brain className="w-10 h-10 text-violet-600" />
              Shadow <span className="text-violet-600">Learning</span>
            </h1>
            <p className="text-muted-foreground text-lg">AI-Free Manual Memory Deployment Center</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search bot memories..."
                className="pl-10 pr-4 py-2 rounded-xl border bg-white dark:bg-white/5 focus:ring-2 focus:ring-violet-500 outline-none w-full md:w-64 transition-all"
              />
            </div>
            <div className="p-2 rounded-xl bg-violet-100 dark:bg-violet-900/30 text-violet-600">
              <RefreshCcw className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Manual Entry Form */}
          <div className="lg:col-span-1 space-y-6">
            <div className="card-premium p-8 bg-white dark:bg-black/20">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <MessageSquarePlus className="w-5 h-5 text-violet-500" />
                  Teach Module
                </h2>
                <div className="px-2 py-1 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 uppercase tracking-widest">
                  Live Sync
                </div>
              </div>

              <form onSubmit={handleSaveRule} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Target Post</label>
                  <div className="relative">
                    <select
                      value={selectedPostId}
                      onChange={(e) => setSelectedPostId(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border bg-white dark:bg-black/5 focus:ring-2 focus:ring-violet-500 outline-none transition-all appearance-none cursor-pointer"
                    >
                      <option value="all">All Posts (Global)</option>
                      {posts.map((post) => (
                        <option key={post.id} value={post.id}>
                          {post.message ? post.message.substring(0, 40) + "..." : `Post ID: ${post.id}`}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                      {loadingPosts ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <LayoutGrid className="w-4 h-4" />}
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground">Select a specific post or keep it global.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Customer Keywords</label>
                  <textarea 
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    placeholder="e.g. price, cost, how much, rate"
                    className="w-full px-4 py-3 rounded-xl border bg-white dark:bg-black/5 focus:ring-2 focus:ring-violet-500 outline-none min-h-[100px] resize-none transition-all placeholder:text-muted-foreground/50"
                  />
                  <p className="text-[11px] text-muted-foreground">Separate keywords with commas. No AI used.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Public Reply Template</label>
                  <input 
                    value={publicReply}
                    onChange={(e) => setPublicReply(e.target.value)}
                    placeholder="Hi {{name}}! Checking our rates..."
                    className="w-full px-4 py-3 rounded-xl border bg-white dark:bg-black/5 focus:ring-2 focus:ring-violet-500 outline-none transition-all placeholder:text-muted-foreground/50"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Private DM Logic</label>
                  <input 
                    value={privateReply}
                    onChange={(e) => setPrivateReply(e.target.value)}
                    placeholder="Here's our full catalog and pricing..."
                    className="w-full px-4 py-3 rounded-xl border bg-white dark:bg-black/5 focus:ring-2 focus:ring-violet-500 outline-none transition-all placeholder:text-muted-foreground/50"
                  />
                </div>

                <button 
                  disabled={isSubmitting || !keywords || !publicReply}
                  className="w-full py-4 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20 active:scale-[0.98]"
                >
                  {isSubmitting ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Save Memory</>}
                </button>
              </form>
            </div>

            {/* Pro Tip Card */}
            <div className="p-6 rounded-2xl bg-violet-600 text-white relative overflow-hidden group">
              <div className="relative z-10 space-y-2">
                <h4 className="font-bold flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" />
                  Math-Based Security
                </h4>
                <p className="text-white/80 text-xs leading-relaxed">
                  Keywords are strict matches. Use multiple synonyms for better coverage without hallucination.
                </p>
              </div>
              <Brain className="absolute right-[-10%] bottom-[-10%] w-24 h-24 text-white/10 group-hover:rotate-12 transition-transform duration-500" />
            </div>
          </div>

          {/* Rules Table / Knowledge Base */}
          <div className="lg:col-span-2">
            <div className="card-premium bg-white dark:bg-black/20 overflow-hidden">
              <div className="p-8 border-b flex items-center justify-between bg-white/50 dark:bg-black/40 backdrop-blur-sm">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <ListFilter className="w-5 h-5 text-violet-500" />
                  Knowledge Base Table
                </h2>
                <div className="text-sm font-medium text-muted-foreground">
                  {filteredRules.length} Entries Learned
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 dark:bg-white/5 text-left">
                      <th className="px-8 py-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Memory / Keywords</th>
                      <th className="px-8 py-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Target</th>
                      <th className="px-8 py-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Automation Chain</th>
                      <th className="px-8 py-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                    <AnimatePresence mode="popLayout">
                      {filteredRules.length === 0 ? (
                        <motion.tr 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <td colSpan={3} className="px-8 py-20 text-center text-muted-foreground italic">
                            No rules matching your search. Begin teaching the bot...
                          </td>
                        </motion.tr>
                      ) : (
                        filteredRules.map((rule) => (
                          <motion.tr 
                            key={rule.id}
                            layout
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            className="group hover:bg-gray-50/50 dark:hover:bg-white/[0.02] transition-colors"
                          >
                            <td className="px-8 py-6">
                              <div className="flex flex-wrap gap-1.5">
                                {rule.keywords.map((k, idx) => (
                                  <span key={idx} className="px-2.5 py-1 rounded-md bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-xs font-bold ring-1 ring-violet-500/20">
                                    {k}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-8 py-6">
                               <div className="flex items-center gap-2">
                                 <div className={`p-1.5 rounded-lg ${rule.post_id ? 'bg-amber-100 text-amber-600' : 'bg-violet-100 text-violet-600'}`}>
                                   {rule.post_id ? <FileText className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
                                 </div>
                                 <span className="text-xs font-bold uppercase tracking-tighter">
                                   {rule.post_id ? "Specific Post" : "Global"}
                                 </span>
                               </div>
                               {rule.post_id && (
                                 <p className="text-[10px] text-muted-foreground mt-1 truncate max-w-[120px]">
                                   ID: {rule.post_id}
                                 </p>
                               )}
                            </td>
                            <td className="px-8 py-6">
                              <div className="space-y-3">
                                <div className="flex items-center gap-2 group/msg cursor-default">
                                  <div className="p-1 rounded bg-blue-100 dark:bg-blue-900/20 text-blue-600">
                                    <Globe className="w-3 h-3" />
                                  </div>
                                  <span className="text-sm font-medium line-clamp-1 text-foreground/80 group-hover/msg:text-foreground transition-colors">{rule.public_reply}</span>
                                </div>
                                <div className="flex items-center gap-2 group/msg cursor-default">
                                  <div className="p-1 rounded bg-rose-100 dark:bg-rose-900/20 text-rose-600">
                                    <SendHorizontal className="w-3 h-3" />
                                  </div>
                                  <span className="text-sm font-medium line-clamp-1 text-foreground/80 group-hover/msg:text-foreground transition-colors">{rule.private_reply || "No DM Logic"}</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-6 text-right">
                              <button 
                                onClick={() => handleDeleteRule(rule.id)}
                                className="p-2 rounded-xl text-muted-foreground hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-900/30 transition-all active:scale-95"
                              >
                                <Trash2 className="w-5 h-5" />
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
          </div>

        </div>
      </div>
    </div>
  );
}
