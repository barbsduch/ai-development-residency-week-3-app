"use client";

import { Fragment, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import type { Account, AccountType } from "@/lib/auth/types";
import { isLeavingSession, onboardingPath } from "@/lib/helpers";
import { FormSkeleton, HomeSkeleton, LoadError } from "./ui";

type Need = "signedIn" | "onboarded";

/**
 * Shows children only to the right signed-in person (PRD 6 permissions).
 * - Visitor → /login, then back here after logging in.
 * - Wrong account type → their own /my-nights.
 * - need="onboarded": not finished onboarding → first unfinished step (FR-11.3).
 * The database (row level security) is the real lock; this only keeps screens tidy.
 */
export function SignedInOnly({
  type,
  need = "signedIn",
  skeleton = "home",
  children,
}: {
  type?: AccountType;
  need?: Need;
  skeleton?: "home" | "form";
  children: (account: Account) => React.ReactNode;
}) {
  const { status, account, refresh } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const redirect = (() => {
    if (status !== "ready") return null;
    if (!account) return isLeavingSession() ? null : `/login?next=${encodeURIComponent(pathname)}`;
    if (type && account.profile.account_type !== type) return "/my-nights";
    if (need === "onboarded") return onboardingPath(account);
    return null;
  })();

  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);

  if (status === "error") return <LoadError onRetry={() => refresh()} />;
  if (status === "loading" || redirect || !account) return skeleton === "home" ? <HomeSkeleton /> : <FormSkeleton />;
  return <Fragment key={account.profile.id}>{children(account)}</Fragment>;
}

/** Signed-in people go to the feed. */
export function useRedirectIfSignedIn() {
  const { status, account } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (status === "ready" && account) router.replace("/");
  }, [status, account, router]);
  return status === "ready" && !!account;
}
