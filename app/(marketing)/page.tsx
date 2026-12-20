import type { Metadata } from "next";
import HomeContent from "@/components/marketing/HomeContent";
import { DEFAULT_OG_IMAGE, SITE_URL, absoluteUrl } from "@/lib/seo";
import { PAGE_SEO } from "@/lib/seo/money";
import { hreflangDe } from "@/lib/paises/rutas";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: PAGE_SEO.home.title },
  description: PAGE_SEO.home.description,
  alternates: { canonical: absoluteUrl("/"), languages: hreflangDe("/") },
  openGraph: {
    title: PAGE_SEO.home.title,
    description: PAGE_SEO.home.description,
    url: SITE_URL,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_SEO.home.title,
    description: PAGE_SEO.home.description,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default function HomePage({ params }: { params: Promise<{ pais?: string }> }) {
  return <HomeContent params={params} />;
}
