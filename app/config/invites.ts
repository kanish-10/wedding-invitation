export type EventId = "haldi" | "sangeet" | "wedding" | "reception";

export type InviteSlug = "wedding" | "celebrations" | "all" | "reception";

export interface EventDetails {
  id: EventId;
  title: string;
  shortLabel: string;
  dateLabel: string;
  shortDate: string;
  subNote?: string;
  dressCode: string;
  venueName: string;
  address: string;
  mapUrl: string;
  embedQuery: string;
  svgSrc: string;
  /** Default HUD contrast for this scene; refined after visual inspection */
  hudTone: "light" | "dark";
  /** Optional per-page audio file path under /public/audio/ */
  audioSrc?: string;
  trackTitle: string;
  /** Local Asia/Kolkata YYYYMMDDTHHmmss for .ics generation */
  startLocal: string;
  endLocal: string;
}

export interface SceneItem {
  id: string;
  kind: "cover" | "families" | "event" | "countdown" | "rsvp";
  title: string;
  svgSrc?: string;
  hudTone: "light" | "dark";
  audioSrc?: string;
  trackTitle: string;
  event?: EventDetails;
}

export const WEDDING_TARGET_ISO = "2027-01-24T16:00:00+05:30";

export interface InviteVersion {
  slug: InviteSlug;
  label: string;
  description: string;
  eventIds: EventId[];
  scenes: SceneItem[];
}

export const COUPLE = {
  bride: "Ruchi Mehta",
  brideParents: "Daughter of Hemali and Nilesh Mehta",
  groom: "Ritwik Kanungo",
  groomParents: "Son of Madhuchhanda and Suman Kanungo",
  monogram: "R & R",
  displayTitle: "Ruchi & Ritwik",
  datesSummary: "23 – 27 January 2027",
} as const;

export const EVENTS: Record<EventId, EventDetails> = {
  haldi: {
    id: "haldi",
    title: "Haldi & Mehendi",
    shortLabel: "Haldi + Mehendi",
    dateLabel: "23 January 2027 · 10:30 AM onwards",
    shortDate: "23 Jan · 10:30 AM",
    subNote: "Followed by lunch",
    dressCode: "Soft Pastels",
    venueName: "Sethia Banquets, Kandivali (West)",
    address: "Sethia Banquets, Kandivali (West), Mumbai",
    mapUrl: "https://share.google/rZ7LD6oyBcJkZUMaS",
    embedQuery: "Sethia Banquets Kandivali West Mumbai",
    svgSrc: "/scenes/3.webp",
    hudTone: "dark",
    trackTitle: "Haldi & Mehendi",
    startLocal: "20270123T103000",
    endLocal: "20270123T150000",
  },
  sangeet: {
    id: "sangeet",
    title: "Sangeet",
    shortLabel: "Sangeet",
    dateLabel: "23 January 2027 · 7:00 PM onwards",
    shortDate: "23 Jan · 7:00 PM",
    subNote: "Followed by dinner",
    dressCode: "Glam Soirée",
    venueName: "Sethia Banquets, Kandivali (West)",
    address: "Sethia Banquets, Kandivali (West), Mumbai",
    mapUrl: "https://share.google/rZ7LD6oyBcJkZUMaS",
    embedQuery: "Sethia Banquets Kandivali West Mumbai",
    svgSrc: "/scenes/4.webp",
    hudTone: "light",
    trackTitle: "Sangeet",
    startLocal: "20270123T190000",
    endLocal: "20270123T233000",
  },
  wedding: {
    id: "wedding",
    title: "The Wedding",
    shortLabel: "Wedding",
    dateLabel:
      "24 January 2027 · Baraat 4:00 PM · Varmala 5:30 PM · Phere 6:30 PM onwards",
    shortDate: "24 Jan · Baraat 4:00 PM",
    subNote: "Followed by dinner",
    dressCode: "Timeless Traditions",
    venueName: "Arcadia Hall, Borivali (West)",
    address: "Arcadia Hall, Borivali (West), Mumbai",
    mapUrl: "https://share.google/jjvKFVCP7gJl8kuwI",
    embedQuery: "Arcadia Hall Borivali West Mumbai",
    svgSrc: "/scenes/5.webp",
    hudTone: "light",
    trackTitle: "The Wedding",
    startLocal: "20270124T160000",
    endLocal: "20270124T223000",
  },
  reception: {
    id: "reception",
    title: "The Reception",
    shortLabel: "Reception",
    dateLabel: "27 January 2027 · 7:00 PM onwards",
    shortDate: "27 Jan · 7:00 PM",
    dressCode: "Timeless Elegance",
    venueName: "Eastern Metropolitan Club, Kolkata",
    address: "Eastern Metropolitan Club, Kolkata",
    mapUrl: "https://share.google/qG5ZM92EZfoPh6NFI",
    embedQuery: "Eastern Metropolitan Club Kolkata",
    svgSrc: "/scenes/6.webp",
    hudTone: "light",
    trackTitle: "The Reception",
    startLocal: "20270127T190000",
    endLocal: "20270127T233000",
  },
};

