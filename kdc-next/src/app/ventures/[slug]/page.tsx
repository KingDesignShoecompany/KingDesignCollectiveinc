import { notFound } from 'next/navigation';
import { CANONICAL_SUBSIDIARIES, getSubsidiary } from '../../../lib/subsidiaries';
import GlassCard from '../../../components/GlassCard';
import PageKpis from '../../../components/PageKpis';

export function generateStaticParams() {
  return CANONICAL_SUBSIDIARIES.map((s) => ({ slug: s.id }));
}

type PageProps = { params: Promise<{ slug: string }> };

export default async function VenturePage({ params }: PageProps) {
  const { slug } = await params;
  const entry = getSubsidiary(slug);
  if (!entry) notFound();

  const kpis = [
    { icon: '◈', value: '07', label: 'Canonical subsidiaries', delta: '+0' },
    { icon: '→', value: '01', label: 'Active route', delta: '+0' },
    { icon: '⏱', value: '24/7', label: 'Workspace availability', delta: '+0' },
    { icon: '✓', value: '00', label: 'Open tasks', delta: '+0' },
  ];

  return (
    <div className="page-frame venture-page">
      <div className="venture-hero">
        <div className="venture-hero-text">
          <div className="venture-kicker">Venture workspace</div>
          <h1 className="venture-title">{entry.name}</h1>
          <div className="venture-sector">{entry.sector}</div>
          <p className="venture-summary">{entry.summary}</p>
        </div>
        <div className="venture-emblem" aria-hidden="true">
          ◈
        </div>
      </div>

      <div className="venture-grid">
        <GlassCard title="Workspace KPIs">
          <PageKpis items={kpis} />
        </GlassCard>

        <GlassCard title="Canonical actions">
          <ul className="venture-actions">
            {entry.actions.map((a) => (
              <li key={a.actionId}>
                <code>{a.actionId}</code>
                <span>{a.label}</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard title="Route">
          <code className="venture-route">{entry.route}</code>
          <p className="venture-meta">
            id: <code>{entry.id}</code>
          </p>
        </GlassCard>
      </div>

      <div className="venture-all">
        <h2>All canonical subsidiaries</h2>
        <ul className="venture-list">
          {CANONICAL_SUBSIDIARIES.map((s) => (
            <li key={s.id} className={s.id === entry.id ? 'is-current' : ''}>
              <code>{s.id}</code>
              <span>{s.name}</span>
              <small>{s.sector}</small>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}