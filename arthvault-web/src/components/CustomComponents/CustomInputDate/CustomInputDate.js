import React, { useEffect, useState } from "react";

const CustomInputDate = ({
  label,
  name,
  onchange,
  error,
  value,
  disabled,
  min,
  max,
  style,
  FullDivstyle,
  className,
  DivClassName,
}) => {
  const [dateValue, setDateValue] = useState(value || "");

  useEffect(() => {
    setDateValue(value || "");
  }, [value]);

  const handleChange = (e) => {
    const inputValue = e.target.value;
    onchange?.(name, inputValue);
    setDateValue(inputValue);
  };

  return (
    <div
      className={`swift-input-box ${DivClassName || ""}`}
      style={{ ...FullDivstyle, position:"relative" }}
    >
      {label && <p>{label}</p>}
      <input
        className={`swift-input ${className || ""}`}
        type="date"
        value={dateValue}
        onChange={handleChange}
        min={min}
        max={max}
        style={{ ...style, opacity: disabled ? 0.5 : 1 }}
        disabled={disabled}
      />
      <span style={{position:"absolute",right:"10px",top:"50%"}}>
        📅
      </span>
      {error && <p className="error-text">{error}</p>}
    </div>
  );
};

export default CustomInputDate;
