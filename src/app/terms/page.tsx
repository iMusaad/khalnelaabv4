import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import PolicySection from "@/components/PolicySection";
import { SITE } from "@/data/site";

export const metadata: Metadata = {
  title: "الشروط وسياسة الاسترجاع",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <PageShell title="الشروط والاسترجاع">
      <div className="space-y-3">
        <PolicySection title="السعر والدفع">
          <p>
            تدفع السعر اللي يظهر في صفحة الشراء وقت شرائك، مرة واحدة فقط بدون
            اشتراك. وإذا تغيّر السعر، نعلن عنه في صفحة الشراء قبل موعده.
          </p>
          <p>
            الدفع يتم عبر بوابة دفع مرخصة من البنك المركزي السعودي، وبيانات
            بطاقتك ما تمر علينا أبدًا.
          </p>
        </PolicySection>

        <PolicySection title="كود التفعيل">
          <p>
            بعد الدفع يظهر لك كود تفعيل تقدر تستخدمه لتفعيل اللعبة على أجهزتك.
            الكود شخصي لك وللعب مع أهلك وربعك، ولا يسمح بنشره للعامة أو بيعه.
          </p>
          <p>أكواد الهدايا والتجربة قد تكون لمدة محددة، ويحق لنا إيقافها.</p>
        </PolicySection>

        <PolicySection title="سياسة الاسترجاع">
          <p>
            لأن المنتج رقمي ويتفعل مباشرة، ما فيه استرجاع للمبلغ بعد التفعيل.
          </p>
          <p>
            إذا اشتريت أكثر من كود، أي كود ما تفعّل تقدر تسترجع مبلغه خلال 7
            أيام من الشراء. الكود اللي تفعّل ما يُسترجع.
          </p>
          <p>
            إذا واجهت خللًا تقنيًا يمنعك من اللعب، تواصل معنا خلال 7 أيام من
            الشراء على{" "}
            <a
              href={`mailto:${SITE.contactEmail}`}
              className="font-bold text-cyan-200 underline"
            >
              {SITE.contactEmail}
            </a>
            . نحاول نحل المشكلة، وإذا ما قدرنا نرجع لك المبلغ كامل.
          </p>
        </PolicySection>
      </div>
    </PageShell>
  );
}
