import { useState } from 'react';
import KanbanColumn from './KanbanColumn.jsx';
import { useMoveStage } from '../../hooks/useApplications.js';
import useAuthStore from '../../store/authStore.js';

export default function KanbanBoard({ applications, stages, onCardClick }) {
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const moveStage = useMoveStage();
  const { user } = useAuthStore();

  const grouped = stages.reduce((acc, stage) => {
    acc[stage] = applications.filter((a) => a.currentStage === stage);
    return acc;
  }, {});

  const handleDragStart = (app) => setDragging(app);
  const handleDragOver = (stage) => setDragOver(stage);

  const handleDrop = (targetStage) => {
    if (!dragging || dragging.currentStage === targetStage) {
      setDragging(null);
      setDragOver(null);
      return;
    }
    const statusMap = {
      Applied: 'applied', Screening: 'screening', Shortlisted: 'shortlisted',
      Interview: 'interview', Offer: 'offer', Hired: 'hired', Rejected: 'rejected',
    };
    moveStage.mutate({ id: dragging._id, stage: targetStage, status: statusMap[targetStage] });
    setDragging(null);
    setDragOver(null);
  };

  return (
    <div className="flex gap-3 overflow-x-auto pb-4">
      {stages.map((stage) => (
        <KanbanColumn
          key={stage}
          stage={stage}
          applications={grouped[stage] || []}
          onCardClick={onCardClick}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          dragOver={dragOver === stage}
        />
      ))}
    </div>
  );
}
