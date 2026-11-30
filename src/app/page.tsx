import type { Metadata } from "next";
import HomePage from "@/components/HomePage";
import { hasLicense } from "@/lib/paidAccess";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  return <HomePage owned={await hasLicense()} />;
}
