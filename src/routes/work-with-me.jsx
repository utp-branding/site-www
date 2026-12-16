import {pageMeta} from '../metadata.js';
import links from '../data/links.json';
import work from '../data/work-with-me.json';
import projects from '../data/projects.json';
import Section, {PageIntro} from '../components/Section/Section.jsx';
import MarkCard from '../components/MarkCard/MarkCard.jsx';
export const meta = () => pageMeta('/work-with-me/');
export default function WorkWithMe() {
  return <>
    <PageIntro title={work.title}>
      <p className="work-header__name">{work.name}</p>
      <p className="work-header__place">{work.place}</p>
      <p className="work-header__lede">{work.lede}</p>
      <p className="work-header__contact"><a href={'mailto:' + links.professional}>{links.professional}</a></p>
    </PageIntro>
    <Section title="Roles I'm after" id="roles" className="prose"><p>{work.rolesIntro}</p><ol>{work.roles.map(role => <li key={role}>{role}</li>)}</ol></Section>
    <Section title="Selected work" id="selected-work">
      <ul className="card-grid">{work.selected.map(id => <li key={id}><MarkCard project={projects.find(project => project.id === id)} support={false} /></li>)}</ul>
      <article className="contract-card surface"><h3>{work.contract.name}</h3><p>{work.contract.description}</p></article>
    </Section>
    <Section title="Earlier" id="earlier" className="prose"><p>{work.earlier}</p></Section>
    <Section title="Community" id="community" className="prose"><p>{work.community}<a href="/streams/">{work.communityLink}</a></p></Section>
    <section className="work-contact" aria-labelledby="work-contact"><h2 id="work-contact">Contact</h2><p><a href={'mailto:' + links.professional}>{links.professional}</a></p><p>{work.resume}</p></section>
  </>;
}
