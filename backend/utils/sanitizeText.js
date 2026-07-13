import sanitizeHtml from 'sanitize-html';

export function sanitizeText(input = '') {
  return sanitizeHtml(String(input), { allowedTags: [], allowedAttributes: {} })
    .replace(/\u0000/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
}
