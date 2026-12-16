import ThemeMark from '../ThemeMark/ThemeMark.jsx';
import './BrandKitItem.css';
export default function BrandKitItem({kit}) {
  return <article className="brand-kit-item surface">
    <h3>{kit.name}</h3>
    <ThemeMark variants={kit.banner} width={1200} height={630} className="brand-kit-item__banner" alt={kit.name + ' banner'} />
    <p className="brand-kit-item__source">{kit.provenance}</p>
    <div className="brand-kit-item__downloads">
      {['dark','light'].map(theme => <div key={theme}>
        <h4>{theme === 'dark' ? 'Dark background' : 'Light background'}</h4>
        <ul>
          <li><a download href={kit.mark[theme]}>Icon (SVG)<span className="sr-only">, {kit.name}, {theme}</span></a></li>
          <li><a download href={'/assets/' + kit.id + '-icon-small-' + theme + '.svg'}>Small icon (SVG)<span className="sr-only">, {kit.name}, {theme}</span></a></li>
          <li><a download href={kit.banner[theme]}>Banner (PNG)<span className="sr-only">, {kit.name}, {theme}</span></a></li>
        </ul>
      </div>)}
    </div>
  </article>;
}
