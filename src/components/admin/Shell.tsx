import Link from "@/components/NavigationLink";
import { logout } from "@/app/aditya/actions";
import { SidebarLinks } from "./SidebarLinks";
import { SubmitButton } from "./SubmitButton";
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="adm-shell">
      <aside className="adm-sidebar">
        <Link href="/aditya" className="adm-brand">
          A<span>Private workspace</span>
        </Link>
        <SidebarLinks />
        <form action={logout}>
          <SubmitButton>Sign out</SubmitButton>
        </form>
      </aside>
      <main className="adm-main">{children}</main>
    </div>
  );
}
