import { useState } from 'react';
import { useChoreStore } from '../../store/useChoreStore';
import { useTeamColors } from '../../hooks/useTeamColors';
import { getRRuleText } from '../../utils/recurrence';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Select } from '../common/Select';
import type { CalendarEvent } from '../../types';

interface ChoreDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: CalendarEvent | null;
  onEdit: () => void;
}

export function ChoreDetailModal({ isOpen, onClose, event, onEdit }: ChoreDetailModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [completingAs, setCompletingAs] = useState('');
  const teamMembers = useChoreStore((s) => s.teamMembers);
  const chores = useChoreStore((s) => s.chores);
  const markComplete = useChoreStore((s) => s.markComplete);
  const undoComplete = useChoreStore((s) => s.undoComplete);
  const deleteChore = useChoreStore((s) => s.deleteChore);
  const { getColor } = useTeamColors();

  if (!event) return null;

  const chore = chores.find((c) => c.id === event.choreId);
  const assignee = teamMembers.find((m) => m.id === event.assigneeId);

  const handleComplete = () => {
    const memberId = completingAs || event.assigneeId;
    if (!memberId) return;
    markComplete(event.choreId, event.occurrenceDate, memberId);
    setCompletingAs('');
  };

  const handleUndo = () => {
    if (event.completionId) {
      undoComplete(event.completionId);
    }
  };

  const handleDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    deleteChore(event.choreId);
    setConfirmDelete(false);
    onClose();
  };

  const handleClose = () => {
    setConfirmDelete(false);
    setCompletingAs('');
    onClose();
  };

  const memberOptions = teamMembers.map((m) => ({ value: m.id, label: m.name }));

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={event.title}>
      <div className="space-y-4">
        {event.description && (
          <p className="text-sm text-gray-600">{event.description}</p>
        )}

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-gray-500 w-20">Date:</span>
            <span className="text-gray-900">
              {event.start.toLocaleDateString(undefined, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-500 w-20">Time:</span>
            <span className="text-gray-900">
              {event.start.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
              {' - '}
              {event.end.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-500 w-20">Assignee:</span>
            {assignee ? (
              <Badge color={getColor(assignee.id)}>{assignee.name}</Badge>
            ) : (
              <span className="text-gray-400 italic">Unassigned</span>
            )}
          </div>
          {chore?.isRecurring && chore.rruleString && (
            <div className="flex items-center gap-2">
              <span className="text-gray-500 w-20">Repeats:</span>
              <span className="text-gray-900 capitalize">{getRRuleText(chore.rruleString)}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <span className="text-gray-500 w-20">Status:</span>
            {event.isCompleted ? (
              <span className="inline-flex items-center gap-1 text-green-700">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Completed
              </span>
            ) : (
              <span className="text-amber-600">Pending</span>
            )}
          </div>
        </div>

        <div className="border-t border-gray-200 pt-4 space-y-3">
          {event.isCompleted ? (
            <Button variant="secondary" onClick={handleUndo} className="w-full">
              Undo Completion
            </Button>
          ) : (
            <div className="space-y-2">
              {!event.assigneeId && (
                <Select
                  options={memberOptions}
                  value={completingAs}
                  onChange={(e) => setCompletingAs(e.target.value)}
                  placeholder="Select who completed this..."
                />
              )}
              <Button
                onClick={handleComplete}
                disabled={!event.assigneeId && !completingAs}
                className="w-full"
              >
                Mark as Complete
              </Button>
            </div>
          )}

          <div className="flex gap-2">
            <Button variant="secondary" onClick={onEdit} className="flex-1">
              Edit Chore
            </Button>
            {confirmDelete ? (
              <div className="flex gap-2 flex-1">
                <Button variant="danger" onClick={handleDelete} className="flex-1">
                  Confirm
                </Button>
                <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button variant="danger" onClick={handleDelete} className="flex-1">
                Delete
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
