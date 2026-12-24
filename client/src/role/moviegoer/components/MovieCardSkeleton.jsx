import "./movieCardSkeleton.css";

function ProjectorLoader() {
  return (
    <div className="fz-loader-projector is-compact" aria-hidden="true">
      <div className="fz-loader-reel is-sm">
        <span className="fz-loader-reel-hub" />
      </div>
      <div className="fz-loader-reel">
        <span className="fz-loader-reel-hub" />
      </div>
    </div>
  );
}

export default function MovieCardSkeleton({ count = 4, className = "" }) {
  return (
    <div
      className={ `row g-3 ${ className }` }
      role="status"
      aria-busy="true"
      aria-label="Loading movies"
    >
      { Array.from({ length: count }).map((_, index) => (
        <div key={ index } className="col-12 col-sm-6 col-md-4 col-lg-3">
          <div className="fz-skel-card h-100">
            <div
              className="fz-skeleton fz-skel-poster"
              style={ { aspectRatio: "2 / 3", borderRadius: 0 } }
            >
              <ProjectorLoader />
            </div>
            <div className="p-3">
              <div
                className="fz-skeleton mb-2"
                style={ { height: "18px", width: "82%" } }
              />
              <div
                className="fz-skeleton mb-3"
                style={ { height: "14px", width: "58%" } }
              />
              <div
                className="fz-skeleton"
                style={ { height: "36px", borderRadius: "9px" } }
              />
            </div>
          </div>
        </div>
      )) }
    </div>
  );
}
