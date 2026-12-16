export default function Button({ type = "button", children, disabled, loading, variant = "primary", className = "", ...props }) {
  return (
    <button type={type} className={"botany-button " + variant + " " + className}
      disabled={disabled || loading} {...props}>
      {loading ? "Please wait…" : children}
    </button>
  );
}
