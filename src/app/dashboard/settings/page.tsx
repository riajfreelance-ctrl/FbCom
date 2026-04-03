"use client";

import React, { useState, useEffect } from "react";
import { 
  Settings, 
  ShieldCheck, 
  RefreshCcw, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  Zap,
  Globe,
  Database,
  Link2,
  Facebook
} from "lucide-react";
import { auth, db } from "@/lib/firebase/config";
import { doc, getDoc } from "firebase/firestore";
import { FIRESTORE_SCHEMA } from "@/lib/firebase/schema";
import { onAuthStateChanged, User } from "firebase/auth";
import { motion } from "framer-motion";

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("disconnected"); // disconnected, connecting, connected
  const [pageId, setPageId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState("");

  // 1. Auth & Data Fetch
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const userRef = doc(db, FIRESTORE_SCHEMA.USERS, currentUser.uid);
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
          const data = userDoc.data();
          if (data.meta_page_id) {
            setPageId(data.meta_page_id);
            setConnectionStatus("connected");
          }
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Meta Connection Flow (Simulation/UI for Manual Entry if no SDK yet)
  const handleMetaConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageId || !accessToken) {
      setError("Provide a Page ID and Access Token to activate the Vortex.");
      return;
    }

    setIsSyncing(true);
    setError("");

    try {
      if (!user) throw new Error("No authenticated user found.");
      
      // Step 4: Webhook Subscription (Server Side Dispatch)
      const onboardResponse = await fetch("/api/meta/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          uid: user.uid,
          pageId, 
          accessToken 
        }),
      });

      const result = await onboardResponse.json();
      if (!onboardResponse.ok) throw new Error(result.error || "Onboarding failed.");

      // Step 5: Firestore Sync (Handled by API or Client)
      // We'll update the client-side state
      setConnectionStatus("connected");
      console.log("Vortex Engine Onboarded & Subscribed.");
    } catch (err: any) {
      setError(err?.message || "Onboarding failed.");
    } finally {
      setIsSyncing(false);
    }
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-[hsl(var(--background))]">
       <RefreshCcw className="w-8 h-8 text-violet-600 animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-extrabold tracking-tight flex items-center gap-3">
              <Settings className="w-10 h-10 text-violet-600" />
              Engine <span className="text-violet-600">Settings</span>
            </h1>
            <p className="text-muted-foreground text-lg">Onboard your Meta Business & Deploy Vortex Engine.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8">
          
          {/* Connection Hub */}
          <div className="card-premium p-8 bg-white dark:bg-black/20 relative overflow-hidden group">
            <div className="absolute top-[-10%] right-[-5%] opacity-5 group-hover:opacity-10 transition-opacity">
              <Facebook className="w-64 h-64" />
            </div>

            <div className="relative z-10 space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold flex items-center gap-3">
                  <Facebook className="w-8 h-8 text-blue-600" />
                  Meta Connection Hub
                </h2>
                <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 ${connectionStatus === "connected" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-gray-100 text-gray-500"}`}>
                  {connectionStatus === "connected" ? <><CheckCircle2 className="w-4 h-4" /> Operational</> : "Pending Connection"}
                </div>
              </div>

              {connectionStatus !== "connected" ? (
                <div className="space-y-6">
                  <div className="p-6 rounded-2xl bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-900/30 text-blue-700 dark:text-blue-400 flex items-start gap-4">
                    <ShieldCheck className="w-12 h-12 shrink-0" />
                    <div>
                      <h4 className="font-bold mb-1">Production-Ready Integration Required</h4>
                      <p className="text-sm opacity-80 leading-relaxed">
                        Authorize VortexLite to manage your comments and inbox. We will extract a long-lived token to ensure your automation never goes offline.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleMetaConnect} className="space-y-4 max-w-lg">
                    {error && <div className="p-4 rounded-xl bg-rose-100 text-rose-600 text-xs font-bold flex items-center gap-2"><AlertCircle className="w-4 h-4" /> {error}</div>}

                    <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Meta Page ID</label>
                       <input 
                         value={pageId}
                         onChange={(e) => setPageId(e.target.value)}
                         placeholder="e.g. 1029384756"
                         className="w-full px-5 py-4 rounded-2xl border bg-white dark:bg-black/20 focus:ring-2 focus:ring-violet-500 outline-none transition-all placeholder:text-muted-foreground/30 font-mono"
                       />
                    </div>

                    <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Long-Lived Access Token</label>
                       <input 
                         type="password"
                         value={accessToken}
                         onChange={(e) => setAccessToken(e.target.value)}
                         placeholder="EAAB..."
                         className="w-full px-5 py-4 rounded-2xl border bg-white dark:bg-black/20 focus:ring-2 focus:ring-violet-500 outline-none transition-all placeholder:text-muted-foreground/30 font-mono"
                       />
                    </div>

                    <button 
                       disabled={isSyncing}
                       className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow-xl shadow-blue-500/20 flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {isSyncing ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <><Link2 className="w-5 h-5" /> Deploy Webhook Subscription</>}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="p-8 rounded-3xl bg-violet-50 dark:bg-violet-900/10 border border-dash border-violet-200 dark:border-violet-900/30 flex flex-col items-center text-center gap-6">
                   <div className="p-6 rounded-full bg-violet-600 text-white shadow-2xl animate-float">
                      <Zap className="w-12 h-12" />
                   </div>
                   <div className="space-y-2">
                      <h3 className="text-2xl font-bold">Vortex Engine Is Online</h3>
                      <p className="text-muted-foreground">Your Facebook Page (ID: {pageId}) is now connected and subcribed to real-time events.</p>
                   </div>
                   <div className="flex gap-4">
                      <button className="px-6 py-2 rounded-xl bg-white dark:bg-white/5 border text-xs font-bold hover:bg-gray-50 transition-all">Update Connection</button>
                      <button onClick={() => setConnectionStatus("disconnected")} className="px-6 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-bold hover:bg-rose-50 transition-all">Terminate Engine</button>
                   </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 rounded-2xl bg-gray-50/50 dark:bg-white/5 border border-dashed text-muted-foreground flex flex-col items-center text-center gap-4">
               <Globe className="w-10 h-10 opacity-30" />
               <div className="space-y-1">
                 <h4 className="text-sm font-bold text-foreground">Global Delivery</h4>
                 <p className="text-[11px] leading-relaxed">Webhooks are processed from Meta's global data centers to our closest Vercel Edge Runtime node.</p>
               </div>
            </div>
            <div className="p-6 rounded-2xl bg-gray-50/50 dark:bg-white/5 border border-dashed text-muted-foreground flex flex-col items-center text-center gap-4">
               <Database className="w-10 h-10 opacity-30" />
               <div className="space-y-1">
                 <h4 className="text-sm font-bold text-foreground">Encrypted Pipeline</h4>
                 <p className="text-[11px] leading-relaxed">Your access tokens are encrypted at rest using AES-256 and salt-based hashing before being committed to Firestore memory.</p>
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
