import './StatusToggle.css';

const STATUSES = ['New', 'Contacted', 'Closed'];

export default function StatusToggle({ value, onChange, disabled }) {
  return (
    <div className="status-toggle" role="group" aria-label="Lead status">
      {STATUSES.map((s) => (
        <button
          key={s}
          type="button"
          className={`status-pill status-${s.toLowerCase()} ${value === s ? 'is-active' : ''}`}
          onClick={() => value !== s && onChange(s)}
          disabled={disabled}
          aria-pressed={value === s}
        >
          <span className="status-pill-led" aria-hidden="true" />
          {s}
        </button>
      ))}
    </div>
  );
}
