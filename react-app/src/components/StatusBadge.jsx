import React from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';

const STATUS_MAP = {
  Pending: { cls: 'status-pending', icon: 'fa-clock', label: 'Pending', tip: 'Waiting for department officer review' },
  Approved: { cls: 'status-approved', icon: 'fa-check-circle', label: 'Approved', tip: 'Department has approved this clearance step' },
  Rejected: { cls: 'status-rejected', icon: 'fa-times-circle', label: 'Rejected', tip: 'Department rejected — inspect comment to resolve' },
  'Fully Cleared': { cls: 'status-fully-cleared', icon: 'fa-award', label: 'Fully Cleared', tip: 'All required DBU departments have approved' }
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_MAP[status] || STATUS_MAP.Pending;
  return (
    <OverlayTrigger placement="top" overlay={<Tooltip>{cfg.tip}</Tooltip>}>
      <span className={`status-badge ${cfg.cls}`}>
        <i className={`fas ${cfg.icon}`} />
        {cfg.label}
      </span>
    </OverlayTrigger>
  );
}
