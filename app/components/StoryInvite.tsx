"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  COUPLE,
  type EventDetails,
  type InviteVersion,
} from "@/app/config/invites";
import { downloadInviteIcs } from "@/app/lib/ics";
import { RsvpCard } from "@/app/components/RsvpCard";
import { VenueModal } from "@/app/components/VenueModal";
import { CountdownScene } from "@/app/components/CountdownScene";

interface StoryInviteProps {
  invite: InviteVersion;
}

export function StoryInvite({ invite }: StoryInviteProps) {
  const reelRef = useRef<HTMLElement>(null);
  const sceneRefs = useRef<(HTMLElement | null)[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeVenue, setActiveVenue] = useState<EventDetails | null>(null);

  const scenes = invite.scenes;
  const activeScene = scenes[activeIndex] ?? scenes[0];
  const isLastScene = activeIndex === scenes.length - 1;
  const isRsvpScene = activeScene.kind === "rsvp";

  const scrollToScene = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, scenes.length - 1));
      const target = sceneRefs.current[clamped];
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [scenes.length],
  );

  // Track which scene is currently snapped into view
  useEffect(() => {
    const root = reelRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
            const idx = Number(
              (entry.target as HTMLElement).dataset.sceneIndex ?? 0,
            );
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        }
      },
      {
        root,
        threshold: [0.55, 0.85],
      },
    );

    for (const el of sceneRefs.current) {
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [scenes.length]);

  // Keep <audio> src synced and unlock playback synchronously on first trusted gesture
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const src = activeScene.audioSrc;
    if (!src) {
      audio.pause();
      return;
    }

    const currentSrcAttr = audio.getAttribute("data-track-src");
    if (currentSrcAttr !== src) {
      audio.src = src;
      audio.setAttribute("data-track-src", src);
      audio.load();
    }

    audio.muted = isMuted;
    if (hasInteracted && !isMuted) {
      audio.play().catch(() => {
        /* Wait for next trusted user gesture */
      });
    } else if (isMuted) {
      audio.pause();
    }
  }, [activeScene.audioSrc, hasInteracted, isMuted]);

  // Attach gesture listeners until audio actually starts playing (works on iOS Safari & Android)
  useEffect(() => {
    if (hasInteracted && isPlaying) return;

    const tryUnlock = (e: Event) => {
      if (
        (e.target as HTMLElement | null)?.closest(
          ".hud-audio-btn, .music-wave-btn",
        )
      ) {
        return;
      }
      const audio = audioRef.current;
      const src = activeScene.audioSrc;
      if (!audio || !src || isMuted) return;

      if (audio.getAttribute("data-track-src") !== src) {
        audio.src = src;
        audio.setAttribute("data-track-src", src);
        audio.load();
      }

      audio.muted = false;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            setHasInteracted(true);
            setIsPlaying(true);
          })
          .catch(() => {
            // Keep listeners active until a trusted tap/click/touchend succeeds
          });
      } else {
        setHasInteracted(true);
      }
    };

    const events: Array<{
      type: keyof WindowEventMap;
      options?: AddEventListenerOptions;
    }> = [
      { type: "touchstart", options: { passive: true, capture: true } },
      { type: "touchend", options: { passive: true, capture: true } },
      { type: "pointerdown", options: { passive: true, capture: true } },
      { type: "pointerup", options: { passive: true, capture: true } },
      { type: "mousedown", options: { passive: true, capture: true } },
      { type: "click", options: { passive: true, capture: true } },
      { type: "wheel", options: { passive: true, capture: true } },
      { type: "keydown", options: { capture: true } },
    ];

    for (const { type, options } of events) {
      window.addEventListener(type, tryUnlock, options);
    }

    return () => {
      for (const { type, options } of events) {
        window.removeEventListener(type, tryUnlock, options);
      }
    };
  }, [activeScene.audioSrc, hasInteracted, isMuted, isPlaying]);

  // Keyboard navigation between scenes
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeVenue) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        scrollToScene(activeIndex + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        scrollToScene(activeIndex - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, activeVenue, scrollToScene]);

  function handleToggleAudio() {
    const audio = audioRef.current;
    const src = activeScene.audioSrc;
    setHasInteracted(true);

    // If audio hasn't started yet and isn't muted, start playing on this click
    if (!isPlaying && !isMuted && audio && src) {
      if (audio.getAttribute("data-track-src") !== src) {
        audio.src = src;
        audio.setAttribute("data-track-src", src);
        audio.load();
      }
      audio.muted = false;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
      return;
    }

    setIsMuted((prev) => {
      const nextMuted = !prev;
      if (audio && src) {
        audio.muted = nextMuted;
        if (!nextMuted) {
          audio.play().catch(() => {});
        } else {
          audio.pause();
        }
      }
      return nextMuted;
    });
  }

  function handleSaveDates() {
    downloadInviteIcs(
      invite.eventIds,
      `Ruchi-Ritwik-${invite.slug}-wedding.ics`,
    );
  }

  const isAudioActive = !isMuted && isPlaying && Boolean(activeScene.audioSrc);

  return (
    <div className="invite-stage">
      {/* Hidden audio element for per-scene soundtrack */}
      <audio
        ref={audioRef}
        src={activeScene.audioSrc}
        data-track-src={activeScene.audioSrc}
        loop
        preload="auto"
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <div className="reel-shell">
        {/* Desktop external navigation controls */}
        <div className="desktop-controls" aria-label="Desktop page navigation">
          <button
            type="button"
            className="desktop-nav-btn"
            aria-label="Previous page"
            disabled={activeIndex === 0}
            onClick={() => scrollToScene(activeIndex - 1)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 15l-6-6-6 6" />
            </svg>
          </button>

          <span className="desktop-scroll-hint">SWIPE / SCROLL</span>

          <button
            type="button"
            className="desktop-nav-btn"
            aria-label="Next page"
            disabled={isLastScene}
            onClick={() => scrollToScene(activeIndex + 1)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>

        {/* 9:16 Story Reel Frame (full-screen on mobile, centered card on desktop) */}
        <div
          className={`reel-frame ${activeScene.hudTone === "dark" ? "hud-dark-ink" : "hud-light-ink"} ${activeScene.kind === "countdown" ? "is-countdown-active" : ""}`}
        >
          {/* Persistent Top Story HUD */}
          <header className="hud">
            <nav
              className="story-bars"
              aria-label="Invitation pages"
              style={{
                gridTemplateColumns: `repeat(${scenes.length}, minmax(0, 1fr))`,
              }}
            >
              {scenes.map((scene, idx) => {
                const isDone = idx < activeIndex;
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    className={`story-bar ${isDone ? "is-done" : ""} ${isCurrent ? "is-current" : ""}`}
                    aria-label={`Page ${idx + 1} of ${scenes.length}: ${scene.title}`}
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => scrollToScene(idx)}
                  />
                );
              })}
            </nav>

            <div className="hud-row">
              <button
                type="button"
                className="hud-monogram"
                onClick={() => scrollToScene(0)}
                aria-label="Return to cover page"
              >
                <img
                  src="/images/rr-logo.svg"
                  alt={COUPLE.monogram}
                  className="hud-logo-img"
                  draggable={false}
                />
              </button>

              <button
                type="button"
                className="hud-audio-btn"
                onClick={handleToggleAudio}
                aria-pressed={!isMuted && isPlaying}
                aria-label={isMuted ? "Unmute music" : "Mute music"}
              >
                {isMuted || !activeScene.audioSrc ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path d="M22 9l-6 6M16 9l6 6" />
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path d="M15.54 8.46a5 5 0 010 7.07" />
                    <path d="M19.07 4.93a10 10 0 010 14.14" />
                  </svg>
                )}
              </button>
            </div>
          </header>

          {/* Accessible Live Region */}
          <p className="sr-only" aria-live="polite">
            Page {activeIndex + 1} of {scenes.length}: {activeScene.title}
          </p>

          {/* Vertical Scroll-Snap Story Container */}
          <main ref={reelRef} className="reel" aria-label="Wedding invitation">
            {scenes.map((scene, idx) => {
              const isActive = idx === activeIndex;
              return (
                <section
                  key={scene.id}
                  id={scene.id}
                  ref={(el) => {
                    sceneRefs.current[idx] = el;
                  }}
                  data-scene-index={idx}
                  className={`scene scene-${scene.kind} ${isActive ? "is-active" : ""}`}
                  aria-label={scene.title}
                >
                  {scene.kind === "rsvp" ? (
                    <RsvpCard
                      inviteSlug={invite.slug}
                      eventIds={invite.eventIds}
                      onBackToStart={() => scrollToScene(0)}
                    />
                  ) : scene.kind === "countdown" ? (
                    <CountdownScene isActive={isActive} />
                  ) : (
                    <>
                      {/* SVG Artwork Layer */}
                      <div className="scene-art" aria-hidden="true">
                        {scene.svgSrc && (
                          <img
                            src={scene.svgSrc}
                            alt=""
                            className="scene-art-img"
                            draggable={false}
                            loading={idx <= 1 ? "eager" : "lazy"}
                          />
                        )}
                      </div>

                      {/* Screen-reader semantic details (visual text is inside the SVG) */}
                      {scene.kind === "cover" && (
                        <>
                          <h1 className="sr-only">
                            The wedding of {COUPLE.bride} &amp; {COUPLE.groom} —{" "}
                            {COUPLE.datesSummary}
                          </h1>
                          <div className="scene-cta-overlay scene-cta-cover">
                            <button
                              type="button"
                              className="glass-pill"
                              onClick={handleSaveDates}
                            >
                              <svg
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <rect x="3" y="4" width="18" height="18" rx="2" />
                                <path d="M16 2v4M8 2v4M3 10h18" />
                              </svg>
                              Save the dates
                            </button>
                          </div>
                        </>
                      )}

                      {scene.kind === "families" && (
                        <div className="sr-only">
                          <h2>
                            {COUPLE.bride} ({COUPLE.brideParents}) &amp;{" "}
                            {COUPLE.groom} ({COUPLE.groomParents})
                          </h2>
                        </div>
                      )}

                      {scene.kind === "event" && scene.event && (
                        <>
                          <div className="sr-only">
                            <h2>{scene.event.title}</h2>
                            <p>{scene.event.dateLabel}</p>
                            <p>Dress code: {scene.event.dressCode}</p>
                            <p>Venue: {scene.event.venueName}</p>
                          </div>
                          <div className="scene-cta-overlay scene-cta-event">
                            <button
                              type="button"
                              className="glass-pill"
                              onClick={() => setActiveVenue(scene.event ?? null)}
                            >
                              <svg
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                                <circle cx="12" cy="10" r="3" />
                              </svg>
                              Venue &amp; directions
                            </button>
                          </div>
                        </>
                      )}
                    </>
                  )}
                </section>
              );
            })}
          </main>

          {/* Persistent Bottom Footer HUD (hidden on RSVP page) */}
          {!isRsvpScene && (
            <footer className="footer-hud">
              <div className="footer-track">
                <button
                  type="button"
                  className={`music-wave-btn ${isAudioActive ? "is-playing" : "is-muted"}`}
                  onClick={handleToggleAudio}
                  aria-label={isAudioActive ? "Mute music" : "Play music"}
                  aria-pressed={isAudioActive}
                >
                  <span className="music-wave-bar" />
                  <span className="music-wave-bar" />
                  <span className="music-wave-bar" />
                  <span className="music-wave-bar" />
                </button>
                {!isAudioActive && !isMuted && activeScene.audioSrc && (
                  <button
                    type="button"
                    className="music-hint-pill"
                    onClick={handleToggleAudio}
                  >
                    Tap for music
                  </button>
                )}
              </div>

              <button
                type="button"
                className="footer-swipe-btn"
                onClick={() => scrollToScene(activeIndex + 1)}
                aria-label="Swipe up to next page"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 15l-6-6-6 6" />
                </svg>
                <span>SWIPE UP</span>
              </button>

              <div className="footer-rsvp-wrap">
                <button
                  type="button"
                  className="footer-rsvp-btn"
                  onClick={() => scrollToScene(scenes.length - 1)}
                >
                  RSVP
                </button>
              </div>
            </footer>
          )}
        </div>
      </div>

      {/* Google Maps / Venue Modal */}
      <VenueModal event={activeVenue} onClose={() => setActiveVenue(null)} />
    </div>
  );
}
