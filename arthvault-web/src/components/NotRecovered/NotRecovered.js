// Support for "gap mode": screens and helpers whose code was lost in recovery
// are replaced by stubs. Screens render this placeholder; helpers call
// notRecovered("Name"), which logs a warning and returns undefined.
// Rebuilding a feature = replacing its stub.
import React from "react";
import BRAND from "../../config/brand";

export function notRecovered(feature) {
  console.warn(`[not recovered] ${feature}`);
  return undefined;
}

export default function NotRecovered({ name }) {
  // Styles: .nr-box in css/Theme.css (follows the light/dark theme).
  return (
    <div role="status" className="nr-box">
      <div className="nr-box__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />
        </svg>
      </div>
      <div className="nr-box__title">Coming soon</div>
      <div className="nr-box__text">This part of {BRAND.NAME} is being rebuilt.</div>
      {process.env.NODE_ENV !== "production" && name ? <code className="nr-box__code">{name}</code> : null}
    </div>
  );
}
