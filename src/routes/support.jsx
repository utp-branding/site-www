import {pageMeta} from '../metadata.js';
import links from '../data/links.json';
import {PageIntro} from '../components/Section/Section.jsx';
export const meta = () => pageMeta('/support/');
export default function Support() {
  return <>
    <PageIntro title="Support"><p>If you'd like to support the work, you can find Uncle Tallest Productions on Ko-fi.</p><p>Support helps keep the tools, writing and shows going.</p><a className="action action--primary" href={links.kofi}>Find us on Ko-fi</a></PageIntro>
    <section className="prose" aria-labelledby="support-contact"><h2 id="support-contact">Support questions</h2><p><a href={'mailto:' + links.support}>{links.support}</a></p></section>
  </>;
}
