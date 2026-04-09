'use client';

import { renderMarkdownToHTML } from '../lib/markdown';

interface MarkdownContentProps {
  content: string;
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  const html = renderMarkdownToHTML(content);

  return (
    <div
      className="prose prose-lg max-w-none text-gray-900"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
