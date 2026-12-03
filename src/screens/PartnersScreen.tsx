import { useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { PartnerCategory, PartnerItem } from '../types/prodigy';
import { PartnerCard } from '../components/domain/DomainCards';
import { BottomSheet } from '../components/ui/OverlayUI';
import { Button, StatusPill, TextArea } from '../components/ui/Primitives';
import './SecondaryScreens.css';

const PARTNER_CATS: ('All' | PartnerCategory)[] = [
  'All',
  'Technology',
  'Software',
  'Programme',
  'Mentor',
  'Incubator',
];

export function PartnersScreen() {
  const { partners, appliedPartnerIds, goBack, applyToPartner } = useAppState();
  const [cat, setCat] = useState<'All' | PartnerCategory>('All');
  const [activePartner, setActivePartner] = useState<PartnerItem | null>(null);
  const [note, setNote] = useState('');

  const filtered = useMemo(
    () => (cat === 'All' ? partners : partners.filter((p) => p.category === cat)),
    [partners, cat]
  );

  const handleApply = () => {
    if (!activePartner) return;
    applyToPartner(activePartner.id, note);
    setNote('');
    setActivePartner(null);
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
          <StatusPill label={`${appliedPartnerIds.length} active`} tone="accent" />
        </header>

        <div>
          <h1 className="t-h1">Partner programme</h1>
          <p className="t-small">
            Software partners, cloud providers, mentors & fellowships for young teams
          </p>
        </div>

        <div className="h-rail">
          {PARTNER_CATS.map((c) => (
            <button
              key={c}
              type="button"
              className={`disc-pill pressable ${cat === c ? 'is-active' : ''}`}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="sec-list">
          {filtered.map((partner) => (
            <PartnerCard
              key={partner.id}
              partner={partner}
              applied={appliedPartnerIds.includes(partner.id)}
              onSelect={() => setActivePartner(partner)}
            />
          ))}
        </div>
      </div>

      <BottomSheet
        open={Boolean(activePartner)}
        onClose={() => setActivePartner(null)}
        title={activePartner?.name || 'Partner'}
        subtitle={activePartner?.subtitle}
      >
        {activePartner && (
          <div className="sec-sheet-stack">
            <div className="sec-sheet-box">
              <span className="t-label">Partner benefit</span>
              <p className="t-card" style={{ marginTop: 4 }}>
                {activePartner.benefit}
              </p>
              <p className="t-small" style={{ marginTop: 6 }}>
                {activePartner.detail}
              </p>
            </div>

            <div className="sec-kv-row">
              <span className="t-small">Eligibility</span>
              <strong className="t-small" style={{ color: 'var(--ink-primary)', fontWeight: 500 }}>
                {activePartner.eligibility}
              </strong>
            </div>
            <div className="sec-kv-row">
              <span className="t-small">Format</span>
              <strong className="t-small" style={{ color: 'var(--ink-primary)', fontWeight: 500 }}>
                {activePartner.location}
              </strong>
            </div>

            {appliedPartnerIds.includes(activePartner.id) ? (
              <div className="sec-applied-banner">
                <Check size={16} />
                <span>Request submitted · Simulated partner review active</span>
              </div>
            ) : (
              <>
                <TextArea
                  label={
                    activePartner.category === 'Mentor'
                      ? 'Topic for 30-min office hours'
                      : 'Brief startup context'
                  }
                  placeholder="Share what your team is shipping and what support you need..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <Button variant="primary" size="lg" fullWidth onClick={handleApply}>
                  {activePartner.ctaLabel}
                </Button>
              </>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
