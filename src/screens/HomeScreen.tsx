import { ArrowUpRight, Bell, CreditCard } from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { FounderCard } from '../components/domain/DomainCards';
import { Avatar, ProdigyLogo, SectionHeader } from '../components/ui/Primitives';
import './HomeScreen.css';

export function HomeScreen() {
  const {
    currentUser,
    founders,
    startups,
    credits,
    unreadCount,
    connectedIds,
    followingIds,
    navigate,
    toggleConnect,
    toggleFollow,
  } = useAppState();

  const recommendedFounders = founders.filter((f) => f.id !== currentUser.id).slice(0, 4);
  const activeWorkspace = startups.find((s) => s.isUserMember) || startups[0];

  const claimedCreditsTotal = credits
    .filter((c) => c.status === 'Claimed')
    .reduce((acc, c) => acc + c.amountValue, 0);
  const availableCreditsTotal = credits.reduce((acc, c) => acc + c.amountValue, 0);

  return (
    <div className="screen-scroll">
      <div className="screen-wrap">
        {/* Bespoke content header — NO top navigation bar, standalone upscaled PRODIGY logo */}
        <header className="screen-header">
          <div>
            <ProdigyLogo size={76} />
            <h1 className="t-h1" style={{ marginTop: 14 }}>
              Good evening, {currentUser.name.split(' ')[0]}
            </h1>
          </div>

          <div className="screen-header__actions">
            <button
              type="button"
              className="icon-circle-btn pressable"
              aria-label={`Notifications (${unreadCount} unread)`}
              onClick={() => navigate({ name: 'notifications' })}
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className="icon-circle-btn__dot" />}
            </button>
            <button
              type="button"
              className="pressable"
              aria-label="Open founder profile"
              onClick={() => navigate({ name: 'profile' })}
            >
              <Avatar src={currentUser.avatar} name={currentUser.name} size={42} verified />
            </button>
          </div>
        </header>

        {/* Startup Credits Overview — Selective dark surface */}
        <section
          role="button"
          tabIndex={0}
          className="p-card p-card--obsidian p-card--interactive home-credits-card"
          onClick={() => navigate({ name: 'credits' })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate({ name: 'credits' });
            }
          }}
        >
          <div className="home-credits-card__top">
            <div className="home-credits-card__title">
              <CreditCard size={16} style={{ color: 'var(--accent-primary)' }} />
              <span>Startup credits</span>
            </div>
            <span className="home-demo-pill t-mono">DEMO WALLET</span>
          </div>

          <div className="home-credits-card__balance">
            <div>
              <strong className="tabular home-credits-card__num">
                ${claimedCreditsTotal.toLocaleString()}
              </strong>
              <p className="home-credits-card__sub">
                activated of ${availableCreditsTotal.toLocaleString()} eligible founder perks
              </p>
            </div>
            <span className="home-credits-card__arrow" aria-hidden="true">
              <ArrowUpRight size={18} />
            </span>
          </div>

          <div className="home-credits-card__providers">
            <span>AWS</span>
            <span>OpenAI</span>
            <span>Vercel</span>
            <span>+4 perks</span>
          </div>
        </section>

        {/* Recommended co-founders */}
        <section className="home-section">
          <SectionHeader
            title="Recommended co-founders"
            actionLabel="Browse all"
            onAction={() => navigate({ name: 'discover', subtab: 'people' })}
          />
          <div className="h-rail">
            {recommendedFounders.map((founder) => (
              <FounderCard
                key={founder.id}
                founder={founder}
                compact
                isConnected={connectedIds.includes(founder.id)}
                isFollowing={followingIds.includes(founder.id)}
                onToggleConnect={() => toggleConnect(founder.id, founder.name)}
                onToggleFollow={() => toggleFollow(founder.id, founder.name)}
                onOpen={() => navigate({ name: 'founder', founderId: founder.id })}
              />
            ))}
          </div>
        </section>

        {/* Recent team activity */}
        {activeWorkspace && (
          <section className="home-section">
            <SectionHeader
              title="Recent team activity"
              actionLabel={`Open ${activeWorkspace.name}`}
              onAction={() => navigate({ name: 'startup', startupId: activeWorkspace.id })}
            />
            <div className="p-card home-activity-card">
              {activeWorkspace.activityFeed.slice(0, 3).map((item) => (
                <div key={item.id} className="home-activity-row">
                  <img
                    src={item.actorAvatar}
                    alt={item.actorName}
                    className="home-activity-row__avatar"
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p className="t-body" style={{ fontSize: 14 }}>
                      <strong style={{ fontWeight: 500 }}>{item.actorName}</strong>{' '}
                      {item.action}
                    </p>
                    <span className="t-small" style={{ fontSize: 12.5 }}>
                      {item.tag} · {item.timestamp}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
