import pages from './data/pages.json';
import links from './data/links.json';
export function pageMeta(path) {
  const page = pages[path];
  const title = path === '/' ? page.title : page.title + ' | Uncle Tallest Productions';
  return [
    { title }, { name: 'description', content: page.description },
    { tagName: 'link', rel: 'canonical', href: links.canonical + path },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: page.description },
    { property: 'og:url', content: links.canonical + path },
    { property: 'og:image', content: links.canonical + '/assets/utp-tallest-512.png' },
    { property: 'og:image:width', content: '512' },
    { property: 'og:image:height', content: '512' },
    { property: 'og:image:alt', content: 'Uncle Tallest Productions woven badge' },
    ...(path === '/404.html' ? [{ name: 'robots', content: 'noindex, follow' }] : []),
  ];
}
