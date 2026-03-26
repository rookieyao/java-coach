import React from "react";
import type { CSSProperties } from "react";

import { AppShell } from "@/components/layout/app-shell";

const cardStyle: CSSProperties = {
  padding: "32px",
  borderRadius: "24px",
  background: "rgba(255, 255, 255, 0.94)",
  border: "1px solid rgba(16, 32, 54, 0.08)",
  boxShadow: "0 18px 40px rgba(16, 32, 54, 0.08)",
};

const headingStyle: CSSProperties = {
  margin: 0,
  fontSize: "clamp(2rem, 4vw, 3rem)",
};

const copyStyle: CSSProperties = {
  margin: "12px 0 0",
  color: "var(--muted)",
  lineHeight: 1.6,
};

export default function NotFoundPage() {
  return (
    <AppShell>
      <section style={cardStyle}>
        <h1 style={headingStyle}>Page not found</h1>
        <p style={copyStyle}>
          The requested lesson or review entry is not available in the current
          local learning workspace.
        </p>
      </section>
    </AppShell>
  );
}
