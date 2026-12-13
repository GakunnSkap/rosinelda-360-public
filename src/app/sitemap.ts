import type {MetadataRoute} from 'next';
export default function sitemap():MetadataRoute.Sitemap{return['','/menu'].map(p=>({url:'https://rosinelda-360.vercel.app'+p,changeFrequency:'daily',priority:p?0.9:1}));}
