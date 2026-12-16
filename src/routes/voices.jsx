import {pageMeta} from '../metadata.js';
import voices from '../data/voices.json';
import links from '../data/links.json';
import {PageIntro} from '../components/Section/Section.jsx';
import VoiceCard from '../components/VoiceCard/VoiceCard.jsx';
export const meta = () => pageMeta('/voices/');
export default function Voices() {
  return <>
    <PageIntro title="Voices"><p>The station broadcasts on two frequencies. Both are facets of the same Committee of Lunatics.</p><a href={links.blog}>Visit the blog</a></PageIntro>
    <section aria-label="The two voices" className="card-grid card-grid--two">{voices.map(voice => <VoiceCard key={voice.id} voice={voice} />)}</section>
  </>;
}
