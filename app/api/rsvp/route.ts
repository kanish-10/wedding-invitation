import { NextResponse } from "next/server";

interface RsvpPayload {
  inviteVersion?: string;
  name?: string;
  whatsapp?: string;
  attending?: boolean;
  guests?: {
    haldi?: number;
    sangeet?: number;
    wedding?: number;
    reception?: number;
  };
}

export async function POST(request: Request) {
  let body: RsvpPayload;
  try {
    body = (await request.json()) as RsvpPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const name = body.name?.trim();
  const whatsapp = body.whatsapp?.replace(/\D/g, "") ?? "";

  if (!name) {
    return NextResponse.json(
      { error: "Name is required." },
      { status: 400 },
    );
  }

  if (!/^\d{10}$/.test(whatsapp)) {
    return NextResponse.json(
      { error: "Please enter a valid 10-digit WhatsApp number." },
      { status: 400 },
    );
  }

  const attending = Boolean(body.attending);
  const record = {
    submittedAt: new Date().toISOString(),
    inviteVersion: body.inviteVersion ?? "unknown",
    name,
    whatsapp,
    attending: attending ? "Yes" : "No",
    haldiGuests: attending ? Number(body.guests?.haldi ?? 0) : 0,
    sangeetGuests: attending ? Number(body.guests?.sangeet ?? 0) : 0,
    weddingGuests: attending ? Number(body.guests?.wedding ?? 0) : 0,
    receptionGuests: attending ? Number(body.guests?.reception ?? 0) : 0,
  };

  const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const upstream = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
      if (!upstream.ok) {
        return NextResponse.json(
          { error: "Failed to save RSVP to Google Sheet." },
          { status: 502 },
        );
      }
    } catch {
      return NextResponse.json(
        { error: "Could not reach Google Sheet webhook." },
        { status: 502 },
      );
    }
  } else {
    // Webhook not configured yet; log in server output for local testing
    console.info("[RSVP received — awaiting GOOGLE_SHEET_WEBHOOK_URL]", record);
  }

  return NextResponse.json({ ok: true, record });
}
