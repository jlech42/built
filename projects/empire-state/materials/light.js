// The orthographic depth pass and the picture pass use the same instance
// stream. UVs for building façades are in real metres so floors stay aligned.
export const transform = `
attribute vec4 ix, iy, iz, paint;
attribute vec2 meta;
attribute vec4 fabric;
attribute vec2 joint;
uniform float phase;
vec3 place(){
  vec3 p=position;
  if(joint.x>0.&&paint.w!=27.){
    float t=phase*5.1+length(iy.xyz)*157.;
    float swing=sin(t)*joint.y;
    if(joint.x==1.) {
      p.x+=swing*.277*(1.-smoothstep(.08,.98,p.y));
      p.y+=max(0.,cos(t)*joint.y)*.15*(1.-smoothstep(.2,.92,p.y));
    }else if(joint.x==2.) p.x-=swing*.39*max(0.,1.44-p.y);
  }
  // Taper the metal roofs in both passes. The Chrysler's subdivided
  // faces rise towards the centre of each scallop.
  if(paint.w==11.){
    if(meta.x==-1.)p.xz*=mix(1.,meta.y,p.y+.5);
    if(meta.x==-2.)p.y=(p.y+.5)*sqrt(1.-2.98*p.x*p.x)-.5;
  }
  if(paint.w==16.){
    float f=p.x+.5;
    p.z+=f*(.31*sin(f*8.3-phase*4.1)+.11*sin(f*19.+p.y*2.-phase*6.2))/length(iz.xyz);
    p.y+=f*(.051*cos(f*10.-phase*3.5)-.066);
  }
  return vec3(ix.w,iy.w,iz.w) + p.x*ix.xyz + p.y*iy.xyz + p.z*iz.xyz;
}`
export const vertexShader=transform+`
varying vec3 point, norm, local, dim;
varying vec4 colorKind;
varying float lacquer;
varying vec2 spec;
attribute float trim;
void main(){
 lacquer=trim;
 point=place();
 norm=normalize(normal.x*normalize(ix.xyz)+normal.y*normalize(iy.xyz)+normal.z*normalize(iz.xyz));
 dim=vec3(length(ix.xyz),length(iy.xyz),length(iz.xyz));
 if(paint.w==11.&&meta.x==-1.&&normal.y==0.){
   norm=normalize(norm+normalize(iy.xyz)*.5*(1.-meta.y)*dot(abs(normal),dim)/dim.y);
 }
 local=position*dim;
 colorKind=paint; spec=meta;
 if(fabric.r>=0.) colorKind.rgb=sqrt(fabric.rgb)*mix(vec3(1.),paint.rgb,fabric.a);
 gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}`

const atmosphere=`
uniform sampler2D grain;
uniform vec3 sun;
uniform float twilight,clock,veil;
float hash(vec2 v){
  vec3 a=fract(v.xyx*vec3(.1031,.103,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 uv){return texture2D(grain,uv/256.).x;}
vec3 horizon(vec3 ray){
 float light=max(0.,dot(ray,sun));
 return mix(vec3(.841,.794,.726)+vec3(.25,.147,.032)*pow(light,5.),vec3(.455,.338,.358)+vec3(.65,.34,.089)*pow(light,3.),twilight);
}
vec3 haze(vec3 ray){
 // Warm backlight along the narrow belt of haze at sunset.
 return horizon(ray)+twilight*exp(-10.*abs(ray.y))*vec3(.244,.081,.007);
}
vec3 dome(vec3 ray){
 vec3 base=mix(haze(ray),mix(vec3(.219,.39,.561),vec3(.046,.094,.213),twilight),1.-exp(-4.92*max(0.,ray.y)));
 float facing=max(0.,dot(sun,ray));
 vec2 uv=ray.xz/(max(.015,ray.y)+.045)*.77+vec2(clock*.002,0.);
 float n=noise(uv*2.5)*.49+noise(uv*7.9)*.245+noise(uv*16.2)*.16+noise(uv*35.)*.075+noise(uv*105.)*.03;
 float cloud=smoothstep(.438,.815,n)*smoothstep(0.,.18,ray.y);
 base=mix(base,mix(vec3(.94,.91,.84),vec3(.92,.66,.48),twilight),cloud*.77);

 return base+(pow(facing,8.)*.18+pow(facing,68.)*.32+pow(facing,1100.)*.68)*vec3(1.,.78,.52);
}
`
export const skyShader=atmosphere+`
varying vec3 ray;
void main(){gl_FragColor=vec4(dome(normalize(ray)),1.);}
`

