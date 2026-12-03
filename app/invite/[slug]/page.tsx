import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { StoryInvite } from "@/app/components/StoryInvite";
import {
  COUPLE,
  INVITE_SLUGS,
  INVITE_VERSIONS,
  type InviteSlug,
} from "@/app/config/invites";

export function generateStaticParams() {
  return INVITE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const invite = INVITE_VERSIONS[slug as InviteSlug];
  if (!invite) {
    return { title: "Invitation Not Found" };
  }
  return {
    title: `${COUPLE.displayTitle} — ${invite.label}`,
    description: invite.description,
  };
}

async function InviteLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const invite = INVITE_VERSIONS[slug as InviteSlug];
  if (!invite) {
    notFound();
  }

  return <StoryInvite invite={invite} />;
}

export default function InvitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="invite-stage" />}>
      <InviteLoader params={params} />
    </Suspense>
  );
}
