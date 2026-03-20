import React from 'react';

const STATUS_MAP = {
  ACTIVE:         { label: 'Active',          className: 'badge-green' },
  PENDING_REVIEW: { label: 'Under Review',    className: 'badge-yellow' },
  SOLD:           { label: 'Sold',            className: 'badge-gray' },
  REJECTED:       { label: 'Rejected',        className: 'badge-red' },
  EXPIRED:        { label: 'Expired',         className: 'badge-gray' },
  PENDING:        { label: 'Pending',         className: 'badge-yellow' },
  RESPONDED:      { label: 'Responded',       className: 'badge-blue' },
  NEGOTIATING:    { label: 'Negotiating',     className: 'badge-blue' },
  ACCEPTED:       { label: 'Accepted',        className: 'badge-green' },
  REJECTED_INQ:   { label: 'Rejected',        className: 'badge-red' },
  CLOSED:         { label: 'Closed',          className: 'badge-gray' },
};

export default function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || { label: status, className: 'badge-gray' };
  return <span className={config.className}>{config.label}</span>;
}
