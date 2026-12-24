import { Clapperboard } from "lucide-react";
import "./loader.css";

export default function Loader({
  fullScreen = true,
  message = "Warming up the 3D projector & live seat layouts...",
  tip = "Tip: Recliner Loungers in rows G–H give the best 3D viewing angle.",
  className = "",
}) {
  return (
    <div
      className={`fz-loader-screen d-flex flex-column align-items-center justify-content-center px-3 py-5 text-center ${
        fullScreen ? "is-fullscreen" : ""
      } ${className}`}
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="fz-loader-card w-100 fz-fade-in">
        <div className="fz-loader-card-content position-relative">
          {/* Dual Spinning Reels + Projector Beam */}
          <div className="fz-loader-projector" aria-hidden="true">
            <div className="fz-loader-reel is-sm">
              <span className="fz-loader-reel-hub" />
            </div>
            <div className="fz-loader-reel">
              <span className="fz-loader-reel-hub" />
            </div>
            <div className="fz-loader-beam" />
          </div>

          {/* Brand */}
          <div className="fz-loader-brand fw-bold">
            FILM <span className="fz-loader-brand-accent">ZONE</span>
          </div>

          {/* Subtitle */}
          <p className="fz-meta mt-2 mb-0">{message}</p>

          {/* Animated Progress Bar */}
          <div className="fz-loader-bar mt-3" aria-hidden="true" />

          {/* Cinema Tip */}
          {tip && (
            <div className="fz-loader-trivia d-inline-flex align-items-center justify-content-center gap-2 mt-3">
              <Clapperboard size={15} className="flex-shrink-0" aria-hidden="true" />
              <span className="text-start">{tip}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
