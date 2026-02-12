import { useState, useCallback } from 'react';
import type { SlotInfo } from 'react-big-calendar';
import './App.css';
import { Header } from './components/Layout/Header';
import { CalendarView } from './components/Calendar/CalendarView';
import { CompletionHistory } from './components/History/CompletionHistory';
import { TeamManager } from './components/Team/TeamManager';
import { ChoreFormModal } from './components/Chores/ChoreFormModal';
import { ChoreDetailModal } from './components/Chores/ChoreDetailModal';
import { useChoreStore } from './store/useChoreStore';
import type { CalendarEvent, Chore } from './types';

type Tab = 'calendar' | 'history';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('calendar');
  const [teamManagerOpen, setTeamManagerOpen] = useState(false);
  const [choreFormOpen, setChoreFormOpen] = useState(false);
  const [choreDetailOpen, setChoreDetailOpen] = useState(false);
  const [selectedSlotDate, setSelectedSlotDate] = useState<Date | undefined>();
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [editChore, setEditChore] = useState<Chore | null>(null);

  const chores = useChoreStore((s) => s.chores);

  const handleSelectSlot = useCallback((slotInfo: SlotInfo) => {
    setSelectedSlotDate(slotInfo.start);
    setEditChore(null);
    setChoreFormOpen(true);
  }, []);

  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setChoreDetailOpen(true);
  }, []);

  const handleEditFromDetail = useCallback(() => {
    if (!selectedEvent) return;
    const chore = chores.find((c) => c.id === selectedEvent.choreId);
    if (chore) {
      setEditChore(chore);
      setChoreDetailOpen(false);
      setChoreFormOpen(true);
    }
  }, [selectedEvent, chores]);

  const handleCloseForm = useCallback(() => {
    setChoreFormOpen(false);
    setEditChore(null);
    setSelectedSlotDate(undefined);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setChoreDetailOpen(false);
    setSelectedEvent(null);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onManageTeam={() => setTeamManagerOpen(true)}
      />

      <main className="flex-1 overflow-hidden p-4">
        {activeTab === 'calendar' ? (
          <CalendarView
            onSelectSlot={handleSelectSlot}
            onSelectEvent={handleSelectEvent}
          />
        ) : (
          <CompletionHistory />
        )}
      </main>

      <TeamManager
        isOpen={teamManagerOpen}
        onClose={() => setTeamManagerOpen(false)}
      />

      <ChoreFormModal
        isOpen={choreFormOpen}
        onClose={handleCloseForm}
        initialDate={selectedSlotDate}
        editChore={editChore}
      />

      <ChoreDetailModal
        isOpen={choreDetailOpen}
        onClose={handleCloseDetail}
        event={selectedEvent}
        onEdit={handleEditFromDetail}
      />
    </div>
  );
}

export default App;
