import {
  Check,
  MapPin,
  UserPlus,
  ArrowUpRight,
} from 'lucide-react';
import {
  Founder,
  PartnerItem,
  Startup,
  StartupCreditPerk,
} from '../../types/prodigy';
import { Avatar, Button, SkillTag, StatusPill } from '../ui/Primitives';
import './DomainCards.css';

/* ------------------------------------------------ Founder Card */
export function FounderCard({
  founder,
  isConnected,
  isFollowing,
  onToggleConnect,
  onToggleFollow,
  onOpen,
  compact = false,
}: {
  founder: Founder;
  isConnected: boolean;
  isFollowing: boolean;
  onToggleConnect: () => void;
  onToggleFollow?: () => void;
  onOpen: () => void;
  compact?: boolean;
}) {
  return (
    <article
      role="button"
      tabIndex={0}
      className={`p-card p-card--interactive d-founder-card ${compact ? 'd-founder-card--compact' : ''}`}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      <div className="d-founder-card__top">
        <Avatar src={founder.avatar} name={founder.name} size={46} verified={founder.verified} />
        <div className="d-founder-card__meta">
          <div className="d-founder-card__name-row">
            <h3 className="t-card">{founder.name}</h3>
            <span className="t-mono d-match-chip">{compact ? `${founder.matchScore}%` : `${founder.matchScore}% match`}</span>
          </div>
          <p className="t-small" style={{ color: 'var(--ink-secondary)' }}>
            {founder.role} · {founder.age}
          </p>
        </div>
      </div>

      <p className="d-founder-card__headline">{founder.headline}</p>

      <div className="d-tag-row">
        {founder.skills.slice(0, compact ? 2 : 3).map((skill) => (
          <SkillTag key={skill} label={skill} />
        ))}
        {founder.skills.length > (compact ? 2 : 3) && (
          <span className="d-more-count t-mono">
            +{founder.skills.length - (compact ? 2 : 3)}
          </span>
        )}
      </div>

      <div
        className="d-card-footer"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="d-inline-meta">
          <MapPin size={13} />
          <span>{founder.location}</span>
        </span>
        <div className="d-card-footer__btns">
          {!compact && onToggleFollow && (
            <button
              type="button"
              className={`d-mini-btn pressable ${isFollowing ? 'is-active' : ''}`}
              onClick={onToggleFollow}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
          <Button
            size="sm"
            variant={isConnected ? 'secondary' : 'primary'}
            leftIcon={isConnected ? <Check size={14} /> : <UserPlus size={14} />}
            onClick={onToggleConnect}
          >
            {isConnected ? 'Requested' : 'Connect'}
          </Button>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------ Startup Card */
export function StartupCard({
  startup,
  onOpen,
  compact = false,
}: {
  startup: Startup;
  onOpen: () => void;
  compact?: boolean;
}) {
  return (
    <article
      role="button"
      tabIndex={0}
      className={`p-card p-card--interactive d-startup-card ${compact ? 'd-startup-card--compact' : ''}`}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      <div className="d-startup-card__head">
        <div
          className="d-startup-logo"
          style={{ background: startup.logoBg, color: startup.logoInk }}
        >
          {startup.logoUrl ? (
            <img
              src={startup.logoUrl}
              alt={`${startup.name} logo`}
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
            />
          ) : (
            startup.monogram
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="d-startup-card__title-row">
            <h3 className="t-card">{startup.name}</h3>
            <StatusPill
              label={startup.stage}
              tone={startup.stage === 'MVP Live' ? 'green' : startup.stage === 'Pre-seed' ? 'accent' : 'neutral'}
            />
          </div>
          <p className="t-small">{startup.industry} · {startup.location}</p>
        </div>
      </div>

      <p className="d-startup-card__tagline">{startup.tagline}</p>

      <div className="d-startup-card__bottom">
        <div className="d-avatar-stack">
          {startup.members.slice(0, 3).map((m) => (
            <img key={m.founderId} src={m.avatar} alt={m.name} className="d-avatar-stack__img" />
          ))}
          <span className="t-small" style={{ marginLeft: 8 }}>
            {startup.members.length} {startup.members.length === 1 ? 'builder' : 'builders'}
          </span>
        </div>
        {startup.requiredRoles.length > 0 && (
          <span className="d-role-need">
            Hiring: {startup.requiredRoles[0]}
          </span>
        )}
      </div>
    </article>
  );
}

/* ------------------------------------------------ Partner Card */
export function PartnerCard({
  partner,
  applied,
  onSelect,
}: {
  partner: PartnerItem;
  applied: boolean;
  onSelect: () => void;
}) {
  return (
    <article
      role="button"
      tabIndex={0}
      className="p-card p-card--interactive d-partner-card"
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <div className="d-partner-card__head">
        {partner.avatar ? (
          <Avatar src={partner.avatar} name={partner.name} size={46} verified />
        ) : (
          <div className="d-brand-tile">
            {partner.logoFile ? (
              <img src={partner.logoFile} alt={partner.name} className="d-brand-tile__img" />
            ) : (
              <span className="t-mono d-brand-tile__mono">{partner.monogram}</span>
            )}
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="d-partner-card__title-row">
            <h3 className="t-card">{partner.name}</h3>
            <StatusPill label={partner.category} tone={partner.category === 'Mentor' ? 'accent' : 'neutral'} />
          </div>
          <p className="t-small">{partner.subtitle}</p>
        </div>
      </div>

      <p className="d-partner-card__benefit">{partner.benefit}</p>

      <div className="d-card-footer">
        <span className="d-inline-meta">{partner.eligibility}</span>
        <Button
          size="sm"
          variant={applied ? 'secondary' : 'primary'}
          rightIcon={applied ? <Check size={14} /> : <ArrowUpRight size={14} />}
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          {applied ? 'Requested' : partner.ctaLabel}
        </Button>
      </div>
    </article>
  );
}

/* ------------------------------------------------ Credit Card */
export function CreditCard({
  perk,
  onAction,
}: {
  perk: StartupCreditPerk;
  onAction: () => void;
}) {
  const claimed = perk.status === 'Claimed';
  return (
    <article className="p-card d-credit-card">
      <div className="d-credit-card__head">
        <div className="d-brand-tile">
          {perk.logoFile ? (
            <img src={perk.logoFile} alt={perk.provider} className="d-brand-tile__img" />
          ) : (
            <span className="t-mono d-brand-tile__mono">{perk.monogram}</span>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="d-credit-card__top-row">
            <h3 className="t-card">{perk.provider}</h3>
            <span className="tabular d-credit-amount">{perk.amountLabel}</span>
          </div>
          <p className="t-small">{perk.category} · {claimed ? perk.expiresIn : 'Eligible perk'}</p>
        </div>
      </div>

      <p className="d-credit-card__summary">{perk.summary}</p>

      <div className="d-card-footer">
        {claimed && perk.code ? (
          <span className="d-code-pill t-mono">{perk.code}</span>
        ) : (
          <span className="d-inline-meta">{perk.eligibility}</span>
        )}
        <Button
          size="sm"
          variant={claimed ? 'secondary' : 'accent'}
          onClick={onAction}
        >
          {claimed ? 'View pass' : 'Claim credit'}
        </Button>
      </div>
    </article>
  );
}
