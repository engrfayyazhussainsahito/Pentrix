// Prefixes root-relative URLs ("/chapters/") with the site base path so the same
// Markdown works on GitHub Pages project sites (/repo-name/) and at the domain root.
export default function remarkBaseLinks({ base = '/' } = {}) {
  const prefix = base === '/' ? '' : base;
  const fix = (u) =>
    prefix && typeof u === 'string' && u.startsWith('/') && !u.startsWith('//') && !u.startsWith(prefix + '/') && u !== prefix
      ? prefix + u
      : u;
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (['link', 'image', 'definition'].includes(node.type) && node.url) node.url = fix(node.url);
    if (node.type?.startsWith('mdxJsx') && Array.isArray(node.attributes)) {
      for (const a of node.attributes) {
        if (['href', 'src', 'link'].includes(a.name) && typeof a.value === 'string') a.value = fix(a.value);
      }
    }
    if (Array.isArray(node.children)) node.children.forEach(walk);
  };
  return (tree) => walk(tree);
}
