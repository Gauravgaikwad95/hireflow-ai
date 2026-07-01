import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, X, FileText, Linkedin, Globe, Calendar, MessageSquare, CheckCircle } from 'lucide-react';
import { useMyJobs } from '../../hooks/useJobs.js';
import { useJobApplications, useAddNote } from '../../hooks/useApplications.js';
import useAuthStore from '../../store/authStore.js';
import KanbanBoard from '../../components/pipeline/KanbanBoard.jsx';
import AIScreeningCard from '../../components/ai/AIScreeningCard.jsx';
import AIChat from '../../components/ai/AIChat.jsx';
import Avatar from '../../components/shared/Avatar.jsx';
import { StageBadge, AiScoreBadge } from '../../components/shared/Badge.jsx';
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx';
import { formatDate, formatRelative } from '../../utils/formatters.js';
import toast from 'react-hot-toast';

const DEFAULT_STAGES = ['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offer', 'Hired'];

function CandidateDrawer({ application, onClose }) {
  const [noteText, setNoteText] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const addNote = useAddNote();
  const { applicant } = application;

  const submitNote = () => {
    if (!noteText.trim()) return;
    addNote.mutate({ id: application._id, content: noteText }, {
      onSuccess: () => { setNoteText(''); toast.success('Note added'); }
    });
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'ai', label: 'AI Analysis' },
    { id: 'notes', label: `Notes (${application.notes?.length || 0})` },
    { id: 'chat', label: 'AI Chat' },
  ];

  return (
    <div className="fixed inset-0 z-40 flex">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-lg bg-white h-full flex flex-col shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center gap-3 p-5 border-b border-gray-100">
          <Avatar src={applicant?.avatar} name={applicant?.name} size="md" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900">{applicant?.name}</p>
            <p className="text-sm text-gray-500 truncate">{applicant?.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <StageBadge stage={application.currentStage} />
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick links */}
        <div className="flex items-center gap-2 px-5 py-2.5 border-b border-gray-100 bg-gray-50">
          {application.resume?.url && (
            <a href={application.resume.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-primary-600 hover:underline">
              <FileText className="w-3.5 h-3.5" /> Resume
            </a>
          )}
          {application.linkedinUrl && (
            <a href={application.linkedinUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
              <Linkedin className="w-3.5 h-3.5" /> LinkedIn
            </a>
          )}
          {application.portfolioUrl && (
            <a href={application.portfolioUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-gray-600 hover:underline">
              <Globe className="w-3.5 h-3.5" /> Portfolio
            </a>
          )}
          <AiScoreBadge score={application.aiScore} />
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`flex-1 py-2.5 text-xs font-medium transition-colors border-b-2 ${activeTab === t.id ? 'border-primary-500 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Applied</p>
                <p className="text-sm text-gray-700">{formatDate(application.appliedAt)}</p>
              </div>
              {application.coverLetter && (
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Cover Letter</p>
                  <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 rounded-lg p-3">{application.coverLetter}</p>
                </div>
              )}
              {application.timeline?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">Timeline</p>
                  <div className="space-y-2">
                    {application.timeline.map((t, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <div className="w-5 h-5 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <CheckCircle className="w-3 h-3 text-primary-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">Moved to <span className="text-primary-700">{t.stage}</span></p>
                          <p className="text-xs text-gray-400">{formatRelative(t.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {application.scheduledInterviews?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">Interviews</p>
                  {application.scheduledInterviews.map((iv, i) => (
                    <div key={i} className="flex items-center gap-2.5 p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                      <Calendar className="w-4 h-4 text-yellow-600 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">{iv.type} Interview</p>
                        <p className="text-xs text-gray-500">{formatDate(iv.scheduledAt)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'ai' && <AIScreeningCard application={application} />}

          {activeTab === 'notes' && (
            <div className="space-y-4">
              <div className="space-y-3">
                {application.notes?.length ? application.notes.map((note, i) => (
                  <div key={i} className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Avatar src={note.author?.avatar} name={note.author?.name} size="xs" />
                      <span className="text-xs font-medium text-gray-700">{note.author?.name}</span>
                      <span className="text-xs text-gray-400 ml-auto">{formatRelative(note.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-600">{note.content}</p>
                  </div>
                )) : <p className="text-sm text-gray-400 text-center py-4">No notes yet</p>}
              </div>
              <div className="border-t border-gray-100 pt-4">
                <textarea className="input resize-none text-sm" rows={3} placeholder="Add a private note…"
                  value={noteText} onChange={(e) => setNoteText(e.target.value)} />
                <button onClick={submitNote} disabled={!noteText.trim() || addNote.isPending}
                  className="btn-primary btn-sm mt-2 w-full justify-center">
                  <MessageSquare className="w-3.5 h-3.5" /> Add Note
                </button>
              </div>
            </div>
          )}

          {activeTab === 'chat' && (
            <AIChat applicationId={application._id} candidateName={applicant?.name} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function Pipeline() {
  const { user } = useAuthStore();
  const { data: jobs, isLoading: jobsLoading } = useMyJobs();
  const [selectedJobId, setSelectedJobId] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  const stages = user?.company?.pipelineStages || DEFAULT_STAGES;
  const { data: appData, isLoading: appsLoading } = useJobApplications(selectedJobId || null);
  const applications = appData?.applications || [];

  return (
    <div className="flex flex-col h-full space-y-4 animate-fade-in" style={{ minHeight: 'calc(100vh - 88px)' }}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Hiring Pipeline</h1>
          <p className="text-sm text-gray-500 mt-1">{applications.length} candidates in pipeline</p>
        </div>

        {/* Job selector */}
        <div className="relative">
          <select
            className="input pr-8 appearance-none min-w-56"
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
          >
            <option value="">Select a job…</option>
            {jobs?.map((job) => (
              <option key={job._id} value={job._id}>{job.title}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Board */}
      {!selectedJobId ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-gray-400">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <ChevronDown className="w-8 h-8" />
            </div>
            <p className="text-sm font-medium text-gray-600">Select a job to view its pipeline</p>
            <p className="text-xs text-gray-400 mt-1">Drag and drop candidates between stages</p>
          </div>
        </div>
      ) : appsLoading ? (
        <div className="flex-1 flex items-center justify-center"><LoadingSpinner size="lg" /></div>
      ) : (
        <KanbanBoard
          applications={applications}
          stages={stages}
          onCardClick={setSelectedApp}
        />
      )}

      {/* Candidate Drawer */}
      {selectedApp && <CandidateDrawer application={selectedApp} onClose={() => setSelectedApp(null)} />}
    </div>
  );
}
