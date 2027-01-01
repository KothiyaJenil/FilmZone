import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";
import { Image as ImageIcon, Plus, X } from "lucide-react";
import Loader from "../../../common/components/Loader";
import {
  createMovie,
  getMovieById,
  updateMovie,
} from "../../../service/movieService";
import { getMasterItems } from "../../../service/masterDataService";
import "./movies.css";

const CERTIFICATIONS = ["Not Rated", "U", "UA", "A", "S"];

const toSlug = (text) =>
  String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const mergeUnique = (masterNames, selectedNames) => {
  const seen = new Set();
  const list = [];
  for (const raw of [...masterNames, ...selectedNames]) {
    const val = String(raw || "").trim();
    if (!val) continue;
    const key = val.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      list.push(val);
    }
  }
  return list;
};

const INITIAL_FORM = {
  title: "",
  slug: "",
  description: "",
  durationMinutes: "",
  releaseDate: "",
  certification: "Not Rated",
  originalLanguage: "",
  languages: [],
  genres: [],
  formats: [],
  director: "",
  cast: [],
  posterUrl: "",
  backdropUrl: "",
  trailerUrl: "",
  status: "upcoming",
  isFeatured: false,
  isRecommended: false,
  rating: { tmdbRating: 0, filmZoneRating: 0, reviewCount: 0 },
  source: "manual",
};

