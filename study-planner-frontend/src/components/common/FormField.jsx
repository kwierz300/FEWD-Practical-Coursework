// A labelled form control with an error message underneath.
// "as" can be "input", "textarea" or "select".
// showCount + maxLength shows a character counter, e.g. "45/100".

const FormField = ({
  id,
  label,
  error,
  hint,
  as = "input",
  required,
  showCount = false,
  children,
  className = "",
  ...props
}) => {
  const Control = as;
  // Point only to messages that are really shown (the hint is hidden when there is an error).
  const describedBy = [error && `${id}-error`, hint && !error && `${id}-hint`].filter(Boolean).join(" ");
  const controlClass = as === "select" ? "form-select" : "form-control";
  const length = String(props.value ?? "").length;
  const nearLimit = props.maxLength && length >= props.maxLength * 0.9;

  return (
    <div className={`mb-3 ${className}`}>
      <label htmlFor={id} className="form-label">
        {label}
        {required && <span className="text-danger" aria-hidden="true"> *</span>}
      </label>
      <Control
        id={id}
        name={id}
        className={`${controlClass} ${error ? "is-invalid" : ""}`}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        required={required}
        {...props}
      >
        {children}
      </Control>
      <div className="d-flex justify-content-between gap-2">
        <div>
          {hint && !error && (
            <div id={`${id}-hint`} className="form-text">
              {hint}
            </div>
          )}
          {error && (
            <div id={`${id}-error`} className="invalid-feedback d-block">
              {error}
            </div>
          )}
        </div>
        {showCount && props.maxLength && (
          <div className={`form-text text-nowrap ${nearLimit ? "text-warning-emphasis fw-semibold" : ""}`} aria-hidden="true">
            {length}/{props.maxLength}
          </div>
        )}
      </div>
    </div>
  );
};

export default FormField;
