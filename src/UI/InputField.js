import React from "react";

const InputField = ({ name, type, label, value, onChange, placeholder, disabled }) => {
  return (
    <div className="input-group">
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required
      />
      <label>{label}</label>
    </div>
  );
};

export default InputField;
