import { formatRelative, scoreBg } from '../../utils/formatters.js';
import { StageBadge, AiScoreBadge } from '../shared/Badge.jsx';
import Avatar from '../shared/Avatar.jsx';
import { MessageSquare, Calendar } from 'lucide-react';

export default function CandidateCard({ application, onClick, dragging }) {
  const { applicant, aiScore, currentStage, appliedAt, notes, scheduledInterviews } = application;

  return (
    <div
      onClick={onClick}
      className={`bg-white border rounded-xl p-3.5 cursor-pointer transition-all select-none
        ${dragging ? 'shadow-lg rotate-1 scale-105 border-primary-300' : 'border-gray-200 hover:border-primary-200 hover:shadow-sm'}`}
    >
      <div className="flex items-start gap-2.5 mb-3">
        <Avatar src={applicant?.avatar} name={applicant?.name} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{applicant?.name}</p>
          <p className="text-xs text-gray-500 truncate">{applicant?.email}</p>
        </div>
        {aiScore !== null && aiScore !== undefined && (
          <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${scoreBg(aiScore)}`}>
            {aiScore}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">{formatRelative(appliedAt)}</span>
        <div className="flex items-center gap-2 text-gray-400">
          {notes?.length > 0 && (
            <span className="flex items-center gap-0.5 text-xs"><MessageSquare className="w-3 h-3" />{notes.length}</span>
          )}
          {scheduledInterviews?.length > 0 && (
            <span className="flex items-center gap-0.5 text-xs"><Calendar className="w-3 h-3" />{scheduledInterviews.length}</span>
          )}
        </div>
      </div>
    </div>
  );
}
