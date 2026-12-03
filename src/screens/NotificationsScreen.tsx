import { useMemo, useState } from 'react';
import { ArrowLeft, Bell, BellOff, CheckCheck, UserPlus, Users } from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { AppNotification } from '../types/prodigy';
import { Avatar, Button, EmptyState, SegmentedTabs, StatusPill } from '../components/ui/Primitives';
import './SecondaryScreens.css';

export function NotificationsScreen() {
  const {
    notifications,
    unreadCount,
    goBack,
    navigate,
    resolveNotificationAction,
    markAllNotificationsRead,
    markNotificationRead,
  } = useAppState();

  const [filter, setFilter] = useState<'all' | 'action' | 'updates'>('all');

  const filtered = useMemo(() => {
    if (filter === 'action') return notifications.filter((n) => n.actionRequired);
    if (filter === 'updates') return notifications.filter((n) => !n.actionRequired);
    return notifications;
  }, [notifications, filter]);

  const iconForType = (t: AppNotification['type']) => {
    switch (t) {
      case 'connection':
        return <UserPlus size={16} />;
      case 'team_invite':
        return <Users size={16} />;
      default:
        return <Bell size={16} />;
    }
  };

  return (
    <div className="screen-scroll">
      <div className="screen-wrap">
        <header className="sec-header">
          <button
            type="button"
            className="icon-circle-btn pressable"
            aria-label="Go back"
            onClick={goBack}
          >
            <ArrowLeft size={18} />
          </button>

          {unreadCount > 0 && (
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<CheckCheck size={14} />}
              onClick={markAllNotificationsRead}
            >
              Mark all read
            </Button>
          )}
        </header>

        <div>
          <h1 className="t-h1">Notifications</h1>
          <p className="t-small">
            Co-founder requests, team invites & partner alerts
          </p>
        </div>

        <SegmentedTabs
          value={filter}
          onChange={setFilter}
          options={[
            { id: 'all', label: 'All', count: notifications.length },
            {
              id: 'action',
              label: 'Requests',
              count: notifications.filter((n) => n.actionRequired && !n.resolvedState).length,
            },
            { id: 'updates', label: 'Updates' },
          ]}
        />

        <div className="sec-list">
          {filtered.length > 0 ? (
            filtered.map((n) => (
              <article
                key={n.id}
                className={`p-card sec-notif-card ${n.unread ? 'is-unread' : ''}`}
                onClick={() => {
                  markNotificationRead(n.id);
                  if (n.targetRoute && !n.actionRequired) {
                    navigate(n.targetRoute);
                  }
                }}
              >
                <div className="sec-notif-card__top">
                  {n.avatar ? (
                    <Avatar src={n.avatar} name={n.title} size={40} />
                  ) : (
                    <div className="sec-notif-icon">{iconForType(n.type)}</div>
                  )}

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="sec-notif-card__title-row">
                      <strong className="t-card" style={{ fontSize: 14.5 }}>
                        {n.title}
                      </strong>
                      <span className="t-small" style={{ fontSize: 12 }}>
                        {n.time}
                      </span>
                    </div>
                    <p className="t-small" style={{ marginTop: 3 }}>
                      {n.body}
                    </p>
                  </div>
                </div>

                {n.actionRequired && !n.resolvedState && (
                  <div className="sec-notif-actions">
                    <Button
                      size="sm"
                      variant="secondary"
                      fullWidth
                      onClick={(e) => {
                        e.stopPropagation();
                        resolveNotificationAction(n.id, 'declined');
                      }}
                    >
                      Decline
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      fullWidth
                      onClick={(e) => {
                        e.stopPropagation();
                        resolveNotificationAction(n.id, 'accepted');
                      }}
                    >
                      {n.type === 'team_invite' ? 'Join team' : 'Accept'}
                    </Button>
                  </div>
                )}

                {n.resolvedState && (
                  <div style={{ marginTop: 8 }}>
                    <StatusPill
                      label={
                        n.resolvedState === 'accepted'
                          ? n.type === 'team_invite'
                            ? 'Joined workspace'
                            : 'Connected'
                          : 'Declined'
                      }
                      tone={n.resolvedState === 'accepted' ? 'green' : 'neutral'}
                    />
                  </div>
                )}

                {!n.actionRequired && n.targetRoute && (
                  <button
                    type="button"
                    className="sec-notif-link pressable"
                    onClick={(e) => {
                      e.stopPropagation();
                      markNotificationRead(n.id);
                      if (n.targetRoute) navigate(n.targetRoute);
                    }}
                  >
                    Open details
                  </button>
                )}
              </article>
            ))
          ) : (
            <EmptyState
              icon={<BellOff size={20} />}
              title="No notifications in this view"
              body="Connection requests and startup alerts will appear here."
            />
          )}
        </div>
      </div>
    </div>
  );
}
