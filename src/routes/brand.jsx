import {pageMeta} from '../metadata.js';
import brand from '../data/brand.json';
import projects from '../data/projects.json';
import voices from '../data/voices.json';
import Section, {PageIntro} from '../components/Section/Section.jsx';
import BrandKitItem from '../components/BrandKitItem/BrandKitItem.jsx';
export const meta = () => pageMeta('/brand/');
export default function Brand() {
  const {studio} = brand;
  const kits = brand.kits.map(id => [...projects, ...voices].find(kit => kit.id === id));
  return <>
    <PageIntro title="Brand kit"><p>Station and project identity files in their original artwork and theme variants.</p></PageIntro>
    <Section title="The station" id="station-kit">
      <article className="studio-kit surface">
        <h3>{studio.name}</h3>
        <img className="studio-kit__signature" src={studio.signature} width="2148" height="360" alt="Full Uncle Tallest Productions signature" />
        <p><a href={studio.signature} download>Full signature (PNG)</a></p>
        <div className="studio-kit__badge"><img src={studio.badge} width="80" height="80" alt="Canonical woven badge" /><div><a href={studio.badge} download>Woven badge (SVG)</a><br/><a href={studio.badgePng} download>Woven badge (512 px PNG)</a></div></div>
        <p className="studio-kit__source">{studio.provenance}</p>
      </article>
    </Section>
    <Section title="Projects and voices" id="kits"><div className="card-grid card-grid--two">{kits.map(kit => <BrandKitItem key={kit.id} kit={kit} />)}</div></Section>
    <Section title="Using the marks" id="guidance" className="prose"><ul>{brand.guidance.map(item => <li key={item}>{item}</li>)}</ul></Section>
  </>;
}
