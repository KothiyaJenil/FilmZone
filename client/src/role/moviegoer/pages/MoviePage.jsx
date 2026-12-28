import { Search } from "lucide-react";
import MovieCardSkeleton from "../components/MovieCardSkeleton";
import PageTitle from "../../../common/components/PageTitle";

export default function MoviesPage() {
  return (
    <>
      <PageTitle title={"Movie"}/>
      <div className="container-xl py-4 fz-page-enter">
        {/* Page Header */ }
        <div className="d-flex flex-column flex-sm-row align-items-sm-end justify-content-between gap-3 mb-4">
          <div>
            <h1 className="fz-h1">Movies</h1>
            <p className="fz-meta mb-0 mt-1">
              Explore movies now showing and coming soon near you
            </p>
          </div>

          {/* Status Tabs */ }
          <div
            className="d-inline-flex gap-1 p-1 align-self-start align-self-sm-auto"
            style={ {
              backgroundColor: "var(--fz-surface-alt)",
              border: "1px solid var(--fz-border)",
              borderRadius: "var(--fz-radius-btn)",
            } }
          >
            <button
              type="button"
              className="fz-btn-primary fz-btn-sm"
              disabled
            >
              Now Showing
            </button>
            <button
              type="button"
              className="fz-btn-ghost fz-btn-sm"
              disabled
            >
              Coming Soon
            </button>
          </div>
        </div>

        {/* Filter Bar Skeleton Shell */ }
        <div className="fz-surface p-3 mb-4">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-4">
              <div className="position-relative">
                <Search
                  size={ 15 }
                  className="position-absolute top-50 translate-middle-y fz-meta"
                  style={ { left: "11px", pointerEvents: "none" } }
                  aria-hidden="true"
                />
                <input
                  type="search"
                  className="form-control form-control-sm"
                  style={ { paddingLeft: "34px", minHeight: "40px" } }
                  placeholder="Search movies..."
                  disabled
                  aria-label="Search movies"
                />
              </div>
            </div>

            <div className="col-6 col-md-2">
              <div className="fz-skeleton" style={ { height: "40px" } } />
            </div>
            <div className="col-6 col-md-2">
              <div className="fz-skeleton" style={ { height: "40px" } } />
            </div>
            <div className="col-6 col-md-2">
              <div className="fz-skeleton" style={ { height: "40px" } } />
            </div>
            <div className="col-6 col-md-2">
              <div className="fz-skeleton" style={ { height: "40px" } } />
            </div>
          </div>
        </div>

        {/* Loading Movie Cards */ }
        <MovieCardSkeleton count={ 4 } />
      </div>
    </>
  );
}
