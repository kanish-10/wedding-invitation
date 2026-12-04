"use client";

import { useState } from "react";

const COUPLE_PHOTOS = [
  {
    src: "/photos/couple-1.jpg",
    alt: "Ruchi and Ritwik by the water at golden hour",
  },
  {
    src: "/photos/couple-2.jpg",
    alt: "Ruchi and Ritwik seated together in the sunlit meadow",
  },
  {
    src: "/photos/couple-3.jpg",
    alt: "Ruchi and Ritwik walking hand in hand at sunset",
  },
  {
    src: "/photos/couple-4.jpg",
    alt: "Ruchi and Ritwik laughing together in the field",
  },
  {
    src: "/photos/couple-5.jpg",
    alt: "Ruchi and Ritwik walking hand in hand by the lake",
  },
];

export function CountdownScene({ isActive }: { isActive: boolean }) {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div className="countdown-scene-inner">
      {/* Subtle matte paper-grain texture */}
      <div className="countdown-grain" aria-hidden="true" />

      {/* Editorial Heading */}
      <header className="moments-header">
        <p className="moments-eyebrow">RUCHI &amp; RITWIK</p>
        <h2 className="moments-title">
          A few of our <em>favorite moments</em>
        </h2>
      </header>

      {/* Continuous Left-to-Right Polaroid Carousel (pauses while held/hovered, resumes on release) */}
      <div
        className={`carousel-viewport ${isActive ? "is-running" : ""} ${isPaused ? "is-paused" : ""}`}
        role="region"
        aria-label="Couple photo carousel"
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        onTouchCancel={() => setIsPaused(false)}
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="carousel-track">
          {/* First set */}
          {COUPLE_PHOTOS.map((photo, idx) => (
            <figure
              key={`a-${photo.src}`}
              className={`carousel-polaroid ${idx % 2 === 0 ? "tilt-left" : "tilt-right"}`}
            >
              <div className="polaroid-photo-box">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="polaroid-full-photo"
                  draggable={false}
                />
              </div>
            </figure>
          ))}

          {/* Duplicate set for seamless infinite left-to-right loop */}
          {COUPLE_PHOTOS.map((photo, idx) => (
            <figure
              key={`b-${photo.src}`}
              className={`carousel-polaroid ${idx % 2 === 0 ? "tilt-left" : "tilt-right"}`}
              aria-hidden="true"
            >
              <div className="polaroid-photo-box">
                <img
                  src={photo.src}
                  alt=""
                  className="polaroid-full-photo"
                  draggable={false}
                />
              </div>
            </figure>
          ))}
        </div>
      </div>

      {/* Deckled-Edge Paper Cutout with Handwritten Font */}
      <div className="parchment-note-wrap">
        <svg width="0" height="0" className="sr-only" aria-hidden="true">
          <defs>
            <clipPath id="deckled-parchment-clip" clipPathUnits="objectBoundingBox">
              <path d="M 0.015,0.04 L 0.06,0.01 L 0.12,0.035 L 0.19,0.008 L 0.27,0.03 L 0.35,0.005 L 0.44,0.032 L 0.53,0.01 L 0.62,0.035 L 0.71,0.006 L 0.80,0.03 L 0.89,0.012 L 0.96,0.038 L 0.992,0.08 L 0.985,0.28 L 0.996,0.52 L 0.982,0.78 L 0.994,0.93 L 0.95,0.975 L 0.87,0.955 L 0.79,0.985 L 0.70,0.96 L 0.61,0.99 L 0.51,0.962 L 0.42,0.988 L 0.33,0.958 L 0.24,0.986 L 0.15,0.96 L 0.07,0.985 L 0.014,0.95 L 0.005,0.74 L 0.016,0.50 L 0.004,0.24 Z" />
            </clipPath>
          </defs>
        </svg>

        <div className="parchment-strip">
          <p className="parchment-salutation">With love,</p>
          <p className="parchment-names">Ruchi &amp; Ritwik</p>
        </div>
      </div>
    </div>
  );
}
