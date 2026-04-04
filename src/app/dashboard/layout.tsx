"use client";

import React from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden lavender-sky relative selection:bg-[#4b205d] selection:text-white p-6">
      <Sidebar />
      
      {/* 
        MAIN TELEMETRY HUB 
        Detached Island Architecture
      */}
      <div className="flex-1 flex flex-col h-full lg:pl-[112px] transition-all duration-700 gap-6">
        <Header />
        
        <main className="flex-1 bg-white rounded-[3rem] shadow-2xl relative overflow-hidden group/container">
           {/* Inner Scrollable Canvas */}
           <div className="w-full h-full bg-white p-6 lg:p-12 overflow-y-auto custom-scrollbar relative z-10">
              {children}
           </div>

           {/* Holographic Border Overlay */}
           <div className="absolute inset-0 pointer-events-none border border-white/10 z-20 rounded-[3rem]" />
        </main>
      </div>
    </div>
  );
}
