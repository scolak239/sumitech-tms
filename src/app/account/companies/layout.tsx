import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { RefreshCompanyContext } from "@/features/auth/refresh-company-context";

export default function CompanyContextLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV !== "development") notFound();
  return <><RefreshCompanyContext />{children}</>;
}
