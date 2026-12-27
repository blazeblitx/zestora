import type { Metadata } from "next";
import { CREATOR } from "@/catalogue";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const site = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ||
    (host ? 'https://' + host : "http://localhost:3000"),
);

export function socialMetadata(
  title: string,
  description: string,
  path: string,
  image?: string | null,
): Metadata {
  const images = [image || "/opengraph-image"];
  return {
    title,
    description,
    authors: [{ name: CREATOR }],
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "Zestora", url: path, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
