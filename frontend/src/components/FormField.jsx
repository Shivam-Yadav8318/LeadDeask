import './FormField.css';

/**
 * A labeled control with a status LED: dim (untouched), amber (invalid,
 * touched), green (valid). Ties visually to the New/Contacted/Closed
 * status lights used later in the Admin console.
 */
export default function FormField({
  label,
  htmlFor,
  error,
  touched,
  valid,
  children,
  hint,
}) {
  let ledClass = 'led-idle';
  if (touched && error) ledClass = 'led-error';
  else if (touched && valid) ledClass = 'led-valid';

  return (
    <div className="field">
      <div className="field-label-row">
        <label htmlFor={htmlFor}>{label}</label>
        <span className={`field-led ${ledClass}`} aria-hidden="true" />
      </div>
      {children}
      <div className="field-footer">
        {touched && error ? (
          <span className="field-error" role="alert">
            {error}
          </span>
        ) : hint ? (
          <span className="field-hint">{hint}</span>
        ) : (
          <span className="field-hint">&nbsp;</span>
        )}
      </div>
    </div>
  );
}
