import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function CareersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFD] text-[#0B101A]">
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
