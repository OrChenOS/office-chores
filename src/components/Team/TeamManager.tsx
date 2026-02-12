import { useState } from 'react';
import { useChoreStore } from '../../store/useChoreStore';
import { useTeamColors } from '../../hooks/useTeamColors';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Badge } from '../common/Badge';

interface TeamManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TeamManager({ isOpen, onClose }: TeamManagerProps) {
  const [newName, setNewName] = useState('');
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const teamMembers = useChoreStore((s) => s.teamMembers);
  const addTeamMember = useChoreStore((s) => s.addTeamMember);
  const removeTeamMember = useChoreStore((s) => s.removeTeamMember);
  const chores = useChoreStore((s) => s.chores);
  const { getColor } = useTeamColors();

  const handleAdd = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    addTeamMember(trimmed);
    setNewName('');
  };

  const handleRemove = (id: string) => {
    const assignedChores = chores.filter((c) => c.assigneeId === id);
    if (assignedChores.length > 0 && confirmRemove !== id) {
      setConfirmRemove(id);
      return;
    }
    removeTeamMember(id);
    setConfirmRemove(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-white shadow-xl flex flex-col h-full">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Team Members</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="flex gap-2 mb-6">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Member name"
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              className="flex-1"
            />
            <Button onClick={handleAdd} disabled={!newName.trim()} size="sm">
              Add
            </Button>
          </div>

          {teamMembers.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">
              No team members yet. Add someone to get started.
            </p>
          ) : (
            <ul className="space-y-2">
              {teamMembers.map((member) => (
                <li
                  key={member.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-gray-200"
                >
                  <div className="flex items-center gap-2">
                    <Badge color={getColor(member.id)}>{member.name}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {confirmRemove === member.id ? (
                      <>
                        <span className="text-xs text-red-600">Has assigned chores. Remove?</span>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleRemove(member.id)}
                        >
                          Yes
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmRemove(null)}
                        >
                          No
                        </Button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleRemove(member.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                        title="Remove member"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
