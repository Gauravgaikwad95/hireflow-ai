import { STAGE_COLORS } from '../../utils/constants.js';

export function StageBadge({ stage }) {
  return <span className={`badge ${STAGE_COLORS[stage] || 'badge-gray'}`}>{stage}</span>;
}

export function JobTypeBadge({ type }) {
  const colors = { 'full-time': 'badge-blue', 'part-time': 'badge-yellow', contract: 'badge-purple', internship: 'badge-green' };
  return <span className={`badge ${colors[type] || 'badge-gray'}`}>{type?.replace('-', ' ')}</span>;
}

export function JobModeBadge({ mode }) {
  const colors = { remote: 'badge-green', onsite: 'badge-blue', hybrid: 'badge-purple' };
  return <span className={`badge ${colors[mode] || 'badge-gray'}`}>{mode}</span>;
}

export function StatusBadge({ status }) {
  const colors = { active: 'badge-green', draft: 'badge-gray', paused: 'badge-yellow', closed: 'badge-red' };
  return <span className={`badge ${colors[status] || 'badge-gray'}`}>{status}</span>;
}

export function AiScoreBadge({ score }) {
  if (score === null || score === undefined) return <span className="badge badge-gray">Not screened</span>;
  const color = score >= 75 ? 'badge-green' : score >= 50 ? 'badge-yellow' : 'badge-red';
  return <span className={`badge ${color}`}>AI {score}/100</span>;
}
