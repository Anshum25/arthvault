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
  return (
    <div
      role="status"
      style={{
        margin: "24px auto",
        maxWidth: 520,
        padding: "20px 24px",
        border: "1px dashed #b8c4bf",
        borderRadius: 12,
        background: "#f6f9f8",
        color: "#29443b",
        fontFamily: "inherit",
        textAlign: "center",
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 6 }}>Coming soon</div>
      <div style={{ fontSize: 14, opacity: 0.8 }}>
        This part of {BRAND.NAME} is being rebuilt.
      </div>
      {process.env.NODE_ENV !== "production" && name ? (
        <div style={{ fontSize: 12, opacity: 0.6, marginTop: 8 }}>
          <code>{name}</code>
        </div>
      ) : null}
    </div>
  );
}
