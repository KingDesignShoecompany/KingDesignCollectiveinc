import Link from 'next/link';
import GlassCard from '../../components/GlassCard';
import { CANONICAL_SUBSIDIARIES } from '../../lib/subsidiaries';

export default function VenturesIndex() {
  return (
    <div className="page-frame ventures-index">
      <h1>Canonical subsidiaries</h1>
      <p className="venture-lede">
        Seven entities. Seven sectors. Each resolves to a single canonical route.
      </p>
      <div className="ventures-grid">
        {CANONICAL_SUBSIDIARIES.map((s) => (
          <GlassCard key={s.id} title={s.name} meta={s.sector}>
            <Link className="venture-link" href={s.route}>
              Open workspace →
            </Link>
            <p className="venture-summary">{s.summary}</p>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
