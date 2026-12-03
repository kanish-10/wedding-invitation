"use client";

import { useEffect, useRef } from "react";
import type { EventDetails } from "@/app/config/invites";

interface VenueModalProps {
  event: EventDetails | null;
  onClose: () => void;
}

export function VenueModal({ event, onClose }: VenueModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (event) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [event]);

  return (
    <dialog
      ref={dialogRef}
      className="venue-dialog"
      aria-labelledby="venue-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      {event && (
        <div className="venue-modal-card">
          <div className="venue-modal-header">
            <div>
              <p className="venue-modal-kicker">{event.title}</p>
              <h2 id="venue-modal-title" className="venue-modal-title">
                {event.venueName}
              </h2>
            </div>
            <button
              type="button"
              className="venue-modal-close"
              aria-label="Close venue details"
              onClick={onClose}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="venue-map-wrap">
            <iframe
              title={`Map for ${event.venueName}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(event.embedQuery)}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="venue-map-iframe"
            />
          </div>

          <div className="venue-modal-meta">
            <p className="venue-meta-line">
              <strong>When:</strong> {event.dateLabel}
              {event.subNote ? ` (${event.subNote})` : ""}
            </p>
            <p className="venue-meta-line">
              <strong>Dress code:</strong> {event.dressCode}
            </p>
            <p className="venue-meta-line">
              <strong>Venue:</strong> {event.address}
            </p>
          </div>

          <div className="venue-modal-actions">
            <a
              href={event.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="venue-maps-link"
            >
              Open Google Maps
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 17L17 7M7 7h10v10" />
              </svg>
            </a>
          </div>
        </div>
      )}
    </dialog>
  );
}
