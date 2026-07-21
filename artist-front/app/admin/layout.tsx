"use client";

import { usePathname } from "next/navigation";
import Sidebar from "@/components/admin/slidebar";
import Navbar from "@/components/admin/Navbar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isLoginPage = pathname === "/admin/login";

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex bg-slate-900 h-screen w-screen overflow-hidden">

      {/* Sidebar gets standard height enforcement and is prevented from shrinking */}
      <div className="h-full flex shrink-0">
        <Sidebar />
      </div>

      {/* Main content pane stays locked to the screen height, but scrolls internal content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">

        <Navbar />

        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>

      </div>

    </div>
  );
}