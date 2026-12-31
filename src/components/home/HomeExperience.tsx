"use client";

import { useCallback, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CAPABILITY_NEED_MAP, type CapabilityItem } from "@/content/home-capabilities";
import type { CaseStudy } from "@/content/home-work";
import { HeroSection } from "./HeroSection";
import { ChapterShowcase } from "./ChapterShowcase";
import { WorkSection } from "./WorkSection";
import { CapabilitiesExplorer } from "./CapabilitiesExplorer";
import { EngagementSection } from "./EngagementSection";
import { ProcessSection } from "./ProcessSection";
import { AboutSection, type VacanciesSummary } from "./AboutSection";
import { FaqSection } from "./FaqSection";
import { ContactSection } from "./ContactSection";
import { CaseStudyModal } from "./CaseStudyModal";

export function HomeExperience({
  featuredProjects,
  allCaseStudies,
  totalProjectCount,
  vacancies,
}: {
  featuredProjects: CaseStudy[];
  allCaseStudies: CaseStudy[];
  totalProjectCount: number;
  vacancies: VacanciesSummary;
}) {
  const [selectedProject, setSelectedProject] = useState<CaseStudy | null>(null);
  const [prefilledNeed, setPrefilledNeed] = useState<string | null>(null);

  const navigateTo = useCallback((sectionId: string) => {
    if (sectionId === "#top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = document.querySelector(sectionId);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleNextProject = useCallback(() => {
    setSelectedProject((current) => {
      if (!current || !allCaseStudies.length) return null;
      const idx = allCaseStudies.findIndex((p) => p.id === current.id);
      return allCaseStudies[(idx + 1) % allCaseStudies.length];
    });
  }, [allCaseStudies]);

  const handleDiscussProject = useCallback(
    (project: CaseStudy) => {
      const needMap: Record<CaseStudy["category"], string> = {
        platforms: "Website or online store",
        developer: "Custom software",
        ai: "AI agent or RAG system",
      };
      setSelectedProject(null);
      setPrefilledNeed(needMap[project.category]);
      navigateTo("#contact");
    },
    [navigateTo],
  );

  const handleDiscussCapability = useCallback(
    (cap: CapabilityItem) => {
      setPrefilledNeed(CAPABILITY_NEED_MAP[cap.id] ?? "Not sure yet");
      navigateTo("#contact");
    },
    [navigateTo],
  );

  const clearPrefill = useCallback(() => setPrefilledNeed(null), []);

  return (
    <div className="min-h-screen bg-[#FBFBFD] text-[#0B101A]">
      <Header />
      <main id="main">
        <HeroSection onNavigate={navigateTo} onSelectNeed={setPrefilledNeed} />
        <ChapterShowcase onNavigate={navigateTo} />
        <WorkSection
          projects={featuredProjects}
          totalProjectCount={totalProjectCount}
          onSelectProject={setSelectedProject}
        />
        <CapabilitiesExplorer onDiscussCapability={handleDiscussCapability} />
        <EngagementSection onNavigate={navigateTo} />
        <ProcessSection />
        <AboutSection vacancies={vacancies} onNavigate={navigateTo} />
        <FaqSection onNavigate={navigateTo} />
        <ContactSection prefilledNeed={prefilledNeed} onClearPrefill={clearPrefill} />
      </main>
      <Footer onSelectProject={setSelectedProject} />
      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onNext={handleNextProject}
        onDiscuss={handleDiscussProject}
      />
    </div>
  );
}
