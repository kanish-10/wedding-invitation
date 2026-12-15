"use client";

import { useEffect, useRef, useState } from "react";

interface SealGateProps {
  inviteLabel: string;
  onOpen: () => void;
}

export function SealGate({ inviteLabel, onOpen }: SealGateProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [isOpening, setIsOpening] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || isDismissed) return;
    if (!dialog.open) {
      dialog.showModal();
    }
  }, [isDismissed]);

  function triggerOpen() {
    if (isOpening || isDismissed) return;
    onOpen();
    setIsOpening(true);

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.setTimeout(
      () => {
        dialogRef.current?.close();
        setIsDismissed(true);
      },
      prefersReducedMotion ? 50 : 650,
    );
  }

  if (isDismissed) return null;

  return (
    <dialog
      ref={dialogRef}
      className={`seal-gate-dialog ${isOpening ? "is-opening" : ""}`}
      aria-label="Open wedding invitation"
      onCancel={(e) => {
        e.preventDefault();
        triggerOpen();
      }}
    >
      {/* Split-curtain panels */}
      <div className="seal-curtain seal-curtain-left" aria-hidden="true" />
      <div className="seal-curtain seal-curtain-right" aria-hidden="true" />

      {/* Centered invitation card */}
      <div className="seal-card">
        <p className="seal-eyebrow">
          RAJ &amp; SIMRAN · {inviteLabel.toUpperCase()}
        </p>

        <div className="seal-emblem" aria-hidden="true">
          <svg
            viewBox="0 0 80 80"
            width="46"
            height="46"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <text
              x="28"
              y="50"
              textAnchor="middle"
              fontFamily='"Cormorant Garamond", Georgia, serif'
              fontSize="36"
              fontStyle="italic"
              fill="#6e1b26"
            >
              R
            </text>
            <text
              x="51"
              y="54"
              textAnchor="middle"
              fontFamily='"Cormorant Garamond", Georgia, serif'
              fontSize="36"
              fontStyle="italic"
              fill="#6e1b26"
            >
              S
            </text>
            <path
              d="M24 22 C36 16, 46 16, 56 22"
              stroke="#a67b28"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d="M24 60 C36 66, 46 66, 56 60"
              stroke="#a67b28"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.7"
            />
          </svg>
        </div>

        <h1 className="seal-names">
          Raj <span className="seal-amp">&amp;</span> Simran
        </h1>

        <div className="seal-divider" aria-hidden="true">
          <span className="seal-divider-line" />
          <span className="seal-divider-dot" />
          <span className="seal-divider-diamond" />
          <span className="seal-divider-dot" />
          <span className="seal-divider-line" />
        </div>

        <p className="seal-subtitle">
          With the auspicious blessings of our families
        </p>

        <button
          type="button"
          className="seal-wax-btn"
          onClick={triggerOpen}
          aria-label="Tap wax seal to open wedding invitation"
          autoFocus
        >
          <span className="seal-wax-disc">
            <span className="seal-wax-ring" aria-hidden="true" />
            <span className="seal-wax-monogram">R &amp; S</span>
          </span>
        </button>

        <p className="seal-hint">TAP SEAL TO OPEN</p>
      </div>
    </dialog>
  );
}
