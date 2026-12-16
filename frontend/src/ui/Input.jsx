import { useState } from "react";

export default function Input({ id, label, type = "text", className = "", ...props }) {
  const [show, setShow] = useState(false);
  const password = type === "password";

  return (
    <div className="botany-field">
      {label && <label htmlFor={id}>{label}</label>}
      <div className="botany-input-wrap">
        <input id={id} type={password && show ? "text" : type}
          className={(password ? "botany-password " : "") + className} {...props} />
        {password && (
          <button type="button" aria-controls={id} aria-pressed={show} onClick={() => setShow((value) => !value)}>
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </div>
  );
}
