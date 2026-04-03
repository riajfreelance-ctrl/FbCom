"use client";

import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase/config";
import { useRouter, usePathname } from "next/navigation";
import { Loader2, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function DashboardGuard({ children }: { children: React.ReactNode }) {
  const [authorized, setAuthorized] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setAuthorized(false);
        router.push("/auth");
      } else {
        setAuthorized(true);
      }
    });

    return () => unsubscribe();
  }, [router]);

  if (!authorized) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-[hsl(var(--background))] gap-6">
        <div className="relative">
          <div className="absolute inset-0 bg-violet-500/20 blur-[60px] animate-pulse rounded-full" />
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="p-4 rounded-2xl bg-violet-600 shadow-xl shadow-violet-500/30 relative z-10"
          >
            <Zap className="w-8 h-8 text-white" />
          </motion.div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <h2 className="text-xl font-bold font-mono tracking-widest text-violet-600 animate-pulse">AUTHORIZING ACCESS...</h2>
          <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
