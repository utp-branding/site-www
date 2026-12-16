import {pageMeta} from '../metadata.js';
import {PageIntro} from '../components/Section/Section.jsx';
export const meta = () => pageMeta('/404.html');
export default function NotFound() {
  return <>
    <PageIntro title="Page not found"><p>That page is not here. Try one of these parts of the station.</p></PageIntro>
    <ul className="prose"><li><a href="/">Home</a></li><li><a href="/projects/">Projects</a></li><li><a href="/voices/">Voices</a></li><li><a href="/work-with-me/">Work with me</a></li></ul>
  </>;
}
