"use client";

import { useState } from "react";
import Link from "next/link";
import { nriFaqs } from "../data";
import EnquiryModal from "../EnquiryModal";

function renderFaqAnswer(text) {
  if (!text) return null;
  const lines = text.split("\n");
  const blocks = [];
  let currentList = [];

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (line.startsWith("* ")) {
      currentList.push(<li key={`li-${idx}`}>{line.substring(2)}</li>);
    } else {
      if (currentList.length > 0) {
        blocks.push(<ul key={`ul-${idx}`} className="faq-bullets">{currentList}</ul>);
        currentList = [];
      }
      if (line.length > 0) {
        blocks.push(<p key={`p-${idx}`}>{line}</p>);
      }
    }
  });

  if (currentList.length > 0) {
    blocks.push(<ul key="ul-end" className="faq-bullets">{currentList}</ul>);
  }

  return <div className="faq-answer-text">{blocks}</div>;
}

export default function NriCornerPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const [enquiryModal, setEnquiryModal] = useState({
    open: false,
    title: "Book a Virtual Site Visit",
    projectName: "NRI Corner Consultation",
  });

  const openEnquiry = (title = "Book a Virtual Site Visit", projectName = "NRI Corner Consultation") => {
    setEnquiryModal({ open: true, title, projectName });
  };

  return (
    <>
      {/* Header */}
      <header className="header nri-page-header">
        <div className="container header-inner">
          <Link href="/" title="Back to Casagrand Projects">
            <img className="logo" src="/logo.png" alt="Casagrand - Building Aspirations" />
          </Link>
          <div className="header-actions">
            <Link href="/" className="btn btn-header-back" title="Explore All Casagrand Projects">
              <span className="back-icon">←</span>
              <span className="back-text-full">All Projects</span>
              <span className="back-text-short">Projects</span>
            </Link>
            <button
              type="button"
              className="btn btn-gold btn-header-visit"
              onClick={() => openEnquiry("Book a Virtual Site Visit - NRI Corner")}
              aria-label="Book a Virtual Site Visit"
              title="Book a Virtual Site Visit from anywhere in the world"
            >
              <span className="btn-visit-top">Book a Virtual Site Visit</span>
              <span className="btn-visit-bottom">From Anywhere In The World</span>
              <span className="btn-text-short">Virtual Site Visit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Clean FAQ Section */}
      <section className="section faq-section nri-clean-faq-section">
        <div className="container">
          <div className="faq-header">
            <span className="luxury-eyebrow">HELP &amp; TRANSPARENCY</span>
            <h2 className="section-title center">Frequently Asked <span>Questions</span></h2>
            <p className="faq-subtitle">
              Clear answers to help you navigate your journey toward owning a premium Casagrand home.
            </p>
          </div>

          <div className="faq-cards-wrapper">
            {nriFaqs.map((f, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={f.q} className={`faq-card ${isOpen ? "open" : ""}`}>
                  <button
                    type="button"
                    className="faq-card-trigger"
                    onClick={() => setOpenFaq(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                  >
                    <div className="faq-trigger-left">
                      <span className="faq-index">{String(i + 1).padStart(2, "0")}</span>
                      <span className="faq-question-text">{f.q}</span>
                    </div>
                    <span className="faq-toggle-icon" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </span>
                  </button>
                  <div className="faq-card-body">
                    <div className="faq-answer-inner">
                      {renderFaqAnswer(f.a)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Minimal Bottom Copyright */}
      <footer className="luxury-footer-minimal">
        <div className="container">
          <div className="luxury-footer-copy-row">
            <p className="copyright-text">
              © {new Date().getFullYear()} Casagrand Premier Builder Limited. All Rights Reserved.
            </p>
            <div className="luxury-rera-tag">
              <span className="rera-shield">🛡️</span> TNRERA &amp; K-RERA Registered Developer
            </div>
          </div>
        </div>
      </footer>

      {/* Enquiry Modal */}
      <EnquiryModal
        isOpen={enquiryModal.open}
        onClose={() => setEnquiryModal({ open: false, title: "Book a Virtual Site Visit", projectName: "" })}
        title={enquiryModal.title}
        projectName={enquiryModal.projectName}
      />
    </>
  );
}
