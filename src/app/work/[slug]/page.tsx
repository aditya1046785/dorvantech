import LegacyCase, { legacyMetadata } from "@/components/LegacyCase";
import { notFound } from "next/navigation";
import { publicProject } from "@/lib/projects";
import { CaseContent } from "@/components/ProjectVisuals";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
export const revalidate = 300;
export function generateStaticParams() { return []; }
async function find(slug: string) {
  const p = await publicProject(slug);
  if (!p) notFound();
  return p;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!process.env.DATABASE_URL_POOLED) return legacyMetadata({ params });
  const { content: c } = await find((await params).slug);
  return {
    title: `${c.seoTitle || c.title} | DORVANTECH`,
    description: c.seoDescription || c.summary,
  };
}
export default async function Case({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!process.env.DATABASE_URL_POOLED) return <LegacyCase params={params} />;
  const p = await find((await params).slug);
  return (
    <>
      <Header />
      <main id="main" className="pt-[72px]">
        <CaseContent content={p.content} />
      </main>
      <Footer />
    </>
  );
}
