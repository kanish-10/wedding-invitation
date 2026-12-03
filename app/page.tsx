import Link from "next/link";
import { COUPLE, INVITE_SLUGS, INVITE_VERSIONS } from "@/app/config/invites";

export default function HomePage() {
  return (
    <main className="min-h-dvh bg-[#18110e] text-[#f8eedc] flex items-center justify-center p-6">
      <div className="w-full max-w-xl rounded-2xl border border-[#b68b50]/35 bg-[#241914]/90 p-7 shadow-2xl">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#b68b50] font-semibold">
          Wedding Invitation Versions
        </p>
        <h1 className="mt-2 font-serif text-3xl text-[#fbf3e5]">
          {COUPLE.displayTitle}
        </h1>
        <p className="mt-1 text-sm text-[#f8eedc]/70">
          {COUPLE.datesSummary} · Mumbai &amp; Kolkata
        </p>

        <div className="mt-6 grid gap-3">
          {INVITE_SLUGS.map((slug, idx) => {
            const invite = INVITE_VERSIONS[slug];
            return (
              <Link
                key={slug}
                href={`/invite/${slug}`}
                className="group flex items-center justify-between gap-4 rounded-xl border border-[#b68b50]/25 bg-[#1b1310]/80 px-4 py-3.5 transition hover:border-[#b68b50]/70 hover:bg-[#722c30]/25"
              >
                <div>
                  <div className="text-sm font-semibold text-[#fbf3e5] group-hover:text-white">
                    {idx + 1}. {invite.label}
                  </div>
                  <div className="mt-0.5 text-xs text-[#f8eedc]/65">
                    {invite.description}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[#b68b50]">
                    /invite/{slug}
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[#b68b50]/40 px-3 py-1 text-xs font-medium text-[#f8eedc] group-hover:bg-[#722c30] group-hover:border-[#722c30]">
                  Open →
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
