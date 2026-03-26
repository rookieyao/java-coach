import React from "react";

import { AppShell } from "@/components/layout/app-shell";
import { Hero } from "@/components/home/hero";
import { ProgressOverview } from "@/components/home/progress-overview";
import { LearningMap } from "@/components/map/learning-map";
import { getHomePageData } from "@/lib/queries/home-query";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getHomePageData();

  return (
    <AppShell>
      <Hero progress={data.progress} />
      <ProgressOverview progress={data.progress} />
      <LearningMap modules={data.modules} />
    </AppShell>
  );
}