const SITE_AUDIO_SRC = "/audio/wedding-theme.mp3";
const SITE_TRACK_TITLE = "Wedding Instrumental";

function buildScenes(eventIds: EventId[]): SceneItem[] {
  const scenes: SceneItem[] = [
    {
      id: "cover",
      kind: "cover",
      title: "The Invitation",
      svgSrc: "/scenes/1.webp",
      hudTone: "dark",
      audioSrc: SITE_AUDIO_SRC,
      trackTitle: SITE_TRACK_TITLE,
    },
    {
      id: "families",
      kind: "families",
      title: "With Blessings & Love",
      svgSrc: "/scenes/2.webp",
      hudTone: "dark",
      audioSrc: SITE_AUDIO_SRC,
      trackTitle: SITE_TRACK_TITLE,
    },
    ...eventIds.map((id) => {
      const ev = EVENTS[id];
      return {
        id: ev.id,
        kind: "event" as const,
        title: ev.title,
        svgSrc: ev.svgSrc,
        hudTone: ev.hudTone,
        audioSrc: ev.audioSrc ?? SITE_AUDIO_SRC,
        trackTitle: SITE_TRACK_TITLE,
        event: ev,
      };
    }),
    {
      id: "countdown",
      kind: "countdown",
      title: "Our Moments",
      hudTone: "dark",
      audioSrc: SITE_AUDIO_SRC,
      trackTitle: SITE_TRACK_TITLE,
    },
    {
      id: "rsvp",
      kind: "rsvp",
      title: "RSVP",
      hudTone: "light",
      audioSrc: SITE_AUDIO_SRC,
      trackTitle: SITE_TRACK_TITLE,
    },
  ];
  return scenes;
}

export const INVITE_VERSIONS: Record<InviteSlug, InviteVersion> = {
  wedding: {
    slug: "wedding",
    label: "Just Wedding",
    description: "Cover, Blessings, Wedding (24 Jan) & RSVP",
    eventIds: ["wedding"],
    scenes: buildScenes(["wedding"]),
  },
  celebrations: {
    slug: "celebrations",
    label: "Wedding + Haldi + Sangeet",
    description: "Cover, Blessings, Haldi & Mehendi, Sangeet, Wedding & RSVP",
    eventIds: ["haldi", "sangeet", "wedding"],
    scenes: buildScenes(["haldi", "sangeet", "wedding"]),
  },
  all: {
    slug: "all",
    label: "Wedding + Haldi + Sangeet + Reception",
    description: "All 4 celebrations in Mumbai & Kolkata + RSVP",
    eventIds: ["haldi", "sangeet", "wedding", "reception"],
    scenes: buildScenes(["haldi", "sangeet", "wedding", "reception"]),
  },
  reception: {
    slug: "reception",
    label: "Just Reception",
    description: "Cover, Blessings, Reception in Kolkata (27 Jan) & RSVP",
    eventIds: ["reception"],
    scenes: buildScenes(["reception"]),
  },
};

export const INVITE_SLUGS = Object.keys(INVITE_VERSIONS) as InviteSlug[];
