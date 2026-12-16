import ThemeMark from '../ThemeMark/ThemeMark.jsx';
import './MarkCard.css';
export default function MarkCard({project, featured = false, support = true, showStatus = true, headingLevel = 3}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return <article className={'mark-card surface' + (featured ? ' mark-card--featured' : '')}>
    <ThemeMark variants={project.mark} width={featured ? 180 : 84} className="mark-card__art" />
    <div className="mark-card__body">
      <Heading className="mark-card__name">{project.name}</Heading>
      <p className="mark-card__tagline">{project.tagline}</p>
      {showStatus && <p className="mark-card__status">{project.status}</p>}
      <p className="mark-card__description">{project.description}</p>
      <div className="mark-card__actions">
        <a href={project.url}>{project.linkLabel}</a>
        {support && project.support && <a href={'mailto:' + project.support}>Project support<span className="sr-only"> for {project.name}</span></a>}
      </div>
    </div>
  </article>;
}
