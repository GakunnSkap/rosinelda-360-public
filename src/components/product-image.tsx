'use client';
import { useState } from 'react';
import { IceCreamBowl } from 'lucide-react';
export function ProductImage({src,name,priority=false,className=''}:{src?:string|null;name:string;priority?:boolean;className?:string}){
 const [failed,setFailed]=useState<string|null>(null);
 return <div className={`product-photo ${className}`}>{src&&failed!==src?/* eslint-disable-next-line @next/next/no-img-element */<img src={src} alt={name} width={640} height={480} loading={priority?'eager':'lazy'} decoding="async" onError={()=>setFailed(src)}/>:<div className="photo-fallback" role="img" aria-label={`${name}, imagen no disponible`}><IceCreamBowl aria-hidden="true"/><span>{name}</span></div>}</div>;
}
