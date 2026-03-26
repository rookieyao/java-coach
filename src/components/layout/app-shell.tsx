import React from "react";
import type { CSSProperties, ReactNode } from "react";

const shellStyle: CSSProperties = {
  width: "min(1120px, calc(100vw - 32px))",
  margin: "0 auto",
  padding: "48px 0 72px",
};

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return <main style={shellStyle}>{children}</main>;
}
