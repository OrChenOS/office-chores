import { Button } from '../common/Button';

interface HeaderProps {
  activeTab: 'calendar' | 'history';
  onTabChange: (tab: 'calendar' | 'history') => void;
  onManageTeam: () => void;
}

export function Header({ activeTab, onTabChange, onManageTeam }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-bold text-gray-900">Office Chores</h1>
          <nav className="flex gap-1">
            <button
              onClick={() => onTabChange('calendar')}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'calendar'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Calendar
            </button>
            <button
              onClick={() => onTabChange('history')}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'history'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              History
            </button>
          </nav>
        </div>
        <Button variant="secondary" size="sm" onClick={onManageTeam}>
          Manage Team
        </Button>
      </div>
    </header>
  );
}
