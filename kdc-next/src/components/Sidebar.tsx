'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '../hooks/useCart';
import { CANONICAL_SUBSIDIARIES, getSubsidiaryRoute } from '../lib/subsidiaries';

const TOOL_PAGES = [
  { href: '/', label: 'Dashboard', ico: '◈' },
  { href: '/travel-index', label: 'Vagary Index', ico: '🌍' },
  { href: '/shoe-brand', label: 'KingDesignShoeCo', ico: '👟' },
  { href: '/kids-channel', label: 'Seven Minute Story Sessions', ico: '📚' },
  { href: '/quantum-wearables', label: 'KingDesignQollective', ico: '⚛️' },
  { href: '/innovation-hub', label: 'BreightColletive', ico: '💡' },
  { href: '/ewaste-recycling', label: 'KDCI reclamation and restoration', ico: '♻️' },
  { href: '/still-alive-arcade', label: 'Still Alive Arcade', ico: '🎰' },
];

export default function Sidebar() {
  const pathname = usePathname() || '';
  const { count } = useCart();

  return (
    <aside className="app-sidebar">
      <div className="brand-row">
        <div className="brand-title">KingDesignCollectiveINC</div>
        <span className="brand-badge">250</span>
        {count > 0 && (
          <Link href="/cart/" className="cart-pill" title={`${count} item${count === 1 ? '' : 's'} in cart`}>
            🛒 {count}
          </Link>
        )}
      </div>

      <div className="nav-section-title">Navigation</div>
      <nav className="nav-list">
        {TOOL_PAGES.map((page) => {
          const active =
            page.href === '/'
              ? pathname === '/' || pathname === ''
              : pathname === page.href || pathname.startsWith(page.href + '/');
          return (
            <Link
              key={page.href}
              href={page.href}
              className={'nav-link' + (active ? ' nav-link-active' : '')}
            >
              <span className="nav-ico">{page.ico}</span>
              {page.label.toUpperCase()}
            </Link>
          );
        })}
      </nav>

      <div className="nav-section-title">Ventures</div>
      <nav className="nav-list">
        {CANONICAL_SUBSIDIARIES.map((s) => (
          <Link
            key={s.id}
            href={getSubsidiaryRoute(s.id)}
            className={
              'nav-link' +
              (pathname === getSubsidiaryRoute(s.id) || pathname.startsWith(getSubsidiaryRoute(s.id) + '/')
                ? ' nav-link-active'
                : '')
            }
          >
            <span className="nav-ico">◈</span>
            {s.name.toUpperCase()}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
