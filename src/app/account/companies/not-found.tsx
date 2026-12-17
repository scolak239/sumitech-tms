import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { AccessFrame } from "@/features/auth/access-frame";

export default function CompanyUnavailable() {
  return (
    <AccessFrame title="Company unavailable" description="Choose a company you have access to.">
      <Link prefetch={false} className={buttonVariants({ variant: "outline" })} href="/account/companies">Your companies</Link>
    </AccessFrame>
  );
}
