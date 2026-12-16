import { pageMeta } from '../metadata.js';
import home from '../data/home.json';
import projects from '../data/projects.json';
import Section from '../components/Section/Section.jsx';
import MarkCard from '../components/MarkCard/MarkCard.jsx';
export const meta = () => pageMeta('/');
export default function Home() {
  const featured = projects.find(project => project.id === home.featured);
  const selected = home.selected.map(id => projects.find(project => project.id === id));
  return <>
    <div className="hero">
      <h1 className="sr-only">Uncle Tallest Productions</h1>
      <p className="hero__lede">{home.introduction}</p>
      <p className="hero__purpose">{home.purpose}</p>
      <div className="action-row">
        <a className="action action--primary" href="/projects/">Explore projects</a>
        <a className="action action--secondary" href="/work-with-me/">Work with me</a>
      </div>
    </div>
    <Section title="Featured project" id="featured">
      <MarkCard project={featured} featured support={false} />
    </Section>
    <Section title="More of the work" id="selected" action={<a href="/projects/">All projects</a>}>
      <ul className="card-grid">{selected.map(project => <li key={project.id}><MarkCard project={project} support={false} /></li>)}</ul>
    </Section>
    <Section title="Around the station" id="station">
      <div className="card-grid">{home.entries.map(entry => <article className="entry-card" key={entry.url}><h3>{entry.name}</h3><p>{entry.description}</p><a href={entry.url}>{entry.label}</a></article>)}</div>
    </Section>
  </>;
}