export const fragmentShader=atmosphere+`
uniform sampler2D shade;
uniform mat4 lightProjection;
uniform float pixel,opacityLight,slabTop;
varying vec3 point, norm, local, dim;
varying vec4 colorKind;
varying float lacquer;
varying vec2 spec;
float sunlit(vec3 n){
 vec3 q=(lightProjection*vec4(point+n*pixel*1.45,1.)).xyz*.5+.5;
 if(q.x<.001||q.x>.999||q.y<.001||q.y>.999)return 1.;
 vec2 p=q.xy*2048.-.5;
 vec2 uv=(floor(p)+.5)/2048., w=fract(p);
 float ref=q.z-.000095;
 vec2 off=vec2(1./2048.,0.);
 vec4 d=vec4(texture2D(shade,uv).r,texture2D(shade,uv+off.xy).r,
             texture2D(shade,uv+off.yx).r,texture2D(shade,uv+off.xx).r);
 vec4 k=step(vec4(ref),d);
 float vis=mix(mix(k.x,k.y,w.x),mix(k.z,k.w,w.x),w.y);
 return mix(1.,vis,smoothstep(.0,.065,min(min(q.x,q.y),min(1.-q.x,1.-q.y))));
}
float line(float d,float width){
 float h=clamp(fwidth(d)*.65,.001,.48);
 return 1.-smoothstep(width-h,width+h,abs(d));
}
float mortar(float f,float width){
 return line(fract(f+.5)-.5,width)*(1.-smoothstep(.12,.55,fwidth(f)));
}
void main(){
 vec3 ray=point-cameraPosition;
 float distanceToEye=max(.001,length(ray));ray/=distanceToEye;
 vec3 n=normalize(norm);
 int kind=int(colorKind.w+.5);
 vec3 c=colorKind.rgb;
 vec2 uv=abs(n.y)>.6?point.xz:vec2(abs(n.z)>.6?point.x:point.z,point.y);
 float grime=noise(uv*.32)*.37+noise(uv*1.7)*.35+noise(uv*11.)*.2+noise(uv*31.)*.08;
 float glint=0.,ao=.63+.37*smoothstep(-2.,12.,point.y),emission=0.;
 if(point.y<-.1)ao=.89;
 float glass=0.;
 float side=abs(n.z)>.6?local.x:local.z;
 float fromFoot=local.y+dim.y*.5;
 float top=dim.y-fromFoot;
 if(kind==1||kind==2){
   if(n.y>.4){
     c=mix(c,vec3(.32,.302,.287),.7);
     vec2 edge=dim.xz*.5-abs(local.xz);
     c*=.67+.36*smoothstep(.15,1.5,min(edge.x,edge.y));
     vec2 sheet=uv*vec2(.69,.19);
     c+=.105*(noise(floor(sheet))-.5);
     c*=1.-.27*(mortar(sheet.x,.018)+mortar(sheet.y,.009));
     c*=.92+.13*noise(uv*.18);
   }else{
     // Individual window lights, surrounds and darkened cornices.
     float bay=max(.2,spec.x);
     vec2 panel=vec2(side/bay,(fromFoot-.38)/max(.2,spec.y));
     vec2 id=floor(panel),g=abs(fract(panel)-.5);
     float r=hash(id+floor(colorKind.rg*100.));
     float style=hash(floor(dim.xy*20.)+floor(colorKind.rb*100.));
     float spread=kind==1?.184+.075*style:.267+.088*style;
     float edge=max((g.x-spread)*bay,(g.y-.298)*spec.y);
     float k=clamp(distanceToEye*.00044,.024,1.55);
     float win=1.-smoothstep(-k,k,edge);
     float lintel=line(edge,.113);
     float columns=1.-.18*line(g.x-.47,.045);
     if(style<.38&&kind==1&&abs(n.x)>.6){
       // Largely blank brick party walls face the neighboring lots.
       win*=.21*step(.78,r);
       lintel*=.12;columns=1.;
       c*=vec3(.87,.75,.717)+.16*grime;
       c*=.98-.12*mortar(uv.y*.71,.018);
     }
     c*=.87+.12*style+.11*noise(point.xz*.017);
     c*=1.-.12*line(top-1.22,.167);
     if(style>.55)c+=.145*line(fromFoot-6.,.28);
     c+=.037*noise(uv*vec2(.34,.05));
     c*=columns*(.97+grime*.17);
     if(top<1.48)c*=.78+line(top-.42,.22)*.48;
     if(kind==2)c*=.88+.18*smoothstep(.3,.445,g.y);
     if(style>.47)c*=1.-.14*line(g.y-.47,.049);
     if(distanceToEye<280.){
       // Alternating brick courses below cut stone lintels. Upper sashes
       // darken where they recess into the street wall.
       if(kind==1){
         float row=floor(uv.y*10.);
         c+=.051*(mortar(uv.y*10.,.046)+mortar(uv.x*4.+row*.5,.036));
       }
       c*=1.-.25*line(fract(panel.y)-.126,.046)*step(g.x,spread+.05);
       c+=.124*line(fract(panel.y)-.176,.029)*step(g.x,spread+.05);
     }
     float shade=smoothstep(.16,.4,fract(panel.y));
     vec3 pane=vec3(.074,.098,.123)+.136*r+step(.812,r)*.12;
     pane*=1.-.37*shade;
     pane+=vec3(.22,.194,.154)*step(.63,r)*step(1.-(r-.59)*1.6,fract(panel.y));
     c=mix(c,pane,win*.95);
     c+=lintel*.095;
     if(distanceToEye<260.)c+=vec3(.14,.14,.12)*win*(line(g.x,.022)+line(g.y,.018));
     glass=.58*win;
     float suite=hash(floor(id/vec2(3.,1.))+floor(colorKind.gr*173.));
     emission=win*step(.687,.34*r+.66*suite)*(.44+.59*r)*twilight;
     ao=.41+.59*smoothstep(-1.,max(20.,dim.y*.68),point.y);
   }
 }else if(kind==3){
   c*=.81+grime*.37;
   glint=.27;
 }else if(kind==4){
   c*=.81+.36*grime;
   // Directional wear on Fifth and the two cross streets.
   float lane=abs(uv.x-80.);
   float crossStreet=min(abs(uv.y-39.62),abs(uv.y+45.7));
   float wheels=min(lane,crossStreet);
   float wear=line(abs(mod(wheels,3.37)-1.68)-.79,.32);
   c*=.91+.19*noise(uv*.18)-.078*wear*smoothstep(4.,14.,max(lane,crossStreet));
   c+=.047*line(wheels,.074);
   float pools=abs(lane-10.);
   c+=vec3(.28,.123,.019)*twilight*exp(-.049*pools*pools);
 }else if(kind==5||kind==18||kind==17){
   c*=.77+.42*grime+.13*noise(uv*.108);
   if(kind==18&&spec.x>0.){
     float depth=min(spec.x-abs(point.x),dim.z*.5-abs(point.z));
     float cover=spec.y==6.||spec.y==slabTop?0.:smoothstep(.18,5.4,depth);
     c*=1.-.71*cover;
     c*=.68+.53*noise(uv*.74);
   }
   if(kind!=17)c*=1.-.18*(mortar(uv.x*.28,.009)+mortar(uv.y*.3,.01));
   else c*=.68+.58*noise(uv*7.);
 }else if(kind==7){
   c*=.87+.18*grime+.068*noise(uv*vec2(3.,.2));
   c*=1.-.097*exp(-max(0.,top)*2.);
   float edge=min(dim.x*.5-abs(local.x),dim.z*.5-abs(local.z));
   c+=.02*step(edge,.01);
   glint=.04;
 }else if(kind==25){
   c*=.78+.28*grime+.13*noise(uv*vec2(2.,.18));
 }else if(kind==26){
   c*=.84+.22*grime;
   glint=.97;emission=.095;
 }else if(kind==8){
   c*=.36+1.17*grime+.13*noise(uv*.12);
 }else if(kind==9){
   float stream=noise(uv*vec2(.074,.01)+clock*.03);
   c=mix(c,horizon(ray),.67+.18*stream);
   c+=.22*noise(uv*vec2(.051,.48)+clock*.06)*stream;
   glint=.75*noise(uv*vec2(.015,.1));
 }else if(kind==10||kind==19){
   c*=.68+.42*grime+.28*noise(uv*vec2(.2,15.));
   if(spec.x==1.)c+=.26*line(fract(uv.x*2.6)-.5,.175);
   else c*=1.-.45*mortar(uv.y*3.6,.023);
 }else if(kind==11||kind==13||kind==24){
   glint=.64;
   c*=.8+.22*grime;
   if(kind==11&&spec.x==-2.){
     float x=local.x/dim.x, y=fromFoot/dim.y;
     float sector=abs(fract((x+.5)*spec.y)-.5);
     float slot=step(sector,(.942-y)*.9)*step(.532,y);
     c*=1.-.76*slot;
     c+=.156*line(y-.968,.025);
     glint=1.-slot;
   }
   if(kind==13){
     float f=(local.x/dim.x+.5)*spec.x;
     c*=.765+.18*line(fract(f*5.)-.5,.17);
     c+=.17*mortar(f,.042);
   }
 }else if(kind==14){
    float row=floor(uv.y*11.);
    c*=.68+.35*grime+.22*noise(floor(uv*vec2(4.,11.)));
    c+=.04*(mortar(uv.y*11.,.027)+mortar(uv.x*4.+row*.5,.034));
 }else if(kind==6||kind==15||kind==23){
    float f=(local.x/dim.x+.5)*max(spec.x,1.);
    float g=fromFoot/dim.y;
    float r=hash(vec2(floor(f),floor(point.y-fromFoot+.1))+spec.y*123.);
    float mull=max(mortar(f,.041),line(g-.51,.02));
    if(kind==6)mull=0.;
    float blind=smoothstep(.62,.66,r)*step(1.-(r-.61)*1.7,g);
    float bounce=clamp(.32-ray.y,.03,1.);
    c=mix(vec3(.105,.13,.154)+vec3(.138,.168,.188)*bounce,vec3(.45,.412,.351),blind*.82);
    c*=.86+.3*r;
    // Broken reflections of the opposing street wall in individual sashes.
    vec3 reflected=reflect(ray,n);
    vec2 across=abs(n.x)>.6?reflected.zy:reflected.xy;
    float d=abs(n.x)>.6?abs(reflected.x):abs(reflected.z);
    vec2 plane=uv+across*35./max(.16,d)+.39*(r-.5);
    float roof=18.+hash(vec2(floor(plane.x/16.),.57))*23.;
    vec2 aperture=abs(fract(plane/vec2(2.4,3.45))-.5);
    float dark=.52*(1.-smoothstep(.196,.306,max(aperture.x,aperture.y)));
    vec3 opposing=vec3(.428,.344,.275)*(1.-dark);
    float air=smoothstep(roof-.29,roof+.29,plane.y);
    vec3 light=mix(opposing,mix(vec3(.705,.686,.642),vec3(.283,.465,.599),clamp(reflected.y+.15,0.,1.)),air);
    c=mix(c,light,(1.-twilight)*(.37+.09*r)*(1.-blind*.65));
    c=mix(c,vec3(.49,.403,.333),mull);
    glass=(1.-mull)*(.5+.5*r);
    glint=.4*mull;
    // Light adjacent offices together, with shadows from the blinds
    // and transoms. One fixed threshold per pane works in either direction.
    float office=hash(floor(vec2(uv.x/8.,(point.y-fromFoot+.1)/3.6)));
    float switchOn=smoothstep(.04+.49*office,.28+.49*office,opacityLight);
    emission=glass*step(.26,.58*r+.42*office)*switchOn*(1.25+.58*office)*(1.-blind*.55);
 }else if(kind==12){
    emission=(spec.x+.28)*(spec.y==1.?twilight:1.);
 }else if(kind==16){
   vec2 f=local.xy/dim.xy+.5;
   c=mix(vec3(.72,.12,.065),vec3(.98,.89,.76),mod(floor(f.y*13.),2.));
   if(f.x<.41&&f.y>.46)c=mix(vec3(.07,.126,.207),vec3(.9),1.-smoothstep(.08,.23,length(fract((f-vec2(.0,.46))*vec2(8./.41,6./.54))-.5)));
   c*=.94+.12*sin(f.x*8.3-clock*4.1);
 }else if(kind==20){
    c*=.85+.17*grime-.21*mortar(uv.y*1.55,.04);
 }else if(kind==21){
    c*=.9+.2*grime;
 }else if(kind==22){
    c*=.48+.9*noise(uv*1.9);
 }
 vec3 ref=reflect(ray,n);
 if((kind==7||kind==25)&&abs(n.y)<.6&&dim.y>1.){
   float row=kind==25?uv.y*.814:fromFoot*3./dim.y;
   vec2 tile=vec2(uv.x*.57+.5*floor(row),row);
   float wash=noise(uv*vec2(5.,.47));
   if(kind==7)tile.y+=floor(point.y-fromFoot+.1);
   c*=.91+.18*hash(floor(tile))-.26*mortar(row,.012)-.16*mortar(tile.x,.005);
   c*=1.-.32*wash*wash*(1.-fract(row));
 }
 if(kind==13||kind==11&&spec.x==1.){
   float flute=kind==13?sin(31.416*local.x*spec.x/dim.x):0.;
   float sky=smoothstep(-.28,.31,ref.y+.09*flute);
   c=mix(c,vec3(.28,.27,.26)+vec3(.69,.76,.84)*sky,kind==13?.36:.8);
   c+=.084*pow(abs(flute),9.)*(1.-smoothstep(.1,.5,fwidth(local.x)));
   glint=kind==13?.31:1.;
 }
 if(kind==28){
   c*=.84+.19*noise((local.xy+local.z*.6)*32.)+.11*grime;
   c.r+=.063*(1.-abs(dot(ray,n)));
   ao*=.88+.12*n.y;
 }
 if(lacquer>.0){
   glint=clamp(lacquer*.42,0.,1.);
   c+=vec3(.231,.286,.335)*smoothstep(.12,.4,ref.y)*lacquer*.5;
   if(lacquer>1.7&&lacquer<2.5)glass=.74;
 }
 float inc=max(0.,dot(n,sun));
 if(kind==28)inc=max(0.,(dot(n,sun)+.21)/1.21);
 float vis=inc>.0&&distanceToEye<1450.?sunlit(n):1.;
 float facing=max(0.,dot(ref,sun));
 float ridge=pow(max(.0,1.+dot(n,ray)),4.);
 float sparkle=(glint*.49+glass*.75)*(.16*ridge+pow(facing,27.)*.42+pow(facing,260.)*.89)*vis;
 float bounce=clamp(.5+n.y*.5,0.,1.);
 float terrain=1.-smoothstep(180.,350.,distanceToEye);
 // Staggered pockets of sunlight across distant roof groups.
 float cloud=noise(point.xz*.0074+clock*.0007)*.63+.37*noise(point.xz*.016);
 vis*=mix(.21+.79*smoothstep(.27,.66,cloud),1.,terrain);
 vec3 ambient=mix(vec3(.294,.253,.235),vec3(.498,.6,.686),bounce);
 ambient+=vec3(.046,.053,.061)*smoothstep(0.,140.,point.y);
 vec3 direct=mix(vec3(1.04,.731,.437),vec3(1.17,.538,.219),twilight);
 c=c*(ambient*ao*(1.-.69*twilight)+direct*inc*vis*(1.-.52*twilight));
 c+=vec3(1.,.878,.68)*sparkle;
 if(glass>.0){
    vec3 specular=mix(vec3(.21,.22,.23),horizon(ref),smoothstep(-.05,.42,ref.y));
    c=mix(c,specular,.41*glass*(.32+.5*ridge+.52*max(0.,ref.y))*(1.-twilight*.78));
 }
 if(kind==6&&spec.y==-2.)c=c*1.24+vec3(.148,.108,.067)*(.55+grime);
 c+=vec3(1.,.705,.382)*emission;
 float low=exp(-max(0.,point.y)/77.);
 // Keep distinct planes of low roofs, soot haze, and the cooler band
 // over the two rivers. Taller crowns emerge through that layer.
 float fog=1.-exp(-veil*distanceToEye*(.00058+.00038*low));
 fog+=.125*smoothstep(134.,640.,distanceToEye)*low*(1.-fog);
 vec3 fogColor=mix(mix(vec3(.493,.542,.596),vec3(.146,.191,.308),twilight),haze(ray),smoothstep(275.,3050.,distanceToEye));
 vec3 sunny=vec3(1.,.734,.46)*(.12+.38*fog)*pow(max(0.,dot(sun,ray)),8.);
 if(kind==9){
   c=mix(c,horizon(ray),.42);
   fog*=.73;
 }
 c=mix(c,fogColor,fog)+sunny;
 if(kind==15)c+=vec3(.25,.119,.029)*emission*fog;
 if(kind==7||kind==13)c+=vec3(.169,.089,.041)*twilight*smoothstep(225.,315.,point.y);
 if(point.y>318.&&glint>.35)c+=vec3(.98,.71,.42)*twilight*.38*inc;
 if(kind==7)c+=vec3(.99,.712,.361)*twilight*.19*(.3+inc);
 gl_FragColor=vec4(c,1.);
}
`
