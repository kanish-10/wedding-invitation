"use client";

import { useState, type FormEvent } from "react";
import {
  EVENTS,
  type EventId,
  type InviteSlug,
} from "@/app/config/invites";

interface RsvpCardProps {
  inviteSlug: InviteSlug;
  eventIds: EventId[];
  onBackToStart?: () => void;
}

const MAX_GUESTS = 12;

export function RsvpCard({
  inviteSlug,
  eventIds,
  onBackToStart,
}: RsvpCardProps) {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [counts, setCounts] = useState<Record<EventId, number>>(() => ({
    haldi: eventIds.includes("haldi") ? 1 : 0,
    sangeet: eventIds.includes("sangeet") ? 1 : 0,
    wedding: eventIds.includes("wedding") ? 1 : 0,
    reception: eventIds.includes("reception") ? 1 : 0,
  }));
  const [status, setStatus] = useState<
    "idle" | "submitting" | "submitted" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");

  function handleAttendingChange(value: "yes" | "no") {
    setAttending(value);
    if (value === "no") {
      setCounts({
        haldi: 0,
        sangeet: 0,
        wedding: 0,
        reception: 0,
      });
    } else {
      setCounts({
        haldi: eventIds.includes("haldi") ? 1 : 0,
        sangeet: eventIds.includes("sangeet") ? 1 : 0,
        wedding: eventIds.includes("wedding") ? 1 : 0,
        reception: eventIds.includes("reception") ? 1 : 0,
      });
    }
  }

  function adjustCount(id: EventId, delta: number) {
    if (attending === "no") return;
    setCounts((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(MAX_GUESTS, (prev[id] ?? 0) + delta)),
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    const cleanWhatsapp = whatsapp.replace(/\D/g, "");
    if (!name.trim()) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (!/^\d{10}$/.test(cleanWhatsapp)) {
      setErrorMsg("Please enter a valid 10-digit WhatsApp number.");
      return;
    }

    setStatus("submitting");
    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inviteVersion: inviteSlug,
          name: name.trim(),
          whatsapp: cleanWhatsapp,
          attending: attending === "yes",
          guests: {
            haldi: attending === "yes" && eventIds.includes("haldi") ? counts.haldi : 0,
            sangeet:
              attending === "yes" && eventIds.includes("sangeet")
                ? counts.sangeet
                : 0,
            wedding:
              attending === "yes" && eventIds.includes("wedding")
                ? counts.wedding
                : 0,
            reception:
              attending === "yes" && eventIds.includes("reception")
                ? counts.reception
                : 0,
          },
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Could not submit RSVP. Please try again.");
      }

      setStatus("submitted");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not submit RSVP. Please try again.",
      );
    }
  }

  return (
    <>
      <div className="rsvp-scroll-frame">
        <div className="rsvp-card-inner">
        <header className="rsvp-hero">
          <p className="rsvp-eyebrow">KINDLY REPLY</p>
          <h2 id="rsvp-heading" className="rsvp-heading">
            RSVP
          </h2>
          <p className="rsvp-intro">One reply per family or group.</p>
        </header>

        {status === "submitted" ? (
          <div className="rsvp-success" role="status">
            <div className="rsvp-success-badge" aria-hidden="true">
              ✓
            </div>
            <h3 className="rsvp-success-title">
              {attending === "yes"
                ? "We can't wait to celebrate with you!"
                : "Thank you for letting us know."}
            </h3>
            <p className="rsvp-success-copy">
              Your RSVP for <strong>{name}</strong> has been saved.
            </p>
          </div>
        ) : (
          <form className="rsvp-form" onSubmit={handleSubmit} noValidate>
            <label className="rsvp-field">
              <span className="rsvp-label">Name / Family name *</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sharma Family"
                autoComplete="name"
                className="rsvp-input"
              />
            </label>

            <label className="rsvp-field">
              <span className="rsvp-label">WhatsApp number (10 digits) *</span>
              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                required
                value={whatsapp}
                onChange={(e) =>
                  setWhatsapp(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                placeholder="10-digit mobile number"
                autoComplete="tel-national"
                className="rsvp-input"
              />
            </label>

            <fieldset className="rsvp-fieldset">
              <legend className="rsvp-label">Attending?</legend>
              <div className="rsvp-segmented">
                <label
                  className={`rsvp-seg-btn ${attending === "yes" ? "is-selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="attending"
                    value="yes"
                    checked={attending === "yes"}
                    onChange={() => handleAttendingChange("yes")}
                  />
                  <span>Yes</span>
                </label>
                <label
                  className={`rsvp-seg-btn ${attending === "no" ? "is-selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="attending"
                    value="no"
                    checked={attending === "no"}
                    onChange={() => handleAttendingChange("no")}
                  />
                  <span>No</span>
                </label>
              </div>
            </fieldset>

            <div className="rsvp-events-block">
              <div className="rsvp-events-header">
                <span className="rsvp-label">Guests per event</span>
                {attending === "no" && (
                  <span className="rsvp-events-note">Set to 0</span>
                )}
              </div>

              <div className="rsvp-events-list">
                {eventIds.map((id) => {
                  const ev = EVENTS[id];
                  const val = attending === "no" ? 0 : counts[id];
                  return (
                    <div
                      key={id}
                      className={`rsvp-event-row ${attending === "no" ? "is-disabled" : ""}`}
                    >
                      <div className="rsvp-event-meta">
                        <span className="rsvp-event-name">{ev.shortLabel}</span>
                        <span className="rsvp-event-date">{ev.shortDate}</span>
                      </div>

                      <div
                        className="rsvp-stepper"
                        role="group"
                        aria-label={`Guests for ${ev.title}`}
                      >
                        <button
                          type="button"
                          className="rsvp-step-btn"
                          disabled={attending === "no" || val <= 0}
                          onClick={() => adjustCount(id, -1)}
                          aria-label={`Decrease guests for ${ev.title}`}
                        >
                          −
                        </button>
                        <span className="rsvp-step-val" aria-live="polite">
                          {val}
                        </span>
                        <button
                          type="button"
                          className="rsvp-step-btn"
                          disabled={attending === "no" || val >= MAX_GUESTS}
                          onClick={() => adjustCount(id, 1)}
                          aria-label={`Increase guests for ${ev.title}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <p className="rsvp-error" role="alert">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="rsvp-submit-btn"
            >
              {status === "submitting" ? "Sending..." : "Send RSVP"}
            </button>
          </form>
        )}
        </div>
      </div>

      {onBackToStart && (
        <button
          type="button"
          className="rsvp-back-top-btn"
          onClick={onBackToStart}
          aria-label="Back to first page"
          title="Back to first page"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      )}
    </>
  );
}
