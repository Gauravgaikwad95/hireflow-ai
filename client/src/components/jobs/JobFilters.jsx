import { Search, X, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';

const SKILLS_COMMON = ['react', 'node.js', 'typescript', 'python', 'aws', 'docker', 'figma', 'kubernetes'];

/**
 * Reusable job filter bar.
 * Props:
 *  filters    — { search, type, mode, skills }
 *  onChange   — (newFilters) => void
 *  onSearch   — () => void (called on submit)
 *  loading    — boolean
 */
export default function JobFilters({ filters = {}, onChange, onSearch, loading }) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const set = (key, value) => onChange({ ...filters, [key]: value || undefined });

  const clearAll = () =>
    onChange({ search: '', type: undefined, mode: undefined, skills: undefined });

  const activeCount = [filters.type, filters.mode, filters.skills].filter(Boolean).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch?.();
  };

  return (
    <div className="card p-4 space-y-3">
      <form onSubmit={handleSubmit}>
        {/* Primary row */}
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-52">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              className="input pl-9 h-9 text-sm"
              placeholder="Search job title, skills…"
              value={filters.search || ''}
              onChange={(e) => set('search', e.target.value)}
            />
            {filters.search && (
              <button type="button" onClick={() => set('search', '')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Type */}
          <select className="input h-9 w-auto text-sm" value={filters.type || ''}
            onChange={(e) => set('type', e.target.value)}>
            <option value="">All types</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>

          {/* Mode */}
          <select className="input h-9 w-auto text-sm" value={filters.mode || ''}
            onChange={(e) => set('mode', e.target.value)}>
            <option value="">All modes</option>
            <option value="remote">Remote</option>
            <option value="onsite">Onsite</option>
            <option value="hybrid">Hybrid</option>
          </select>

          {/* Advanced toggle */}
          <button type="button" onClick={() => setShowAdvanced(!showAdvanced)}
            className={`btn-secondary h-9 px-3 gap-2 text-sm relative ${showAdvanced ? 'ring-2 ring-primary-300' : ''}`}>
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
            {activeCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center">
                {activeCount}
              </span>
            )}
          </button>

          <button type="submit" className="btn-primary h-9" disabled={loading}>
            {loading ? 'Searching…' : 'Search'}
          </button>

          {activeCount > 0 && (
            <button type="button" onClick={clearAll}
              className="text-xs text-gray-500 hover:text-red-500 flex items-center gap-1">
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>
      </form>

      {/* Advanced filters */}
      {showAdvanced && (
        <div className="pt-3 border-t border-gray-100 animate-fade-in">
          <p className="text-xs font-medium text-gray-500 mb-2">Filter by skill</p>
          <div className="flex flex-wrap gap-2">
            {SKILLS_COMMON.map((skill) => {
              const active = filters.skills?.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => {
                    const current = filters.skills?.split(',').filter(Boolean) || [];
                    const updated = active
                      ? current.filter((s) => s !== skill)
                      : [...current, skill];
                    set('skills', updated.length ? updated.join(',') : undefined);
                  }}
                  className={`badge cursor-pointer transition-colors
                    ${active ? 'bg-primary-100 text-primary-700 ring-1 ring-primary-400' : 'badge-gray hover:bg-primary-50 hover:text-primary-700'}`}
                >
                  {skill}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
