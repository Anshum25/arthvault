// Generic controlled input primitive, rebuilt because the original file was not
// recovered. It supports only the props its callers pass (UtrSubmit.jsx):
//   name, type, value, className, DivClassName, placeholder, onchange(name, value)
// Markup and class names follow the sibling CustomInputDate component.
// Despite its name, the only caller uses it as a text input (type="text");
// with type="file" the selected FileList is passed to onchange instead.
import React from "react";

const CustomInputFile = ({
  name,
  type = "text",
  value,
  className,
  DivClassName,
  placeholder,
  onchange,
}) => {
  const isFile = type === "file";

  const handleChange = (e) => {
    onchange?.(name, isFile ? e.target.files : e.target.value);
  };

  return (
    <div className={`swift-input-box ${DivClassName || ""}`}>
      <input
        className={`swift-input ${className || ""}`}
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        aria-label={placeholder || name}
        onChange={handleChange}
        {...(isFile ? {} : { value: value ?? "" })}
      />
    </div>
  );
};

export default CustomInputFile;
