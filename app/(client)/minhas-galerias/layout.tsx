import { ClientHeader } from "@/components/layout/ClientHeader";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink-50">
      <ClientHeader />
      <main className="mx-auto max-w-6xl animate-fade-in-up px-4 py-8 md:px-10">{children}</main>
    </div>
  );
}
