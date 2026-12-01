import type { Metadata } from "next";
import RoleReveal from "@/components/special/RoleReveal";

export const metadata: Metadata = {
  title: "دورك",
  robots: { index: false, follow: false },
};

export default function RolePage() {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center px-4 py-6 text-white">
      <RoleReveal />
    </main>
  );
}
