"use client";

import React, { useState, useEffect } from "react";
import { 
  Zap, 
  Brain, 
  MessageSquare, 
  ArrowRight, 
  ShieldCheck, 
  Globe, 
  CheckCircle2, 
  Layers,
  Activity,
  Bot,
  BrainCircuit,
  Cpu,
  Fingerprint,
  Sparkles,
  Command,
  ChevronDown
} from "lucide-react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { InteractiveButton } from "@/components/InteractiveButton";

export default function LandingPage() {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 200], [1, 0]);
  const y = useTransform(scrollY, [0, 200], [0, -50]);

  return (
    <main className="min-h-screen bg-white selection:bg-[#4b205d] selection:text-white overflow-hidden">
      
      {/* 
        NEURAL NEXUS HERO SECTION 
        Architected by Antigravity Core Team
      */}
      <section className="relative min-h-[100vh] flex flex-col justify-center px-6 lg:px-20 overflow-hidden lavender-sky">
        
        {/* Holographic Signal Background */}
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
           <div className="absolute top-[10%] right-[10%] w-[600px] h-[600px] bg-[#4b205d] rounded-full blur-[120px] animate-pulse" />
           <div className="absolute bottom-[20%] left-[5%] w-[400px] h-[400px] bg-white rounded-full blur-[100px]" />
        </div>

        <motion.div 
          style={{ opacity, y }}
          className="max-w-7xl mx-auto w-full relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center"
        >
           {/* Explosive Typography */}
           <div className="space-y-12">
              <div className="space-y-4">
                 <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-4"
                 >
                    <div className="px-5 py-2 rounded-full border border-[#4b205d]/10 bg-white/50 backdrop-blur-md shadow-sm flex items-center gap-3">
                       <Zap className="w-3 h-3 text-[#4b205d] glow-pulse" />
                       <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#4b205d]">Neural_Link_Online</span>
                    </div>
                 </motion.div>
                 
                 <motion.h1 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-6xl md:text-8xl lg:text-9xl font-black text-[#4b205d] tracking-tighter premium-serif italic leading-[0.9]"
                 >
                    Vortex<span className="text-white/80 not-italic block md:inline md:ml-2">Lite</span>
                 </motion.h1>
                 
                 <motion.p 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-xl md:text-2xl font-bold text-[#4b205d]/60 max-w-xl italic uppercase tracking-tighter leading-tight"
                 >
                    Transcend the matrix of social engagement with a high-frequency neural automation engine. 
                 </motion.p>
              </div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-wrap gap-6 pt-10"
              >
                 <Link href="/auth">
                    <InteractiveButton variant="premium" className="px-14 py-8 text-[12px] font-black uppercase tracking-[0.5em] bg-[#4b205d] shadow-2xl shadow-[#4b205d]/40">
                       Initialize Uplink <ArrowRight className="ml-5 w-6 h-6" />
                    </InteractiveButton>
                 </Link>
                 <div className="flex items-center gap-4 px-8 py-4 border border-[#4b205d]/10 rounded-[2rem] bg-white/40 blur-none transition-all hover:bg-white/60 cursor-pointer">
                    <Command className="w-5 h-5 text-[#4b205d]" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#4b205d]">Documentation</span>
                 </div>
              </motion.div>
           </div>

           {/* Floating Nexus Island */}
           <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: 5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ delay: 0.4, type: "spring", damping: 12 }}
              className="hidden lg:block relative"
           >
              <div className="nexus-glass p-12 rounded-[4rem] border-white/20 shadow-4xl relative overflow-hidden group">
                 {/* Internal UI Simulation */}
                 <div className="space-y-8 relative z-10">
                    <div className="flex items-center justify-between border-b border-white/10 pb-6 mb-2">
                       <div className="flex items-center gap-4">
                          <BrainCircuit className="w-6 h-6 text-emerald-400 glow-pulse" />
                          <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white/40">Nexus_Module_v2.1</span>
                       </div>
                       <div className="w-2 h-2 rounded-full bg-emerald-400 group-hover:scale-150 transition-transform" />
                    </div>
                    <div className="space-y-4">
                       <div className="h-4 w-full bg-white/5 rounded-full" />
                       <div className="h-4 w-[80%] bg-white/10 rounded-full" />
                    </div>
                    <div className="pt-10 grid grid-cols-2 gap-8">
                       <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/5 space-y-4">
                          <Activity className="w-5 h-5 text-blue-400" />
                          <div className="text-3xl font-black text-white italic leading-none">94%</div>
                          <p className="text-[8px] font-black uppercase tracking-widest text-white/20 leading-none">Accuracy</p>
                       </div>
                       <div className="p-8 rounded-[2.5rem] bg-emerald-400 text-[#4b205d] space-y-4 shadow-2xl">
                          <ShieldCheck className="w-5 h-5" />
                          <div className="text-3xl font-black italic underline leading-none">SECURE</div>
                          <p className="text-[8px] font-black uppercase tracking-widest text-[#4b205d]/40 leading-none">Protocol</p>
                       </div>
                    </div>
                 </div>
                 {/* Background Glow Overlay */}
                 <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-l from-white/5 to-transparent pointer-events-none" />
              </div>
              {/* Floating Badge */}
              <div className="absolute -top-10 -right-6 px-8 py-4 bg-white rounded-[1.5rem] shadow-4xl border border-slate-50 flex items-center gap-4 cursor-default animate-bounce">
                 <div className="w-2 h-2 rounded-full bg-emerald-400" />
                 <span className="text-[9px] font-black uppercase tracking-[0.4em] text-[#4b205d]">Matrix_Active</span>
              </div>
           </motion.div>
        </motion.div>
        
        {/* Scroll Indicator */}
        <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 0.2, y: [0, 10, 0] }}
           transition={{ duration: 2, repeat: Infinity }}
           className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3"
        >
           <span className="text-[8px] font-black uppercase tracking-[0.8em] text-[#4b205d]">Initialize_Descent</span>
           <ChevronDown className="w-4 h-4 text-[#4b205d]" />
        </motion.div> section
      </section>

      {/* Feature Architecture */}
      <section className="py-40 px-6 lg:px-20 max-w-7xl mx-auto space-y-32">
         <div className="text-center space-y-4">
            <h2 className="text-5xl md:text-7xl font-black premium-serif italic text-[#4b205d] uppercase tracking-tighter">Engine Core</h2>
            <p className="text-[10px] font-black uppercase tracking-[0.8em] text-slate-300 italic">Centralized Neural Automation Protocols</p>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            {[
              { 
                title: "Matrix Learning", 
                desc: "Autonomous keyword identification and semantic response modeling.",
                icon: Brain,
                tag: "ML_CORE"
              },
              { 
                title: "Shadow Sync", 
                desc: "Silent meta-uplink synchronization with zero-latency signal trace.",
                icon: Bot,
                tag: "SYNC_V2"
              },
              { 
                title: "Executive Audit", 
                desc: "Full holographic audit logs for every neural transaction made.",
                icon: Layers,
                tag: "PROTO_LOG"
              }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -15 }}
                className="minimal-card p-14 bg-slate-50/50 border border-transparent hover:border-[#4b205d]/10 hover:bg-white hover:shadow-4xl transition-all space-y-10 group"
              >
                 <div className="w-16 h-16 rounded-[2rem] bg-white text-[#4b205d] flex items-center justify-center shadow-2xl group-hover:bg-[#4b205d] group-hover:text-white transition-all transform group-hover:rotate-12">
                    <feature.icon className="w-6 h-6" />
                 </div>
                 <div className="space-y-4">
                    <div className="flex items-center justify-between">
                       <h3 className="text-2xl font-black italic premium-serif text-slate-900 uppercase tracking-tighter leading-none">{feature.title}</h3>
                       <span className="text-[8px] font-black uppercase text-slate-300 tracking-widest">{feature.tag}</span>
                    </div>
                    <p className="text-[13px] font-bold text-slate-400 uppercase tracking-tight italic leading-relaxed">{feature.desc}</p>
                 </div>
              </motion.div>
            ))}
         </div>
      </section>

      {/* 
        CLOSING MATRIX CTA 
        Architected by Antigravity Core Team
      */}
      <section className="py-40 px-6">
         <div className="max-w-5xl mx-auto rounded-[5rem] bg-[#4b205d] p-24 text-center space-y-16 shadow-4xl relative overflow-hidden group">
            {/* Background Holographics */}
            <div className="absolute inset-0 opacity-10 flex items-center justify-center pointer-events-none">
               <Fingerprint className="w-[800px] h-[800px] text-white group-hover:scale-110 transition-transform duration-[20s]" />
            </div>
            
            <div className="space-y-6 relative z-10">
               <h2 className="text-6xl md:text-8xl font-black premium-serif italic text-white tracking-tighter leading-none uppercase">
                  Join the<br/>Core Node
               </h2>
               <p className="text-[11px] font-black uppercase tracking-[0.8em] text-white/40 italic">Global Deployment Phase_01 Complete</p>
            </div>

            <div className="flex justify-center relative z-10">
               <Link href="/auth">
                  <InteractiveButton className="px-20 py-10 bg-white text-[#4b205d] text-[13px] font-black uppercase tracking-[0.6em] shadow-4xl hover:scale-105 active:scale-95 transition-all">
                     Initialize Connection <ArrowRight className="ml-6 w-8 h-8" />
                  </InteractiveButton>
               </Link>
            </div>

            <div className="pt-10 flex flex-wrap justify-center gap-12 relative z-10 opacity-30">
               <div className="flex items-center gap-4">
                  <Globe className="w-5 h-5 text-white" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Global_Grid</span>
               </div>
               <div className="flex items-center gap-4">
                  <ShieldCheck className="w-5 h-5 text-white" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">AES_256bit</span>
               </div>
               <div className="flex items-center gap-4">
                  <Cpu className="w-5 h-5 text-white" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Neural_Sync</span>
               </div>
            </div>
         </div>
      </section>

      {/* Minimal Nexus Footer */}
      <footer className="py-20 border-t border-slate-50 text-center px-6">
         <div className="flex flex-col items-center gap-8">
            <div className="flex items-center gap-3">
               <BrainCircuit className="w-6 h-6 text-[#4b205d] shadow-glow animate-pulse" />
               <span className="text-xl font-black premium-serif italic text-[#4b205d] uppercase tracking-tighter leading-none">VortexLite</span>
            </div>
            <p className="text-[9px] font-black uppercase tracking-[0.8em] text-slate-200 italic leading-none">© 2026 NEURAL_MATRIX_HUB :: PROTOCOL_SECURED</p>
         </div>
      </footer>

    </main>
  );
}
