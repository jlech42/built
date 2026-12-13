// Radiance RGBE, standard top-to-bottom equirectangular layout.
export function parseRGBE(bytes){
  const src=new Uint8Array(bytes)
  let pos=0
  function line(){
    const end=src.indexOf(10,pos)
    if(end<0)throw Error('Incomplete HDR header')
    const value=new TextDecoder().decode(src.subarray(pos,end)).trim()
    pos=end+1
    return value
  }
  if(!/^#\?(RADIANCE|RGBE)$/.test(line()))throw Error('Expected Radiance HDR')
  let format=false
  for(let field=line();field;field=line()){
    if(field==='FORMAT=32-bit_rle_rgbe')format=true
  }
  const size=/^-Y\s+(\d+)\s+\+X\s+(\d+)$/.exec(line())
  if(!format||!size)throw Error('Unsupported HDR format or orientation')
  const height=Number(size[1]),width=Number(size[2])
  if(!width||!height||width*height>16777216)throw Error('Invalid HDR dimensions')
  const data=new Float32Array(width*height*3)
  const row=new Uint8Array(width*4)
  let out=0
  for(let y=0;y<height;y++){
    if(width>=8&&width<=32767&&src[pos]===2&&src[pos+1]===2&&src[pos+2]<128){
      if(src[pos+2]*256+src[pos+3]!==width)throw Error('Invalid HDR scanline width')
      pos+=4
      // Four separate channel streams. Packets above 128 repeat one byte.
      for(let channel=0;channel<4;channel++){
        let x=0
        while(x<width){
          const code=src[pos++],run=code>128,count=run?code-128:code
          if(!count||x+count>width||pos+(run?1:count)>src.length)throw Error('Invalid HDR packet')
          const value=src[pos]
          for(let end=x+count;x<end;x++)row[4*x+channel]=run?value:src[pos++]
          if(run)pos++
        }
      }
    }else{
      if(pos+row.length>src.length)throw Error('Incomplete HDR pixels')
      row.set(src.subarray(pos,pos+row.length))
      pos+=row.length
    }
    for(let i=0;i<row.length;i+=4){
      const scale=row[i+3]?2**(row[i+3]-136):0
      for(let c=0;c<3;c++)data[out++]=row[i+c]*scale
    }
  }
  return {width,height,data}
}
