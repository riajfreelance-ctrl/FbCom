"use client";

import React, { useState } from "react";
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Copy, 
  Check, 
  Globe, 
  Zap,
  ShieldCheck, 
  Cpu, 
  Bot, 
  Code2, 
  Fingerprint 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface ConnectivityGuideProps {
  onClose: () => void;
}

export function ConnectivityGuide({ onClose }: ConnectivityGuideProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const callbackUrl = typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.host}/api/meta/webhook` : 'https://vortex-lite.vercel.app/api/meta/webhook';
  const verifyToken = "VORTEX_SECURE_PROTO_2024";

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const steps = [
    {
      title: "Initialize Platform",
      icon: Globe,
      desc: "Create your Meta Developer App and prepare the neural uplink.",
      content: (
        <div className="space-y-6">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
            1. Visit the <a href="https://developers.facebook.com" target="_blank" rel="noopener noreferrer" className="text-[#4b205d] underline">Meta Developer Portal</a>.<br/>
            2. Click <span className="text-slate-900">&quot;My Apps&quot;</span> -&gt; <span className="text-slate-900">&quot;Create App&quot;</span>.<br/>
            3. Select <span className="text-slate-900">&quot;Other&quot;</span> then <span className="text-slate-900">&quot;Business&quot;</span> type.<br/>
            4. Provide an app name and choose your Business Account.
          </p>
          <div className="p-6 rounded-[2rem] bg-[#4b205d]/5 border border-[#4b205d]/10 flex items-center gap-4">
             <div className="p-3 rounded-full bg-white shadow-sm text-[#4b205d]"><ShieldCheck className="w-4 h-4" /></div>
             <span className="text-[9px] font-black uppercase text-[#4b205d] tracking-widest italic leading-none">Security_Protocol_Active</span>
          </div>
        </div>
      )
    },
    {
      title: "Signal Gateway",
      icon: Code2,
      desc: "Configure the secure callback bridge to route incoming signals.",
      content: (
        <div className="space-y-10">
          <div className="space-y-4">
            <label className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-300 italic">Callback_URL [Vortex_Link]</label>
            <div className="flex items-center gap-3">
               <div className="flex-1 px-6 py-4 rounded-2xl bg-white border border-slate-100 text-[10px] font-mono font-bold text-slate-500 overflow-hidden line-clamp-1 truncate">{callbackUrl}</div>
               <button onClick={() => handleCopy(callbackUrl, 'url')} className="p-4 rounded-2xl bg-[#4b205d] text-white hover:scale-105 transition-all shadow-xl">
                  {copiedField === 'url' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
               </button>
            </div>
          </div>
          <div className="space-y-4">
            <label className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-300 italic">Verify_Token [Proto_Key]</label>
            <div className="flex items-center gap-3">
               <div className="flex-1 px-6 py-4 rounded-2xl bg-white border border-slate-100 text-[10px] font-mono font-bold text-slate-500">{verifyToken}</div>
               <button onClick={() => handleCopy(verifyToken, 'token')} className="p-4 rounded-2xl bg-[#4b205d] text-white hover:scale-105 transition-all shadow-xl">
                  {copiedField === 'token' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
               </button>
            </div>
          </div>
          <p className="text-[9px] font-bold text-slate-400 italic">
            Copy these into <span className="text-slate-900 uppercase">Webhooks {"->"} Configure</span> in your Meta App Dashboard.
          </p>
        </div>
      )
    },
    {
      title: "Permission Matrix",
      icon: Cpu,
      desc: "Subscribe to specific frequency bands to catch user events.",
      content: (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-4">
             {[
               { name: "feed", cat: "Page_Events", desc: "For Comment Automation" },
               { name: "messages", cat: "Messenger_Link", desc: "For DM/Inbox Automation" },
               { name: "messaging_postbacks", cat: "Messenger_Link", desc: "For Button Triggers" }
             ].map((field, i) => (
                <div key={i} className="p-6 rounded-[2rem] border border-slate-50 bg-slate-50/50 flex items-center justify-between group">
                   <div className="space-y-1">
                      <div className="flex items-center gap-3">
                         <span className="text-[11px] font-black text-slate-900 uppercase tracking-tighter italic">{field.name}</span>
                         <span className="text-[7px] font-black uppercase px-2 py-0.5 rounded bg-[#4b205d]/10 text-[#4b205d]">{field.cat}</span>
                      </div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase italic leading-none">{field.desc}</p>
                   </div>
                   <Zap className="w-4 h-4 text-[#4b205d] opacity-0 group-hover:opacity-100 transition-opacity glow-pulse" />
                </div>
             ))}
          </div>
          <p className="text-[9px] font-bold text-slate-400 italic">
            Click <span className="text-slate-900 uppercase">Subscribe</span> in Meta Webhook Settings after adding your Page.
          </p>
        </div>
      )
    },
    {
      title: "Node Uplink",
      icon: Fingerprint,
      desc: "Generate the final access node to sync your dashboard.",
      content: (
        <div className="space-y-6">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
            1. In Meta App, go to <span className="text-slate-900">App Settings</span> -&gt; <span className="text-slate-900">Messenger</span> -&gt; <span className="text-slate-900">Settings</span>.<br/>
            2. Connect your Page and hit <span className="text-slate-900">&quot;Generate Token&quot;</span>.<br/>
            3. Copy the <span className="text-[#4b205d] italic">Page ID</span> and <span className="text-[#4b205d] italic">Access Token</span>.<br/>
            4. Paste them into our **Uplink Registry** form below.
          </p>
          <div className="pt-6 border-t border-slate-50">
             <InteractiveButton onClick={onClose} className="w-full py-6 text-[10px] font-black uppercase tracking-[0.5em] bg-[#4b205d]">COMMIT LINK_PROTOCOL</InteractiveButton>
          </div>
        </div>
      )
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-[2000] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl bg-white rounded-[4rem] shadow-4xl border border-white/50 relative overflow-hidden flex flex-col md:flex-row h-[700px] md:h-auto">
        
        {/* Left Visual Sidebar (Step Progress) */}
        <div className="w-full md:w-[280px] bg-[#4b205d] p-12 text-white relative overflow-hidden shrink-0">
           {/* Background Decoration */}
           <div className="absolute top-[-20%] right-[-10%] opacity-10 text-white pointer-events-none">
              <Bot className="w-64 h-64 rotate-12" />
           </div>
           
           <div className="relative z-10 space-y-12">
              <div className="space-y-2">
                 <h2 className="text-3xl font-black italic premium-serif tracking-tighter">Connectivity Guide.v2</h2>
                 <p className="text-[9px] font-black uppercase tracking-[0.4em] text-white/40">Uplink_Node_Manual</p>
              </div>

              <div className="space-y-8">
                 {steps.map((step, i) => (
                    <div key={i} className={cn(
                      "flex items-center gap-5 transition-all duration-500",
                      currentStep === i ? "translate-x-3 opacity-100" : "opacity-30"
                    )}>
                       <div className={cn(
                         "w-10 h-10 rounded-2xl flex items-center justify-center transition-all",
                         currentStep === i ? "bg-white text-[#4b205d] shadow-2xl scale-110" : "bg-white/10 text-white"
                       )}>
                          <step.icon className="w-5 h-5" />
                       </div>
                       <div className="space-y-1">
                          <p className="text-[10px] font-black uppercase tracking-widest">{step.title}</p>
                          <p className="text-[7px] font-black uppercase tracking-[0.2em] text-white/50">Phase_0{i+1}</p>
                       </div>
                    </div>
                 ))}
              </div>
           </div>

           <div className="absolute bottom-12 left-12 flex items-center gap-4 opacity-40">
              <span className="text-[8px] font-black uppercase tracking-[0.4em]">Protocol_Ready</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 glow-pulse" />
           </div>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 p-12 md:p-20 relative bg-slate-50/10 flex flex-col justify-between">
           <button onClick={onClose} className="absolute top-12 right-12 p-4 rounded-2xl hover:bg-slate-50 transition-colors text-slate-300 hover:text-slate-900">
              <X className="w-6 h-6" />
           </button>

           <AnimatePresence mode="wait">
              <motion.div 
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12"
              >
                 <div className="space-y-2">
                    <h3 className="text-4xl font-black italic premium-serif tracking-tighter text-[#4b205d] leading-none uppercase">{steps[currentStep].title}</h3>
                    <p className="text-[12px] font-bold text-slate-400 italic uppercase leading-none opacity-60 tracking-tight">{steps[currentStep].desc}</p>
                 </div>
                 
                 <div className="relative">
                    {steps[currentStep].content}
                 </div>
              </motion.div>
           </AnimatePresence>

           <div className="flex items-center justify-between pt-16 border-t border-slate-100">
              <button 
                onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
                disabled={currentStep === 0}
                className="p-4 rounded-2xl border border-slate-100 text-slate-400 hover:text-[#4b205d] hover:bg-white transition-all disabled:opacity-0"
              >
                 <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="flex gap-3">
                 {steps.map((_, i) => (
                    <div key={i} className={cn(
                       "w-2 h-2 rounded-full transition-all duration-500",
                       currentStep === i ? "w-8 bg-[#4b205d] shadow-glow" : "bg-slate-200"
                    )} />
                 ))}
              </div>
              <button 
                onClick={() => {
                   if (currentStep === steps.length - 1) onClose();
                   else setCurrentStep(prev => Math.min(steps.length - 1, prev + 1));
                }}
                className="p-5 rounded-3xl bg-[#4b205d] text-white shadow-2xl hover:scale-105 active:scale-95 transition-all"
              >
                 <ChevronRight className="w-6 h-6" />
              </button>
           </div>
        </div>

      </div>
    </motion.div>
  );
}

function InteractiveButton({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button 
      className={cn(
        "relative overflow-hidden transition-all duration-300 transform active:scale-95",
        "bg-slate-900 text-white rounded-[2rem]",
        className
      )}
      {...props}
    >
      <div className="relative z-10">{children}</div>
      <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 hover:opacity-100 transition-opacity" />
    </button>
  );
}
