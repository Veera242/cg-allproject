"use client";

import { useEffect, useState } from "react";
import CountryCodeSelect from "./CountryCodeSelect";
import { submitLead } from "./lead";

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const CheckIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#27AE60" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

// Virtual visit slots (IST), 8 AM – 9 PM every hour
export const TIME_SLOTS = Array.from({ length: 14 }, (_, i) => {
  const h = 8 + i;
  const label = `${((h + 11) % 12) + 1}:00 ${h < 12 ? "AM" : "PM"}`;
  return label;
});

export const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

// Start a real file download without leaving the page
const startDownload = (slug) => {
  const a = document.createElement("a");
  a.href = `/api/brochure?slug=${encodeURIComponent(slug)}`;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
};

export default function EnquiryModal({ isOpen, onClose, title = "Book a Virtual Site Visit", projectName = "", brochure = null }) {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    whatsappCountry: "+971",
    whatsapp: "",
    phoneCountry: "+971",
    phone: "",
    email: "",
    date: "",
    time: "",
  });

  useEffect(() => {
    if (!isOpen) {
      setSent(false);
      setError("");
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isBrochure = Boolean(brochure);
  const canDownload = isBrochure && brochure.available;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError("");
    const result = await submitLead({ ...formData, projectName, form: canDownload || isBrochure ? "Brochure download" : title || "Book a Virtual Site Visit" });
    setSending(false);
    // the brochure is delivered even if the CRM call fails
    if (canDownload) startDownload(brochure.slug);
    if (result.ok) {
      setSent(true);
    } else if (canDownload) {
      setSent(true);
    } else {
      setError("We couldn't submit your request right now. Please try again in a moment.");
    }
  };

  return (
    <div
      className="enquiry-modal-backdrop"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title || "Enquiry Form"}
    >
      <div className="enquiry-modal-card" data-lenis-prevent>
        {/* Close Button */}
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close modal"
        >
          <CloseIcon />
        </button>

        {/* Modal Header */}
        <div className="enquiry-modal-header">
          <span className="luxury-eyebrow">✦ CASAGRAND NRI PRIVILEGE DESK</span>
          {!isBrochure && <h2>Book a Virtual Site Visit</h2>}
          {projectName ? (
            <p className="enquiry-modal-subtitle">
              Express interest in <strong>Casagrand {projectName}</strong> for floor plans &amp; pricing.
            </p>
          ) : (
            <p className="enquiry-modal-subtitle">
              Fill in your details below to schedule your personalized virtual site visit.
            </p>
          )}
        </div>

        {sent ? (
          <div className="enquiry-modal-success">
            <div className="enquiry-success-badge">
              <CheckIcon />
            </div>
            {canDownload ? (
              <>
                <h2>Your Brochure Is Downloading</h2>
                <p>
                  The Casagrand {projectName} brochure should begin downloading now. If it doesn&apos;t, use the button below.
                </p>
                <button
                  type="button"
                  className="btn btn-gold enquiry-success-btn"
                  onClick={() => startDownload(brochure.slug)}
                >
                  <DownloadIcon /> Download Again
                </button>
              </>
            ) : isBrochure ? (
              <>
                <h2>Request Submitted!</h2>
                <p>
                  Thank you. Our property consultant will share the Casagrand {projectName} brochure with you on WhatsApp shortly.
                </p>
              </>
            ) : (
              <>
                <h2>Request Submitted!</h2>
                <p>
                  Thank you for your interest. Our Casagrand property consultant will contact you shortly with floor plans, pricing sheets, and site visit details.
                </p>
              </>
            )}
            {projectName && !canDownload && (
              <div className="enquiry-project-tag">
                Project: <strong>Casagrand {projectName}</strong>
              </div>
            )}
            <button
              type="button"
              className={`btn enquiry-success-btn ${canDownload ? "btn-outline" : "btn-gold"}`}
              onClick={onClose}
            >
              Back to Properties
            </button>
          </div>
        ) : (
          <form className="enquiry-modal-form" onSubmit={handleSubmit}>
            <div className="enquiry-input-group">
              <input
                id="modal-name"
                required
                aria-label="Full Name"
                placeholder="Full Name *"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="enquiry-input-group">
              <div className="enquiry-phone-wrap">
                <CountryCodeSelect
                  value={formData.phoneCountry || "+971"}
                  onChange={(val) => setFormData({ ...formData, phoneCountry: val })}
                  name="phoneCountry"
                />
                <input
                  id="modal-phone"
                  required
                  type="tel"
                  aria-label="Phone Number"
                  placeholder="Phone Number *"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="enquiry-input-group">
              <input
                id="modal-email"
                required
                type="email"
                aria-label="Email Address"
                placeholder="Email Address *"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <details className="enquiry-more-options">
              <summary>More Options</summary>
              <div className="enquiry-input-group">
                <div className="enquiry-phone-wrap">
                  <CountryCodeSelect
                    value={formData.whatsappCountry || "+971"}
                    onChange={(val) => setFormData({ ...formData, whatsappCountry: val })}
                    name="whatsappCountry"
                  />
                  <input
                    id="modal-whatsapp"
                    type="tel"
                    aria-label="WhatsApp Number"
                    placeholder="WhatsApp Number"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  />
                </div>
              </div>

              <div className="enquiry-datetime-row">
                <div className="enquiry-input-group">
                  <input
                    id="modal-date"
                    type={formData.date ? "date" : "text"}
                    onFocus={(e) => {
                      e.target.type = "date";
                      try { e.target.showPicker?.(); } catch {}
                    }}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                    min={todayISO()}
                    aria-label="Preferred Date"
                    placeholder="Preferred Date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
                <div className="enquiry-input-group">
                  <select
                    id="modal-time"
                    aria-label="Preferred Time"
                    className={formData.time ? "" : "is-placeholder"}
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  >
                    <option value="" disabled>Preferred Time</option>
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>{t} IST</option>
                    ))}
                  </select>
                </div>
              </div>

            </details>

              {error && <p className="form-submit-error" role="alert">{error}</p>}

              <button type="submit" className="btn btn-gold enquiry-submit-btn" disabled={sending}>
                <span>{sending ? "Submitting…" : canDownload ? "Download Brochure" : "Book a Virtual Site Visit"}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="3 11 22 2 13 21 11 13 3 11" />
                </svg>
              </button>

              <p className="enquiry-security-note">
                🔒 100% Privacy Guaranteed. No spam. Direct developer connect.
              </p>
            </form>
        )}
      </div>
    </div>
  );
}
