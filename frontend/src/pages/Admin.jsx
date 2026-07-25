import { useEffect, useState, useCallback } from 'react';
import ConsolePanel from '../components/ConsolePanel.jsx';
import StatusToggle from '../components/StatusToggle.jsx';
import { fetchLeads, updateLeadStatus, deleteLead } from '../api/leads.js';
import './Admin.css';

const FILTERS = ['All', 'New', 'Contacted', 'Closed'];

const BUDGET_LABELS = {
  'under-1k': 'Under $1k',
  '1k-5k': '$1k – $5k',
  '5k-10k': '$5k – $10k',
  '10k-25k': '$10k – $25k',
  '25k-plus': '$25k+',
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function Admin() {
  const [leads, setLeads] = useState([]);
  const [statusCounts, setStatusCounts] = useState({ New: 0, Contacted: 0, Closed: 0 });
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (filter !== 'All') params.status = filter;
      const res = await fetchLeads(params);
      setLeads(res.data.data);
      setStatusCounts(res.data.statusCounts);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load leads.');
    } finally {
      setLoading(false);
    }
  }, [search, filter]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const handleStatusChange = async (id, status) => {
    // Optimistic update
    setLeads((prev) => prev.map((l) => (l._id === id ? { ...l, status } : l)));
    try {
      await updateLeadStatus(id, status);
      load();
    } catch (err) {
      setError('Could not update status. Reverting.');
      load();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lead permanently?')) return;
    try {
      await deleteLead(id);
      load();
    } catch (err) {
      setError('Could not delete lead.');
    }
  };

  const total = statusCounts.New + statusCounts.Contacted + statusCounts.Closed;

  return (
    <div className="admin">
      <header className="admin-header">
        <div>
          <h1>Admin console</h1>
          <p>All submissions, tracked from first contact to close.</p>
        </div>
        <div className="admin-stats">
          <StatCard label="Total" value={total} color="var(--ink-primary)" />
          <StatCard label="New" value={statusCounts.New} color="var(--status-new)" />
          <StatCard label="Contacted" value={statusCounts.Contacted} color="var(--status-contacted)" />
          <StatCard label="Closed" value={statusCounts.Closed} color="var(--status-closed)" />
        </div>
      </header>

      <ConsolePanel className="admin-panel" tilt={false}>
        <div className="admin-toolbar">
          <div className="search-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Search name, email, or message…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-tabs">
            {FILTERS.map((f) => (
              <button
                key={f}
                className={`filter-tab ${filter === f ? 'is-active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="admin-error">{error}</div>}

        <div className="lead-table">
          <div className="lead-table-head">
            <span>Contact</span>
            <span>Budget</span>
            <span>Received</span>
            <span>Status</span>
            <span aria-hidden="true"></span>
          </div>

          {loading && <div className="lead-table-empty">Loading leads…</div>}

          {!loading && leads.length === 0 && (
            <div className="lead-table-empty">
              No leads match this view. New submissions will appear here.
            </div>
          )}

          {!loading &&
            leads.map((lead) => (
              <div key={lead._id} className="lead-row-wrap">
                <div
                  className="lead-row"
                  onClick={() => setExpandedId(expandedId === lead._id ? null : lead._id)}
                >
                  <div className="lead-contact">
                    <span className="lead-name">{lead.name}</span>
                    <span className="lead-email">{lead.email}</span>
                  </div>
                  <span className="lead-budget">{BUDGET_LABELS[lead.budgetRange] || lead.budgetRange}</span>
                  <span className="lead-time">{timeAgo(lead.createdAt)}</span>
                  <div onClick={(e) => e.stopPropagation()}>
                    <StatusToggle
                      value={lead.status}
                      onChange={(status) => handleStatusChange(lead._id, status)}
                    />
                  </div>
                  <button
                    className="lead-delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(lead._id);
                    }}
                    aria-label={`Delete lead from ${lead.name}`}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="15" height="15">
                      <path d="M4 7h16M9 7V4.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V7m2 0-.8 12.4a1 1 0 0 1-1 .9H8.8a1 1 0 0 1-1-.9L7 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
                {expandedId === lead._id && (
                  <div className="lead-message">{lead.message}</div>
                )}
              </div>
            ))}
        </div>
      </ConsolePanel>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className="stat-card">
      <span className="stat-value" style={{ color }}>
        {value}
      </span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
