import { useEffect, useState } from "react";
import "./Loader.css";

const LOADER_TIPS = [
  "Tip: Recliner Loungers in rows G–H give the best 3D viewing angle.",
  "Fun Fact: The world's first IMAX film premiered in 1970 at Expo '70 in Osaka.",
  "Fun Fact: Popcorn has been a cinema favorite since the 1930s!",
  "Tip: Your selected seats are safely held while you complete checkout.",
];

function ProjectorAnimation({ compact = false }) {
  return (
    <div
      className={ `fz-loader-projector ${ compact ? "is-compact" : "" }` }
      aria-hidden="true"
    >
      <div className="fz-loader-reel is-sm">
        <span className="fz-loader-reel-hub" />
      </div>
      <div className="fz-loader-reel">
        <span className="fz-loader-reel-hub" />
      </div>
      <div className="fz-loader-beam" />
    </div>
  );
}

export default function Loader({
  variant = "page",
  message = "Warming up the 3D projector & live seat layouts...",
}) {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    if (variant !== "page") return;
    const timer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % LOADER_TIPS.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [variant]);

  if (variant === "table") {
    return (
      <div className="fz-card fz-card-pad fz-skel-card" role="status" aria-busy="true">
        <div className="d-flex items-center justify-between gap-3 mb-4 flex-wrap">
          <div className="d-flex items-center gap-3">
            <ProjectorAnimation compact />
            <div>
              <div className="fz-skeleton mb-1" style={ { height: 20, width: 200 } } />
              <div className="fz-xs" style={ { color: "var(--fz-purple)", fontWeight: 600 } }>
                Loading schedule &amp; records...
              </div>
            </div>
          </div>
          <div className="fz-skeleton" style={ { height: 32, width: 110, borderRadius: 9 } } />
        </div>
        { [1, 2, 3, 4, 5].map((i) => (
          <div key={ i } className="fz-skeleton mb-2" style={ { height: 44, width: "100%" } } />
        )) }
      </div>
    );
  }

  if (variant === "seatmap") {
    return (
      <div className="fz-seat-layout-grid" role="status" aria-busy="true">
        <div className="fz-card fz-card-pad fz-skel-card">
          <div className="fz-screen-bar" style={ { marginBottom: 20 } }>
            <div className="fz-screen-curve" />
            <div className="fz-screen-text">Preparing Cinema Screen...</div>
          </div>
          <div className="d-flex justify-center mb-2">
            <ProjectorAnimation compact />
          </div>
          { [1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={ i }
              className="fz-skeleton mb-2"
              style={ { height: 32, width: "88%", margin: "0 auto 8px", borderRadius: 8 } }
            />
          )) }
        </div>
        <div className="fz-card fz-card-pad fz-skel-card">
          <div className="d-flex items-center justify-between mb-3">
            <div className="fz-skeleton" style={ { height: 22, width: "55%" } } />
            <div className="fz-skeleton" style={ { height: 22, width: 64, borderRadius: 999 } } />
          </div>
          <div className="fz-skeleton mb-3" style={ { height: 88 } } />
          <div className="fz-skeleton" style={ { height: 44, borderRadius: 9 } } />
        </div>
      </div>
    );
  }

  if (variant === "cards") {
    return (
      <div className="fz-grid fz-grid-4" role="status" aria-busy="true">
        { [1, 2, 3, 4].map((i) => (
          <div key={ i } className="fz-card fz-skel-card">
            <div
              className="fz-skeleton fz-skel-poster"
              style={ { aspectRatio: "2 / 3", borderRadius: 0 } }
            >
              <ProjectorAnimation compact />
            </div>
            <div className="fz-card-pad">
              <div className="fz-skeleton mb-2" style={ { height: 18, width: "82%" } } />
              <div className="fz-skeleton mb-3" style={ { height: 14, width: "58%" } } />
              <div className="fz-skeleton" style={ { height: 36, borderRadius: 9 } } />
            </div>
          </div>
        )) }
      </div>
    );
  }

  // Default: Main Full-Page Loading Screen (variant="page")
  return (
    <main className="fz-container fz-loader-screen" role="status" aria-busy="true" aria-live="polite">
      <div className="fz-loader-card" style={ { maxWidth: 480 } }>
        <ProjectorAnimation />
        <div style={ { fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em", color: "var(--fz-text)" } }>
          FILM <span style={ { color: "var(--fz-purple)" } }>ZONE</span>
        </div>
        <p className="fz-meta" style={ { margin: "6px 0 0" } }>
          { message }
        </p>
        <div className="fz-loader-trivia">
          <span>&#127916;</span>
          <span>{ LOADER_TIPS[tipIndex] }</span>
        </div>
      </div>
    </main>
  );
}
