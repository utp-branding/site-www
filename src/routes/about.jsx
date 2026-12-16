import {pageMeta} from '../metadata.js';
import links from '../data/links.json';
import {PageIntro} from '../components/Section/Section.jsx';
export const meta = () => pageMeta('/about/');
export default function About() {
  return <>
    <PageIntro title="About"><p>Uncle Tallest Productions · Austin, TX · Broadcasting since 2009</p></PageIntro>
    <div className="prose">
      <section className="section" aria-labelledby="studio"><h2 id="studio">The studio</h2><p>Uncle Tallest Productions is the home of Jerry Jackson's software, writing and shows. The work is about making the complicated bits understandable, whether that means building the missing tool or explaining the one that's already there.</p></section>
      <section className="section" aria-labelledby="tinkerer"><h2 id="tinkerer">The Tinkerer</h2><p>Jerry, aka Uncle Tallest, has been tinkering since before the personal computer. These days he uses Linux and builds the tools he needs when they don't yet exist.</p></section>
      <section className="section" aria-labelledby="committee"><h2 id="committee">The Committee of Lunatics</h2><p>The Committee is the collection of facets that makes a person who they are. On this station two of those facets have their own frequencies: Uncle Tallest's Weird Wisdom and Pliny, the Moderately Informed, on Off the Rails.</p><p>Both are Jerry. Both are parts of the whole.</p><p><a href="/voices/">Meet the voices</a> or <a href={links.blog + 'about/'}>read the longer telling on the blog</a>.</p></section>
      <section className="section" aria-labelledby="contact"><h2 id="contact">Contact</h2><p><a href={'mailto:' + links.contact}>{links.contact}</a></p></section>
    </div>
  </>;
}
