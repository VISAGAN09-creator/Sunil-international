import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Cookie, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import {
  COOKIE_SETTINGS_OPEN_EVENT,
  readCookieConsent,
  saveCookieConsent,
} from "@/lib/cookieConsent";
import "./CookieConsent.css";

const DEFAULT_BANNER_DELAY_MS = 2000;

export default function CookieConsent({ delayMs = DEFAULT_BANNER_DELAY_MS }: { delayMs?: number }) {
  const [savedConsent, setSavedConsent] = useState(() => readCookieConsent());
  const [bannerReady, setBannerReady] = useState(() => delayMs <= 0);
  const [showModal, setShowModal] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(() => savedConsent?.analytics ?? true);
  const [functionalEnabled, setFunctionalEnabled] = useState(() => savedConsent?.functional ?? true);

  useEffect(() => {
    if (savedConsent !== null || delayMs <= 0) {
      setBannerReady(savedConsent === null);
      return;
    }

    setBannerReady(false);
    const timer = window.setTimeout(() => {
      setBannerReady(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [savedConsent, delayMs]);

  useEffect(() => {
    const handleOpenSettings = () => {
      const current = readCookieConsent();
      setAnalyticsEnabled(current?.analytics ?? true);
      setFunctionalEnabled(current?.functional ?? true);
      setShowModal(true);
    };

    window.addEventListener(COOKIE_SETTINGS_OPEN_EVENT, handleOpenSettings);
    return () => window.removeEventListener(COOKIE_SETTINGS_OPEN_EVENT, handleOpenSettings);
  }, []);

  useEffect(() => {
    if (!showModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowModal(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showModal]);

  const handleAcceptAll = () => {
    const next = saveCookieConsent({ analytics: true, functional: true });
    setSavedConsent(next);
    setAnalyticsEnabled(true);
    setFunctionalEnabled(true);
    setShowModal(false);
  };

  const handleEssentialOnly = () => {
    const next = saveCookieConsent({ analytics: false, functional: false });
    setSavedConsent(next);
    setAnalyticsEnabled(false);
    setFunctionalEnabled(false);
    setShowModal(false);
  };

  const handleSaveCustom = () => {
    const next = saveCookieConsent({
      analytics: analyticsEnabled,
      functional: functionalEnabled,
    });
    setSavedConsent(next);
    setShowModal(false);
  };

  const openPreferencesModal = () => {
    const current = readCookieConsent();
    setAnalyticsEnabled(current?.analytics ?? true);
    setFunctionalEnabled(current?.functional ?? true);
    setShowModal(true);
  };

  const showBanner = savedConsent === null && bannerReady && !showModal;

  if (!showBanner && !showModal) return null;

  return createPortal(
    <>
      {showBanner && (
        <aside
          className="cookie-banner"
          role="region"
          aria-label="Cookie consent notice"
        >
          <div className="cookie-banner__stripe" aria-hidden="true" />
          <div className="cookie-banner__body">
            <div className="cookie-banner__head">
              <span className="cookie-banner__badge" aria-hidden="true">
                <Cookie size={18} strokeWidth={2} />
              </span>
              <div>
                <p className="cookie-banner__eyebrow">Cookie Notice</p>
                <h2 className="cookie-banner__title">Your privacy preferences</h2>
              </div>
            </div>
            <p className="cookie-banner__text">
              We use essential cookies to keep this website secure and reliable, along with optional cookies to measure performance and enhance your browsing experience.
            </p>
            <div className="cookie-banner__actions">
              <button type="button" className="btn btn--primary btn--sm" onClick={handleAcceptAll}>
                Accept All
              </button>
              <button type="button" className="btn btn--secondary btn--sm" onClick={handleEssentialOnly}>
                Essential Only
              </button>
              <button
                type="button"
                className="cookie-banner__settings-btn"
                onClick={openPreferencesModal}
              >
                <SlidersHorizontal size={14} aria-hidden="true" />
                Cookie Settings
              </button>
            </div>
          </div>
        </aside>
      )}

      {showModal && (
        <div
          className="cookie-modal-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowModal(false);
          }}
        >
          <div
            className="cookie-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-modal-title"
          >
            <div className="cookie-modal__stripe" aria-hidden="true" />
            <div className="cookie-modal__header">
              <div className="cookie-modal__title-group">
                <span className="cookie-banner__badge" aria-hidden="true">
                  <Cookie size={18} strokeWidth={2} />
                </span>
                <div>
                  <p className="cookie-banner__eyebrow">Privacy Controls</p>
                  <h2 id="cookie-modal-title" className="cookie-banner__title">
                    Cookie Preferences
                  </h2>
                  <p className="cookie-modal__subtitle">
                    Control which categories of cookies and local storage are active while you browse Sunil International Public Warehouse.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="cookie-modal__close"
                onClick={() => setShowModal(false)}
                aria-label="Close cookie preferences"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="cookie-modal__body">
              <section className="cookie-category" aria-label="Strictly Necessary Cookies">
                <div className="cookie-category__top">
                  <h3 className="cookie-category__name">Strictly Necessary Cookies</h3>
                  <span className="cookie-category__pill">
                    <ShieldCheck size={13} aria-hidden="true" />
                    Always Active
                  </span>
                </div>
                <p className="cookie-category__desc">
                  Essential for core website navigation, security protection, enquiry form stability, and remembering your consent choice.
                </p>
              </section>

              <section className="cookie-category cookie-category--interactive" aria-label="Analytics and Performance Cookies">
                <div className="cookie-category__top">
                  <h3 className="cookie-category__name" id="cookie-analytics-label">
                    Analytics &amp; Performance
                  </h3>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={analyticsEnabled}
                    aria-labelledby="cookie-analytics-label"
                    className="cookie-switch"
                    onClick={() => setAnalyticsEnabled((prev) => !prev)}
                  >
                    <span className="cookie-switch__thumb" aria-hidden="true" />
                  </button>
                </div>
                <p className="cookie-category__desc">
                  Helps us understand visitor journeys across our facility pages so we can improve site speed and service clarity.
                </p>
              </section>

              <section className="cookie-category cookie-category--interactive" aria-label="Functional and Preference Cookies">
                <div className="cookie-category__top">
                  <h3 className="cookie-category__name" id="cookie-functional-label">
                    Functional &amp; Preferences
                  </h3>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={functionalEnabled}
                    aria-labelledby="cookie-functional-label"
                    className="cookie-switch"
                    onClick={() => setFunctionalEnabled((prev) => !prev)}
                  >
                    <span className="cookie-switch__thumb" aria-hidden="true" />
                  </button>
                </div>
                <p className="cookie-category__desc">
                  Supports interactive facility views, map embeds, and remembered display preferences across visits.
                </p>
              </section>
            </div>

            <div className="cookie-modal__footer">
              <button type="button" className="btn btn--secondary btn--sm" onClick={handleEssentialOnly}>
                Essential Only
              </button>
              <button type="button" className="btn btn--secondary btn--sm" onClick={handleSaveCustom}>
                Save Preferences
              </button>
              <button type="button" className="btn btn--primary btn--sm" onClick={handleAcceptAll}>
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}
    </>,
    document.body,
  );
}
