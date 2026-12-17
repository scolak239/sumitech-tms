import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { AccessFrame } from "@/features/auth/access-frame";
import { readCompany } from "@/server/companies/access";

export const metadata = { title: "Company | SumiTech TMS", robots: { index: false, follow: false } };

export default async function CompanyPage({ params }: PageProps<"/account/companies/[companyId]">) {
  const { companyId } = await params;
  const result = await readCompany(await headers(), companyId);
  if (result.status === "anonymous") redirect("/auth/login");
  if (result.status === "unavailable") {
    return <AccessFrame title="Company unavailable"><p role="status">Company services are temporarily unavailable.</p></AccessFrame>;
  }
  if (!result.data) notFound();
  return (
    <AccessFrame title={result.data.name} description="This tab is open to this company.">
      <Link prefetch={false} className={buttonVariants({ variant: "outline" })} href="/account/companies">Switch company</Link>
    </AccessFrame>
  );
}
