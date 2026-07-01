import { Bot, CheckCircle2, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { aiService } from '../../services/aiService.js';
import { useQueryClient } from '@tanstack/react-query';
import { scoreBg } from '../../utils/formatters.js';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function AIScreeningCard({ application }) {
  const [rescreening, setRescreening] = useState(false);
  const qc = useQueryClient();

  const hasScore = application.aiScore !== null && application.aiScore !== undefined;

  const rescreen = async () => {
    setRescreening(true);
    try {
      await aiService.screenApplication(application._id);
      qc.invalidateQueries({ queryKey: ['application', application._id] });
      toast.success('Re-screening complete');
    } catch { toast.error('AI screening failed'); }
    finally { setRescreening(false); }
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-brand-100 rounded-lg flex items-center justify-center">
            <Bot className="w-4 h-4 text-brand-600" />
          </div>
          <h3 className="font-semibold text-sm text-gray-900">AI Screening</h3>
        </div>
        <button onClick={rescreen} disabled={rescreening}
          className="btn-ghost btn-sm text-xs gap-1 text-gray-500">
          <RefreshCw className={`w-3 h-3 ${rescreening ? 'animate-spin' : ''}`} />
          {rescreening ? 'Screening…' : 'Re-screen'}
        </button>
      </div>

      {!hasScore ? (
        <div className="text-center py-6 text-gray-400">
          <Bot className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-xs">AI screening pending</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Score */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Fit Score</span>
            <span className={`text-lg font-bold px-2.5 py-0.5 rounded-lg ${scoreBg(application.aiScore)}`}>
              {application.aiScore}/100
            </span>
          </div>

          {/* Score bar */}
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${application.aiScore >= 75 ? 'bg-green-500' : application.aiScore >= 50 ? 'bg-yellow-500' : 'bg-red-400'}`}
              style={{ width: `${application.aiScore}%` }}
            />
          </div>

          {/* Summary */}
          {application.aiSummary && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 leading-relaxed italic">"{application.aiSummary}"</p>
            </div>
          )}

          {/* Skills */}
          <div className="grid grid-cols-2 gap-3">
            {application.aiSkillsMatch?.length > 0 && (
              <div>
                <div className="flex items-center gap-1 mb-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                  <span className="text-xs font-medium text-gray-700">Matched</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {application.aiSkillsMatch.map((s) => (
                    <span key={s} className="badge bg-green-50 text-green-700 text-xs">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {application.aiMissingSkills?.length > 0 && (
              <div>
                <div className="flex items-center gap-1 mb-2">
                  <XCircle className="w-3.5 h-3.5 text-red-400" />
                  <span className="text-xs font-medium text-gray-700">Missing</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {application.aiMissingSkills.map((s) => (
                    <span key={s} className="badge bg-red-50 text-red-600 text-xs">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
