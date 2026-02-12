import { useState, useEffect } from 'react';
import { useChoreStore } from '../../store/useChoreStore';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { RecurrenceEditor } from './RecurrenceEditor';
import { buildRRuleString, parseRRuleToForm, DEFAULT_RECURRENCE, type RecurrenceFormState } from '../../utils/recurrence';
import type { Chore } from '../../types';

interface ChoreFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDate?: Date;
  editChore?: Chore | null;
}

export function ChoreFormModal({ isOpen, onClose, initialDate, editChore }: ChoreFormModalProps) {
  const teamMembers = useChoreStore((s) => s.teamMembers);
  const addChore = useChoreStore((s) => s.addChore);
  const updateChore = useChoreStore((s) => s.updateChore);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrence, setRecurrence] = useState<RecurrenceFormState>(DEFAULT_RECURRENCE);

  useEffect(() => {
    if (!isOpen) return;

    if (editChore) {
      setTitle(editChore.title);
      setDescription(editChore.description);
      setAssigneeId(editChore.assigneeId ?? '');
      const start = new Date(editChore.startDate);
      setStartDate(start.toISOString().split('T')[0]);
      setStartTime(start.toTimeString().slice(0, 5));
      const end = new Date(editChore.endDate);
      setEndTime(end.toTimeString().slice(0, 5));
      setIsRecurring(editChore.isRecurring);
      if (editChore.rruleString) {
        setRecurrence(parseRRuleToForm(editChore.rruleString));
      } else {
        setRecurrence(DEFAULT_RECURRENCE);
      }
    } else {
      setTitle('');
      setDescription('');
      setAssigneeId('');
      const date = initialDate ?? new Date();
      setStartDate(date.toISOString().split('T')[0]);
      setStartTime('09:00');
      setEndTime('10:00');
      setIsRecurring(false);
      setRecurrence(DEFAULT_RECURRENCE);
    }
  }, [isOpen, editChore, initialDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${startDate}T${endTime}`);

    const choreData = {
      title: title.trim(),
      description: description.trim(),
      assigneeId: assigneeId || null,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      isRecurring,
      rruleString: isRecurring ? buildRRuleString(recurrence, start) : null,
    };

    if (editChore) {
      updateChore(editChore.id, choreData);
    } else {
      addChore(choreData);
    }

    onClose();
  };

  const memberOptions = teamMembers.map((m) => ({ value: m.id, label: m.name }));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editChore ? 'Edit Chore' : 'New Chore'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="chore-title"
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Clean kitchen"
          required
        />

        <div>
          <label htmlFor="chore-desc" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="chore-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional details..."
            rows={2}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <Select
          id="chore-assignee"
          label="Assignee"
          options={memberOptions}
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
          placeholder="Unassigned"
        />

        <div className="grid grid-cols-3 gap-3">
          <Input
            id="chore-date"
            label="Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
          <Input
            id="chore-start-time"
            label="Start Time"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
          <Input
            id="chore-end-time"
            label="End Time"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>

        <div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Recurring</span>
          </label>
        </div>

        {isRecurring && (
          <RecurrenceEditor
            value={recurrence}
            onChange={setRecurrence}
            startDate={startDate ? new Date(`${startDate}T${startTime}`) : new Date()}
          />
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!title.trim()}>
            {editChore ? 'Save Changes' : 'Create Chore'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
