import { useEffect, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Film, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { toast } from "react-toastify";
import ThemeToggle from "../components/ThemeToggle";
import useAuthStore, { ROLE_HOME } from "../../store/useAuthStore";
import { useThemeStore } from "../../store/useThemeStore";
import "./loginPage.css";

const SCENES = [
  { key: "action", label: "Action" },
  { key: "romantic", label: "Romantic" },
  { key: "comedy", label: "Comedy" },
  { key: "drama", label: "Drama" },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle);
  const theme = useThemeStore((state) => state.theme);

  const [sceneIdx, setSceneIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const activeScene = SCENES[sceneIdx].key;

  // Auto-cycle cinema scenes every 4 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % SCENES.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, []);

  const handleGoogleSuccess = async (credentialResponse) => {
    const credential = credentialResponse?.credential;
    if (!credential) {
      toast.error("Google sign-in did not return a credential.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await loginWithGoogle(credential);
      toast.success(`Welcome back, ${ user?.name || "Moviegoer" }!`);
      navigate(ROLE_HOME[user?.role] || "/", { replace: true });
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Google sign-in failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleError = () => {
    toast.error("Google sign-in was cancelled or failed.");
  };

  return (
    <div className="fz-auth-shell d-flex align-items-center justify-content-center p-3">
      <div className="fz-auth-grid fz-page-enter">
        {/* Left: 3D Animated Cinema Showcase */ }
        <div className="fz-auth-poster">
          <div className="d-flex justify-content-between align-items-center gap-2 position-relative">
            <Link
              to="/"
              className="d-inline-flex align-items-center gap-2 text-decoration-none text-white fw-bold"
              style={ { fontSize: "18px", letterSpacing: "-0.02em" } }
            >
              <span className="fz-auth-logo-mark" aria-hidden="true">
                <Film size={ 19 } />
                <span className="fz-auth-logo-dot" />
              </span>
              <span>
                FILM <span style={ { color: "var(--fz-yellow)" } }>ZONE</span>
              </span>
            </Link>

            <span className="fz-auth-badge-yellow">
              <Sparkles size={ 11 } aria-hidden="true" />
              <span>3D Cinema</span>
            </span>
          </div>

          {/* 4-Scene Animated Stage */ }
          <div className="fz-auth-scene-stage">
            {/* 1. ACTION */ }
            <div
              className={ `fz-auth-scene fz-auth-scene-action ${ activeScene === "action" ? "is-active" : ""
                }` }
            >
              <div className="fz-cine-stage" aria-hidden="true">
                <div className="fz-cine-actor fz-cine-action-a">
                  <svg viewBox="0 0 120 160">
                    <defs>
                      <radialGradient id="skinA" cx="40%" cy="35%" r="60%">
                        <stop offset="0%" stopColor="#FFE0C4" />
                        <stop offset="100%" stopColor="#E5A97C" />
                      </radialGradient>
                      <linearGradient id="jktA" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#8B5CF6" />
                        <stop offset="100%" stopColor="#5B21B6" />
                      </linearGradient>
                    </defs>
                    <path d="M40 24c0-11 9-18 18-18s18 6 18 17c-4-4-11-5-18-5s-13 2-18 6z" fill="#1F172B" />
                    <circle cx="58" cy="28" r="14" fill="url(#skinA)" />
                    <path d="M44 23c2-9 10-14 19-13 7 1 11 5 12 10-5-3-11-4-17-3-6 1-10 3-14 6z" fill="#1F172B" />
                    <ellipse cx="53" cy="27" rx="2" ry="2.5" fill="#17151F" />
                    <circle cx="53.6" cy="26.2" r="0.8" fill="#FFFFFF" />
                    <ellipse cx="63" cy="27" rx="2" ry="2.5" fill="#17151F" />
                    <circle cx="63.6" cy="26.2" r="0.8" fill="#FFFFFF" />
                    <path d="M49 23l6 1.5M61 24.5l6-1.5" stroke="#1F172B" strokeWidth="1.6" strokeLinecap="round" />
                    <path d="M55 34c3 1.5 6 1 8-1" stroke="#A65E46" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                    <path d="M44 43h28l18-10 5 8-20 14-3 28H46l-18 14-6-7 18-16 4-31z" fill="url(#jktA)" />
                    <path d="M53 43h10v34H53z" fill="#FFC857" />
                    <path d="M46 83h12l-6 44H42zM60 83h12l18 28-8 6-20-26z" fill="#231D38" />
                    <ellipse cx="47" cy="129" rx="7" ry="4" fill="#FFFFFF" />
                    <ellipse cx="87" cy="116" rx="7" ry="4" fill="#FFC857" />
                  </svg>
                </div>
                <span className="fz-act-spark" />
                <div className="fz-cine-actor fz-cine-action-b">
                  <svg viewBox="0 0 120 160">
                    <defs>
                      <radialGradient id="skinB" cx="40%" cy="35%" r="60%">
                        <stop offset="0%" stopColor="#F7D0B5" />
                        <stop offset="100%" stopColor="#D4956A" />
                      </radialGradient>
                      <linearGradient id="jktB" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#F43F5E" />
                        <stop offset="100%" stopColor="#9F1239" />
                      </linearGradient>
                    </defs>
                    <circle cx="62" cy="28" r="14" fill="url(#skinB)" />
                    <path d="M48 24c2-10 11-15 20-13 6 1 10 6 10 12-5-4-11-5-17-4-5 1-9 3-13 5z" fill="#2A1B2E" />
                    <ellipse cx="57" cy="27" rx="2" ry="2.2" fill="#17151F" />
                    <ellipse cx="67" cy="27" rx="2" ry="2.2" fill="#17151F" />
                    <circle cx="62" cy="35" r="2.5" fill="#7F1D1D" />
                    <path d="M48 43h26l14 22-8 5-10-14-2 27H46l-18 6-3-8 19-10 4-28z" fill="url(#jktB)" />
                    <path d="M46 83h12l-8 44H40zM60 83h12l10 44H72z" fill="#1F1826" />
                    <ellipse cx="45" cy="129" rx="7" ry="4" fill="#E2E8F0" />
                    <ellipse cx="77" cy="129" rx="7" ry="4" fill="#E2E8F0" />
                  </svg>
                </div>
                <div className="fz-cine-floor" />
              </div>
              <div className="fz-scene-title">Action Blockbusters</div>
              <div className="fz-scene-sub">IMAX 3D &amp; 4DX Motion Seats</div>
            </div>

            {/* 2. ROMANTIC */ }
            <div
              className={ `fz-auth-scene fz-auth-scene-romantic ${ activeScene === "romantic" ? "is-active" : ""
                }` }
            >
              <div className="fz-cine-stage" aria-hidden="true">
                <span className="fz-rom-heart" style={ { top: "14px", left: "46%" } }>
                  &#10084;
                </span>
                <span
                  className="fz-rom-heart"
                  style={ { top: "24px", left: "54%", animationDelay: "0.9s" } }
                >
                  &#10084;
                </span>
                <div className="fz-cine-actor fz-cine-rom-a">
                  <svg viewBox="0 0 120 160">
                    <defs>
                      <radialGradient id="skinRA" cx="40%" cy="35%" r="60%">
                        <stop offset="0%" stopColor="#FFE2C6" />
                        <stop offset="100%" stopColor="#E4AA7D" />
                      </radialGradient>
                      <linearGradient id="suitRA" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#7C3AED" />
                        <stop offset="100%" stopColor="#4C1D95" />
                      </linearGradient>
                    </defs>
                    <circle cx="58" cy="27" r="13.5" fill="url(#skinRA)" />
                    <path d="M44 23c2-9 11-14 20-12 5 1 9 5 9 11-5-3-11-4-17-3-5 1-9 2-12 4z" fill="#231936" />
                    <ellipse cx="54" cy="26" rx="1.8" ry="2.2" fill="#17151F" />
                    <ellipse cx="63" cy="26" rx="1.8" ry="2.2" fill="#17151F" />
                    <path d="M55 33c2.5 2 6 2 8 0" stroke="#B4644E" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                    <path d="M45 42h26l12 22-7 5-8-13v29H46V56l-7 16-8-4 14-26z" fill="url(#suitRA)" />
                    <path d="M55 42h6v18h-6z" fill="#FFFFFF" />
                    <path d="M46 85h11l-3 44H44zM59 85h11l3 44H63z" fill="#1E1830" />
                    <ellipse cx="49" cy="131" rx="6.5" ry="3.8" fill="#111827" />
                    <ellipse cx="68" cy="131" rx="6.5" ry="3.8" fill="#111827" />
                  </svg>
                </div>
                <div className="fz-cine-actor fz-cine-rom-b">
                  <svg viewBox="0 0 120 160">
                    <defs>
                      <radialGradient id="skinRB" cx="40%" cy="35%" r="60%">
                        <stop offset="0%" stopColor="#FFE6D0" />
                        <stop offset="100%" stopColor="#E7B189" />
                      </radialGradient>
                      <linearGradient id="dressRB" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#F472B6" />
                        <stop offset="100%" stopColor="#BE185D" />
                      </linearGradient>
                    </defs>
                    <path d="M44 26c0-11 8-18 17-18s17 7 17 18c2 10 2 18-3 22H47c-5-4-5-12-3-22z" fill="#2D1B2E" />
                    <circle cx="61" cy="28" r="13" fill="url(#skinRB)" />
                    <path d="M48 24c3-7 10-10 17-9 5 1 9 4 10 8-6-2-12-2-18 0-4 1-7 2-9 1z" fill="#2D1B2E" />
                    <ellipse cx="56" cy="27" rx="1.8" ry="2.2" fill="#17151F" />
                    <ellipse cx="65" cy="27" rx="1.8" ry="2.2" fill="#17151F" />
                    <circle cx="52" cy="31" r="2.2" fill="#FDA4AF" opacity="0.65" />
                    <circle cx="69" cy="31" r="2.2" fill="#FDA4AF" opacity="0.65" />
                    <path d="M57 34c2 2 5 2 7 0" stroke="#BE185D" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                    <path d="M50 43h22l12 52c1 5-3 9-8 9H46c-5 0-9-4-8-9l12-52z" fill="url(#dressRB)" />
                    <path d="M50 45l-12 16 6 5 9-12z" fill="url(#skinRB)" />
                    <rect x="52" y="104" width="6" height="24" rx="3" fill="url(#skinRB)" />
                    <rect x="64" y="104" width="6" height="24" rx="3" fill="url(#skinRB)" />
                    <ellipse cx="55" cy="130" rx="6" ry="3.5" fill="#FBCFE8" />
                    <ellipse cx="67" cy="130" rx="6" ry="3.5" fill="#FBCFE8" />
                  </svg>
                </div>
                <div className="fz-cine-floor" />
              </div>
              <div className="fz-scene-title">Romantic Premieres</div>
              <div className="fz-scene-sub">Couple Recliners &amp; Late Shows</div>
            </div>

            {/* 3. COMEDY */ }
            <div
              className={ `fz-auth-scene fz-auth-scene-comedy ${ activeScene === "comedy" ? "is-active" : ""
                }` }
            >
              <div className="fz-cine-stage" aria-hidden="true">
                <span className="fz-com-bubble">HAHA!</span>
                <div className="fz-cine-actor fz-cine-com-a">
                  <svg viewBox="0 0 120 160">
                    <defs>
                      <radialGradient id="skinCA" cx="40%" cy="35%" r="60%">
                        <stop offset="0%" stopColor="#FFE0C4" />
                        <stop offset="100%" stopColor="#E5A97C" />
                      </radialGradient>
                      <linearGradient id="shirtCA" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FBBF24" />
                        <stop offset="100%" stopColor="#D97706" />
                      </linearGradient>
                    </defs>
                    <circle cx="58" cy="27" r="13.5" fill="url(#skinCA)" />
                    <path d="M44 21c4-9 14-12 22-8 4 2 7 6 7 10-5-3-11-4-17-3-5 1-9 2-12 1z" fill="#3B2314" />
                    <circle cx="53" cy="26" r="2.8" fill="#FFFFFF" />
                    <circle cx="53" cy="26" r="1.4" fill="#17151F" />
                    <circle cx="63" cy="26" r="2.8" fill="#FFFFFF" />
                    <circle cx="63" cy="26" r="1.4" fill="#17151F" />
                    <ellipse cx="58" cy="34" rx="4" ry="3" fill="#991B1B" />
                    <path d="M45 42h26l16-14 6 6-18 18-3 31H46l-18-16 6-6 14 12 3-31z" fill="url(#shirtCA)" />
                    <path d="M46 83h11l-12 42-9-3zM59 83h11l14 36-9 4z" fill="#312E81" />
                    <ellipse cx="40" cy="126" rx="7" ry="4" fill="#FFFFFF" />
                    <ellipse cx="81" cy="122" rx="7" ry="4" fill="#FFFFFF" />
                  </svg>
                </div>
                <div className="fz-cine-actor fz-cine-com-b">
                  <svg viewBox="0 0 120 160">
                    <defs>
                      <radialGradient id="skinCB" cx="40%" cy="35%" r="60%">
                        <stop offset="0%" stopColor="#F9D5B8" />
                        <stop offset="100%" stopColor="#D8986E" />
                      </radialGradient>
                      <linearGradient id="shirtCB" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#8B5CF6" />
                        <stop offset="100%" stopColor="#6C3CE9" />
                      </linearGradient>
                    </defs>
                    <circle cx="60" cy="27" r="13.5" fill="url(#skinCB)" />
                    <path d="M46 23c2-9 10-14 19-12 5 1 9 5 9 10-5-3-11-3-17-2-5 1-8 2-11 4z" fill="#1E1B4B" />
                    <path d="M52 26c2-2 4-2 6 0M62 26c2-2 4-2 6 0" stroke="#17151F" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                    <path d="M54 32c3 4 9 4 12 0z" fill="#EF4444" />
                    <path d="M47 42h26l9 28-8 4-6-16v27H48V58l-6 16-8-4 13-28z" fill="url(#shirtCB)" />
                    <path d="M48 85h11l-3 44H46zM61 85h11l3 44H65z" fill="#1F2937" />
                    <ellipse cx="51" cy="131" rx="6.5" ry="3.8" fill="#FFC857" />
                    <ellipse cx="70" cy="131" rx="6.5" ry="3.8" fill="#FFC857" />
                  </svg>
                </div>
                <div className="fz-cine-floor" />
              </div>
              <div className="fz-scene-title">Comedy Hits</div>
              <div className="fz-scene-sub">Dolby Atmos &amp; Group Combos</div>
            </div>

            {/* 4. DRAMA */ }
            <div
              className={ `fz-auth-scene fz-auth-scene-drama ${ activeScene === "drama" ? "is-active" : ""
                }` }
            >
              <div className="fz-cine-stage" aria-hidden="true">
                <div className="fz-dra-spot" />
                <div className="fz-cine-actor fz-cine-dra-a">
                  <svg viewBox="0 0 120 160">
                    <defs>
                      <radialGradient id="skinDA" cx="40%" cy="35%" r="60%">
                        <stop offset="0%" stopColor="#FFE0C4" />
                        <stop offset="100%" stopColor="#DF9E72" />
                      </radialGradient>
                      <linearGradient id="coatDA" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#A78BFA" />
                        <stop offset="100%" stopColor="#4C1D95" />
                      </linearGradient>
                    </defs>
                    <circle cx="56" cy="34" r="13.5" fill="url(#skinDA)" />
                    <path d="M42 30c2-9 10-14 19-12 5 1 9 5 9 10-5-3-11-3-17-2-5 1-8 2-11 4z" fill="#1C1917" />
                    <ellipse cx="52" cy="34" rx="1.8" ry="2" fill="#17151F" />
                    <ellipse cx="61" cy="34" rx="1.8" ry="2" fill="#17151F" />
                    <path d="M53 41c2-1.5 5-1.5 7 0" stroke="#9A3412" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                    <path d="M44 49h24l20-10 4 8-22 14-3 28H46l-10 38-9-3 10-42 7-33z" fill="url(#coatDA)" />
                    <path d="M56 89h12l16 32-8 5-16-28z" fill="#1E1B4B" />
                    <ellipse cx="32" cy="127" rx="6.5" ry="3.5" fill="#E2E8F0" />
                    <ellipse cx="81" cy="125" rx="6.5" ry="3.5" fill="#E2E8F0" />
                  </svg>
                </div>
                <div className="fz-cine-actor fz-cine-dra-b">
                  <svg viewBox="0 0 120 160">
                    <defs>
                      <radialGradient id="skinDB" cx="40%" cy="35%" r="60%">
                        <stop offset="0%" stopColor="#FFE6D0" />
                        <stop offset="100%" stopColor="#E5AD84" />
                      </radialGradient>
                      <linearGradient id="coatDB" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#EC4899" />
                        <stop offset="100%" stopColor="#831843" />
                      </linearGradient>
                    </defs>
                    <path d="M44 26c0-11 8-18 17-18s17 7 17 18l3 24H41l3-24z" fill="#271729" />
                    <circle cx="61" cy="27" r="13" fill="url(#skinDB)" />
                    <ellipse cx="56" cy="27" rx="1.8" ry="2" fill="#17151F" />
                    <ellipse cx="65" cy="27" rx="1.8" ry="2" fill="#17151F" />
                    <path d="M58 34c2-1 4-1 6 0" stroke="#9D174D" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                    <path d="M48 42h26l8 50c1 5-3 9-8 9H48c-5 0-9-4-8-9l8-50z" fill="url(#coatDB)" />
                    <rect x="52" y="101" width="6" height="27" rx="3" fill="url(#skinDB)" />
                    <rect x="64" y="101" width="6" height="27" rx="3" fill="url(#skinDB)" />
                    <ellipse cx="55" cy="130" rx="6" ry="3.5" fill="#FCE7F3" />
                    <ellipse cx="67" cy="130" rx="6" ry="3.5" fill="#FCE7F3" />
                  </svg>
                </div>
                <div className="fz-cine-floor" />
              </div>
              <div className="fz-scene-title">Spotlight Drama</div>
              <div className="fz-scene-sub">Award-Winning Cinema Experiences</div>
            </div>
          </div>
        </div>

        {/* Right: Google One-Tap Sign-In */ }
        <div className="fz-auth-panel">
          <div className="d-flex justify-content-between align-items-center gap-2 mb-4">
            <span className="fz-auth-badge-purple">
              <Sparkles size={ 12 } aria-hidden="true" />
              <span>One-Tap Cinema Access</span>
            </span>
            <ThemeToggle />
          </div>

          <h1
            className="fz-h1 mb-2"
            style={ { fontSize: "clamp(24px, 2.8vw, 30px)" } }
          >
            Welcome to FilmZone
          </h1>
          <p className="fz-body mb-4" style={ { color: "var(--fz-text-secondary)" } }>
            Sign in instantly with your Google account to book 3D/IMAX seats,
            save favourite theatres, and access your QR M-Tickets.
          </p>

          <div className="mb-4 d-flex justify-content-center fz-google-iframe-wrap">
            { submitting ? (
              <div className="fz-auth-badge-purple">
                <span className="fz-loader-mini-dot" aria-hidden="true" />
                <span>Signing you in...</span>
              </div>
            ) : (
              <GoogleLogin
                key={ theme }
                onSuccess={ handleGoogleSuccess }
                onError={ handleGoogleError }
                theme={ theme === "dark" ? "filled_black" : "outline" }
                size="large"
                shape="circle"
                text="continue_with"
              />
            ) }
          </div>

          <p className="fz-xs mb-0">
            Secure, passwordless sign-in. By continuing, you agree to
            FilmZone&apos;s Terms &amp; Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
