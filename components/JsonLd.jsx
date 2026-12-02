import React from 'react';

/**
 * Safely renders structured Schema.org JSON-LD scripts in Server Components.
 * Escapes '<' characters to prevent inline script injection.
 */
export default function JsonLd({ data }) {
  if (!data) return null;

  const serialized = JSON.stringify(data).replace(/</g, '\\u003c');

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  );
}
