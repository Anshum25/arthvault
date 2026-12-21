// Gap-mode placeholder: the original MFPerformanceMetrics component was not recovered.
// Imported by Portfolio.jsx (default import) with props:
//   navPerformance, benchmarkPerformance, onChangeLoading(bool), showContent(bool)
// Rebuilding this component = replacing this stub.
import React, { useEffect } from "react";
import NotRecovered from "../NotRecovered/NotRecovered.js";

export default function MFPerformanceMetrics({
  navPerformance,
  benchmarkPerformance,
  onChangeLoading,
  showContent,
}) {
  // Nothing loads here, so tell the parent we are not loading (otherwise its
  // metrics spinner could wait forever).
  useEffect(() => {
    onChangeLoading?.(false);
  }, [onChangeLoading]);

  if (showContent === false) return null;
  return <NotRecovered name="MFPerformanceMetrics" />;
}