export default function MovieFormPage() {
  const { movieId } = useParams();
  const isEdit = Boolean(movieId);
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [master, setMaster] = useState({
    languages: [],
    genres: [],
    formats: [],
  });

  useEffect(() => {
    let active = true;

    const requests = [
      getMasterItems("languages", { status: "active" }),
      getMasterItems("genres", { status: "active" }),
      getMasterItems("formats", { status: "active" }),
    ];

    if (isEdit) {
      requests.push(getMovieById(movieId));
    }

    Promise.all(requests)
      .then(([langRes, genreRes, formatRes, movieRes]) => {
        if (!active) return;

        setMaster({
          languages: (langRes?.data?.items || []).map((i) => i.name),
          genres: (genreRes?.data?.items || []).map((i) => i.name),
          formats: (formatRes?.data?.items || []).map((i) => i.name),
        });

        if (isEdit && movieRes) {
          const m = movieRes?.data?.movie;
          if (!m) throw new Error("Movie not found.");

          setForm({
            title: m.title || "",
            slug: m.slug || "",
            description: m.description || "",
            durationMinutes: m.durationMinutes ?? "",
            releaseDate: m.releaseDate
              ? new Date(m.releaseDate).toISOString().slice(0, 10)
              : "",
            certification: m.certification || "Not Rated",
            originalLanguage: m.originalLanguage || "",
            languages: Array.isArray(m.languages) ? m.languages : [],
            genres: Array.isArray(m.genres) ? m.genres : [],
            formats: Array.isArray(m.formats) ? m.formats : [],
            director: m.director || "",
            cast: Array.isArray(m.cast)
              ? m.cast.map((c) => ({
                name: c.name || "",
                characterName: c.characterName || "",
                profile: c.profile || "",
              }))
              : [],
            posterUrl: m.posterUrl || "",
            backdropUrl: m.backdropUrl || "",
            trailerUrl: m.trailerUrl || "",
            status: m.status || "upcoming",
            isFeatured: Boolean(m.isFeatured),
            isRecommended: Boolean(m.isRecommended),
            rating: m.rating || {
              tmdbRating: 0,
              filmZoneRating: 0,
              reviewCount: 0,
            },
            source: m.source || "manual",
          });
          setSlugTouched(true);
        }
      })
      .catch((err) => {
        if (!active) return;
        toast.error(
          err?.response?.data?.message ||
          err?.message ||
          "Failed to load form data."
        );
        if (isEdit) navigate("/site-admin/movies");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isEdit, movieId, navigate]);

  // Keep existing values selectable even if a master item was deactivated later
  const languageOptions = useMemo(
    () =>
      mergeUnique(master.languages, [
        form.originalLanguage,
        ...form.languages,
      ]),
    [master.languages, form.originalLanguage, form.languages]
  );

  const genreOptions = useMemo(
    () => mergeUnique(master.genres, form.genres),
    [master.genres, form.genres]
  );

  const formatOptions = useMemo(
    () => mergeUnique(master.formats, form.formats),
    [master.formats, form.formats]
  );

  const missingFields = useMemo(() => {
    const missing = [];
    if (!form.title.trim()) missing.push("Title");
    if (!form.durationMinutes || Number(form.durationMinutes) < 1) {
      missing.push("Duration");
    }
    if (!form.releaseDate) missing.push("Release Date");
    if (!form.originalLanguage.trim()) missing.push("Original Language");
    if (form.formats.length === 0) missing.push("Formats");
    return missing;
  }, [
    form.title,
    form.durationMinutes,
    form.releaseDate,
    form.originalLanguage,
    form.formats.length,
  ]);

  const handleTitleChange = (value) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugTouched ? prev.slug : toSlug(value),
    }));
  };

  const handleOriginalLanguageChange = (value) => {
    setForm((prev) => {
      const nextLanguages = value
        ? mergeUnique([value], prev.languages)
        : prev.languages;
      return {
        ...prev,
        originalLanguage: value,
        languages: nextLanguages,
      };
    });
  };

  const handleToggleItem = (key, value) => {
    setForm((prev) => {
      const exists = prev[key].includes(value);
      return {
        ...prev,
        [key]: exists
          ? prev[key].filter((item) => item !== value)
          : [...prev[key], value],
      };
    });
  };

  const handleAddCast = () => {
    setForm((prev) => ({
      ...prev,
      cast: [...prev.cast, { name: "", characterName: "", profile: "" }],
    }));
  };

  const handleUpdateCast = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      cast: prev.cast.map((member, i) =>
        i === index ? { ...member, [field]: value } : member
      ),
    }));
  };

  const handleRemoveCast = (index) => {
    setForm((prev) => ({
      ...prev,
      cast: prev.cast.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (missingFields.length > 0) {
      toast.warning(`Please complete: ${ missingFields.join(", ") }`);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: toSlug(form.slug || form.title),
        description: form.description.trim(),
        durationMinutes: Number(form.durationMinutes),
        releaseDate: form.releaseDate,
        certification: form.certification,
        originalLanguage: form.originalLanguage.trim(),
        languages: mergeUnique([form.originalLanguage], form.languages),
        genres: form.genres,
        formats: form.formats,
        director: form.director.trim(),
        cast: form.cast
          .filter((c) => c.name.trim())
          .map((c) => ({
            name: c.name.trim(),
            characterName: c.characterName.trim(),
            profile: c.profile.trim() || null,
          })),
        posterUrl: form.posterUrl.trim() || null,
        backdropUrl: form.backdropUrl.trim() || null,
        trailerUrl: form.trailerUrl.trim() || null,
        status: form.status,
        isFeatured: form.isFeatured,
        isRecommended: form.isRecommended,
      };

      if (isEdit) {
        await updateMovie(movieId, payload);
        toast.success(`"${ payload.title }" updated successfully!`);
      } else {
        await createMovie(payload);
        toast.success(`"${ payload.title }" added successfully!`);
      }

      navigate("/site-admin/movies");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || "Failed to save movie."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="fz-surface overflow-hidden">
        <Loader
          fullScreen={ false }
          message="Loading movie form & master data..."
          tip=""
        />
      </div>
    );
  }

  return (
    <form onSubmit={ handleSubmit } className="fz-page-enter">
      {/* Top Header */ }
      <div
        className="d-flex flex-column flex-sm-row align-items-sm-end justify-content-between gap-3 pb-3 mb-4 border-bottom"
        style={ { borderColor: "var(--fz-border)" } }
      >
        <div>
          <nav aria-label="breadcrumb" className="mb-1">
            <ol className="breadcrumb mb-0 small">
              <li className="breadcrumb-item">
                <Link to="/site-admin/dashboard" className="fz-meta">
                  Dashboard
                </Link>
              </li>
              <li className="breadcrumb-item">
                <Link to="/site-admin/movies" className="fz-meta">
                  Movies
                </Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                { isEdit ? "Edit Movie" : "Add Movie" }
              </li>
            </ol>
          </nav>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <h1 className="fz-h2 mb-0">
              { isEdit ? "Edit Movie" : "Add Movie" }
            </h1>
            <span className="fz-movie-chip">
              { form.source === "tmdb" ? "TMDB Import" : "Manual Entry" }
            </span>
          </div>
        </div>
      </div>

      {/* Missing Fields Warning Banner */ }
      { missingFields.length > 0 && (
        <div className="fz-movie-warning-banner mb-4">
          <span className="fz-movie-warning-dot">!</span>
          <div className="small">
            <div className="fw-semibold">
              Some required fields need attention
            </div>
            <div>
              { missingFields.length } field(s) missing:{ " " }
              { missingFields.join(", ") }
            </div>
          </div>
        </div>
      ) }

      {/* Main 2-Column Layout */ }
      <div className="row g-4 align-items-start">
        {/* Left Column (~66%) */ }
        <div className="col-12 col-lg-8 d-flex flex-column gap-4">
          {/* Section 1: Basic Information */ }
          <section className="fz-surface p-3 p-md-4">
            <div
              className="d-flex align-items-center justify-content-between pb-2 mb-3 border-bottom"
              style={ { borderColor: "var(--fz-border)" } }
            >
              <h2 className="fz-movie-section-title">1. Basic Information</h2>
              <span className="fz-xs">Required marked *</span>
            </div>

            <div className="row g-3">
              <div className="col-12">
                <label className="form-label small fw-semibold mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  className="form-control fz-input"
                  placeholder="Enter movie title"
                  value={ form.title }
                  onChange={ (e) => handleTitleChange(e.target.value) }
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold mb-1">
                  Slug *{ " " }
                  <span className="fw-normal fz-xs">(auto-generated)</span>
                </label>
                <input
                  type="text"
                  className="form-control fz-input font-monospace"
                  placeholder="kalki-2898-ad"
                  value={ form.slug }
                  onChange={ (e) => {
                    setSlugTouched(true);
                    setForm((prev) => ({ ...prev, slug: e.target.value }));
                  } }
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold mb-1">
                  Description / Synopsis
                </label>
                <textarea
                  rows="3"
                  className="form-control fz-input"
                  placeholder="Brief movie storyline..."
                  value={ form.description }
                  onChange={ (e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="col-12 col-sm-6">
                <label className="form-label small fw-semibold mb-1">
                  Duration (minutes) *
                </label>
                <input
                  type="number"
                  min="1"
                  className="form-control fz-input"
                  placeholder="e.g. 181"
                  value={ form.durationMinutes }
                  onChange={ (e) =>
                    setForm((prev) => ({
                      ...prev,
                      durationMinutes: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="col-12 col-sm-6">
                <label className="form-label small fw-semibold mb-1">
                  Release Date *
                </label>
                <input
                  type="date"
                  className="form-control fz-input"
                  value={ form.releaseDate }
                  onChange={ (e) =>
                    setForm((prev) => ({
                      ...prev,
                      releaseDate: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="col-12 col-sm-5">
                <label className="form-label small fw-semibold mb-1">
                  Certification
                </label>
                <select
                  className="form-select fz-input"
                  value={ form.certification }
                  onChange={ (e) =>
                    setForm((prev) => ({
                      ...prev,
                      certification: e.target.value,
                    }))
                  }
                >
                  { CERTIFICATIONS.map((cert) => (
                    <option key={ cert } value={ cert }>
                      { cert }
                    </option>
                  )) }
                </select>
              </div>
            </div>
          </section>

          {/* Section 2: Languages, Genres & Formats (Master Data Driven) */ }
          <section className="fz-surface p-3 p-md-4">
            <h2
              className="fz-movie-section-title pb-2 mb-3 border-bottom"
              style={ { borderColor: "var(--fz-border)" } }
            >
              2. Languages, Genres &amp; Formats
            </h2>

            {/* Original Language Dropdown */ }
            <div className="mb-3">
              <div className="d-flex align-items-center justify-content-between mb-1">
                <label className="form-label small fw-semibold mb-0">
                  Original Language *
                </label>
                <Link
                  to="/site-admin/master-data/languages"
                  className="fz-xs text-decoration-none"
                  style={ { color: "var(--fz-purple)" } }
                >
                  Manage Languages
                </Link>
              </div>
              <select
                className="form-select fz-input"
                value={ form.originalLanguage }
                onChange={ (e) => handleOriginalLanguageChange(e.target.value) }
                required
              >
                <option value="">Select original language...</option>
                { languageOptions.map((lang) => (
                  <option key={ lang } value={ lang }>
                    { lang }
                  </option>
                )) }
              </select>
            </div>

            {/* Dubbed / Available Languages Pills */ }
            <div className="mb-3">
              <div className="fz-xs mb-2">
                Dubbed / Additional Languages (click to toggle)
              </div>
              { languageOptions.length === 0 ? (
                <div className="fz-xs">
                  No active languages found in Master Data.
                </div>
              ) : (
                <div className="d-flex flex-wrap gap-2">
                  { languageOptions
                    .filter((lang) => lang !== form.originalLanguage)
                    .map((lang) => {
                      const active = form.languages.includes(lang);
                      return (
                        <button
                          key={ lang }
                          type="button"
                          className={
                            active
                              ? "fz-btn-primary fz-btn-sm"
                              : "fz-btn-outline-purple fz-btn-sm"
                          }
                          onClick={ () => handleToggleItem("languages", lang) }
                        >
                          { lang }
                        </button>
                      );
                    }) }
                </div>
              ) }
            </div>

            {/* Genres Pills */ }
            <div
              className="pt-3 mb-3 border-top"
              style={ { borderColor: "var(--fz-border)" } }
            >
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small fw-semibold">Genres</span>
                <Link
                  to="/site-admin/master-data/genres"
                  className="fz-xs text-decoration-none"
                  style={ { color: "var(--fz-purple)" } }
                >
                  Manage Genres
                </Link>
              </div>
              { genreOptions.length === 0 ? (
                <div className="fz-xs">
                  No active genres found in Master Data.
                </div>
              ) : (
                <div className="d-flex flex-wrap gap-2">
                  { genreOptions.map((genre) => {
                    const active = form.genres.includes(genre);
                    return (
                      <button
                        key={ genre }
                        type="button"
                        className={
                          active
                            ? "fz-btn-primary fz-btn-sm"
                            : "fz-btn-outline-purple fz-btn-sm"
                        }
                        onClick={ () => handleToggleItem("genres", genre) }
                      >
                        { genre }
                      </button>
                    );
                  }) }
                </div>
              ) }
            </div>

            {/* Formats Pills */ }
            <div
              className="pt-3 border-top"
              style={ { borderColor: "var(--fz-border)" } }
            >
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small fw-semibold">
                  Exhibition Formats *{ " " }
                  { form.formats.length === 0 && (
                    <span
                      className="fz-xs fw-semibold ms-2"
                      style={ { color: "var(--fz-yellow-ink)" } }
                    >
                      (Pick at least 1)
                    </span>
                  ) }
                </span>
                <Link
                  to="/site-admin/master-data/formats"
                  className="fz-xs text-decoration-none"
                  style={ { color: "var(--fz-purple)" } }
                >
                  Manage Formats
                </Link>
              </div>
              { formatOptions.length === 0 ? (
                <div className="fz-xs">
                  No active formats found in Master Data.
                </div>
              ) : (
                <div className="d-flex flex-wrap gap-2">
                  { formatOptions.map((fmt) => {
                    const active = form.formats.includes(fmt);
                    return (
                      <button
                        key={ fmt }
                        type="button"
                        className={
                          active
                            ? "fz-btn-primary fz-btn-sm"
                            : "fz-btn-outline-purple fz-btn-sm"
                        }
                        onClick={ () => handleToggleItem("formats", fmt) }
                      >
                        { fmt }
                      </button>
                    );
                  }) }
                </div>
              ) }
            </div>
          </section>

          {/* Section 3: Director & Cast */ }
          <section className="fz-surface p-3 p-md-4">
            <div
              className="d-flex align-items-center justify-content-between pb-2 mb-3 border-bottom"
              style={ { borderColor: "var(--fz-border)" } }
            >
              <h2 className="fz-movie-section-title">3. Director &amp; Cast</h2>
              <button
                type="button"
                className="fz-btn-secondary fz-btn-sm"
                onClick={ handleAddCast }
              >
                <Plus size={ 14 } aria-hidden="true" />
                <span>Add Cast</span>
              </button>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold mb-1">
                Director
              </label>
              <input
                type="text"
                className="form-control fz-input"
                placeholder="Director name"
                value={ form.director }
                onChange={ (e) =>
                  setForm((prev) => ({ ...prev, director: e.target.value }))
                }
              />
            </div>

            <div className="d-flex flex-column gap-2">
              { form.cast.length === 0 ? (
                <div className="fz-xs text-center py-3">
                  No cast added yet — click &quot;+ Add Cast&quot; to add actors.
                </div>
              ) : (
                form.cast.map((member, idx) => (
                  <div key={ idx } className="fz-cast-card">
                    <div className="row g-2 align-items-center mb-2">
                      <div className="col-auto">
                        <div className="fz-cast-avatar">
                          { member.profile ? (
                            <img
                              src={ member.profile }
                              alt={ member.name || "Cast" }
                              referrerPolicy="no-referrer"
                            />
                          ) : member.name ? (
                            member.name.slice(0, 2).toUpperCase()
                          ) : (
                            "?"
                          ) }
                        </div>
                      </div>
                      <div className="col-12 col-sm">
                        <input
                          type="text"
                          className="form-control form-control-sm fz-input"
                          placeholder="Actor name *"
                          value={ member.name }
                          onChange={ (e) =>
                            handleUpdateCast(idx, "name", e.target.value)
                          }
                        />
                      </div>
                      <div className="col-12 col-sm">
                        <input
                          type="text"
                          className="form-control form-control-sm fz-input"
                          placeholder="Character name"
                          value={ member.characterName }
                          onChange={ (e) =>
                            handleUpdateCast(
                              idx,
                              "characterName",
                              e.target.value
                            )
                          }
                        />
                      </div>
                      <div className="col-auto">
                        <button
                          type="button"
                          className="fz-btn-ghost fz-btn-sm px-2"
                          style={ { color: "var(--fz-error)" } }
                          aria-label="Remove cast member"
                          onClick={ () => handleRemoveCast(idx) }
                        >
                          <X size={ 15 } aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="url"
                      className="form-control form-control-sm fz-input"
                      placeholder="Profile image URL (optional, e.g. https://.../actor.jpg)"
                      value={ member.profile }
                      onChange={ (e) =>
                        handleUpdateCast(idx, "profile", e.target.value)
                      }
                    />
                  </div>
                ))
              ) }
            </div>
          </section>
        </div>

        {/* Right Column (~33%) */ }
        <div className="col-12 col-lg-4 d-flex flex-column gap-4">
          {/* Section 4: Media & Trailer */ }
          <section className="fz-surface p-3 p-md-4 d-flex flex-column gap-3">
            <h2
              className="fz-movie-section-title pb-2 border-bottom"
              style={ { borderColor: "var(--fz-border)" } }
            >
              4. Media &amp; Trailer
            </h2>

            <div>
              <div className="small fw-semibold mb-2">Poster Preview (2:3)</div>
              <div className="fz-movie-poster-box mb-2">
                { form.posterUrl ? (
                  <img
                    src={ form.posterUrl }
                    alt="Poster preview"
                    className="fz-movie-preview-img"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="p-2 fz-xs">
                    <ImageIcon size={ 20 } className="mb-1" aria-hidden="true" />
                    <div>Empty</div>
                  </div>
                ) }
              </div>
              <input
                type="url"
                className="form-control form-control-sm fz-input"
                placeholder="https://.../poster.jpg"
                value={ form.posterUrl }
                onChange={ (e) =>
                  setForm((prev) => ({ ...prev, posterUrl: e.target.value }))
                }
              />
            </div>

            <div>
              <div className="small fw-semibold mb-2">
                Backdrop Preview (16:9)
              </div>
              <div className="fz-movie-backdrop-box mb-2">
                { form.backdropUrl ? (
                  <img
                    src={ form.backdropUrl }
                    alt="Backdrop preview"
                    className="fz-movie-preview-img"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="p-2 fz-xs">
                    <ImageIcon size={ 20 } className="mb-1" aria-hidden="true" />
                    <div>Optional — fallback to poster</div>
                  </div>
                ) }
              </div>
              <input
                type="url"
                className="form-control form-control-sm fz-input"
                placeholder="Optional backdrop URL"
                value={ form.backdropUrl }
                onChange={ (e) =>
                  setForm((prev) => ({ ...prev, backdropUrl: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="form-label small fw-semibold mb-1">
                Trailer URL (YouTube)
              </label>
              <input
                type="url"
                className="form-control form-control-sm fz-input"
                placeholder="https://youtube.com/watch?v=..."
                value={ form.trailerUrl }
                onChange={ (e) =>
                  setForm((prev) => ({ ...prev, trailerUrl: e.target.value }))
                }
              />
            </div>
          </section>

          {/* Section 5: Publishing & Visibility */ }
          <section className="fz-surface p-3 p-md-4 d-flex flex-column gap-3">
            <h2
              className="fz-movie-section-title pb-2 border-bottom"
              style={ { borderColor: "var(--fz-border)" } }
            >
              5. Publishing &amp; Visibility
            </h2>

            <div>
              <label className="form-label small fw-semibold mb-1">
                Status
              </label>
              <select
                className="form-select fz-input"
                value={ form.status }
                onChange={ (e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value }))
                }
              >
                <option value="upcoming">Upcoming</option>
                <option value="now-showing">Now Showing</option>
                <option value="released">Released</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <label className="d-flex align-items-center justify-content-between gap-2 mb-0">
              <div>
                <div className="small fw-semibold">Featured on Home Hero</div>
                <div className="fz-xs">Shows in hero carousel</div>
              </div>
              <input
                type="checkbox"
                className="fz-movie-checkbox"
                checked={ form.isFeatured }
                onChange={ (e) =>
                  setForm((prev) => ({ ...prev, isFeatured: e.target.checked }))
                }
              />
            </label>

            <label className="d-flex align-items-center justify-content-between gap-2 mb-0">
              <div>
                <div className="small fw-semibold">Recommended</div>
                <div className="fz-xs">Shows in Picked For You</div>
              </div>
              <input
                type="checkbox"
                className="fz-movie-checkbox"
                checked={ form.isRecommended }
                onChange={ (e) =>
                  setForm((prev) => ({
                    ...prev,
                    isRecommended: e.target.checked,
                  }))
                }
              />
            </label>
          </section>

          {/* Section 6: Ratings (Read-Only) */ }
          <section className="fz-surface p-3 p-md-4 d-flex flex-column gap-2">
            <h2
              className="fz-movie-section-title pb-2 border-bottom"
              style={ { borderColor: "var(--fz-border)" } }
            >
              6. Ratings (Read-Only)
            </h2>
            <div className="d-flex justify-content-between small">
              <span className="fz-meta">TMDB Rating</span>
              <span className="fw-bold tabular-nums">
                { form.rating?.tmdbRating
                  ? `${ form.rating.tmdbRating } / 10`
                  : "—" }
              </span>
            </div>
            <div className="d-flex justify-content-between small">
              <span className="fz-meta">FilmZone Rating</span>
              <span className="fw-bold tabular-nums">
                { Number(form.rating?.filmZoneRating || 0).toFixed(1) } / 10 (
                { form.rating?.reviewCount || 0 } reviews)
              </span>
            </div>
            <div className="d-flex justify-content-between small">
              <span className="fz-meta">Source</span>
              <span
                className="fw-semibold"
                style={ { color: "var(--fz-purple)" } }
              >
                { form.source }
              </span>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Action Bar */ }
      <div className="fz-surface p-3 mt-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <button
          type="button"
          className="fz-btn-secondary fz-btn-sm"
          disabled={ saving }
          onClick={ () => navigate("/site-admin/movies") }
        >
          Cancel
        </button>

        <div className="d-flex align-items-center gap-3">
          <span className="fz-xs">
            { missingFields.length > 0
              ? `Missing: ${ missingFields.join(", ") }`
              : "All required fields ready" }
          </span>
          <button
            type="submit"
            className="fz-btn-primary fz-btn-sm"
            disabled={ saving }
          >
            { saving
              ? isEdit
                ? "Updating..."
                : "Saving..."
              : isEdit
                ? "Update Movie"
                : "Save Movie" }
          </button>
        </div>
      </div>
    </form>
  );
}
