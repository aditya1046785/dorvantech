import type { Metadata } from "next";
import { Suspense } from "react";
import { session } from "@/lib/auth";
import { Shell } from "@/components/admin/Shell";
import Loading from "./loading";
import "./admin.css";
export const metadata: Metadata = {
  title: "Private workspace | Aditya",
  robots: { index: false, follow: false },
  openGraph: { images: [] },
  twitter: { images: [] },
};
async function Workspace({ children }: { children: React.ReactNode }) {
  // Only the initial visit waits for this check. The shared shell persists
  // across workspace navigation; pages and actions still authorize each read.
  return (await session()) ? <Shell>{children}</Shell> : children;
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-root">
      <Suspense fallback={<Loading />}>
        <Workspace>{children}</Workspace>
      </Suspense>
    </div>
  );
}
