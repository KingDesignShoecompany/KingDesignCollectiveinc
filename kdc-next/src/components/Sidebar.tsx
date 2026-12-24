'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '../hooks/useCart';
import { CANONICAL_SUBSIDIARIES, getSubsidiaryRoute } from '../lib/subsidiaries';

const TOOL_PAGES = [
  { href: '/', label: 'Dashboard', ico: '◈' },
  { href: '/gaming/', label: 'KDCI Gaming', ico: '🎮' },
  { href: '/tma/', label: 'PTA Business Suite', ico: '🩺' },
];

const norm = (p: string) => p.replace(/\/+$/, '') || '/';

export default function Sidebar() {
  const pathname = norm(usePathname() || '');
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
          const href = norm(page.href);
          const active =
            href === '/'
              ? pathname === '/'
              : pathname === href || pathname.startsWith(href + '/');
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
