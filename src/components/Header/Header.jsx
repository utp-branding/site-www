import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import './Header.css';

const navigation = [
  ['Projects','/projects/'], ['Voices','/voices/'], ['Streams','/streams/'],
  ['About','/about/'], ['Work with me','/work-with-me/'],
];

function ThemeToggle() {
  const [theme, setTheme] = useState(null);
  useEffect(() => {
    const root = document.documentElement;
    setTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const change = ({ matches }) => {
      let stored;
      try { stored = localStorage.getItem('ut-theme'); } catch {}
      if (stored === 'light' || stored === 'dark') return;
      const next = matches ? 'light' : 'dark';
      root.dataset.theme = next; root.style.colorScheme = next; setTheme(next);
    };
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  function toggle() {
    const next = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try { localStorage.setItem('ut-theme', next); } catch {}
    setTheme(next);
  }
  const destination = theme === 'light' ? 'dark' : 'light';
  return <button className="station-header__theme" type="button" hidden={theme === null} onClick={toggle}>
    <span className="station-header__theme-icon" aria-hidden="true">{destination === 'light' ? '☀' : '☾'}</span>
    <span>{destination === 'light' ? 'Light theme' : 'Dark theme'}</span>
  </button>;
}

export default function Header() {
  const location = useLocation();
  const path = location.pathname.replace(/\/$/, '') + '/';
  return (
    <header className="station-header">
      <div className="station-header__masthead">
        <a href="/" className="station-header__signature" aria-label="Uncle Tallest Productions home">
          <img src="/assets/utp-oneline.png" width="2148" height="360" alt="Uncle Tallest Productions" fetchPriority="high" />
        </a>
      </div>
      <div className="station-header__nav-frame">
        <nav aria-label="Primary" className="station-header__nav-inner">
          <div className="station-header__nav">
            {navigation.slice(0, -1).map(([label, href]) => <a key={href} href={href} aria-current={path === href ? 'page' : undefined}>{label}</a>)}
          </div>
          <a className="station-header__work" href="/work-with-me/" aria-current={path === '/work-with-me/' ? 'page' : undefined}>Work with me</a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
