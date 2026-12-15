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

export const WEDDING_TARGET_ISO = "2027-01-03T16:00:00+05:30";

export interface InviteVersion {
  slug: InviteSlug;
  label: string;
  description: string;
  eventIds: EventId[];
  scenes: SceneItem[];
}

export const COUPLE = {
  bride: "Simran",
  brideParents: "Daughter of Laajo and Amrish",
  groom: "Raj",
  groomParents: "Son of Ranveer and Deepika",
  monogram: "R & S",
  displayTitle: "Raj & Simran",
  datesSummary: "1 – 4 January 2027",
} as const;

export const EVENTS: Record<EventId, EventDetails> = {
  haldi: {
    id: "haldi",
    title: "Haldi & Mehendi",
    shortLabel: "Haldi + Mehendi",
    dateLabel: "1 January 2027 · 10:30 AM onwards",
    shortDate: "1 Jan · 10:30 AM",
    subNote: "Followed by lunch",
    dressCode: "Soft Pastels",
    venueName: "XYZ Banquets, Mumbai",
    address: "XYZ Banquets, Mumbai",
    mapUrl: "https://maps.google.com/?q=Mumbai",
    embedQuery: "Mumbai India",
    svgSrc: "/scenes/3.webp",
    hudTone: "dark",
    trackTitle: "Haldi & Mehendi",
    startLocal: "20270101T103000",
    endLocal: "20270101T150000",
  },
  sangeet: {
    id: "sangeet",
    title: "Sangeet",
    shortLabel: "Sangeet",
    dateLabel: "2 January 2027 · 7:00 PM onwards",
    shortDate: "2 Jan · 7:00 PM",
    subNote: "Followed by dinner",
    dressCode: "Glam Soirée",
    venueName: "XYZ Banquets, Mumbai",
    address: "XYZ Banquets, Mumbai",
    mapUrl: "https://maps.google.com/?q=Mumbai",
    embedQuery: "Mumbai India",
    svgSrc: "/scenes/4.webp",
    hudTone: "light",
    trackTitle: "Sangeet",
    startLocal: "20270102T190000",
    endLocal: "20270102T233000",
  },
  wedding: {
    id: "wedding",
    title: "The Wedding",
    shortLabel: "Wedding",
    dateLabel:
      "3 January 2027 · Baraat 4:00 PM · Varmala 5:30 PM · Phere 6:30 PM onwards",
    shortDate: "3 Jan · Baraat 4:00 PM",
    subNote: "Followed by dinner",
    dressCode: "Indian Traditionals",
    venueName: "XYZ Hall, Borivali (West)",
    address: "XYZ Hall, Borivali (West), Mumbai",
    mapUrl: "https://maps.google.com/?q=Borivali+West+Mumbai",
    embedQuery: "Borivali West Mumbai",
    svgSrc: "/scenes/5.webp",
    hudTone: "light",
    trackTitle: "The Wedding",
    startLocal: "20270103T160000",
    endLocal: "20270103T223000",
  },
  reception: {
    id: "reception",
    title: "The Reception",
    shortLabel: "Reception",
    dateLabel: "4 January 2027 · 7:00 PM onwards",
    shortDate: "4 Jan · 7:00 PM",
    dressCode: "Indian Traditionals",
    venueName: "XYZ Club, Mumbai",
    address: "XYZ Club, Mumbai",
    mapUrl: "https://maps.google.com/?q=Mumbai",
    embedQuery: "Mumbai India",
    svgSrc: "/scenes/6.webp",
    hudTone: "light",
    trackTitle: "The Reception",
    startLocal: "20270104T190000",
    endLocal: "20270104T233000",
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
    description: "Cover, Blessings, Wedding (3 Jan) & RSVP",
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
    description: "All 4 celebrations in Mumbai + RSVP",
    eventIds: ["haldi", "sangeet", "wedding", "reception"],
    scenes: buildScenes(["haldi", "sangeet", "wedding", "reception"]),
  },
  reception: {
    slug: "reception",
    label: "Just Reception",
    description: "Cover, Blessings, Reception in Mumbai (4 Jan) & RSVP",
    eventIds: ["reception"],
    scenes: buildScenes(["reception"]),
  },
};

export const INVITE_SLUGS = Object.keys(INVITE_VERSIONS) as InviteSlug[];
