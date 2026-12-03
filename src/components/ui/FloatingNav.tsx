import { Home, Compass, Plus, Settings, MessageSquare } from 'lucide-react';
import { NavTab } from '../../types/prodigy';
import './FloatingNav.css';

interface FloatingNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  unreadCount?: number;
}

export function FloatingNav({ activeTab, onSelect, unreadCount = 0 }: FloatingNavProps) {
  const items: { id: NavTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'discover', label: 'Feed', icon: Compass },
    { id: 'create', label: 'Create', icon: Plus },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
  ];

  return (
    <nav className="floating-nav-wrap" aria-label="Primary navigation">
      <div className="floating-nav">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          if (item.id === 'create') {
            return (
              <button
                key={item.id}
                type="button"
                aria-label="Create startup"
                aria-current={isActive ? 'page' : undefined}
                className={`floating-nav__create pressable ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelect('create')}
              >
                <span className="floating-nav__create-pill">
                  <Plus size={19} strokeWidth={2.2} />
                </span>
                <span className="floating-nav__label">Create</span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              className={`floating-nav__item pressable ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelect(item.id)}
            >
              <span className="floating-nav__icon-box">
                {isActive && <span className="floating-nav__active-bg" aria-hidden="true" />}
                <Icon size={19} strokeWidth={isActive ? 2.15 : 1.75} />
                {item.id === 'chat' && unreadCount > 0 && (
                  <span className="floating-nav__badge" aria-hidden="true" />
                )}
              </span>
              <span className="floating-nav__label">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
