import React from "react";

const Button = ({ title, children, disabled }) => {
  return (
    <button type="submit" className="login-btn" disabled={disabled}>
      {title}
      {children}
    </button>
  );
};

export default Button;
