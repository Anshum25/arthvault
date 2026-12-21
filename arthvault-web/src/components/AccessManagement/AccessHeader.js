import React from "react";
import BrandMark from "../CustomComponents/BrandMark";
import ThemeToggle from "../CustomComponents/ThemeToggle";
import { Link } from "react-router-dom";
import BRAND from "../../config/brand";

function AccessHeader({header_text}) {
  return (
    <>
      {/* add home page url */}
      <ThemeToggle className="theme-toggle--corner" />
      <BrandMark size={44} title={`${BRAND.NAME} logo`} />
      <h2>
        <Link to="/">
          {BRAND.NAME}
        </Link>
      </h2>
      <span>{header_text}</span>
    </>
  );
}

export default AccessHeader;

