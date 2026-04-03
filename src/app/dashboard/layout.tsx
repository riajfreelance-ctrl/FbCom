import DashboardGuard from "@/components/DashboardGuard";
import React from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardGuard>
      <div className="min-h-screen bg-[hsl(var(--background))]">
        {/* We can add a sidebar/header here for the dashboard late if needed */}
        {children}
      </div>
    </DashboardGuard>
  );
}
