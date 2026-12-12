export function setDivider($,value){
   const split=Math.max(0,Math.min(100,value))
   const slide=$('divider')
   if(!slide)return split
   $('imageFrame').style.setProperty('--cut',split+'%')
   slide.value=split
   slide.setAttribute('aria-valuetext',Math.round(split)+'% photograph, '+Math.round(100-split)+'% reconstruction')
   $('photoLabel').hidden=split<20
   $('modelLabel').hidden=split>77
   return split
 }
