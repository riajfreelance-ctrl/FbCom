"use client";

import React, { useState, useEffect } from "react";
import { 
  History, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  Ban, 
  MessageSquare, 
  ExternalLink,
  Code2,
  Calendar,
  User,
  Activity,
  RefreshCcw,
  ShieldAlert
} from "lucide-react";
import { auth, db } from "@/lib/firebase/config";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy,
  limit 
} from "firebase/firestore";
import { FIRESTORE_SCHEMA } from "@/lib/firebase/schema";
import { onAuthStateChanged } from "firebase/auth";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function AuditLogsPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  // 1. Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Fetch Logs (Realtime)
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, FIRESTORE_SCHEMA.AUTOMATION_HISTORY),
      where("uid", "==", user.uid),
      orderBy("executed_at", "desc"),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setLogs(docs);
    });

    return () => unsubscribe();
  }, [user]);

  const getStatusBadge = (status) => {
    switch (status) {
      case "SUCCESS":
        return { color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400", icon: <CheckCircle2 className="w-3 h-3" />, label: "Success" };
      case "SKIPPED_TROLL_GUARD":
        return { color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", icon: <Ban className="w-3 h-3" />, label: "Skipped - Troll Guard" };
      case "SKIPPED_LOW_SCORE":
        return { color: "bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400", icon: <HelpCircle className="w-3 h-3" />, label: "Skipped - Low Score" };
      case "FAILED_API_ERROR":
      case "CRITICAL_ERROR":
        return { color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400", icon: <AlertCircle className="w-3 h-3" />, label: "Failed - API Error" };
      case "PARTIAL_FAILURE":
        return { color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400", icon: <AlertCircle className="w-3 h-3" />, label: "Partial Failure" };
      default:
        return { color: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400", icon: <Activity className="w-3 h-3" />, label: status };
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "Just now";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  };

  const filteredLogs = logs.filter(l => 
    l.original_comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.status?.toLowerCase().includes(searchTerm.toLowerCase())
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
       <p className="text-muted-foreground mb-6">Security Layer Active. Please sign in to view system telemetry.</p>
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
              <History className="w-10 h-10 text-violet-600" />
              Audit <span className="text-violet-600">Logs</span>
            </h1>
            <p className="text-muted-foreground text-lg">System Telemetry & Decision Matrix Audit</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search telemetry..."
                className="pl-10 pr-4 py-2 rounded-xl border bg-white dark:bg-white/5 focus:ring-2 focus:ring-violet-500 outline-none w-full md:w-64 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Logs Table */}
        <div className="card-premium bg-white dark:bg-black/20 overflow-hidden">
          <div className="p-8 border-b flex items-center justify-between bg-white/50 dark:bg-black/40 backdrop-blur-sm">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Code2 className="w-5 h-5 text-violet-500" />
              Vortex Engine Audit Trail
            </h2>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 text-xs font-bold">
              <Activity className="w-3 h-3" />
              Live Telemetry
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50/50 dark:bg-white/5 text-left">
                  <th className="px-8 py-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Timestamp / Trigger</th>
                  <th className="px-8 py-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Processing</th>
                  <th className="px-8 py-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Confidence</th>
                  <th className="px-8 py-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                  <th className="px-8 py-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                <AnimatePresence mode="popLayout">
                  {filteredLogs.length === 0 ? (
                    <tr className="px-8 py-20 text-center text-muted-foreground italic">
                      <td colSpan={5} className="py-20 text-center text-muted-foreground italic">
                        No telemetry data found. System is warming up...
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => {
                      const badge = getStatusBadge(log.status);
                      const isExpanded = expandedId === log.id;
                      
                      return (
                        <React.Fragment key={log.id}>
                          <motion.tr 
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className={cn(
                              "group transition-all cursor-pointer hover:bg-gray-50/50 dark:hover:bg-white/[0.02]",
                              isExpanded && "bg-violet-50/30 dark:bg-violet-900/10"
                            )}
                            onClick={() => setExpandedId(isExpanded ? null : log.id)}
                          >
                            <td className="px-8 py-6">
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Calendar className="w-3 h-3" />
                                  {formatDate(log.executed_at)}
                                </div>
                                <div className="text-sm font-bold line-clamp-1 italic text-foreground/70">
                                  "{log.original_comment || "Sticker/GIF/Reaction"}"
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <div className="flex flex-wrap gap-1">
                                {log.matched_keywords?.map((k, i) => (
                                  <span key={i} className="px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-[10px] font-bold">
                                    {k}
                                  </span>
                                ))}
                                {(!log.matched_keywords || log.matched_keywords.length === 0) && (
                                  <span className="text-xs text-muted-foreground italic">None extracted</span>
                                )}
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <div className="flex flex-col gap-1.5">
                                <div className="text-sm font-bold">{log.confidence_score || 0}%</div>
                                <div className="w-24 h-1 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-violet-600 rounded-full transition-all duration-1000" 
                                    style={{ width: `${log.confidence_score || 0}%` }}
                                  />
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <div className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap", badge.color)}>
                                {badge.icon}
                                {badge.label}
                              </div>
                            </td>
                            <td className="px-8 py-6 text-right">
                              <button className="p-2 rounded-xl text-muted-foreground hover:bg-white dark:hover:bg-white/5 transition-all">
                                {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                              </button>
                            </td>
                          </motion.tr>
                          
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.tr
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="bg-violet-50/30 dark:bg-violet-900/10"
                              >
                                <td colSpan={5} className="px-8 pb-8 pt-2">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 rounded-2xl border bg-white dark:bg-black/40 backdrop-blur-md shadow-sm">
                                    <div className="space-y-4">
                                      <h4 className="text-xs font-bold uppercase tracking-widest text-violet-600 flex items-center gap-2">
                                        <MessageSquare className="w-3 h-3" />
                                        Public Automation Result
                                      </h4>
                                      <div className="p-4 rounded-xl bg-gray-50 dark:bg-white/5 border text-sm italic">
                                        {log.public_message || "No public reply sent."}
                                      </div>
                                    </div>
                                    <div className="space-y-4">
                                      <h4 className="text-xs font-bold uppercase tracking-widest text-violet-600 flex items-center gap-2">
                                        <ExternalLink className="w-3 h-3" />
                                        Private DM Result
                                      </h4>
                                      <div className="p-4 rounded-xl bg-gray-50 dark:bg-white/5 border text-sm italic">
                                        {log.private_message || "No DM logic executed."}
                                      </div>
                                    </div>
                                    {log.error_details && (
                                      <div className="md:col-span-2 space-y-2">
                                        <h4 className="text-xs font-bold uppercase tracking-widest text-rose-600">Error Payload</h4>
                                        <pre className="p-4 rounded-xl bg-rose-50 dark:bg-rose-900/10 border border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 text-xs overflow-auto max-h-32">
                                          {JSON.stringify(log.error_details, null, 2)}
                                        </pre>
                                      </div>
                                    )}
                                    <div className="md:col-span-2 pt-4 flex items-center justify-between border-t border-gray-100 dark:border-white/5">
                                      <div className="flex gap-6 text-[11px] text-muted-foreground">
                                        <span className="flex items-center gap-1"><User className="w-3 h-3"/> ID: {log.sender_id || "Unknown"}</span>
                                        <span className="flex items-center gap-1"><History className="w-3 h-3"/> Comment ID: {log.comment_id}</span>
                                      </div>
                                      <button className="text-xs font-bold text-violet-600 hover:text-violet-500 underline underline-offset-4">
                                        View on Facebook
                                      </button>
                                    </div>
                                  </div>
                                </td>
                              </motion.tr>
                            )}
                          </AnimatePresence>
                        </React.Fragment>
                      );
                    })
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
