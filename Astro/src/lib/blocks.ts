/**
 * Renders Strapi "blocks" rich text to HTML that matches Webflow's rich-text output,
 * so the existing `.w-richtext` styles apply unchanged.
 */
type Node = {
  type: string;
  text?: string;
  children?: Node[];
  level?: number;
  format?: 'ordered' | 'unordered';
  url?: string;
  image?: { url: string; alternativeText?: string | null };
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function text(node: Node) {
  let out = esc(node.text ?? '').replace(/\n/g, '<br/>');
  if (node.code) out = `<code>${out}</code>`;
  if (node.strikethrough) out = `<s>${out}</s>`;
  if (node.underline) out = `<u>${out}</u>`;
  if (node.italic) out = `<em>${out}</em>`;
  if (node.bold) out = `<strong>${out}</strong>`;
  return out;
}

function render(node: Node): string {
  const inner = () => (node.children ?? []).map(render).join('');
  switch (node.type) {
    case 'text':
      return text(node);
    case 'link':
      return `<a href="${esc(node.url ?? '#')}">${inner()}</a>`;
    case 'paragraph':
      // Webflow keeps empty paragraphs as spacers (a zero-width joiner).
      return `<p>${inner() || '&zwj;'}</p>`;
    case 'heading':
      return `<h${node.level}>${inner()}</h${node.level}>`;
    case 'list': {
      const tag = node.format === 'ordered' ? 'ol' : 'ul';
      return `<${tag} role="list">${inner()}</${tag}>`;
    }
    case 'list-item':
      return `<li>${inner()}</li>`;
    case 'quote':
      return `<blockquote>${inner()}</blockquote>`;
    case 'code':
      return `<pre><code>${esc((node.children ?? []).map((c) => c.text ?? '').join(''))}</code></pre>`;
    case 'image':
      if (!node.image) return '';
      return `<figure class="w-richtext-align-fullwidth w-richtext-figure-type-image"><div><img src="${esc(node.image.url)}" alt="${esc(node.image.alternativeText ?? '')}" loading="lazy"/></div></figure>`;
    default:
      return inner();
  }
}

export const blocksToHtml = (blocks: unknown[]) => (blocks as Node[]).map(render).join('');
