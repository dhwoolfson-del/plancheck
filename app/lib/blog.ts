import fs from 'fs';
import path from 'path';

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  heroImage?: string;
  content: string;
}

const blogDir = path.join(process.cwd(), 'content', 'blog');

function parseFrontmatter(content: string): { metadata: Record<string, any>; body: string } {
  const frontmatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);

  if (!match) {
    return { metadata: {}, body: content };
  }

  const frontmatterLines = match[1].split('\n');
  const metadata: Record<string, any> = {};

  frontmatterLines.forEach((line) => {
    const colonIndex = line.indexOf(':');
    if (colonIndex !== -1) {
      const key = line.slice(0, colonIndex).trim();
      let value: string | string[] = line.slice(colonIndex + 1).trim();

      // Parse arrays
      if (value.startsWith('[') && value.endsWith(']')) {
        value = value.slice(1, -1).split(',').map((v) => v.trim().replace(/['"]/g, ''));
      }

      metadata[key] = value;
    }
  });

  return { metadata, body: match[2] };
}

export function getAllBlogPosts(): BlogPost[] {
  const files = fs.readdirSync(blogDir).filter((file) => file.endsWith('.md'));

  const posts = files.map((file) => {
    const filePath = path.join(blogDir, file);
    const content = fs.readFileSync(filePath, 'utf-8');
    const { metadata, body } = parseFrontmatter(content);

    return {
      slug: file.replace('.md', ''),
      title: metadata.title || '',
      description: metadata.description || '',
      date: metadata.date || '',
      tags: metadata.tags || [],
      heroImage: metadata.heroImage,
      content: body,
    };
  });

  // Sort by date descending
  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getBlogPost(slug: string): BlogPost | null {
  const filePath = path.join(blogDir, `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const { metadata, body } = parseFrontmatter(content);

  return {
    slug,
    title: metadata.title || '',
    description: metadata.description || '',
    date: metadata.date || '',
    tags: metadata.tags || [],
    heroImage: metadata.heroImage,
    content: body,
  };
}
