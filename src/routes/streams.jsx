import {pageMeta} from '../metadata.js';
import links from '../data/links.json';
import streams from '../data/streams.json';
import Section, {PageIntro} from '../components/Section/Section.jsx';
import StreamPanel from '../components/StreamPanel/StreamPanel.jsx';
export const meta = () => pageMeta('/streams/');
export default function Streams() {
  return <>
    <PageIntro title="Streams"><p>Live work and recorded shows from the station.</p><div className="action-row"><a className="action action--primary" href={links.twitch}>Watch on Twitch</a><a className="action action--secondary" href={links.youtube}>Visit YouTube</a></div></PageIntro>
    <p>{streams.schedule}</p>
    <Section title="The shows" id="shows"><div className="card-grid card-grid--two">{streams.shows.map(show => <StreamPanel key={show.name} show={show} />)}</div></Section>
  </>;
}
