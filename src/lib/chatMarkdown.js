import { marked } from 'marked';
import DOMPurify from 'dompurify';

// Model output is untrusted. Keep only the elements needed for Markdown.
export function renderChatMarkdown(text) {
  return DOMPurify.sanitize(marked.parse(text || '', { gfm: true, breaks: true }), {
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'em', 'del', 'a', 'code', 'pre', 'blockquote',
      'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
    ],
    ALLOWED_ATTR: ['href', 'title', 'start'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  });
}
