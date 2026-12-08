import Link from "next/link";
import type { ReactNode } from "react";
import SiteFooter from "@/components/SiteFooter";
import HomeIcon from "@/components/HomeIcon";

export default function PageShell({
  title,
  children,
  wide = false,
  full = false,
}: {
  title: string;
  children: ReactNode;
  wide?: boolean;
  full?: boolean;
}) {
  return (
    <main className="min-h-[100dvh] px-4 py-5 text-white sm:px-6 lg:px-10">
      <div
        className={`mx-auto ${full ? "max-w-[1800px]" : wide ? "max-w-3xl" : "max-w-2xl"}`}
      >
        <header className="mb-5 flex items-center justify-between gap-4">
          <h1 className="text-2xl font-black sm:text-3xl">{title}</h1>

          <Link href="/" className="nav-pill shrink-0">
            <HomeIcon />
            الرئيسية
          </Link>
        </header>

        {children}

        <div className="mt-8">
          <SiteFooter />
        </div>
      </div>
    </main>
  );
}
