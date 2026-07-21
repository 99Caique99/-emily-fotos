import { AdminSidebar } from "@/components/layout/AdminSidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <AdminSidebar />
      <main className="min-w-0 flex-1 p-4 sm:p-6 md:p-10">
        <div className="mx-auto max-w-6xl animate-fade-in-up">{children}</div>
      </main>
    </div>
  );
}
