import React from "react";
import LOGO from "../../assets/images/logo.png";
import { Link } from "react-router-dom";
import BRAND from "../../config/brand";

function AccessHeader({header_text}) {
  return (
    <>
      {/* add home page url */}
      <img src={LOGO} alt={`${BRAND.NAME} logo`} />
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

