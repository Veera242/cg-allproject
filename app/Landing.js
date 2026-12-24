"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { submitLead } from "./lead";
import { projects, priceFilters, cities, featuredProjects, banners, heroSlides, stats, reviews } from "./data";

// "3 & 4 BHK" -> "3 & 4 BHK Apartments" (villa labels already say "Villa")
const withUnitType = (bhk) => {
  if (!bhk || /villa|apart|apt/i.test(bhk)) return bhk;
  return `${bhk} ${/[&,]/.test(bhk) ? "Apartments" : "Apartment"}`;
};

// "All" shows only the featured projects; a specific city shows every project in it.
// card order: grouped by city, then price high → low within each city
const CITY_ORDER = ["bangalore", "hyderabad", "chennai", "coimbatore", "pune"];
const cityRank = (p) => {
  const i = CITY_ORDER.indexOf((p.city || "").toLowerCase());
  return i === -1 ? CITY_ORDER.length : i;
};

const inCity = (p, city) =>
  city === "All" ? featuredProjects.includes(p.name) : p.city.toLowerCase() === city.toLowerCase();
import ProjectModal from "./ProjectModal";
import EnquiryModal, { TIME_SLOTS, todayISO } from "./EnquiryModal";
import CountryCodeSelect from "./CountryCodeSelect";

const PinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

const HomeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const BedIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 4v16M2 11h20M2 17h20M22 11v9M6 11V7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4" />
  </svg>
);

const SparkleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C12 7.52 7.52 12 2 12C7.52 12 12 16.48 12 22C12 16.48 16.48 12 22 12C16.48 12 12 7.52 12 2Z" />
  </svg>
);

const DownloadIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const ArrowUpRightIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </svg>
);

const EyeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const FilterIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" />
  </svg>
);

const PhoneRingingIcon = () => (
  <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    <path d="M14.2 3a8.5 8.5 0 0 1 6.8 6.8" />
    <path d="M14.2 7a4.5 4.5 0 0 1 2.8 2.8" />
  </svg>
);

const WhatsAppIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.05 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const PHONE = "+917871041664";
const PHONE_LABEL = "+91 78710 41664";
const WHATSAPP_NUM = "917871042370";
const WHATSAPP_LABEL = "+91 78710 42370";

function EnquiryForm({ title, button = "Book a Virtual Site Visit" }) {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [waCountry, setWaCountry] = useState("+971");
  const [phoneCountry, setPhoneCountry] = useState("+971");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  if (sent) {
    return (
      <div className="luxury-form-success">
        <div className="success-icon-ring">✓</div>
        <h4>Enquiry Submitted!</h4>
        <p>Thank you for expressing your interest. Our Senior Property Consultant will call you within 15 minutes with complete pricing & brochure details.</p>
        <button
          type="button"
          className="btn-gold-luxury"
          onClick={() => setSent(false)}
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form
      className="luxury-card-form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (sending) return;
        const f = new FormData(e.currentTarget);
        setSending(true);
        setError("");
        const result = await submitLead({
          name: f.get("name"),
          email: f.get("email"),
          whatsappCountry: waCountry,
          whatsapp: f.get("whatsapp"),
          phoneCountry,
          phone: f.get("phone"),
          date,
          time,
          form: "Footer form",
        });
        setSending(false);
        if (result.ok) setSent(true);
        else setError("We couldn't submit your request right now. Please try again in a moment.");
      }}
    >
      <div className="form-field-group">
        <input
          id="footer-name"
          required
          aria-label="Full Name"
          placeholder="Full Name *"
          name="name"
        />
      </div>

      <div className="form-field-group">
        <div className="phone-input-wrap">
          <CountryCodeSelect
            value={phoneCountry}
            onChange={setPhoneCountry}
            name="phoneCountry"
          />
          <input
            id="footer-phone"
            required
            aria-label="Phone Number"
            placeholder="Phone Number *"
            name="phone"
            type="tel"
          />
        </div>
      </div>

      <div className="form-field-group">
        <input
          id="footer-email"
          required
          aria-label="Email Address"
          placeholder="Email Address *"
          name="email"
          type="email"
        />
      </div>

      <details className="enquiry-more-options footer-more-options">
        <summary>More Options</summary>
        <div className="form-field-group">
          <div className="phone-input-wrap">
            <CountryCodeSelect
              value={waCountry}
              onChange={setWaCountry}
              name="whatsappCountry"
            />
            <input
              id="footer-whatsapp"
              aria-label="WhatsApp Number"
              placeholder="WhatsApp Number"
              name="whatsapp"
              type="tel"
            />
          </div>
        </div>

        <div className="footer-datetime-row">
          <div className="form-field-group">
            <input
              id="footer-date"
              name="date"
              type={date ? "date" : "text"}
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
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="form-field-group">
            <select
              id="footer-time"
              name="time"
              aria-label="Preferred Time"
              className={time ? "" : "is-placeholder"}
              value={time}
              onChange={(e) => setTime(e.target.value)}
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

      <button className="btn-gold-luxury" type="submit" disabled={sending}>
        <span>{sending ? "Submitting…" : button}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      </button>
    </form>
  );
}

