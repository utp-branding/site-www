import links from '../../data/links.json';
import './Footer.css';
export default function Footer() {
  return <footer className="station-footer">
    <div className="station-footer__inner">
      <div className="station-footer__identity">
        <a href="/" aria-label="Uncle Tallest Productions home"><img src="/assets/utp-tallest.svg" width="44" height="44" alt="" /></a>
        <div><strong>Uncle Tallest Productions</strong><address><a href={'mailto:' + links.contact}>{links.contact}</a></address></div>
      </div>
      <nav aria-label="Footer" className="station-footer__links">
        <a href="/support/">Support</a><a href="/brand/">Brand</a><a href="/about/">About</a>
        <a href={links.blog}>Blog</a><a href={links.twitch}>Twitch</a><a href={links.youtube}>YouTube</a>
      </nav>
    </div>
  </footer>;
}
