"use client";

import { useEffect, useState, type ReactNode } from "react";

type CollapseProps = {
  open: boolean;
  children: ReactNode;
  className?: string;
};

/**
 * better-ui enter/exit (no motion lib):
 * enter 300ms: opacity + y12 + blur4, cubic-bezier(0.2,0,0,1)
 * exit 150ms: opacity + y-12 + blur4, ease-out
 */
export function Collapse({ open, children, className = "" }: CollapseProps) {
  const [prevOpen, setPrevOpen] = useState(open);
  const [mounted, setMounted] = useState(open);
  const [exiting, setExiting] = useState(false);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setMounted(true);
      setExiting(false);
    } else if (mounted) {
      setExiting(true);
    }
  }

  useEffect(() => {
    if (!exiting) return;
    const t = window.setTimeout(() => {
      setMounted(false);
      setExiting(false);
    }, 150);
    return () => window.clearTimeout(t);
  }, [exiting]);

  if (!mounted) return null;

  const motionClass = exiting ? "hh-collapse-exit" : "hh-collapse-enter";

  return <div className={`${motionClass} ${className}`.trim()}>{children}</div>;
}
