import { useState } from 'react';
import ConsolePanel from '../components/ConsolePanel.jsx';
import FormField from '../components/FormField.jsx';
import { submitLead } from '../api/leads.js';
import './Landing.css';

const BUDGET_OPTIONS = [
  { value: '', label: 'Select a range' },
  { value: 'under-1k', label: 'Under $1,000' },
  { value: '1k-5k', label: '$1,000 – $5,000' },
  { value: '5k-10k', label: '$5,000 – $10,000' },
  { value: '10k-25k', label: '$10,000 – $25,000' },
  { value: '25k-plus', label: '$25,000+' },
];

const initialForm = { name: '', email: '', budgetRange: '', message: '' };

function validate(form) {
  const errors = {};
  if (!form.name.trim() || form.name.trim().length < 2) {
    errors.name = 'Enter your full name (at least 2 characters).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!form.budgetRange) {
    errors.budgetRange = 'Choose a budget range.';
  }
  if (!form.message.trim() || form.message.trim().length < 10) {
    errors.message = 'Tell us a bit more — at least 10 characters.';
  }
  return errors;
}

export default function Landing() {
  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState(null); // 'success' | 'error' | null
  const [serverMessage, setServerMessage] = useState('');

  const errors = validate(form);

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleBlur = (field) => () => {
    setTouched((t) => ({ ...t, [field]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, budgetRange: true, message: true });
    setSubmitState(null);

    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await submitLead(form);
      setSubmitState('success');
      setServerMessage(res.data.message || 'Thank you! Your submission has been received.');
      setForm(initialForm);
      setTouched({});
    } catch (err) {
      setSubmitState('error');
      const apiMsg =
        err.response?.data?.errors?.map((e2) => e2.message).join(' ') ||
        err.response?.data?.message ||
        'Something went wrong. Please try again.';
      setServerMessage(apiMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="landing">
      <section className="hero">
        <div className="hero-eyebrow">
          <span className="hero-dot" aria-hidden="true" />
          Lead capture, wired up right
        </div>
        <h1 className="hero-title">
          Every inquiry,
          <br />
          <span className="hero-title-accent">routed and logged.</span>
        </h1>
        <p className="hero-sub">
          Tell us about your project. It lands straight in your admin console — searchable,
          status-tracked, ready to work.
        </p>
        <div className="hero-meta">
          <div className="hero-meta-item">
            <span className="hero-meta-num">MongoDB</span>
            <span className="hero-meta-label">Persistent store</span>
          </div>
          <div className="hero-meta-divider" />
          <div className="hero-meta-item">
            <span className="hero-meta-num">Express</span>
            <span className="hero-meta-label">Validated API</span>
          </div>
          <div className="hero-meta-divider" />
          <div className="hero-meta-item">
            <span className="hero-meta-num">React</span>
            <span className="hero-meta-label">Live console UI</span>
          </div>
        </div>
      </section>

      <section className="form-section">
        <ConsolePanel className="form-panel">
          <div className="form-panel-header">
            <div>
              <h2>Start a project</h2>
              <p>Fields marked with an LED confirm as you type.</p>
            </div>
            <div className="form-panel-corner" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <FormField
              label="Full name"
              htmlFor="name"
              error={errors.name}
              touched={touched.name}
              valid={!errors.name}
            >
              <input
                id="name"
                type="text"
                placeholder="Jordan Blake"
                value={form.name}
                onChange={handleChange('name')}
                onBlur={handleBlur('name')}
                autoComplete="name"
              />
            </FormField>

            <FormField
              label="Email address"
              htmlFor="email"
              error={errors.email}
              touched={touched.email}
              valid={!errors.email}
            >
              <input
                id="email"
                type="email"
                placeholder="jordan@company.com"
                value={form.email}
                onChange={handleChange('email')}
                onBlur={handleBlur('email')}
                autoComplete="email"
              />
            </FormField>

            <FormField
              label="Budget range"
              htmlFor="budgetRange"
              error={errors.budgetRange}
              touched={touched.budgetRange}
              valid={!errors.budgetRange}
            >
              <select
                id="budgetRange"
                value={form.budgetRange}
                onChange={handleChange('budgetRange')}
                onBlur={handleBlur('budgetRange')}
              >
                {BUDGET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} disabled={opt.value === ''}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              label="Project details"
              htmlFor="message"
              error={errors.message}
              touched={touched.message}
              valid={!errors.message}
              hint={`${form.message.length}/2000`}
            >
              <textarea
                id="message"
                placeholder="What are you looking to build?"
                value={form.message}
                onChange={handleChange('message')}
                onBlur={handleBlur('message')}
                maxLength={2000}
              />
            </FormField>

            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting ? 'Sending…' : 'Submit inquiry'}
            </button>

            {submitState && (
              <div className={`form-alert ${submitState}`} role="status">
                {serverMessage}
              </div>
            )}
          </form>
        </ConsolePanel>
      </section>
    </div>
  );
}
