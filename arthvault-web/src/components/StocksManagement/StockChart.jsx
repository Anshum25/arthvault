import React from "react";

const StockChart = () => {
  return (
    <div className="swift-stock-management-chart" id="chart">
      <div className="swift-stock-management-chart-header">
        <div className="swift-stock-management-chart-left">
          <p className="swift-stock-management-chart-title">Charts</p>
        </div>
        <div className="swift-stock-management-chart-right">
          <button className="swift-stock-management-chart-price-btn">
            Price
          </button>
          <button className="swift-stock-management-chart-pe-btn">PE</button>
        </div>
      </div>
    </div>
  );
};

export default StockChart;

