import {pageMeta} from '../metadata.js';
import projects from '../data/projects.json';
import {PageIntro} from '../components/Section/Section.jsx';
import MarkCard from '../components/MarkCard/MarkCard.jsx';
export const meta = () => pageMeta('/projects/');
export default function Projects() {
  return <>
    <PageIntro title="Projects"><p>The tools and public work from Uncle Tallest Productions. Each project has its own home, and its own state of readiness.</p></PageIntro>
    <ul className="card-grid">{projects.map(project => <li key={project.id}><MarkCard project={project} headingLevel={2} /></li>)}</ul>
  </>;
}
