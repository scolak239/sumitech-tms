import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dashboardPath, destinations, getDestination } from "@/features/workspace/navigation";
import { WorkspacePlaceholder } from "@/features/workspace/workspace-page";

type RouteProps = { params: Promise<{ destination: string[] }> };

export function generateStaticParams() {
  return destinations.flatMap(({ destination }) => {
    const segments = destination.href.slice(dashboardPath.length + 1);
    return segments ? [{ destination: segments.split("/") }] : [];
  });
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { destination } = await params;
  const entry = getDestination(`${dashboardPath}/${destination.join("/")}`);
  return { title: `${entry?.destination.label ?? "Page not found"} | SumiTech TMS` };
}

export default async function Page({ params }: RouteProps) {
  const { destination } = await params;
  const entry = getDestination(`${dashboardPath}/${destination.join("/")}`);
  if (!entry) notFound();

  return <WorkspacePlaceholder destination={entry.destination} />;
}
