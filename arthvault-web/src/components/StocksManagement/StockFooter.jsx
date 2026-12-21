import BRAND from "../../config/brand";
import React from "react";

const StockFooter = () => {
  return (
    <div className="stock-management-footer">
      All rights reserved{BRAND.COMPANY_LEGAL_NAME ? ` @ ${BRAND.COMPANY_LEGAL_NAME}` : ""}
    </div>
  );
};

export default StockFooter;

