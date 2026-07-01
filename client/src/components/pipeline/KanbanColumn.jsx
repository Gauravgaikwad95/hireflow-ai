import CandidateCard from './CandidateCard.jsx';

export default function KanbanColumn({ stage, applications, onCardClick, onDragStart, onDragOver, onDrop, dragOver }) {
  const stageColors = {
    Applied: 'border-gray-300 bg-gray-50',
    Screening: 'border-blue-300 bg-blue-50',
    Shortlisted: 'border-purple-300 bg-purple-50',
    Interview: 'border-yellow-300 bg-yellow-50',
    Offer: 'border-orange-300 bg-orange-50',
    Hired: 'border-green-300 bg-green-50',
    Rejected: 'border-red-300 bg-red-50',
  };

  const dotColors = {
    Applied: 'bg-gray-400', Screening: 'bg-blue-500', Shortlisted: 'bg-purple-500',
    Interview: 'bg-yellow-500', Offer: 'bg-orange-500', Hired: 'bg-green-500', Rejected: 'bg-red-400',
  };

  return (
    <div
      className={`flex flex-col rounded-xl border-2 transition-colors min-w-[260px] w-[260px]
        ${dragOver ? 'border-primary-400 bg-primary-50/50' : stageColors[stage] || 'border-gray-200 bg-gray-50'}`}
      onDragOver={(e) => { e.preventDefault(); onDragOver(stage); }}
      onDrop={() => onDrop(stage)}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-black/5">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${dotColors[stage] || 'bg-gray-400'}`} />
          <span className="text-xs font-semibold text-gray-700">{stage}</span>
        </div>
        <span className="text-xs font-medium text-gray-500 bg-white px-1.5 py-0.5 rounded-full border border-gray-200">
          {applications.length}
        </span>
      </div>

      {/* Cards */}
      <div className="flex-1 p-2 space-y-2 overflow-y-auto min-h-[120px] max-h-[calc(100vh-280px)]">
        {applications.map((app) => (
          <div
            key={app._id}
            draggable
            onDragStart={() => onDragStart(app)}
          >
            <CandidateCard
              application={app}
              onClick={() => onCardClick(app)}
            />
          </div>
        ))}
        {applications.length === 0 && (
          <div className="h-20 flex items-center justify-center">
            <p className="text-xs text-gray-400">Drop candidates here</p>
          </div>
        )}
      </div>
    </div>
  );
}
