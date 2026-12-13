// Derive lightweight homepage images from the published full-size exports.
// Keep the pair at identical dimensions and preserve the entire print.
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
const sharp=createRequire(import.meta.url)('sharp')
const reel=fileURLToPath(new URL('./public/reel/',import.meta.url))
export async function previews(dir,key){
  const resize=(src,width,name)=>sharp(src).resize(width).webp({quality:84}).toFile(join(dir,name+'.webp'))
  const cover=key==='copper'
    ?fileURLToPath(new URL('../projects/statue-of-liberty/public/statue-of-liberty/still4.webp',import.meta.url))
    :join(dir,key+'-card.webp')
  await resize(cover,768,key+'-small')
  if(key==='bridge'){
    await resize(join(dir,'span.webp'),840,'span-small')
    await resize(fileURLToPath(new URL('../projects/golden-gate/references/public/archive3.jpg',import.meta.url)),840,'cables-small')
  }
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  for(const key of ['bridge','iron','copper'])await previews(reel,key)
}
