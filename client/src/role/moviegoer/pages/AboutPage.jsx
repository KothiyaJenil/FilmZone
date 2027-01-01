import { Link } from "react-router";
import {
  Armchair,
  ArrowRight,
  Building2,
  CalendarClock,
  Film,
  MapPin,
  ShieldCheck,
  Sparkles,
  Ticket,
} from "lucide-react";
import "./aboutPage.css";

const FEATURES = [
  {
    icon: MapPin,
    title: "City-First Discovery",
    desc: "Pick your city once as a guest or sync it to your FilmZone account to instantly browse nearby cinemas and active shows.",
  },
  {
    icon: Armchair,
    title: "Visual Seat Layouts",
    desc: "Clear screen maps with Standard, Premium, Recliner, and Wheelchair seating plus transparent tier pricing.",
  },
  {
    icon: CalendarClock,
    title: "Weekly Show Scheduling",
    desc: "Cinemas manage Monday–Sunday show calendars with clash protection so moviegoers always see accurate timings.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & Role-Based",
    desc: "Powered by Google Sign-In, httpOnly cookie sessions, and dedicated portals for Moviegoers, Theatre Admins, and Site Admins.",
  },
];

const STEPS = [
  {
    num: "1",
    title: "Choose Your City",
    desc: "Select your city from the navbar to filter theatres and showtimes around you.",
  },
  {
    num: "2",
    title: "Pick Movie & Showtime",
    desc: "Filter Now Showing or Coming Soon movies by language, genre, format, and date.",
  },
  {
    num: "3",
    title: "Select Your Seats",
    desc: "Choose your preferred seat category from the live auditorium layout and get ready for showtime.",
  },
];

export default function AboutPage() {
  return (
    <div className="container py-4 py-md-5 fz-page-enter">
      {/* Hero Section */}
      <section className="fz-about-hero mb-5">
        <span className="fz-about-badge">
          <Sparkles size={13} aria-hidden="true" />
          About FilmZone
        </span>

        <h1 className="fz-about-title">
          A Smarter Way to Discover Movies &amp; Local Cinemas
        </h1>

        <p className="fz-about-lead">
          <strong>FilmZone</strong> is a modern multi-theatre movie booking
          platform connecting moviegoers with nearby cinemas — featuring
          real-time movie listings, city-based theatre discovery, custom visual
          seat layouts, and seamless show management in both light and dark
          mode.
        </p>

        <div className="d-flex flex-wrap justify-content-center gap-2">
          <Link
            to="/movies"
            className="fz-btn-primary text-decoration-none"
          >
            <Ticket size={16} aria-hidden="true" />
            <span>Browse Movies</span>
          </Link>
          <Link
            to="/theatres"
            className="fz-btn-outline-purple text-decoration-none"
          >
            <Building2 size={16} aria-hidden="true" />
            <span>Explore Theatres</span>
          </Link>
        </div>
      </section>

      {/* Our Mission */}
      <section className="row g-4 align-items-center mb-5">
        <div className="col-12 col-lg-7">
          <h2 className="fz-h2 mb-2">Our Mission</h2>
          <p className="fz-meta mb-3" style={{ lineHeight: 1.7 }}>
            Going to the movies should feel effortless from the very first
            click. FilmZone brings together moviegoers and independent or
            multiplex cinemas on one clean, fast platform — removing clutter so
            you can focus on the film, the screen, and the best seat in the
            house.
          </p>
          <p className="fz-meta mb-0" style={{ lineHeight: 1.7 }}>
            For cinema owners, FilmZone simplifies onboarding, screen creation,
            visual seat layout design, and weekly show scheduling — all inside a
            dedicated Theatre Admin workspace.
          </p>
        </div>

        <div className="col-12 col-lg-5">
          <div className="fz-surface p-4 d-flex flex-column gap-3">
            <div className="d-flex align-items-center gap-3">
              <div className="fz-about-icon-box">
                <Film size={20} aria-hidden="true" />
              </div>
              <div>
                <div className="fw-bold">Moviegoer Portal</div>
                <div className="fz-xs">
                  Movies, filters, city discovery, theatre showtimes &amp;
                  profile
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-3">
              <div className="fz-about-icon-box">
                <Building2 size={20} aria-hidden="true" />
              </div>
              <div>
                <div className="fw-bold">Theatre Admin Workspace</div>
                <div className="fz-xs">
                  Screens, 3D seat designer, movies library &amp; weekly shows
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-3">
              <div className="fz-about-icon-box">
                <ShieldCheck size={20} aria-hidden="true" />
              </div>
              <div>
                <div className="fw-bold">Site Admin Control</div>
                <div className="fz-xs">
                  Cities master data, theatre approvals &amp; movie catalog CRUD
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="mb-5">
        <div className="text-center mb-4">
          <h2 className="fz-h2 mb-1">Why FilmZone?</h2>
          <p className="fz-meta mb-0">
            Designed for speed, clarity, and comfort on every screen size.
          </p>
        </div>

        <div className="row g-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="col-12 col-sm-6 col-lg-3">
              <div className="fz-surface fz-surface-hover h-100 p-4 d-flex flex-column gap-2">
                <div className="fz-about-icon-box mb-1">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3 className="h6 fw-bold mb-0">{title}</h3>
                <p className="fz-xs mb-0" style={{ lineHeight: 1.6 }}>
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="mb-5">
        <div className="text-center mb-4">
          <h2 className="fz-h2 mb-1">How It Works</h2>
          <p className="fz-meta mb-0">Three simple steps from screen to seat.</p>
        </div>

        <div className="row g-3">
          {STEPS.map((step) => (
            <div key={step.num} className="col-12 col-md-4">
              <div className="fz-surface h-100 p-4 d-flex gap-3 align-items-start">
                <span className="fz-about-step-num">{step.num}</span>
                <div>
                  <h3 className="h6 fw-bold mb-1">{step.title}</h3>
                  <p className="fz-xs mb-0" style={{ lineHeight: 1.6 }}>
                    {step.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Partner Theatre CTA */}
      <section className="fz-about-cta d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
        <div>
          <h2 className="h5 fw-bold mb-1">Run a Cinema Theatre?</h2>
          <p className="fz-meta mb-0">
            Partner with FilmZone to configure your screens, design custom seat
            layouts, and schedule shows effortlessly.
          </p>
        </div>

        <Link
          to="/register-theater"
          className="fz-btn-primary fz-btn-sm text-decoration-none flex-shrink-0"
        >
          <span>Register Your Theatre</span>
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
