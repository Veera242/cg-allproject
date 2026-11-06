"use client";

import { useState, useRef, useEffect } from "react";
import { countryCodes } from "./countryCodes";

export default function CountryCodeSelect({ value = "+971", onChange, name }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Several countries share a dial code (e.g. +1 US/Canada), so remember which one was picked.
  const [pickedIso, setPickedIso] = useState(null);
  const selected =
    countryCodes.find((c) => c.iso === pickedIso && c.code === value) ||
    countryCodes.find((c) => c.code === value) ||
    countryCodes[0];

  // Close on click outside or escape key
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") setIsOpen(false);
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className={`custom-country-select-wrapper ${isOpen ? "dropdown-active" : ""}`} ref={dropdownRef}>
      {/* Hidden input for form submission */}
      <input type="hidden" name={name} value={value} />

      {/* Trigger Button */}
      <button
        type="button"
        className={`custom-country-trigger ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className={`country-flag fi fi-${selected.flag || selected.iso}`} aria-hidden="true" />
        <span className="country-dial-code">{selected.code}</span>
        <svg
          className={`country-chevron ${isOpen ? "rotate" : ""}`}
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {/* Custom Dropdown Menu matching User Screenshot */}
      {isOpen && (
        <div className="custom-country-dropdown" role="listbox">
          <div className="custom-country-list">
            {countryCodes.map((item) => {
              const isSelected = item.iso === selected.iso;
              return (
                <div
                  key={item.iso}
                  role="option"
                  aria-selected={isSelected}
                  className={`custom-country-option ${isSelected ? "selected" : ""}`}
                  onClick={() => {
                    setPickedIso(item.iso);
                    onChange && onChange(item.code);
                    setIsOpen(false);
                  }}
                >
                  <div className="country-option-left">
                    <span className={`country-option-flag fi fi-${item.flag || item.iso}`} aria-hidden="true" />
                    <span className="country-option-name">{item.name}</span>
                  </div>
                  <div className="country-option-right">
                    <span className="country-option-code">{item.code}</span>
                    {isSelected && (
                      <svg
                        className="country-check-icon"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#1A2D4E"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
