import type { Metadata } from "next";

import { RenewalDeskLanding } from "@/components/marketing/renewal-desk/RenewalDeskLanding";

const description =
  "Know what your clients will pay for again before it's too late to change it. Reqflow Renewal Desk puts each client's contract register and spend export into one review.";

export const metadata: Metadata = {
  title: "Reqflow Renewal Desk for French fractional CFOs",
  description,
  keywords: [
    "renewal desk",
    "contract renewal tracking",
    "fractional CFO France",
    "notice deadline tracking",
    "SaaS spend review",
  ],
  openGraph: {
    title: "Reqflow Renewal Desk for French fractional CFOs",
    description,
    url: "/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Reqflow Renewal Desk for French fractional CFOs",
    description,
  },
};

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/<\/script/gi, "<\\/script") }}
    />
  );
}

export default function ReqflowLanding() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://reqflow.com";

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Reqflow",
          url: baseUrl,
          logo: `${baseUrl}/logo.png`,
          description,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Reqflow Renewal Desk",
          applicationCategory: "BusinessApplication",
          applicationSubCategory: "Renewal Management Software",
          operatingSystem: "Web",
          description,
          featureList: [
            "Client contract register and spend export review",
            "Notice deadline and verbatim clause evidence",
            "Verification states for missing or incomplete records",
            "Renewal decision owner, reason and internal approval",
          ],
        }}
      />
      <RenewalDeskLanding />
    </>
  );
}
