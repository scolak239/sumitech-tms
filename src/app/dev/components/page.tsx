import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = process.env.NODE_ENV === "development"
  ? { title: "Component Showcase | SumiTech TMS" }
  : {};

export default async function Page() {
  if (process.env.NODE_ENV === "development") {
    const { ComponentShowcase } = await import("./showcase");
    return <ComponentShowcase />;
  }

  notFound();
}
