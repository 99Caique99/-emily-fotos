import { BrandLogo } from "@/components/layout/BrandLogo";
import { LogoutButton } from "@/components/layout/LogoutButton";

export function ClientHeader() {
  return (
    <header className="flex items-center justify-between border-b border-ink-100 bg-white/80 px-6 py-4 backdrop-blur md:px-10">
      <BrandLogo tamanho="sm" />
      <LogoutButton />
    </header>
  );
}
