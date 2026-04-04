"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface InteractiveButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "glass" | "premium" | "neon";
  size?: "sm" | "md" | "lg" | "xl";
  isScroll?: boolean;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

export const InteractiveButton = ({
  children,
  href,
  onClick,
  className,
  variant = "primary",
  size = "md",
  isScroll = false,
  type = "button",
  disabled = false
}: InteractiveButtonProps) => {
  
  const baseStyles = "relative inline-flex items-center justify-center gap-2 font-black transition-all duration-500 rounded-2xl select-none active:scale-[0.98] overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variantStyles = {
    primary: "bg-[#4b205d] text-white hover:bg-[#391847] shadow-xl shadow-[#4b205d]/20 hover:shadow-[#4b205d]/40",
    secondary: "bg-orange-500 text-white hover:bg-orange-600 shadow-xl shadow-orange-500/20 hover:shadow-orange-500/40",
    outline: "border-2 border-[#4b205d]/20 text-[#4b205d] hover:bg-[#4b205d]/5",
    ghost: "text-slate-400 hover:text-[#4b205d] hover:bg-[#4b205d]/5",
    glass: "bg-white/10 backdrop-blur-3xl border border-white/20 text-white hover:bg-white/20 shadow-2xl",
    premium: "bg-gradient-to-br from-[#4b205d] via-[#6d2f80] to-rose-500 text-white shadow-2xl shadow-[#4b205d]/30 hover:shadow-[#4b205d]/50",
    neon: "bg-black text-rose-400 border border-rose-500/50 shadow-[0_0_15px_rgba(225,29,72,0.3)] hover:shadow-[0_0_30px_rgba(225,29,72,0.5)] hover:text-white transition-all uppercase tracking-widest text-[10px]"
  };

  const sizeStyles = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-3.5 text-sm",
    lg: "px-8 py-4.5 text-base",
    xl: "px-10 py-6 text-lg"
  };

  const combinedClassName = cn(
    baseStyles,
    variantStyles[variant],
    sizeStyles[size],
    className
  );

  const handleClick = (e: React.MouseEvent) => {
    if (disabled) return;
    if (isScroll && href?.startsWith("#")) {
      e.preventDefault();
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
    if (onClick) onClick();
  };

  const content = (
    <>
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
      {/* Animated Shine Effect */}
      <motion.div 
        className="absolute inset-0 z-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"
        initial={false}
      />
    </>
  );

  if (href && !isScroll) {
    return (
      <Link href={href} onClick={onClick} className={combinedClassName}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={handleClick}
      className={combinedClassName}
      disabled={disabled}
    >
      {content}
    </button>
  );
};
