import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { AccessFrame } from "@/features/auth/access-frame";
import { listCompanies } from "@/server/companies/access";

export const metadata = { title: "Companies | SumiTech TMS", robots: { index: false, follow: false } };

export default async function CompaniesPage() {
  const result = await listCompanies(await headers());
  if (result.status === "anonymous") redirect("/auth/login");
  return (
    <AccessFrame title="Your companies" description="Choose a company to open.">
      {result.status === "unavailable" ? <p role="status">Company services are temporarily unavailable.</p>
        : result.data.length === 0 ? <p role="status">Your account has no active company access.</p>
          : <ul className="grid gap-3">
            {result.data.map((company) => (
              <li key={company.id} className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border p-3">
                <p className="min-w-0 break-words font-medium">{company.name}</p>
                <form method="post" action={"/api/companies/" + company.id + "/select"}>
                  <button className={buttonVariants({ variant: "outline" })} type="submit"
                    aria-label={"Open " + company.name}>Open company</button>
                </form>
              </li>
            ))}
          </ul>}
      <Link prefetch={false} href="/account" className={buttonVariants({ variant: "link", className: "mt-4 px-0" })}>Back to account</Link>
    </AccessFrame>
  );
}
