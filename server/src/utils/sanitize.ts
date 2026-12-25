import sanitizeHtml from 'sanitize-html';

/** The only HTML stored in the database is what the admin editor can produce. */
export const cleanHtml = (html: string) =>
  sanitizeHtml(html, {
    allowedTags: ['p', 'h2', 'h3', 'h4', 'strong', 'em', 's', 'u', 'code', 'pre', 'blockquote', 'ul', 'ol', 'li', 'a', 'br', 'hr'],
    allowedAttributes: { a: ['href', 'target', 'rel'] },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    transformTags: {
      a: (tagName, attribs): sanitizeHtml.Tag => ({ tagName, attribs: /^https?:/.test(attribs.href ?? '') ? { href: attribs.href!, target: '_blank', rel: 'noopener noreferrer' } : ({ href: attribs.href ?? '#' } as Record<string, string>) }),
    },
  });
