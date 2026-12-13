import type {MetadataRoute} from 'next';
export default function robots():MetadataRoute.Robots{return{rules:{userAgent:'*',allow:['/','/menu'],disallow:['/admin','/pos','/login','/api/','/cambiar-clave']},sitemap:'https://rosinelda-360.vercel.app/sitemap.xml'};}
