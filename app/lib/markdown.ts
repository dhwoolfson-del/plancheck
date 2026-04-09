export function renderMarkdownToHTML(content: string): string {
  let html = content;

  // Split content into sections to handle tables separately
  const sections = html.split(/(\|.*\|[\s\S]*?\n\|[\s\S]*?\n((\|.*\|[\s\S]*?\n?)*)?)/);

  html = sections
    .map((section) => {
      // Skip tables
      if (section.includes('|') && section.split('\n').length > 2) {
        return renderTable(section);
      }

      let text = section;

      // Headers - must be on new line at start
      text = text.replace(/^### (.*?)$/gm, '<h3 style="fontSize: 1.25rem; fontWeight: bold; marginTop: 1.5rem; marginBottom: 0.75rem;" class="text-xl font-bold text-gray-900 mt-6 mb-3">$1</h3>');
      text = text.replace(/^## (.*?)$/gm, '<h2 style="fontSize: 1.5rem; fontWeight: bold; marginTop: 2rem; marginBottom: 1rem;" class="text-2xl font-bold text-gray-900 mt-8 mb-4">$1</h2>');
      text = text.replace(/^# (.*?)$/gm, '<h1 style="fontSize: 1.875rem; fontWeight: bold; marginBottom: 1rem;" class="text-3xl font-bold text-gray-900 mb-4">$1</h1>');

      // Bold
      text = text.replace(/\*\*(.*?)\*\*/g, '<strong style="fontWeight: bold;" class="font-bold">$1</strong>');

      // Italics
      text = text.replace(/\*(.*?)\*/g, '<em style="fontStyle: italic;" class="italic">$1</em>');

      // Links
      text = text.replace(
        /\[(.*?)\]\((.*?)\)/g,
        '<a href="$2" style="color: #2D6A4F; textDecoration: underline;" class="text-green-700 hover:underline">$1</a>'
      );

      // Blockquotes
      text = text.replace(
        /^> (.*?)$/gm,
        '<blockquote style="borderLeft: 4px solid #2D6A4F; paddingLeft: 1rem; fontStyle: italic; color: #374151; marginTop: 1rem; marginBottom: 1rem;" class="border-l-4 border-green-700 pl-4 italic text-gray-700 my-4">$1</blockquote>'
      );

      // Unordered lists
      text = text.replace(/^\- (.*?)$/gm, '<li style="marginLeft: 1.5rem; marginBottom: 0.25rem;" class="ml-6 mb-1">$1</li>');

      // Paragraphs - don't wrap if already HTML
      text = text
        .split('\n\n')
        .map((para) => {
          const trimmed = para.trim();
          if (
            trimmed.startsWith('<') ||
            trimmed.startsWith('|') ||
            trimmed === ''
          ) {
            return trimmed;
          }
          return `<p style="color: #374151; lineHeight: 1.625; marginBottom: 1rem;" class="text-gray-700 leading-relaxed mb-4">${trimmed}</p>`;
        })
        .join('\n');

      return text;
    })
    .join('');

  return html;
}

function renderTable(content: string): string {
  const lines = content
    .trim()
    .split('\n')
    .filter((line) => line.trim());

  if (lines.length < 3) return content;

  const headers = lines[0]
    .split('|')
    .filter((h) => h.trim())
    .map((h) => h.trim());

  const rows = lines
    .slice(2)
    .map((line) =>
      line
        .split('|')
        .filter((h) => h.trim())
        .map((h) => h.trim())
    )
    .filter((row) => row.length > 0);

  let html = '<table style="width: 100%; borderCollapse: collapse; borderSpacing: 0; marginTop: 1.5rem; marginBottom: 1.5rem; border: 1px solid #e5e7eb;" class="w-full border-collapse border border-gray-300 my-6">';

  html += '<thead><tr style="backgroundColor: #f0fdf4;">';
  headers.forEach((header) => {
    html += `<th style="border: 1px solid #e5e7eb; padding: 0.5rem 1rem; textAlign: left; fontWeight: 600;" class="border border-gray-300 px-4 py-2 text-left font-semibold">${header}</th>`;
  });
  html += '</tr></thead>';

  html += '<tbody>';
  rows.forEach((row) => {
    html += '<tr>';
    row.forEach((cell) => {
      html += `<td style="border: 1px solid #e5e7eb; padding: 0.5rem 1rem;" class="border border-gray-300 px-4 py-2">${cell}</td>`;
    });
    html += '</tr>';
  });
  html += '</tbody>';

  html += '</table>';

  return html;
}