export default function Landing() {
  const [slide, setSlide] = useState(0);
  const [prices, setPrices] = useState([]); // selected price-band indexes
  const [selectedCity, setSelectedCity] = useState("All");
  const [open, setOpen] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeReviewDot, setActiveReviewDot] = useState(0);
  const [enquiryModal, setEnquiryModal] = useState({ open: false, title: "Book a Virtual Site Visit", projectName: "", brochure: null });
  const reviewsSliderRef = useRef(null);

  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const cityDropdownRef = useRef(null);

  const [selectedType, setSelectedType] = useState("All");
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const typeDropdownRef = useRef(null);
  // mobile-only price dropdown
  const [priceDropdownOpen, setPriceDropdownOpen] = useState(false);
  const priceDropdownRef = useRef(null);

  const propertyTypes = ["All", "Apartment", "Villa"];

  const getTypeCount = (type) => {
    return projects.filter((p) => {
      const cityMatch = inCity(p, selectedCity);
      const typeMatch = type === "All" || (p.type && p.type.toLowerCase() === type.toLowerCase());
      return cityMatch && typeMatch;
    }).length;
  };

  // brochure: { slug, available } when the form was opened from a Brochure button
  const openEnquiry = (title = "Book a Virtual Site Visit", projectName = "", brochure = null) => {
    setEnquiryModal({ open: true, title, projectName, brochure });
  };
  const closeEnquiry = () => {
    setEnquiryModal((prev) => ({ ...prev, open: false }));
  };

  const scrollReviews = (direction) => {
    if (reviewsSliderRef.current) {
      const card = reviewsSliderRef.current.querySelector(".testimonial-slide");
      const step = card ? card.offsetWidth + 24 : 360;
      reviewsSliderRef.current.scrollBy({ left: direction * step, behavior: "smooth" });
    }
  };

  const handleReviewsScroll = (e) => {
    const card = e.target.querySelector(".testimonial-slide");
    const step = card ? card.offsetWidth + 24 : 360;
    const idx = Math.round(e.target.scrollLeft / step);
    setActiveReviewDot(Math.min(reviews.length - 1, Math.max(0, idx)));
  };

  const scrollToReview = (i) => {
    if (reviewsSliderRef.current) {
      const card = reviewsSliderRef.current.querySelector(".testimonial-slide");
      const step = card ? card.offsetWidth + 24 : 360;
      reviewsSliderRef.current.scrollTo({ left: i * step, behavior: "smooth" });
      setActiveReviewDot(i);
    }
  };

  const togglePrice = (i) => setPrices((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  const resetFilters = () => {
    setPrices([]);
    setSelectedCity("All");
    setSelectedType("All");
    setCityDropdownOpen(false);
    setTypeDropdownOpen(false);
    setPriceDropdownOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(e.target)) {
        setCityDropdownOpen(false);
      }
      if (typeDropdownRef.current && !typeDropdownRef.current.contains(e.target)) {
        setTypeDropdownOpen(false);
      }
      if (priceDropdownRef.current && !priceDropdownRef.current.contains(e.target)) {
        setPriceDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Mobile only: open the virtual-visit form over the top of the page on first load
  // (once per browsing session, so it doesn't reappear after being closed)
  useEffect(() => {
    if (!window.matchMedia("(max-width: 768px)").matches) return;
    try {
      if (sessionStorage.getItem("cg_auto_form")) return;
    } catch {}
    // mark as shown only when it actually opens (React dev mode runs effects twice)
    const t = setTimeout(() => {
      try { sessionStorage.setItem("cg_auto_form", "1"); } catch {}
      openEnquiry("Book a Virtual Site Visit");
    }, 1200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    // restarts whenever the slide changes, so a manual click gets a full 6s
    const t = setTimeout(() => setSlide((s) => (s + 1) % heroSlides.length), 6000);
    return () => clearTimeout(t);
  }, [slide]);

  const visible = projects
    .filter(
      (x) =>
        inCity(x, selectedCity) &&
        (selectedType === "All" || (x.type && x.type.toLowerCase() === selectedType.toLowerCase())) &&
        (prices.length === 0 ||
          prices.some(
            (i) =>
              (x.priceNum >= priceFilters[i].min && x.priceNum < priceFilters[i].max) ||
              (x.priceEndNum && x.priceEndNum >= priceFilters[i].min && x.priceNum <= priceFilters[i].max)
          ))
    )
    .sort((a, b) => {
      if (cityRank(a) !== cityRank(b)) return cityRank(a) - cityRank(b);
      if (b.priceNum !== a.priceNum) return b.priceNum - a.priceNum;
      return (b.priceEndNum || 0) - (a.priceEndNum || 0);
    });

  return (
    <>
      {/* Header */}
      <header className="header">
        <div className="container header-inner">
          <a href="#top"><img className="logo" src="/logo.png" alt="Casagrand - Building Aspirations" /></a>
          <div className="header-actions">
            <Link
              href="/nri-corner"
              className="btn btn-header-nri"
              title="Casagrand NRI Corner - FAQs & Overseas Investor Guide"
            >
              <span className="btn-nri-label">NRI Corner</span>
            </Link>
            <button
              type="button"
              className="btn btn-gold btn-header-visit"
              onClick={() => openEnquiry("Book a Virtual Site Visit from anywhere in the world")}
              aria-label="Book a Virtual Site Visit from anywhere in the world"
              title="Book a Virtual Site Visit from anywhere in the world"
            >
              <span className="btn-visit-top">Book a Virtual Site Visit</span>
              <span className="btn-visit-bottom">From Anywhere In The World</span>
              <span className="btn-text-short">Virtual Site Visit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero — featured project elevations, image only */}
      <section className="hero hero-gallery" id="top" aria-label="Featured Casagrand projects">
        <h1 className="sr-only">Casagrand NRI — Premium Homes in Chennai, Bangalore, Hyderabad, Coimbatore &amp; Pune</h1>
        {heroSlides.map((h, i) => (
          <div
            key={h.src}
            className={`hero-slide ${i === slide ? "active" : ""} ${h.fit === "contain" ? "is-contain" : ""}`}
            aria-hidden={i !== slide}
          >
            {h.fit === "contain" && <img className="hero-slide-backdrop" src={h.src} alt="" aria-hidden="true" />}
            <img
              src={h.src}
              alt={`Casagrand ${h.name} elevation`}
              style={{ objectPosition: h.position }}
              fetchPriority={i === 0 ? "high" : "auto"}
            />
          </div>
        ))}
        <div className="hero-dots" role="tablist" aria-label="Choose slide">
          {heroSlides.map((h, i) => (
            <button
              key={h.src}
              type="button"
              role="tab"
              aria-selected={i === slide}
              aria-label={`Show Casagrand ${h.name}`}
              className={i === slide ? "active" : ""}
              onClick={() => setSlide(i)}
            />
          ))}
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="projects-section">
        <div className="container">
          <div className="projects-head">
            <p className="projects-eyebrow">EXCLUSIVE RESIDENCES</p>
            <h2>Our Signature Projects</h2>
          </div>
          <div className="projects-bar">
            <div className="dropdowns-group">
              {/* City Dropdown */}
              <div className="city-dropdown-wrap" ref={cityDropdownRef}>
                <button
                  type="button"
                  className={`city-dropdown-toggle ${cityDropdownOpen ? "active" : ""}`}
                  onClick={() => {
                    setCityDropdownOpen((prev) => !prev);
                    setTypeDropdownOpen(false);
                    setPriceDropdownOpen(false);
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={cityDropdownOpen}
                >
                  <div className="city-dropdown-left">
                    <span className="city-dropdown-icon"><PinIcon /></span>
                    <span className="city-dropdown-title">
                      {selectedCity === "All" ? "All Cities" : selectedCity}
                    </span>
                    {selectedCity !== "All" && (
                      <span className="city-dropdown-badge">
                        {projects.filter((p) => inCity(p, selectedCity)).length}
                      </span>
                    )}
                  </div>
                  <svg
                    className={`city-dropdown-arrow ${cityDropdownOpen ? "open" : ""}`}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {cityDropdownOpen && (
                  <div className="city-dropdown-menu" role="listbox">
                    {cities.map((city) => {
                      const count = projects.filter((p) => inCity(p, city)).length;
                      const isSelected = selectedCity === city;
                      return (
                        <button
                          key={city}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`city-dropdown-option ${isSelected ? "selected" : ""}`}
                          onClick={() => {
                            setSelectedCity(city);
                            setCityDropdownOpen(false);
                          }}
                        >
                          <span className="city-opt-name">
                            {city === "All" ? "All Cities" : city}
                          </span>
                          {city !== "All" && <span className="city-opt-count">{count}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Property Type Dropdown (Apartment / Villa) */}
              <div className="city-dropdown-wrap" ref={typeDropdownRef}>
                <button
                  type="button"
                  className={`city-dropdown-toggle ${typeDropdownOpen ? "active" : ""}`}
                  onClick={() => {
                    setTypeDropdownOpen((prev) => !prev);
                    setCityDropdownOpen(false);
                    setPriceDropdownOpen(false);
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={typeDropdownOpen}
                >
                  <div className="city-dropdown-left">
                    <span className="city-dropdown-icon"><HomeIcon /></span>
                    <span className="city-dropdown-title">
                      {selectedType === "All" ? "All Types" : selectedType === "Apartment" ? "Apartments" : "Villas"}
                    </span>
                    {selectedType !== "All" && (
                      <span className="city-dropdown-badge">
                        {getTypeCount(selectedType)}
                      </span>
                    )}
                  </div>
                  <svg
                    className={`city-dropdown-arrow ${typeDropdownOpen ? "open" : ""}`}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {typeDropdownOpen && (
                  <div className="city-dropdown-menu" role="listbox">
                    {propertyTypes.map((type) => {
                      const count = getTypeCount(type);
                      const isSelected = selectedType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`city-dropdown-option ${isSelected ? "selected" : ""}`}
                          onClick={() => {
                            setSelectedType(type);
                            setTypeDropdownOpen(false);
                          }}
                        >
                          <span className="city-opt-name">
                            {type === "All" ? "All Types" : type === "Apartment" ? "Apartments" : "Villas"}
                          </span>
                          {type !== "All" && <span className="city-opt-count">{count}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            <div className="bar-right">
              {/* Price dropdown — shown on mobile/tablet only (CSS), replaces the pill row */}
              <div className="city-dropdown-wrap price-dropdown" ref={priceDropdownRef}>
                <button
                  type="button"
                  className={`city-dropdown-toggle ${priceDropdownOpen ? "active" : ""}`}
                  onClick={() => {
                    setPriceDropdownOpen((prev) => !prev);
                    setCityDropdownOpen(false);
                    setTypeDropdownOpen(false);
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={priceDropdownOpen}
                >
                  <div className="city-dropdown-left">
                    <span className="city-dropdown-icon price-rupee-icon" aria-hidden="true">₹</span>
                    <span className="city-dropdown-title">
                      {prices.length === 0
                        ? "All Prices"
                        : prices.length === 1
                          ? priceFilters[prices[0]].label
                          : `${prices.length} Price Ranges`}
                    </span>
                    {prices.length > 0 && <span className="city-dropdown-badge">{visible.length}</span>}
                  </div>
                  <svg
                    className={`city-dropdown-arrow ${priceDropdownOpen ? "open" : ""}`}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {priceDropdownOpen && (
                  <div className="city-dropdown-menu" role="listbox" aria-multiselectable="true">
                    <button
                      type="button"
                      role="option"
                      aria-selected={prices.length === 0}
                      className={`city-dropdown-option ${prices.length === 0 ? "selected" : ""}`}
                      onClick={() => {
                        setPrices([]);
                        setPriceDropdownOpen(false);
                      }}
                    >
                      <span className="city-opt-name">All Prices</span>
                    </button>
                    {priceFilters.map((f, i) => {
                      const isSelected = prices.includes(i);
                      return (
                        <button
                          key={f.label}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`city-dropdown-option ${isSelected ? "selected" : ""}`}
                          onClick={() => togglePrice(i)}
                        >
                          <span className="city-opt-name">{f.label}</span>
                          <span className={`price-opt-check ${isSelected ? "on" : ""}`} aria-hidden="true">
                            {isSelected && (
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="price-pill">
                {priceFilters.map((f, i) => (
                  <label className="price-opt" key={f.label}>
                    <input type="checkbox" checked={prices.includes(i)} onChange={() => togglePrice(i)} />
                    {f.label}
                  </label>
                ))}
              </div>
              <button className="view-all" onClick={resetFilters}>Reset</button>
            </div>
          </div>
          <div className="project-grid">
            {visible.length === 0 && <p className="empty-state">No projects match these filters.</p>}
            {visible.map((x) => {
              const displayBhk = x.bhk || (x.meta ? x.meta.split(" · ")[0] : "2, 3 & 4 BHK");
              const displayType = x.type || "Apartment";
              const displayStatus = x.status || "Ongoing";

              return (
                <article className="project-card" key={x.name}>
                  <div
                    className="project-img-wrapper"
                    onClick={() => setSelectedProject(x)}
                    role="button"
                    tabIndex={0}
                    aria-label={`View details for ${x.name}`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedProject(x);
                      }
                    }}
                  >
                    <img
                      src={x.image}
                      alt={x.name}
                      style={x.imagePosition ? { objectPosition: x.imagePosition } : undefined}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = banners[0];
                      }}
                    />
                    <div className="project-img-gradient" />

                    {/* Floating Glassmorphic Badges Row */}
                    <div className="project-badges-top">
                      <div className="project-badge-loc" title={x.location}>
                        <PinIcon />
                        <span>{x.location}</span>
                      </div>
                    </div>

                    {/* Status tag — bottom-right corner of the image */}
                    <div className={`project-badge-brand${/launch/i.test(displayStatus) ? " is-launch" : ""}`}>
                      {displayStatus}
                    </div>

                    {/* Centered Quick View on Hover */}
                    <div className="project-img-hint">
                      <span>
                        <EyeIcon /> Quick View
                      </span>
                    </div>
                  </div>

                  <div className="project-panel">
                    <div className="project-header-row">
                      <h4
                        className="project-name"
                        onClick={() => setSelectedProject(x)}
                        title="Click to view details"
                      >
                        {x.name.replace(/^Casagrand\s+/i, "")}
                      </h4>
                      <div className="project-price-badge">
                        <span className="price-sub">
                          {x.price === "Sold Out"
                            ? "Status"
                            : x.price?.includes("-")
                              ? "Price Range"
                              : "Starting from"}
                        </span>
                        <span className={`price-val ${x.price === "Sold Out" ? "sold-out" : ""}`}>
                          {x.price}
                        </span>
                      </div>
                    </div>

                    <div className="project-specs-row">
                      <div className="project-spec-item" title="Configurations">
                        <BedIcon />
                        <span>{withUnitType(x.bhk || displayBhk)}</span>
                      </div>
                      <div className="project-spec-item" title="Highlight">
                        <SparkleIcon />
                        <span>{x.tagline || `${displayType} · ${displayStatus}`}</span>
                      </div>
                    </div>

                    <div className="project-divider" />

                    <div className="project-actions">
                      <button
                        type="button"
                        className="btn-card-brochure"
                        onClick={() =>
                          openEnquiry(`Download ${x.name} Brochure`, x.name, { slug: x.slug, available: Boolean(x.brochure) })
                        }
                      >
                        <DownloadIcon />
                        <span>Brochure</span>
                      </button>
                      <button
                        type="button"
                        className="btn-card-enquire"
                        onClick={() => openEnquiry(`Book a Virtual Site Visit - Casagrand ${x.name}`, x.name)}
                      >
                        <span className="card-btn-full">Book a Virtual Site Visit</span>
                        <span className="card-btn-short">Virtual Site Visit</span>
                        <ArrowUpRightIcon />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>


      {/* Stats - Luxury Trust Card */}
      <section className="section stats-section">
        <div className="container">
          <div className="stats-luxury-card">
            {stats.map((s) => (
              <div key={s.label} className="stat-column">
                <div className="stat-num">{s.num}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials - Interactive Luxury Slider */}
      <section className="section testimonials-section">
        <div className="container">
          <div className="testimonials-header">
            <div>
              <span className="luxury-eyebrow">VERIFIED HOMEOWNER STORIES</span>
              <h2 className="section-title">What Our <span>Customers Say</span></h2>
            </div>
            <div className="slider-controls">
              <button
                className="slider-arrow-btn"
                onClick={() => scrollReviews(-1)}
                aria-label="Previous customer story"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <button
                className="slider-arrow-btn"
                onClick={() => scrollReviews(1)}
                aria-label="Next customer story"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>

          <div
            className="testimonials-slider-track"
            ref={reviewsSliderRef}
            onScroll={handleReviewsScroll}
          >
            {reviews.map((r) => (
              <article className="testimonial-slide" key={r.id}>
                <a
                  className="testimonial-video-box"
                  href={`https://www.youtube.com/watch?v=${r.id}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Watch video story of ${r.name}`}
                >
                  <img
                    src={`https://img.youtube.com/vi/${r.id}/hqdefault.jpg`}
                    alt={r.name}
                    loading="lazy"
                  />
                  <div className="video-play-badge">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="#ffffff">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                  <span className="video-story-chip">Video Story</span>
                </a>
                <div className="testimonial-body">
                  <div className="testimonial-stars">★★★★★</div>
                  <p className="testimonial-quote">&ldquo;{r.quote}&rdquo;</p>
                  <div className="testimonial-author">
                    <div className="author-avatar">{r.name.charAt(0)}</div>
                    <div>
                      <h4 className="author-name">{r.name}</h4>
                      <p className="author-project">Resident · {r.project}</p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="slider-dots-nav">
            {reviews.map((_, i) => (
              <button
                key={i}
                className={`slider-dot-indicator ${i === activeReviewDot ? "active" : ""}`}
                onClick={() => scrollToReview(i)}
                aria-label={`Go to customer story ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Project Locations & Interactive Map */}
      <section className="section location-section" id="location">
        <div className="container">
          <div className="location-section-header" style={{ textAlign: "center", marginBottom: 24 }}>
            <h2 className="section-title center">Project Locations &amp; <span>Connectivity</span></h2>
          </div>

          <div className="location-showcase-single">
            {/* Google Map Card */}
            <div className="map-card-wrapper">
              {/* Map Iframe */}
              <div className="map-iframe-container">
                <iframe
                  title="Casagrand Projects Chennai Locations Map"
                  src="https://maps.google.com/maps?q=Casagrand+Chennai&t=&z=11&ie=UTF8&iwloc=&output=embed"
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              {/* Bottom Banner with Location & Minutes */}
              <div className="map-footer-banner">
                <div className="map-footer-item">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D3256" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>18+ Casagrand Projects across Prime Chennai Locations</span>
                </div>

                <div className="map-footer-item metro-highlight">
                  <span className="metro-badge-icon">⏱️</span>
                  <span>Major IT Corridors &amp; Hubs: <strong>5 – 10 Mins away</strong></span>
                </div>

                <a
                  href="https://www.google.com/maps/search/?api=1&query=Casagrand+Chennai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-gold banner-directions-btn"
                >
                  <span>Explore on Maps</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="3 11 22 2 13 21 11 13 3 11" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Luxury VIP Footer & Enquiry Suite */}
      <footer className="luxury-footer" id="enquire">
        <div className="container">
          <div className="luxury-footer-suite">
            {/* Left Column: Brand, Privileges & Concierge Desk */}
            <div className="luxury-footer-brand-pane">
              <span className="luxury-footer-eyebrow">✦ DIRECT DEVELOPER PRIVILEGES</span>
              <h2 className="luxury-footer-title">
                Connect With Our Senior <span>Property Specialists</span>
              </h2>

              <p className="luxury-footer-desc">
                Gain direct access to verified launch price sheets, unit inventory, and high-definition floor plans.
              </p>

              <div className="luxury-footer-contacts">
                <a href={`tel:${PHONE}`} className="luxury-footer-phone" aria-label={`Call ${PHONE_LABEL}`}>
                  <span className="luxury-footer-phone-icon"><PhoneRingingIcon /></span>
                  <span className="luxury-footer-phone-text">
                    <span className="luxury-footer-phone-label">Call Our NRI Desk</span>
                    <span className="luxury-footer-phone-num">{PHONE_LABEL}</span>
                  </span>
                </a>
                <a
                  href={`https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent("Hi, I'm interested in Casagrand properties (NRI). Please share details.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="luxury-footer-phone is-whatsapp"
                  aria-label={`WhatsApp ${WHATSAPP_LABEL}`}
                >
                  <span className="luxury-footer-phone-icon"><WhatsAppIcon /></span>
                  <span className="luxury-footer-phone-text">
                    <span className="luxury-footer-phone-label">WhatsApp Us</span>
                    <span className="luxury-footer-phone-num">{WHATSAPP_LABEL}</span>
                  </span>
                </a>
</div>
            </div>

            {/* Right Column: Luxury VIP Enquiry Card */}
            <div className="luxury-footer-form-pane">
              <div className="luxury-enquiry-card">
                <EnquiryForm />
              </div>
            </div>
          </div>

          {/* Bottom Copyright Strip */}
          <div className="luxury-footer-bottom">
            <div className="luxury-footer-copy-row">
              <p className="copyright-text">
                © {new Date().getFullYear()} Casagrand Premier Builder Limited. All Rights Reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Action Dock (Pinned to right viewport edge) */}
      <aside className="floating-side-dock" aria-label="Quick contact dock">
        <a
          href={`tel:${PHONE}`}
          className="floating-side-tab call-tab"
          aria-label={`Call us at ${PHONE_LABEL}`}
          title={`Call us at ${PHONE_LABEL}`}
        >
          <PhoneRingingIcon />
        </a>

        <a
          href={`https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent("Hi, I'm interested in Casagrand properties (All Projects - NRI). Please share details.")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="floating-side-tab whatsapp-tab"
          aria-label={`Chat with us on WhatsApp (${WHATSAPP_LABEL})`}
          title={`Chat with us on WhatsApp (${WHATSAPP_LABEL})`}
        >
          <WhatsAppIcon />
        </a>
      </aside>

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onEnquire={(title, projectName) => openEnquiry(title, projectName)}
        />
      )}

      <EnquiryModal
        isOpen={enquiryModal.open}
        onClose={closeEnquiry}
        title={enquiryModal.title}
        projectName={enquiryModal.projectName}
        brochure={enquiryModal.brochure}
      />
    </>
  );
}
