import React from "react";
import type { CSSProperties } from "react";

import type { HomePageModule } from "@/lib/queries/home-query";
import { ModuleCard } from "@/components/map/module-card";

const sectionStyle: CSSProperties = {
  marginTop: "24px",
  padding: "24px 0 0",
};

const headingStyle: CSSProperties = {
  margin: 0,
  fontSize: "1.6rem",
};

const copyStyle: CSSProperties = {
  margin: "8px 0 0",
  color: "var(--muted)",
};

const gridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "16px",
  marginTop: "18px",
};

interface LearningMapProps {
  modules: HomePageModule[];
}

export function LearningMap({ modules }: LearningMapProps) {
  return (
    <section aria-labelledby="learning-map-heading" style={sectionStyle}>
      <h2 id="learning-map-heading" style={headingStyle}>
        Learning Map
      </h2>
      <p style={copyStyle}>
        Move through the curated modules in order and use the progress summary
        to spot what needs attention next.
      </p>
      <div style={gridStyle}>
        {modules.map((module) => (
          <ModuleCard key={module.slug} module={module} />
        ))}
      </div>
    </section>
  );
}
