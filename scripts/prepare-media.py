"""Prepare only previously inventoried official assets. No discovery or original writes."""
from pathlib import Path
import json,hashlib
from PIL import Image,ImageOps
root=Path(__file__).resolve().parents[1]
manifest_source=Path('/home/gakunn/Documents/ChatGPT/Gabriel - Proyectos/rosinelda-360/.audit/inventory.json')
assets={r['id']:r for r in json.loads(manifest_source.read_text())}
source=Path('/home/gakunn/Downloads/Rosinelda ');destination=root/'public/media';destination.mkdir(parents=True,exist_ok=True)
ids=[29,32,35,37,39,42,45,48,50,51,52,53,54,55,59,62,64,66,68,70,27]
names=['Copa Rosinelda','Copa Tropical','Copa Amor','Copa Mix','Copa Payaso','Banana Split','Fresas con crema','Duraznos con crema','Ensalada de Frutas','Copa Frisky','Frozen de sabores','Granizado de sabores','Granizado Natural','Heladitos de palo','Sanduches','Crepes','Waffles','Desayunos','Affogato','Late Frío','Mocaccino']
media=[]
def export(asset_id,key,kind,name,max_width,product_id=None):
 item=assets[asset_id];original=source/item['path'];target=destination/(key+'.webp')
 with Image.open(original) as im:
  im=ImageOps.exif_transpose(im);im.thumbnail((max_width,max_width));im.convert('RGB').save(target,'WEBP',quality=85,method=6)
 media.append({'id':key,'kind':kind,'name':name,'productId':product_id,'inventoryId':asset_id,'sourceRelativePath':item['path'],'sourceSha256':item['sha256'],'url':'/media/'+target.name,'bytes':target.stat().st_size,'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'format':'webp','publicationAuthorization':'pending','localUse':'Tarea 005, recursos oficiales del Drive; uso local, no publicación','notes':'Arte rotulado: no existe foto individual'if asset_id==27 else 'Derivado de recurso oficial, original intacto'})
for i,(asset_id,name)in enumerate(zip(ids,names),1):export(asset_id,f'producto-{i:02d}','product',name,800,f'demo-product-{i}')
export(3,'logo-oficial','logo','Logo oficial Rosinelda',320)
export(64,'hero-waffles','hero','Waffles Rosinelda',1800)
export(29,'historia-copa','editorial','Copa Rosinelda',1000)
(root/'docs/MEDIA_MANIFEST.json').write_text(json.dumps({'source':'Inventario Tarea 001; selección Tarea 005, sin nueva auditoría','publicationAuthorization':'pending','originalsUnmodified':True,'videos':'Inventario existente: reservados; no usados ni descargados para esta fase','media':media},ensure_ascii=False,indent=2)+'\n')
print(len(media),'derivados locales;',sum(m['bytes']for m in media),'bytes')
