import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import type { Chore, TeamMember, ChoreCompletion } from '../types';

interface ChoreStore {
  chores: Chore[];
  teamMembers: TeamMember[];
  completions: ChoreCompletion[];

  // Team member actions
  addTeamMember: (name: string) => void;
  removeTeamMember: (id: string) => void;
  updateTeamMember: (id: string, name: string) => void;

  // Chore actions
  addChore: (chore: Omit<Chore, 'id'>) => void;
  updateChore: (id: string, updates: Partial<Omit<Chore, 'id'>>) => void;
  deleteChore: (id: string) => void;

  // Completion actions
  markComplete: (choreId: string, occurrenceDate: string, completedBy: string) => void;
  undoComplete: (completionId: string) => void;
}

export const useChoreStore = create<ChoreStore>()(
  persist(
    (set) => ({
      chores: [],
      teamMembers: [],
      completions: [],

      addTeamMember: (name) =>
        set((state) => ({
          teamMembers: [...state.teamMembers, { id: nanoid(), name }],
        })),

      removeTeamMember: (id) =>
        set((state) => ({
          teamMembers: state.teamMembers.filter((m) => m.id !== id),
          // Unassign chores from removed member
          chores: state.chores.map((c) =>
            c.assigneeId === id ? { ...c, assigneeId: null } : c
          ),
        })),

      updateTeamMember: (id, name) =>
        set((state) => ({
          teamMembers: state.teamMembers.map((m) =>
            m.id === id ? { ...m, name } : m
          ),
        })),

      addChore: (chore) =>
        set((state) => ({
          chores: [...state.chores, { ...chore, id: nanoid() }],
        })),

      updateChore: (id, updates) =>
        set((state) => ({
          chores: state.chores.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),

      deleteChore: (id) =>
        set((state) => ({
          chores: state.chores.filter((c) => c.id !== id),
          completions: state.completions.filter((c) => c.choreId !== id),
        })),

      markComplete: (choreId, occurrenceDate, completedBy) =>
        set((state) => ({
          completions: [
            ...state.completions,
            {
              id: nanoid(),
              choreId,
              occurrenceDate,
              completedBy,
              completedAt: new Date().toISOString(),
            },
          ],
        })),

      undoComplete: (completionId) =>
        set((state) => ({
          completions: state.completions.filter((c) => c.id !== completionId),
        })),
    }),
    {
      name: 'chore-manager-storage',
    }
  )
);
