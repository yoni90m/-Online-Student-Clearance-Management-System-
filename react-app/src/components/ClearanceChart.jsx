import React from 'react';

export default function ClearanceChart({ cleared = 0, pending = 0, rejected = 0 }) {
  const total = cleared + pending + rejected || 1;
  const r = 46;
  const circ = 2 * Math.PI * r;

  const clearedLen = (cleared / total) * circ;
  const pendingLen = (pending / total) * circ;
  const rejectedLen = (rejected / total) * circ;

  const clearedPct = Math.round((cleared / total) * 100);

  return (
    <div className="d-flex flex-wrap align-items-center justify-content-around gap-3 py-2">
      <div className="position-relative" style={{ width: 130, height: 130 }}>
        <svg viewBox="0 0 120 120" className="w-100 h-100" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="14" />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="#15803d"
            strokeWidth="14"
            strokeDasharray={`${clearedLen} ${circ}`}
            strokeDashoffset={0}
          />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="14"
            strokeDasharray={`${pendingLen} ${circ}`}
            strokeDashoffset={-clearedLen}
          />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="#dc2626"
            strokeWidth="14"
            strokeDasharray={`${rejectedLen} ${circ}`}
            strokeDashoffset={-(clearedLen + pendingLen)}
          />
        </svg>
        <div className="position-absolute top-50 start-50 translate-middle text-center">
          <div className="fs-5 fw-bold text-navy lh-1">{clearedPct}%</div>
          <small className="text-muted" style={{ fontSize: '0.68rem' }}>Cleared</small>
        </div>
      </div>

      <div className="d-flex flex-column gap-2 small">
        <div className="d-flex align-items-center gap-2">
          <span className="rounded-circle d-inline-block" style={{ width: 10, height: 10, background: '#15803d' }} />
          <span>Fully Cleared: <strong>{cleared}</strong></span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="rounded-circle d-inline-block" style={{ width: 10, height: 10, background: '#f59e0b' }} />
          <span>Pending: <strong>{pending}</strong></span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="rounded-circle d-inline-block" style={{ width: 10, height: 10, background: '#dc2626' }} />
          <span>Rejected: <strong>{rejected}</strong></span>
        </div>
      </div>
    </div>
  );
}
