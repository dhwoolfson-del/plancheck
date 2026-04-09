import { MetadataRoute } from 'next';
import { getAllBlogPosts } from './lib/blog';

const boroughSlugs = [
  'barking-and-dagenham', 'barnet', 'bexley', 'brent', 'bromley', 'camden',
  'city-of-london', 'croydon', 'ealing', 'enfield', 'greenwich', 'hackney',
  'hammersmith-and-fulham', 'haringey', 'harrow', 'havering', 'hillingdon',
  'hounslow', 'islington', 'kensington-and-chelsea', 'kingston-upon-thames',
  'lambeth', 'lewisham', 'merton', 'newham', 'redbridge',
  'richmond-upon-thames', 'southwark', 'sutton', 'tower-hamlets',
  'waltham-forest', 'wandsworth', 'westminster',
];

const projectTypeSlugs = [
  'rear-extension', 'side-extension', 'loft-conversion', 'outbuilding',
  'porch', 'driveway', 'fence-wall', 'solar-panels', 'change-of-use',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://planningpermission.app';

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/blog`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/planning-permission`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/result`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/success`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
  ];

  const blogPosts: MetadataRoute.Sitemap = getAllBlogPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const boroughIndexPages: MetadataRoute.Sitemap = boroughSlugs.map((borough) => ({
    url: `${baseUrl}/planning-permission/${borough}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.85,
  }));

  const boroughPages: MetadataRoute.Sitemap = boroughSlugs.flatMap((borough) =>
    projectTypeSlugs.map((projectType) => ({
      url: `${baseUrl}/${borough}/${projectType}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    }))
  );

  return [...staticPages, ...blogPosts, ...boroughIndexPages, ...boroughPages];
}
