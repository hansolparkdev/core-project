import { redirect } from "next/navigation";
import { cookies } from "next/headers";

import { AuthProvider } from "@/providers/auth-provider";
import { SidebarNav } from "@/components/menu/sidebar-nav";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;

  if (!accessToken) {
    redirect("/login");
  }

  return (
    <AuthProvider>
      <div className="flex h-screen overflow-hidden">
        <aside className="w-64 shrink-0 border-r bg-background overflow-y-auto flex flex-col">
          <div className="p-4 border-b font-semibold text-lg">Core Admin</div>
          <SidebarNav />
        </aside>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </AuthProvider>
  );
}
