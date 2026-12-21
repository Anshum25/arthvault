import React from "react";

// ArthVault monogram drawn with theme tokens (tile = --primary, dot = --accent),
// so it matches the light and dark themes. assets/images/logo.png is the old,
// fixed-colour version still used by a few pages.
function BrandMark({ size = 32, title = "" }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 96 96"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <rect x="0" y="0" width="96" height="96" rx="24" style={{ fill: "var(--primary)" }} />
      <polygon points="18.4,75.8 48,4.9 77.6,75.8 65.6,75.8 48,33.6 30.4,75.8" style={{ fill: "var(--on-primary)" }} />
      <circle cx="48" cy="61.4" r="5.8" style={{ fill: "var(--accent)" }} />
    </svg>
  );
}

export default BrandMark;
