import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import LoadingSpinner from '../shared/LoadingSpinner.jsx';

/**
 * Reusable analytics metric card.
 * Props:
 *  title        — string
 *  value        — string | number | null
 *  subtitle     — string (shown below value)
 *  change       — number (percentage, positive = up, negative = down)
 *  changePeriod — string e.g. "vs last month"
 *  icon         — Lucide icon component
 *  color        — Tailwind bg class for icon container e.g. "bg-primary-500"
 *  loading      — boolean
 *  onClick      — optional click handler
 */
export default function MetricCard({
  title,
  value,
  subtitle,
  change,
  changePeriod = 'vs last period',
  icon: Icon,
  color = 'bg-gray-400',
  loading = false,
  onClick,
}) {
  const hasChange = change !== undefined && change !== null;
  const isPositive = change > 0;
  const isNeutral = change === 0;

  return (
    <div
      onClick={onClick}
      className={`card p-5 transition-shadow ${onClick ? 'cursor-pointer hover:shadow-md' : ''}`}
    >
      {/* Icon + trend */}
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
          {Icon && <Icon className="w-4 h-4 text-white" />}
        </div>

        {hasChange && !loading && (
          <div className={`flex items-center gap-1 text-xs font-medium px-1.5 py-0.5 rounded-full
            ${isNeutral
              ? 'text-gray-500 bg-gray-100'
              : isPositive
              ? 'text-green-700 bg-green-100'
              : 'text-red-600 bg-red-100'}`}
          >
            {isNeutral
              ? <Minus className="w-3 h-3" />
              : isPositive
              ? <ArrowUpRight className="w-3 h-3" />
              : <ArrowDownRight className="w-3 h-3" />
            }
            {Math.abs(change)}%
          </div>
        )}
      </div>

      {/* Value */}
      {loading ? (
        <div className="space-y-2 mt-1">
          <div className="h-7 w-20 bg-gray-100 rounded-md animate-pulse" />
          <div className="h-3 w-24 bg-gray-100 rounded animate-pulse" />
        </div>
      ) : (
        <>
          <p className="text-2xl font-bold text-gray-900 tracking-tight">
            {value ?? <span className="text-gray-300">—</span>}
          </p>
          <p className="text-sm font-medium text-gray-600 mt-0.5">{title}</p>
          {subtitle && (
            <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>
          )}
          {hasChange && (
            <p className="text-xs text-gray-400 mt-1.5">{changePeriod}</p>
          )}
        </>
      )}
    </div>
  );
}
