/** Uncontrolled input, read back through FormData on submit. */
export function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
  minLength,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  minLength?: number;
}) {
  return (
    <label className="block text-sm">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        minLength={minLength}
        className="hh-field"
      />
    </label>
  );
}

/** Controlled input bound to a string value in component state. */
export function FieldInline({
  label,
  value,
  onChange,
  type = "text",
  required,
  placeholder,
  step,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  step?: string;
  className?: string;
}) {
  return (
    <label className={`text-sm ${className}`}>
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        step={step}
        className={`hh-field${type === "number" ? " hh-nums" : ""}`}
      />
    </label>
  );
}
