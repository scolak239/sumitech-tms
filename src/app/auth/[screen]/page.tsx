import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccessFrame } from "@/features/auth/access-frame";
import { AccessForm, type AccessScreen } from "@/features/auth/forms";

const screens = {
  login: { title: "Sign in", description: "Use the email address from your SumiTech invitation." },
  "forgot-password": { title: "Forgot password", description: "Enter your email address to request a reset code." },
  "reset-password": { title: "Reset password", description: "Enter the code from your email and choose a new password." },
  "verify-email": { title: "Verify email", description: "Confirm your email address before signing in." },
  invitation: { title: "Accept invitation", description: "Set up your SumiTech account." },
} satisfies Record<AccessScreen, { title: string; description: string }>;

const notices = {
  expired: "Your session has ended. Sign in again to continue.",
  verified: "Your email is verified. You can sign in now.",
  reset: "Your password was reset and your previous sessions ended. Sign in with your new password.",
  invited: "Your account was created. Verify your email to finish setup.",
  signedout: "You are signed out.",
};

function isScreen(value: string): value is AccessScreen {
  return Object.hasOwn(screens, value);
}

export async function generateMetadata({ params }: PageProps<"/auth/[screen]">): Promise<Metadata> {
  const { screen } = await params;
  return {
    title: isScreen(screen) ? screens[screen].title + " | SumiTech TMS" : "SumiTech TMS",
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

export default async function AuthenticationPage({ params, searchParams }: PageProps<"/auth/[screen]">) {
  const { screen } = await params;
  if (process.env.NODE_ENV !== "development" || !isScreen(screen)) notFound();
  const { status } = await searchParams;
  const notice = typeof status === "string" && Object.hasOwn(notices, status) ? notices[status as keyof typeof notices] : undefined;
  return (
    <AccessFrame {...screens[screen]}>
      <AccessForm key={screen} screen={screen} notice={notice} />
    </AccessFrame>
  );
}
