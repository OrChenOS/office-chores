import { useMemo } from 'react';
import { useChoreStore } from '../store/useChoreStore';
import { getColorForIndex, getUnassignedColor } from '../utils/colors';

export function useTeamColors() {
  const teamMembers = useChoreStore((s) => s.teamMembers);

  const colorMap = useMemo(() => {
    const map: Record<string, { bg: string; border: string; text: string }> = {};
    teamMembers.forEach((member, index) => {
      map[member.id] = getColorForIndex(index);
    });
    return map;
  }, [teamMembers]);

  const getColor = (assigneeId: string | null) => {
    if (!assigneeId || !colorMap[assigneeId]) return getUnassignedColor();
    return colorMap[assigneeId];
  };

  return { colorMap, getColor };
}
