import { useState, useMemo } from 'react';
import { useChoreStore } from '../../store/useChoreStore';
import { useTeamColors } from '../../hooks/useTeamColors';
import { Badge } from '../common/Badge';
import { Select } from '../common/Select';

export function CompletionHistory() {
  const [filterMember, setFilterMember] = useState('');
  const [filterChore, setFilterChore] = useState('');
  const completions = useChoreStore((s) => s.completions);
  const chores = useChoreStore((s) => s.chores);
  const teamMembers = useChoreStore((s) => s.teamMembers);
  const { getColor } = useTeamColors();

  const filtered = useMemo(() => {
    let result = [...completions].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
    if (filterMember) {
      result = result.filter((c) => c.completedBy === filterMember);
    }
    if (filterChore) {
      result = result.filter((c) => c.choreId === filterChore);
    }
    return result;
  }, [completions, filterMember, filterChore]);

  const memberOptions = teamMembers.map((m) => ({ value: m.id, label: m.name }));
  const choreOptions = chores.map((c) => ({ value: c.id, label: c.title }));

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Completion History</h2>

      <div className="flex gap-3 mb-6">
        <div className="w-48">
          <Select
            options={memberOptions}
            value={filterMember}
            onChange={(e) => setFilterMember(e.target.value)}
            placeholder="All members"
          />
        </div>
        <div className="w-48">
          <Select
            options={choreOptions}
            value={filterChore}
            onChange={(e) => setFilterChore(e.target.value)}
            placeholder="All chores"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-sm">No completions yet</p>
          <p className="text-xs text-gray-400 mt-1">Complete chores from the calendar to see them here</p>
        </div>
      ) : (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Chore</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Completed By</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Occurrence</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Completed At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((completion) => {
                const chore = chores.find((c) => c.id === completion.choreId);
                const member = teamMembers.find((m) => m.id === completion.completedBy);
                return (
                  <tr key={completion.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900">
                      {chore?.title ?? <span className="italic text-gray-400">Deleted chore</span>}
                    </td>
                    <td className="px-4 py-3">
                      {member ? (
                        <Badge color={getColor(member.id)}>{member.name}</Badge>
                      ) : (
                        <span className="text-gray-400 italic">Unknown</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(completion.occurrenceDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(completion.completedAt).toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
