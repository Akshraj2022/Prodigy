import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  MapPin,
  Plus,
  UserPlus,
} from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { BottomSheet } from '../components/ui/OverlayUI';
import { Avatar, Button, Input, SkillTag, StatusPill } from '../components/ui/Primitives';
import './FounderProfileScreen.css';

export function FounderProfileScreen({ founderId }: { founderId: string }) {
  const {
    founders,
    startups,
    connectedIds,
    followingIds,
    goBack,
    navigate,
    toggleConnect,
    toggleFollow,
    inviteMemberToStartup,
    showToast,
  } = useAppState();

  const founder = founders.find((f) => f.id === founderId) || founders[0];
  const isConnected = connectedIds.includes(founder.id);
  const isFollowing = followingIds.includes(founder.id);

  const userStartups = startups.filter((s) => s.isUserMember);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedStartupId, setSelectedStartupId] = useState(userStartups[0]?.id || startups[0].id);
  const [inviteRole, setInviteRole] = useState(`Co-founder · ${founder.role}`);

  const founderStartups = startups.filter((s) =>
    s.members.some((m) => m.founderId === founder.id)
  );

  const handleCopyPortfolio = (handle: string) => {
    navigator.clipboard?.writeText(handle).catch(() => {});
    showToast(`Copied ${handle}`, 'info');
  };

  const handleSendInvite = () => {
    inviteMemberToStartup(selectedStartupId, founder, inviteRole);
    setInviteOpen(false);
  };

  return (
    <div className="screen-scroll">
      <div className="screen-wrap">
        {/* Content header with back action — NO top nav bar */}
        <header className="fp-header">
          <button
            type="button"
            className="icon-circle-btn pressable"
            aria-label="Go back"
            onClick={goBack}
          >
            <ArrowLeft size={18} />
          </button>

          <div className="fp-header__actions">
            <button
              type="button"
              className={`fp-follow-pill pressable ${isFollowing ? 'is-following' : ''}`}
              onClick={() => toggleFollow(founder.id, founder.name)}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
            <StatusPill label={`${founder.matchScore}% match`} tone="accent" />
          </div>
        </header>

        {/* Dossier Lead Card */}
        <section className="p-card fp-lead-card">
          <div className="fp-lead-card__top">
            <Avatar src={founder.avatar} name={founder.name} size={68} verified={founder.verified} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 className="t-h1">{founder.name}</h1>
              <p className="t-small" style={{ marginTop: 2 }}>
                {founder.role} · Age {founder.age}
              </p>
              <div className="fp-meta-line">
                <span>
                  <MapPin size={13} /> {founder.location}
                </span>
                <span>
                  <Clock size={13} /> {founder.availability}
                </span>
              </div>
            </div>
          </div>

          <p className="fp-headline">{founder.headline}</p>
          <p className="t-small" style={{ color: 'var(--ink-primary)', lineHeight: 1.55 }}>
            {founder.intro}
          </p>

          <div className="fp-cta-row">
            <Button
              variant={isConnected ? 'secondary' : 'primary'}
              fullWidth
              leftIcon={isConnected ? <Check size={16} /> : <UserPlus size={16} />}
              onClick={() => toggleConnect(founder.id, founder.name)}
            >
              {isConnected ? 'Request sent' : 'Connect'}
            </Button>
            {userStartups.length > 0 && (
              <Button
                variant="secondary"
                fullWidth
                leftIcon={<Plus size={16} />}
                onClick={() => setInviteOpen(true)}
              >
                Invite to team
              </Button>
            )}
          </div>
        </section>

        {/* Current Startup Interests */}
        <section className="p-card fp-section-card">
          <span className="t-label">Current startup focus</span>
          <p className="t-body" style={{ fontSize: 14.5 }}>
            {founder.startupInterests}
          </p>
          <div className="fp-looking-box">
            <span className="t-label">Looking for</span>
            <p className="t-small" style={{ color: 'var(--ink-primary)', marginTop: 2 }}>
              {founder.lookingFor}
            </p>
          </div>
        </section>

        {/* Skills & Interests */}
        <section className="p-card fp-section-card">
          <div>
            <h2 className="t-card">Core skills</h2>
            <div className="fp-tag-list" style={{ marginTop: 10 }}>
              {founder.skills.map((s) => (
                <SkillTag key={s} label={s} />
              ))}
            </div>
          </div>
          <div className="fp-divider" />
          <div>
            <h2 className="t-card">Sectors & interests</h2>
            <div className="fp-tag-list" style={{ marginTop: 10 }}>
              {founder.interests.map((i) => (
                <SkillTag key={i} label={i} tone="accent" />
              ))}
            </div>
          </div>
        </section>

        {/* Previous Projects Portfolio */}
        <section className="p-card fp-section-card">
          <div className="fp-row-head">
            <h2 className="t-card">Shipped work</h2>
            <span className="t-mono t-small">{founder.previousProjects.length} projects</span>
          </div>
          <div className="fp-projects-list">
            {founder.previousProjects.map((proj) => (
              <div key={proj.id} className="fp-project-item">
                <div className="fp-project-item__head">
                  <strong className="t-card" style={{ fontSize: 15 }}>
                    {proj.title}
                  </strong>
                  <span className="t-mono t-small">{proj.year}</span>
                </div>
                <span className="t-small" style={{ fontWeight: 500 }}>
                  {proj.role} · {proj.metrics}
                </span>
                <p className="t-small" style={{ marginTop: 4 }}>
                  {proj.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Active Startups */}
        {founderStartups.length > 0 && (
          <section className="p-card fp-section-card">
            <h2 className="t-card">Active venture</h2>
            {founderStartups.map((st) => (
              <button
                key={st.id}
                type="button"
                className="fp-startup-row pressable"
                onClick={() => navigate({ name: 'startup', startupId: st.id })}
              >
                <div
                  className="fp-startup-row__logo"
                  style={{ background: st.logoBg, color: st.logoInk }}
                >
                  {st.logoUrl ? (
                    <img
                      src={st.logoUrl}
                      alt={`${st.name} logo`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
                    />
                  ) : (
                    st.monogram
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                  <strong className="t-card" style={{ fontSize: 15 }}>
                    {st.name}
                  </strong>
                  <p className="t-small">{st.tagline}</p>
                </div>
                <ArrowUpRight size={17} style={{ color: 'var(--ink-muted)' }} />
              </button>
            ))}
          </section>
        )}

        {/* Portfolio Links */}
        <section className="p-card fp-section-card">
          <h2 className="t-card">Portfolio & links</h2>
          <div className="fp-links-list">
            {founder.portfolioLinks.map((link) => (
              <button
                key={link.label}
                type="button"
                className="fp-link-row pressable"
                onClick={() => handleCopyPortfolio(link.handle)}
              >
                <div>
                  <span className="t-label">{link.label}</span>
                  <p className="t-body" style={{ fontSize: 14 }}>
                    {link.handle}
                  </p>
                </div>
                <Copy size={15} style={{ color: 'var(--ink-secondary)' }} />
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Invite to Startup Sheet */}
      <BottomSheet
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title={`Invite ${founder.name}`}
        subtitle="Add directly to a startup workspace"
      >
        <div className="fp-sheet-group">
          <span className="p-field__label">Select startup</span>
          <div className="fp-startup-picker">
            {userStartups.map((st) => (
              <button
                key={st.id}
                type="button"
                className={`fp-pick-row pressable ${selectedStartupId === st.id ? 'is-selected' : ''}`}
                onClick={() => setSelectedStartupId(st.id)}
              >
                <span>{st.name}</span>
                {selectedStartupId === st.id && <Check size={16} />}
              </button>
            ))}
          </div>
        </div>
        <Input
          label="Role title in team"
          value={inviteRole}
          onChange={(e) => setInviteRole(e.target.value)}
        />
        <Button variant="primary" size="lg" fullWidth onClick={handleSendInvite}>
          Send team invitation
        </Button>
      </BottomSheet>
    </div>
  );
}
