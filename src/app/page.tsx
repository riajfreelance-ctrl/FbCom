"use client";

import React from "react";
import { motion } from "framer-motion";
import { 
  Zap, 
  MessageSquare, 
  ShieldCheck, 
  BarChart3, 
  ArrowRight,
  Sparkles,
  Layers,
  Globe
} from "lucide-react";
import Link from "next/link";

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[hsl(var(--background))]">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-500/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-rose-500/10 blur-[120px] rounded-full animate-pulse" />
      </div>

      <nav className="relative z-50 flex items-center justify-between px-6 py-8 mx-auto max-w-7xl">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-violet-600 shadow-lg shadow-violet-500/20">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight">Vortex<span className="text-violet-600">Lite</span></span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <Link href="#" className="hover:text-primary transition-colors">Features</Link>
          <Link href="#" className="hover:text-primary transition-colors">Integrations</Link>
          <Link href="#" className="hover:text-primary transition-colors">Pricing</Link>
          <Link href="/auth" className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-all">
            Get Started
          </Link>
        </div>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32">
        <motion.div 
          className="text-center space-y-8 max-w-3xl mx-auto"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-sm font-semibold">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Meta Automation is here</span>
          </motion.div>

          <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold tracking-tight text-balance leading-[1.1]">
            Turn Every Comment into a <span className="gradient-text">Conversion Vortex.</span>
          </motion.h1>

          <motion.p variants={itemVariants} className="text-lg md:text-xl text-muted-foreground text-balance">
            VortexLite automates your Meta engagement with surgical precision. 
            Instant replies, smart filters, and seamless DM routing.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button className="group w-full sm:w-auto px-8 py-4 rounded-2xl bg-violet-600 text-white font-bold text-lg hover:bg-violet-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-violet-500/20">
              Start Free Trial
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white dark:bg-white/5 border text-foreground font-bold text-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
              Review Features
            </button>
          </motion.div>
        </motion.div>

        {/* Dashboard Preview Section */}
        <motion.div 
          className="mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          <div className="card-premium p-8 bg-white dark:bg-black/20">
            <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 w-fit mb-6">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Instant ACK Engine</h3>
            <p className="text-muted-foreground leading-relaxed">
              Scale without limits. Our background processing layer acknowledges Meta webhooks in milliseconds.
            </p>
          </div>

          <div className="card-premium p-8 bg-white dark:bg-black/20">
            <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 w-fit mb-6">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Smart Loop Guard</h3>
            <p className="text-muted-foreground leading-relaxed">
              Production-ready bot protection. We detect cycles and offensive language before they hit your brand.
            </p>
          </div>

          <div className="card-premium p-8 bg-white dark:bg-black/20">
            <div className="p-3 rounded-xl bg-violet-100 dark:bg-violet-900/30 text-violet-600 w-fit mb-6">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Realtime Metrics</h3>
            <p className="text-muted-foreground leading-relaxed">
              Track conversion rates and automated engagement directly in your Command Center dashboard.
            </p>
          </div>
        </motion.div>

        <motion.div 
          className="mt-20 p-8 rounded-[2.5rem] bg-gradient-to-br from-violet-600 to-rose-600 relative overflow-hidden text-white text-center sm:text-left"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <div className="relative z-10 sm:max-w-xl space-y-6">
            <h2 className="text-3xl md:text-5xl font-bold leading-tight">Ready to scale your automation?</h2>
            <p className="text-white/80 text-lg">
              Join 500+ brands using VortexLite to automate their social presence.
            </p>
            <button className="px-8 py-4 rounded-2xl bg-white text-violet-600 font-bold hover:bg-white/90 transition-all">
              Launch Now
            </button>
          </div>
          
          <div className="absolute right-[-5%] bottom-[-10%] opacity-20 pointer-events-none">
            <Zap className="w-96 h-96" />
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 border-t py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 opacity-50">
            <Zap className="w-5 h-5" />
            <span className="font-bold">VortexLite © 2026</span>
          </div>
          
          <div className="flex gap-8 text-sm font-medium text-muted-foreground">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Security</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
