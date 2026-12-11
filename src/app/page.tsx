import { Suspense } from "react";
import { VacanciesSection } from "@/components/VacanciesSection";
import { ManagedProjects } from "@/components/ManagedProjects";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { InquiryProvider } from "@/components/InquiryContext";
import {
  HomeCapabilities,
  HomeClosing,
  HomeHero,
} from "@/components/sections/HomeContentSections";

// Prerender once per deployment, then serve cached HTML/RSC on Vercel.
// Admin mutations already invalidate "/". The interval also refreshes vacancy
// deadlines and database changes made outside the admin, on the next visit.
export const revalidate = 300;

export default function HomePage() {
  return (
    <InquiryProvider>
      <Header />
      <main id="main">
        <HomeHero />
        <Suspense
          fallback={
            <section id="work" className="section-wrap section-space" aria-busy="true">
              <p role="status">Loading selected work…</p>
            </section>
          }
        >
          <ManagedProjects />
        </Suspense>
        <HomeCapabilities />
        <Suspense
          fallback={
            <section id="vacancies" className="section-wrap section-space" aria-busy="true">
              <p role="status">Loading opportunities…</p>
            </section>
          }
        >
          <VacanciesSection />
        </Suspense>
        <HomeClosing />
      </main>
      <Footer />
    </InquiryProvider>
  );
}
