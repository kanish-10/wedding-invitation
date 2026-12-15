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

const SHARE_METADATA: Record<
  InviteSlug,
  { title: string; description: string }
> = {
  wedding: {
    title: `${COUPLE.displayTitle} — Wedding Invitation`,
    description:
      "With the blessings of our families, we joyfully invite you to celebrate our wedding on 3 January 2027 in Mumbai.",
  },
  celebrations: {
    title: `${COUPLE.displayTitle} — Wedding Invitation`,
    description:
      "With the blessings of our families, we joyfully invite you to celebrate our Haldi, Sangeet & Wedding on 1–3 January 2027 in Mumbai.",
  },
  all: {
    title: `${COUPLE.displayTitle} — Wedding Invitation`,
    description:
      "With the blessings of our families, we joyfully invite you to celebrate with us from 1–4 January 2027 in Mumbai.",
  },
  reception: {
    title: `${COUPLE.displayTitle} — Reception Invitation`,
    description:
      "With the blessings of our families, we joyfully invite you to celebrate our Wedding Reception on 4 January 2027 in Mumbai.",
  },
};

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
  const meta = SHARE_METADATA[invite.slug];
  return {
    title: meta.title,
    description: meta.description,
    openGraph: {
      title: meta.title,
      description: meta.description,
      type: "website",
      images: [
        {
          url: "/og-cover.jpg",
          width: 576,
          height: 1024,
          alt: COUPLE.displayTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images: ["/og-cover.jpg"],
    },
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
