import type { Metadata } from "next";
import TryPage from "@/components/TryPage";
import { hasLicense } from "@/lib/paidAccess";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "جرّبوها مجاناً",
  robots: { index: false, follow: true },
};

export default async function Try() {
  return <TryPage owned={await hasLicense()} />;
}
