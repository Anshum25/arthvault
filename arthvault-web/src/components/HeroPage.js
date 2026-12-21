import BRAND from "../config/brand";
import React, { useEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import HeroIntro from "./HeroComponents/HeroIntro";
import NotFound from "./AccountComponents/NotFound";
import "../css/HeroPage.css";

// "/" may hand off to a separate marketing site. Only redirect when REACT_APP_SITE_URL
// points at a different origin than this app, otherwise the page would reload itself forever.
function externalSiteUrl() {
  if (!BRAND.SITE_URL) return "";
  try {
    return new URL(BRAND.SITE_URL).origin !== window.location.origin ? BRAND.SITE_URL : "";
  } catch (e) {
    return "";
  }
}

function HeroPage() {
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const current_path = location.pathname;

  useEffect(() => {
    const external = externalSiteUrl();
    if (current_path === "/" && external) {
      window.location.href = external;
    } else {
      setLoading(false);
    }
  }, [current_path]);

  if (loading) {
    return <></>
  }

  return (
    <div className="app__hero__page">
      <div className="app__hero__body">
        <Routes>
          <Route path="/" element={<HeroIntro />} />
          <Route path="/404" element={<NotFound />} />
          <Route path="/*" element={<NotFound />} />
        </Routes>
      </div>
    </div>
  );
}
export default HeroPage;
