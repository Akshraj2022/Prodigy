import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, CreditCard, Info } from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { CreditCategory, StartupCreditPerk } from '../types/prodigy';
import { CreditCard as CreditPerkCard } from '../components/domain/DomainCards';
import { BottomSheet } from '../components/ui/OverlayUI';
import { Button, StatusPill } from '../components/ui/Primitives';
import './CreditsScreen.css';

const CATEGORIES: ('All' | CreditCategory)[] = [
  'All',
  'Hosting',
  'API',
  'Software',
  'Discounts',
];

export function CreditsScreen() {
  const { credits, creditHistory, goBack, claimCredit, showToast } = useAppState();
  const [cat, setCat] = useState<'All' | CreditCategory>('All');
  const [selectedPerk, setSelectedPerk] = useState<StartupCreditPerk | null>(null);

  const claimedTotal = useMemo(
    () =>
      credits
        .filter((c) => c.status === 'Claimed')
        .reduce((acc, c) => acc + c.amountValue, 0),
    [credits]
  );

  const eligibleTotal = useMemo(
    () => credits.reduce((acc, c) => acc + c.amountValue, 0),
    [credits]
  );

  const filtered = useMemo(
    () => (cat === 'All' ? credits : credits.filter((c) => c.category === cat)),
    [credits, cat]
  );

  const handleCopyCode = (code?: string) => {
    if (!code) return;
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast(`Copied demo code ${code}`, 'info');
  };

  return (
    <div className="screen-scroll">
      <div className="screen-wrap">
        <header className="cred-header">
          <button
            type="button"
            className="icon-circle-btn pressable"
            aria-label="Go back"
            onClick={goBack}
          >
            <ArrowLeft size={18} />
          </button>
          <StatusPill label="Demonstration data" tone="neutral" />
        </header>

        <div>
          <h1 className="t-h1">Startup credits</h1>
          <p className="t-small">
            Mock cloud, API & software allowances for PRODIGY Stage 1 prototype
          </p>
        </div>

        {/* Obsidian Wallet Summary */}
        <section className="p-card p-card--obsidian cred-wallet">
          <div className="cred-wallet__top">
            <span className="cred-wallet__label">
              <CreditCard size={15} style={{ color: 'var(--accent-primary)' }} />
              Activated demo balance
            </span>
            <span className="t-mono cred-wallet__badge">STAGE 1 DEMO</span>
          </div>

          <strong className="tabular cred-wallet__amount">
            ${claimedTotal.toLocaleString()}
          </strong>
          <p className="cred-wallet__sub">
            Total eligible founder pool: ${eligibleTotal.toLocaleString()} across {credits.length}{' '}
            partners
          </p>

          <div className="cred-wallet__meter">
            <div
              className="cred-wallet__meter-fill"
              style={{ width: `${Math.round((claimedTotal / eligibleTotal) * 100)}%` }}
            />
          </div>
        </section>

        <div className="cred-notice">
          <Info size={15} style={{ flexShrink: 0, color: 'var(--ink-secondary)' }} />
          <span>
            Balances, codes, and usage history shown here are simulated demonstration figures.
          </span>
        </div>

        {/* Category Filter Pills */}
        <div className="h-rail">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`disc-pill pressable ${cat === c ? 'is-active' : ''}`}
              onClick={() => setCat(c)}
            >
              {c === 'API' ? 'API credits' : c === 'Hosting' ? 'Hosting credits' : c}
            </button>
          ))}
        </div>

        {/* Eligible Services */}
        <section className="cred-list">
          {filtered.map((perk) => (
            <CreditPerkCard
              key={perk.id}
              perk={perk}
              onAction={() => {
                if (perk.status === 'Available') {
                  claimCredit(perk.id);
                } else {
                  setSelectedPerk(perk);
                }
              }}
            />
          ))}
        </section>

        {/* Credit History */}
        <section className="p-card cred-history-card">
          <div className="cred-history-card__head">
            <h2 className="t-card">Credit history</h2>
            <span className="t-mono t-small">Demo log</span>
          </div>

          <div className="cred-history-list">
            {creditHistory.map((item) => (
              <div key={item.id} className="cred-history-row">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong className="t-card" style={{ fontSize: 14.5 }}>
                    {item.provider}
                  </strong>
                  <p className="t-small">{item.description}</p>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <strong
                    className="t-mono"
                    style={{
                      fontSize: 14,
                      color: item.type === 'grant' ? 'var(--status-green)' : 'var(--ink-primary)',
                    }}
                  >
                    {item.amount}
                  </strong>
                  <span className="t-small" style={{ display: 'block', fontSize: 12 }}>
                    {item.date}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Perk Pass Bottom Sheet */}
      <BottomSheet
        open={Boolean(selectedPerk)}
        onClose={() => setSelectedPerk(null)}
        title={selectedPerk?.provider || 'Credit pass'}
        subtitle="Demonstration perk pass"
      >
        {selectedPerk && (
          <div className="cred-pass-sheet">
            <div className="cred-pass-box">
              <span className="t-label">Activated allowance</span>
              <strong className="t-mono" style={{ fontSize: 28, color: 'var(--ink-primary)' }}>
                {selectedPerk.amountLabel}
              </strong>
              <p className="t-small">{selectedPerk.summary}</p>
            </div>

            <div className="cred-code-box">
              <div>
                <span className="t-label">Demo voucher code</span>
                <strong className="t-mono" style={{ display: 'block', fontSize: 16 }}>
                  {selectedPerk.code}
                </strong>
              </div>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Copy size={14} />}
                onClick={() => handleCopyCode(selectedPerk.code)}
              >
                Copy
              </Button>
            </div>

            <div className="cred-elig-line">
              <Check size={15} style={{ color: 'var(--status-green)' }} />
              <span className="t-small">Eligibility: {selectedPerk.eligibility}</span>
            </div>

            <Button variant="primary" size="lg" fullWidth onClick={() => setSelectedPerk(null)}>
              Done
            </Button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
