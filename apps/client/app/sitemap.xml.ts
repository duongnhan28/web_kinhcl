import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        {
            url: 'https://oufeidun.vercel.app',
            lastModified: new Date()
        }
    ];
}
