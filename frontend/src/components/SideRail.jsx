import { NavLink } from 'react-router-dom';
import './SideRail.css';

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Landing',
    sub: 'Public form',
    icon: (
      <path d="M3 11.5 12 4l9 7.5M5.5 10v9a1 1 0 0 0 1 1H10v-5.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V20h3.5a1 1 0 0 0 1-1v-9" />
    ),
  },
  {
    to: '/admin',
    label: 'Admin',
    sub: 'Manage leads',
    icon: (
      <>
        <rect x="3.5" y="4.5" width="17" height="4.5" rx="1.2" />
        <rect x="3.5" y="10.5" width="17" height="4.5" rx="1.2" />
        <rect x="3.5" y="16.5" width="17" height="3" rx="1.2" />
      </>
    ),
  },
];

export default function SideRail() {
  return (
    <nav className="rail" aria-label="Primary">
      <div className="rail-inner">
        <div className="rail-brand">
          <span className="rail-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="3.2" />
              <circle cx="12" cy="12" r="9" strokeDasharray="2.5 4" />
            </svg>
          </span>
          <span className="rail-brand-text">
            <strong>LeadDesk</strong>
            <em>Mini</em>
          </span>
        </div>

        <ul className="rail-list">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => 'rail-link' + (isActive ? ' is-active' : '')}
              >
                <span className="rail-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    {item.icon}
                  </svg>
                </span>
                <span className="rail-text">
                  <span className="rail-label">{item.label}</span>
                  <span className="rail-sub">{item.sub}</span>
                </span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="rail-footer">
          <span className="rail-led" aria-hidden="true" />
          <span className="rail-footer-text">System online</span>
        </div>
      </div>
    </nav>
  );
}
