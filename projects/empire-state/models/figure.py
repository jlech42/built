"""Ironworkers after Hine. Model in millimetres, Y up, Z towards Hine. See project README."""
import gzip
import struct
import sys
from pathlib import Path
from math import sin, cos, pi, sqrt, exp, atan2
import numpy as np


class V(np.ndarray):
    def __new__(cls, values):
        return np.asarray(values, dtype=float).view(cls)

    def cross(self, other):
        return V(np.cross(self, other))

    def normalized(self):
        return self / np.linalg.norm(self)


root = Path(__file__).resolve().parents[1]
output = root.parents[1] / 'tests/output/figure'
X,Y,Z = map(V, ((1,0,0),(0,1,0),(0,0,1)))
skin, flush, lip, dark = 0xbf805e,0xa46147,0x914e40,0x371f19
hair, lock = 0x39271e,0x513629
denim, faded, welt, thread = 0x37404a,0x48515a,0x29323b,0x928068
shirt, rib, brass = 0x998367,0x75624c,0xc2a067
hide, sole = 0x51362a,0x291f1c
vertices, faces, colors = [], [], []

def G(t):
    return exp(-t*t)

def spline(rows, steps):
    a = np.array(rows, float)
    for i in range(len(a)-1):
        p,q,r,s = a[[max(0,i-1),i,i+1,min(len(a)-1,i+2)]]
        for j in range(steps):
            t = j/steps
            yield q+.5*t*(r-p+t*(2*p-5*q+4*r-s+t*(3*(q-r)+s-p)))
    yield a[-1]

def grid(rows, color, loop=True, flip=False, caps=False):
    start = len(vertices)
    for j,row in enumerate(rows):
        n = len(row)
        k = len(vertices)
        vertices.extend(row)
        colors.extend([color]*n)
        if j:
            for i in range(n if loop else n-1):
                a,b = k+i,k+(i+1)%n
                face = (a-n,b-n,b,a)
                faces.append(face[::-1] if flip else face)
    if caps:
        for base,reverse in [(start,True),(k,False)]:
            face = tuple(range(base,base+n))
            faces.append(face[::-1] if reverse != flip else face)

def oval(c,r,color,axes=(X,Y,Z),n=16,m=10):
    x,y,z = [v*d for v,d in zip(axes,r)]
    grid([[c+(x*sin(a)+z*cos(a))*cos(t)+y*sin(t)
           for a in np.arange(n)*(2*pi/n)] for t in np.linspace(-1.55,1.55,m)],color,caps=True)

def sweep(points,r,color,ref=Z,n=8,steps=3):
    path = list(spline([(*p,rad) for p,rad in zip(points,[r]*len(points) if np.isscalar(r) else r)],steps))
    rows = []
    for j,(*v,rad) in enumerate(path):
        axis = V((path[min(len(path)-1,j+1)]-path[max(0,j-1)])[:3]).normalized()
        across = axis.cross(ref)
        if np.linalg.norm(across) < .001:
            across = axis.cross(X if abs(axis[0]) < .9 else Y)
        across = across.normalized()
        ref = across.cross(axis).normalized()
        rows.append([V(v)+rad*(across*sin(a)+ref*cos(a)) for a in np.arange(n)*2*pi/n])
    grid(rows,color,caps=True)

def loft(rows,point,color,n=40,steps=3,flip=False):
    grid([[point(a,*row) for a in np.arange(n)*2*pi/n] for row in spline(rows,steps)],color,flip=flip,caps=True)

def axes(angle):
    return X*cos(angle)-Z*sin(angle),Y,X*sin(angle)+Z*cos(angle)

# Head frame. The chin lifts independently of the tilt towards the high hand.
def rotate(i,j,a):
    m = np.eye(3)
    m[i,i] = m[j,j] = cos(a)
    m[j,i],m[i,j] = sin(a),-sin(a)
    return m

turn = rotate(0,1,-.462) @ rotate(2,0,-.76) @ rotate(1,2,.105)
hx,hy,hz = head_axes = tuple(turn @ e for e in (X,Y,Z))
center = V((-186,909,-84))
def H(x,y,z):
    return center+hx*x+hy*y+hz*z

# The ascending ramus runs under the ear. Round the mental eminence
# independently of the chin-to-throat sweep.
skull = [(-115,8,64,78),(-112,23,46,89),(-105,34,20,95),(-93,43,-7,94),
         (-82,51,-28,92),(-64,60,-59,94),(-44,64,-84,93),(-26,68,-96,92),
         (-12,72,-103,90),(4,71,-108,91),(20,71,-108,97),(44,73,-104,97),
         (68,68,-92,91),(92,55,-75,76),(108,36,-52,51),(118,5,-10,9)]
sections = np.array(list(spline(skull,12)))

def relief(x,y):
    d=abs(x)
    # Temple, superciliary arch and the lower orbital rim.
    eye=y-1-.095*(d-31)
    arch=eye-12+.012*(d-28)**2
    orbit=(-9*G((d-19)/6.8)*G((y-1)/6)-15*G((d-27)/17)*G(eye/11)-1.7*G((d-40)/18)*G((eye-3)/17)
           +9*G((d-26)/23)*G(arch/8)+4*G((d-10)/10)*G((y-11)/10)
           +2.1*G((d-32)/15)*G((eye+10-.006*(d-33)**2)/5.1)
           -1.65*G((d-32)/16)*G((eye+14-.015*(d-32)**2)/2.6)
           -3.3*G((d-63)/14)*G((y-9)/29))
    # Squint, frown furrows, forehead and outer canthus.
    brow=(-1.25*G((d-5-.12*(y-12))/1.65)*G((y-18)/10)
          -.8*G((y-33+.003*x*x+.65*sin(x*.18))/1.4)*G(x/39)
          -.65*G((y-42+.002*x*x)/1.6)*G(x/36)
          -G((eye+.36*(d-44))/1.2)*G((d-51)/8))
    cheek=(5.4*G((d-42)/23)*G((y+24)/18)+2.1*G((d-52)/18)*G((y+18)/15)
           -5*G((d-47)/14)*G((y+50)/18)+1*G((d-54)/12)*G((y+66)/13))
    # Bridge flattens across the dorsum. Cut back behind both alae and
    # turn the tip under to the septum rather than ending in a point.
    wing=d-12.6
    nose=(G(x/10.8)*(3*G((y-7)/19)+19*G((y+20)/21))
          +17*G((x/10.4)**2)*G((y+33)/10)+6*G(x/5)*G((y+42)/6)
          +18*G(wing/5.35)*G((y+37)/7.6)-4*G((d-19)/2.5)*G((y+39)/6)
          -4*G((d-9)/3.4)*G((y+42-.33*wing)/2.4))
    fold=d-17+.48*(y+40)+.004*(y+40)**2
    muzzle=(6*G(x/26)*G((y+61)/15)-2.8*G(fold/2.45)*G((y+55)/17)
            +2.2*G((fold-5)/6)*G((y+54)/19)+1.75*G((d-5.4)/3.4)*G((y+53)/10)-.64*G(x/3.3)*G((y+54)/8)
            -2.1*G((d-25)/4.4)*G((y+65)/4)-2.9*G(x/18)*G((y+80)/5)
            +2.4*G((d-7)/12)*G((y+96)/11)-1.1*G(x/4)*G((y+100)/6))
    return orbit+brow+cheek+nose+muzzle

def face_z(x,y):
    w,b,f = [np.interp(y,sections[:,0],col) for col in sections.T[1:]]
    return f-(f-b)*.5*(1-max(0,1-(x/w)**2)**.39)+relief(x,y)

def face(a,y,w,b,f):
    x = w*sin(a)
    z = (f+b)/2+(f-b)/2*(cos(a)**.78 if cos(a)>0 else cos(a))
    if cos(a)>0:
        z += relief(x,y)*min(1,cos(a)*4)

    return H(x,y,z)

# Concentrate sections in the face, keeping the back of the skull sparse.
angles=np.r_[np.linspace(-1.22,1.22,113),np.linspace(1.22,2*pi-1.22,32)[1:-1]]
face_width=len(angles)
grid([[face(a,*row) for a in angles] for row in spline(skull,11)],skin,caps=True)
face_count=len(vertices)
def complexion(p):
    x,y,z=turn.T@(p-center)
    d=abs(x)
    beard=min(1,max(0,(-y-42+18*G((d-51)/18))/33))*min(1,max(0,z/44))
    cheek=G((d-40)/24)*G((y+26)/18)*max(0,z/95)
    eyes=G((d-31)/21)*G((y-1)/14)*max(0,z/80)
    color=skin-0x060301*round(5*beard)-0x000302*round(3*cheek)-0x060504*round(5*eyes)
    if beard>.55 and z>26:
        # Broken beard shadow along the planes of the jaw.
        grain=sin(113*x+43*y)*sin(37*z-19*x)
        color-=0x040302*round(2*grain*beard)
    if z>30:
        # Shade the roots under the individual brow hairs.
        brow=G((y-13-.12*(d-22)+.009*(d-32)**2)/2.8)*G(((d-30)/22)**4)
        if brow>.08:
            color=0xb37757-0x100a07*round(brow*6)
    return color

colors[:]=[complexion(p) for p in vertices]
ears=[]
finishes=[]
corneas=[]
for s in (-1,1):
    def F(d,y,h=0):
        return H(s*d,y,face_z(d,y)+h)
    # Aim both eyes at the high grip. Build the white around a circular
    # opening at the limbus. The iris slopes back towards a recessed pupil.
    R=12.9
    eye_y=1.2+.12*s
    origin=H(31*s,eye_y,66.3)
    target=V((-686,1136,0))
    visual_axis=(target-origin).normalized()
    # Bias the optical axis slightly upward and towards the face normal
    # so the foreshortened iris still reads from the plate camera.
    gaze=(visual_axis+hz*.218+hy*.043).normalized()
    across=hy.cross(gaze).normalized()
    vertical=gaze.cross(across)
    rays=[across*cos(a)+vertical*sin(a) for a in np.arange(40)*pi/20]
    limbus=5.99
    depth=sqrt(R*R-limbus**2)
    start=len(vertices)
    grid([[origin+gaze*(R*cos(t))+ray*(R*sin(t)) for ray in rays]
          for t in np.linspace(np.arcsin(limbus/R),pi-.015,22)],0xaf9783,flip=True)
    for k in range(start,len(vertices)):
        dx,dy,dz=turn.T@(vertices[k]-origin)
        shade=(dx/6.8)**2+(dy/3.9)**2+1.5*G((dy-4)/2.25)
        colors[k]=0xa48f7e-0x070805*round(min(5,shade))
    finishes.append((start,len(vertices),'eye'))
    start=len(vertices)
    iris=[(.01,-1.76,0x120d09),(2.05,-1.7,0x110c0a),(2.21,-.83,0x241613),
          (2.47,-.34,0x533825),(3.33,-.17,0x795133),(4.1,-.22,0x624429),
          (5.12,-.18,0x593c28),(5.49,-.06,0x352722),(5.85,.01,0x332724)]
    grid([[origin+gaze*(depth+z)+ray*r for ray in rays] for r,z,_ in iris],dark,flip=True)
    for j,(_,_,col) in enumerate(iris):
        for i in range(40):
            streak=round(2*sin(i*8.1)+sin(i*15+j*.51)) if 3<=j<=6 else 0
            colors[start+40*j+i]=col+streak*0x060402
    finishes.append((start,len(vertices),'iris'))
    cap_radius=8.05
    cap_center=origin+gaze*(depth-sqrt(cap_radius**2-limbus**2))
    corneas.append((cap_center,gaze,cap_radius))
    # Follow the envelope of the cornea and the sclera under each lid.
    def eye_depth(d,y):
        x=s*d-31*s
        v=y-eye_y
        sphere=66.3+sqrt(max(0,R*R-x*x-v*v))
        offset=turn.T@(cap_center-origin)
        radial=cap_radius**2-(x-offset[0])**2-(v-offset[1])**2
        return max(sphere,66.3+offset[2]+sqrt(radial) if radial>0 else 0)
    def edge(a):
        t=cos(a)
        d=31+11.95*t
        up=sin(a)
        y=eye_y+.65*t+(4.57 if up>0 else 2.73)*up*abs(up)**.57*(1-.12*t)
        return d,y
    def lid(a,u,border=None):
        d,y=edge(a)
        if u<0:
            # Roll the wet inner edge back to meet the globe.
            return H(s*d,y,eye_depth(d,y)-.49)
        side=sin(a)
        top=max(0,side)
        low=max(0,-side)
        # At the canthi the margins meet. At the centre they turn out
        # over the eyeball, then recess under the brow and into the cheek.
        d+=min(u,4)*.94*cos(a)
        y+=min(u,4)*side
        if u>4:
            x1,y1,_=turn.T@(vertices[border]-center)
            d+=(abs(x1)-d)*(u-4)/6.5
            y+=(y1-y)*(u-4)/6.5

        globe=eye_depth(d,y)
        base=face_z(d,y)
        f=min(1,u/8.8)
        f=f*f*(3-2*f)
        bulge=(.3+1.07*G((u-1.26)/1.29)+1.04*G((u-3.1)/1.9)
               -1.68*G((u-4.75)/.87)*top-.79*G((u-6.1)/1.24)*low)
        # Continue the slope of the globe out towards the bony orbit.
        d0,y0=edge(a)
        surface=eye_depth(d0,y0)-u*(.22+.38*abs(cos(a)))
        z=(1-f)*surface+f*base+bulge
        blend=min(1,max(0,(u-3.25)/5.6))
        z+=(base-z)*blend**2*(3-2*blend)
        if (d-31)**2+(y-eye_y)**2<R*R:
            z=max(z,globe+.45)
        return H(s*d,y,z)

    # Replace a rectangular patch of the facial grid with concentric
    # lid loops. Stitch the last loop directly to the original cheek,
    # temple, bridge and brow so that normals flow across the join.
    inner,outer=7,39
    bottom,top=87,107
    def corner(i,j):
        return j*len(angles)+56+s*i
    cut={corner(i,j) for i in range(inner+1,outer) for j in range(bottom+1,top)}
    faces[:]=[f for f in faces if cut.isdisjoint(f)]
    border=([corner(outer,j) for j in range(bottom,top)]+
            [corner(i,top) for i in range(outer,inner,-1)]+
            [corner(inner,j) for j in range(top,bottom,-1)]+
            [corner(i,bottom) for i in range(inner,outer)])
    ring=[]
    for index in border:
        x1,y1,_=turn.T@(vertices[index]-center)
        ring.append(atan2((y1-eye_y)*1.54,abs(x1)-31))
    n=len(ring)
    margins=[-.5,0,.34,.82,1.5,2.25,3.05,3.9,4.6,5.25,5.95,6.75,7.6,8.55,9.55]
    start=len(vertices)
    grid([[lid(a,u,b) for a,b in zip(ring,border)] for u in margins],skin,flip=s>0)
    for i,b in enumerate(border):
        k=len(vertices)-n
        h=(i+1)%n
        quad=(k+i,k+h,border[h],b)
        faces.append(quad[::-1] if s>0 else quad)
    for j,u in enumerate(margins):
        for i,a in enumerate(ring):
            if j<4:
                col=([0x5c3728,0x3f281e,0x583526,0x99543d] if sin(a)>0 else
                     [0x975440,0x9d5f49,0xb46e56,0xb67257])[j]
            else:
                shade=G((u-5.25)/1)*max(sin(a),0)+.65*G((u-6.4)/1)*max(-sin(a),0)
                col=0xb57556-0x090706*round(3*shade)
                if u>6:
                    col=complexion(vertices[start+n*j+i])-0x050403*round(3*shade)
            colors[start+n*j+i]=col
    finishes.append((start,start+2*n,'water'))

    def duct(t,v):
        d=19.67+t*1.42
        y=eye_y-.52+v*(1-t*t)**.73-.28*t
        return H(s*d,y,max(face_z(d,y),eye_depth(d,y))+.25+G(t)*.26)
    start=len(vertices)
    grid([[duct(t,v) for t in np.linspace(-1,1,11)] for v in (-1.1,-.6,0,.7,1.1)],0x9e5947,False,s<0)
    finishes.append((start,len(vertices),'water'))
    start=len(vertices)
    for j in range(19):
        a=.25+j*.134
        base=lid(a,.52)
        length=sin(a)**.7*(2.28+.6*sin(11*j))
        sweep([base,base+hz*1.1+hx*s*.55+hy*.28,base+hz*length+hy*(length-.88)+hx*s*1.4],
              [.12,.10,.032],0x4c3025,hz,4,1)
    finishes.append((start,len(vertices),'lash'))

    # Brow hairs follow the ridge.
    for j in range(52):
        d=10+j*.83
        y=12+.11*(d-22)-.009*(d-32)**2+1.48*sin(j*7.1)
        sweep([F(d,y-1,.15),F(d+3,y+1.5,.71),F(d+6,y+1,.22)],
              [.17,.52-.18*cos(j*3),.08],lock if j%3 else hair,hz,5,2)
    grid([[F(10+t*4,-42+1.2*t+v*(1-t*t)**.5,1.04) for t in np.linspace(-1,1,14)]
          for v in (-1.25,0,1.25)],0x48251c,False,s<0)

    ear_start=len(vertices)
    # Sculpt the rim, concha and split antihelix in one ear surface.
    def ear(u,v,z):
        return H(s*(68.7+z+u*.285),v-15,-u-v*.18-8)
    rows=[]
    for t in np.linspace(-1.54,1.54,22):
        row=[]
        for a in np.arange(36)*pi/18:
            u=16*sin(a)*cos(t)*(1+.20*sin(t))
            v=29*sin(t)
            k=sqrt((u/16)**2+(v/29)**2)
            ridge=(4.9*G((k-.87)/.105)*min(1,max(0,(v+24)/18))+2.8*G((u-5-.16*v)/3)*G(v/17)
                   -5*G((u+1)/6)*G((v+3)/9)+3*G((u+9)/3)*G((v+5)/6))
            row.append(ear(u,v,9.5*cos(a)*cos(t)+max(0,cos(a))*ridge))
        rows.append(row)
    grid(rows,skin,flip=s<0,caps=True)
    sweep([ear(u,v,h) for u,v,h in [(4,1,10),(2,8,9),(-4,14,8),(-10,13,7)]],
          [1.3,2.1,1.8,.5],skin,hx)
    oval(ear(-2,-3,6),(1.9,6,4.2),0x854533,head_axes)
    sweep([ear(u,v,h) for u,v,h in [(-11,5,6),(-9,-2,8),(-8,-7,8),(-10,-12,6)]],
          [.2,2.6,3.1,.3],skin,hx)

    ears.append((ear_start,len(vertices)))

# Work directly into rows 47–62 of the facial grid. Pull the rows
# together at the closed margins, then fan them out into chin and philtrum.
# The profile gives height from the mouth line, projection and local tint.
profile=[(-12,0,skin),(-9,.23,0xb37857),(-7,1.31,0xb36e53),(-5.1,2.92,0xb06952),
         (-3.4,3.62,0xb86f58),(-1.85,3.2,0xb26550),(-.8,2.3,0x9d5343),
         (-.28,1.62,0x874638),(0,1.5,0x69372e),(.45,2.24,0x894535),
         (1.2,3.45,0x995040),(2.16,3.66,0xa45c48),(3.69,2.47,0xa85f4a),
         (5.36,1.12,0xb37256),(7.9,.27,skin),(11,0,skin)]
def tint(a,b,k):
    return sum(round((a>>i&255)*(1-k)+(b>>i&255)*k)<<i for i in (16,8,0))
for j,(v,h,col) in enumerate(profile):
    for i in range(56-28,56+29):
        index=(j+47)*len(angles)+i
        p=vertices[index]
        x0,y0,_=turn.T@(p-center)
        t=(i-56)/21
        d=abs(t)
        f=max(0,1-t*t)
        fade=min(1,max(0,(1.32-d)*2.55))
        blend=min(1,max(0,(1-abs(v)/12)*2.3))*fade
        bow=G((d-.26)/.19)
        seam=-65.25+.7*t-.95*t*t+.6*bow-.58*G(t/.17)
        scale=(.28+.72*f**.78)*(1+.13*bow-.16*G(t/.17) if v>0 else 1)
        y=y0+blend*(seam+v*scale-y0)
        x=x0+blend*(27*t-x0)
        z=face_z(x,y)+h*f**1.05+.61*G((v+3)/2.6)*G(t/.47)+.3*G((v-2)/2)*bow
        z-=.71*G((abs(x)-25)/2.2)*G(v/2.6)
        vertices[index]=H(x,y,z)
        weight=min(1,max(0,(1.04-d)*2.7))*min(1,max(0,(9-abs(v))*.44))
        if weight>0:
            colors[index]=tint(colors[index],col,round(4*weight)/4)
        if abs(v)<5.4 and d<.86:
            finishes.append((index,index+1,'lip'))

hair_start=len(vertices)
# Short back and sides. Trace the skull itself from a shaped temple
# hairline up to the crown. Sweep the long front up and away from the part.
def comb(a,t):
    return a+.62*sin(t*pi*.77)*G((a+.25)/1.16)+.09*sin(3*a+t*4)*t
def hairline(a):
    u=abs(a)
    return (54-6*G((a+.34)/.34)+.85*sin(29*a)+.4*sin(49*a)+10*G((u-.66)/.21)
            -39/(1+exp(-18*(u-1.03)))-22*G((u-1.25)/.116)
            -68/(1+exp(-12*(u-1.95)))+2*sin(a*8))
def crown(a,t,h=0):
    u=comb(a,t)
    root_y=hairline(a)
    y=root_y+(118-root_y)*sin(t*pi/2)
    w,b,f=[np.interp(y,sections[:,0],col) for col in sections.T[1:]]
    front=max(cos(u),0)
    z=(b+f)/2+(f-b)/2*(front**.78 if front else cos(u))
    # A lifted wave breaks above the forehead. Leave the ear uncovered.
    lift=G((a+.24)/.71)*G((t-.48)/.29)
    ridge=.86*sin(33*a+3*sin(a*6)+t*5)+.43*sin(73*a-3*t)+.22*sin(117*a+3*t)
    volume=(2.8+3.5*t+3*front+ridge+lift*14-5*G((a-.69)/.045))*min(1,.09+t*17)
    r=(volume+h)*min(1,6*(1-t))+10*max(0,1-6*(1-t))
    pole=max(0,1-(1-t)*15)
    w*=1-pole
    z*=1-pole
    return H(w*sin(u)+r*sin(u)*cos(t*pi/2)-10*lift*(1-pole),
             y+r*sin(t*pi/2)+lift*21*(1-pole),z+r*cos(u)*cos(t*pi/2)+5*lift*(1-pole))
na=216
angles=np.arange(-na//2,na//2)*2*pi/na
start=len(vertices)
grid([[crown(a,t) for a in angles] for t in np.linspace(0,1,34)],hair,caps=False)
for j in range(start,len(vertices)):
    a=angles[(j-start)%na]
    t=((j-start)//na)/33
    colors[j]=0x31231c+0x030201*round(2+sin(39*a+2*t)+sin(83*a-4*t))
grid([[crown(a,0,h) for a in angles] for h in (-6,0)],hair)
# Fine tapered ribbons lie on the same flow field; no cylindrical locks.
for i in range(105):
    a=(i-54)*.026+.007*sin(i*12)
    length=.42+.36*G(a/.86)+.09*sin(i*21)
    rows=[]
    for t in np.linspace(0,1,17):
        k=a+.012*sin(5*t+i*15)+.04*t*sin(i*3)
        width=.0055*(.14+sin(t*pi))
        high=.32+(.66+.38*sin(i*2))*sin(t*pi)
        rows.append([crown(k+v*width,t*length,high-abs(v)*.56) for v in (-1,0,1)])
    grid(rows,0x4a3427 if i%3 else 0x281c16,False)

# A few wisps lift at the part and turn back into the crown.
for i in range(37):
    a=-.65+i*.024
    length=.44+.12*cos(13*i)
    rows=[]
    for t in np.linspace(0,1,16):
        v=.18+t*length
        wind=G((a+.32)/.46)*(6+3.8*sin(i*11))*sin(pi*t)**2
        point=crown(a+.018*sin(i+5*t),v,-2+wind*.6)+hy*wind-hx*wind*.55
        width=(.12+.28*abs(cos(i*4)))*sin(pi*t)
        rows.append([point+hx*width*k+hz*width*(1-abs(k)) for k in (-1,0,1)])
    grid(rows,0x483224 if i%4 else hair,False)

neck_start=len(vertices)
# Torso frame turns away from the camera beneath the lifted chin.
A,_,B = axes(-.60)
def body(x,y,z):
    return V((-202+.046*(620-y),y,-129-39*G((y-239)/156)))+A*x+B*z
# From sternum to mastoid: the paired ridges rotate with the neck.
def throat(a,y,w,d,z):
    k=(y-687)/178
    u=abs(a if a<pi else a-2*pi)
    tendon=G((u-.25-k*1.12)/.205)*G((y-782)/89)
    larynx=G(u/.26)*G((y-773)/19)
    r=8.5*tendon+7*larynx-3*G((u-.48)/.34)*G((y-724)/27)
    r+=3*G((u-1.94)/.35)*G((y-803)/58)
    r+=5*G((y-709+16*cos(3*a))/11)*G((u-.88)/.62)
    return body((w+r)*sin(a),y,z+(d+r)*cos(a))+X*max(0,(y-754)*.18)
loft([(618,103,85,-9),(681,86,72,-13),(722,74,68,-5),(769,57,61,1),
      (798,55,58,2),(838,52,55,14),(873,43,46,31),(898,14,18,37)],throat,skin,60,5)

# Cloth is displaced along bias lines that taper into the side seams.
def wrinkle(a,y,folds):
    total=0
    for angle,level,slope,width,strength,span in folds:
        u=atan2(sin(a-angle),cos(a-angle))
        v=(y-level-slope*u-13*u*u)/width
        total+=strength*G(u/span)*(G(v)-.74*G(v+1.38))
    return total

torso=[(338,137,112),(432,151,118),(517,164,126),(566,180,135),
       (612,195,135),(661,201,122),(688,181,96),(711,143,75),(733,79,76)]
def knit(a,y,w,d,frame=body):
    front=max(0,cos(a))
    lift=max(0,(y-555)/178)
    f=sin(a)
    # V-neck, pulled higher under the raised arm.
    y+=lift*(10-28*f-96*front**3*(1-.32*abs(f)))
    r=(2.6*sin(15*a+.012*y)+1.7*cos(21*a-.02*y)+4.6*sin(22*a-.018*y)*G((y-614)/54))
    r+=wrinkle(a,y,[(.23,602,223,12,6,.32),(-.31,614,-157,13,6,.38),
        (.79,579,-50,10,7,.44),(-1.3,526,-82,12,8,.49),(1.24,505,62,10,7,.71),
        (-2.75,630,-63,13,6,.83),(2.38,618,86,12,8,.57)])
    r+=G(a if a<pi else a-2*pi)*G((y-626)/48)*(6.3*sin(25*a+.021*y)+2.9*cos(37*a-.04*y))
    r*=min(1,(1-lift)*4.4)
    return frame((w+r)*f,y,(d+r)*cos(a))
cloth_start=len(faces)
fabric_start=len(vertices)
grid([[knit(a,*row) for a in np.arange(112)*pi/56] for row in spline(torso,7)],shirt)
# Turn the binding inwards around the edge of the neck.
def neckband(a,t):
    yy=733-9*t
    p=knit(a,yy,79+24*t,76+1*t)
    return p+(A*sin(a)+B*cos(a))*(2+1.75*sin(t*pi))+Y*(1.5+cos(t*pi))
grid([[neckband(a,t) for a in np.arange(112)*pi/56] for t in np.linspace(1,0,6)],rib)
grid([[neckband(a,0)-(A*sin(a)+B*cos(a))*t-Y*t*.6 for a in np.arange(112)*pi/56]
      for t in (0,5,17,32)],rib)
sweep([neckband(a,.04) for a in np.linspace(-pi,pi,95)],2.3,shirt,steps=1)
# Dungarees, slouching bib. A separate, folded strip bridges the cut
# between the two legs and the apron.
waist=[(319,169,148),(340,166,144),(365,165,144),(415,172,146),
       (500,184,154),(546,192,157),(583,198,159)]
def bib(a,y,w,d):
    f=max(0,(y-364)/219)
    y-=f*(125*abs(sin(a))**4+14*cos(5*a))
    r=4*sin(11*a+.011*y)+2*sin(19*a-.012*y)+wrinkle(a,y,[
       (.47,351,68,15,11,.61),(-.81,285,-66,17,10,.85),(1.69,236,44,20,10,.81),
       (.03,493,99,20,9,.53),(.53,427,-69,14,7,.62),(-.31,538,-91,13,8,.5)])
    r-=32*f*abs(sin(a))**5
    y+=5*sin(3*a+.7)*G((y-326)/57)
    return body((w+r)*sin(a),y,(d+r)*cos(a)+3*max(0,cos(a)))
grid([[bib(a,*row) for a in np.arange(120)*pi/60] for row in spline(waist,8)],denim)
def binding(a,t):
    return bib(a,583-13*t,198-t*2,159-t)+(A*sin(a)+B*cos(a))*(2.5+sin(t*pi))
grid([[binding(a,t) for a in np.arange(120)*pi/60] for t in (1,.7,.3,0)],faded)
grid([[binding(a,0)-(A*sin(a)+B*cos(a))*t-Y*(t*.38) for a in np.arange(120)*pi/60]
      for t in (0,3,11,20)],welt)
sweep([binding(a,0) for a in np.linspace(-pi,pi,121)],2.2,denim,steps=1)

# Cast from inside the shirt through the folded layers to seat the straps.
# Parameterize by distance across the shoulder and angle from the chest.
cloth=np.array([[vertices[i] for i in face] for face in faces[cloth_start:] if len(face)==4])
cloth=np.concatenate([cloth[:,[0,1,2]],cloth[:,[0,2,3]]])
origin=body(0,545,0)
local=(cloth-origin)@np.array([A,Y,B]).T
v1=local[:,1]-local[:,0]
v2=local[:,2]-local[:,0]
normal=np.cross(v1,v2)
def surface(x,theta):
    ray=V((0,sin(theta),cos(theta)))
    vec=local[:,0]-V((x,0,0))
    det=normal@ray
    depth=(normal*vec).sum(1)/np.where(abs(det)<1e-8,1e-8,det)
    u=np.cross(vec,v2)@ray
    v=np.cross(v1,vec)@ray
    valid=(depth>10)&(depth<270)&(det>0)&(u<=0)&(v<=0)&(u+v>=-det)
    return depth[valid].max(initial=0)

band_rows=[(311,170,150),(314,173,153),(320,174,153),(337,171,149),(344,169,148),(346,165,144)]
grid([[bib(a,*row) for a in np.arange(120)*pi/60] for row in spline(band_rows,2)],faded)
for row in (band_rows[2],band_rows[3]):
    sweep([bib(a,*row) for a in np.linspace(-pi,pi,121)],1.55,welt,steps=1)

for s in (-1,1):
    # Follow the actual cloth, including the top of the bib at each end.
    ts=np.linspace(-1,1,11)
    angles=np.linspace(-.04,3.28,53)
    xs=np.array([[s*(106+21*sin(a)-26*max(-cos(a),0)+t*26) for t in ts] for a in angles])
    radial=np.array([[surface(x,a) for x in row] for row,a in zip(xs,angles)])
    minimum=radial.copy()
    for column in radial.T:
        ok=np.flatnonzero(column)
        column[:]=np.interp(np.arange(len(column)),ok,column[ok])
    for _ in range(3):
        radial[1:-1]+=np.diff(radial,n=2,axis=0)*.19
        radial[:,1:-1]+=np.diff(radial,n=2,axis=1)*.22
    radial[-5:]-=np.array([1,4,8,12,16])[:,None]
    # Level the part of the webbing trapped under each adjuster.
    for i in range(5,11):
        radial[i]=np.linspace(radial[i,0],radial[i,-1],len(ts))+max(0,radial[i].max()-radial[i].mean())*.48
    radial[4:-5]=np.maximum(radial[4:-5],minimum[4:-5]+.6)
    def band(i,j,h=0):
        theta=angles[i]
        return origin+A*xs[i,j]+(Y*sin(theta)+B*cos(theta))*(radial[i,j]+6+h+1.6*(1-ts[j]**2))
    grid([[band(i,j) for j in range(len(ts))] for i in range(len(angles))],faded,False,s<0)
    for j in (0,-1):
        sweep([band(i,j) for i in range(len(angles))],2.5,welt,steps=1)
    for j in (1,-2):
        for i in range(0,len(angles)-1,2):
            sweep([band(k,j,1) for k in (i,i+1)],.59,thread,n=5,steps=1)
    def buckle(i,j):
        dist=radial[i].max()+5
        return origin+A*xs[i,j]+(Y*sin(angles[i])+B*cos(angles[i]))*dist
    for i in (6,9):
        sweep([buckle(i,j) for j in (0,-1)],2.7,brass,steps=1)
    for j in (0,-1):
        sweep([buckle(i,j) for i in (6,9)],2.6,brass,steps=1)
    oval(band(2,5,3),(11,11,4),brass,(A,Y,B))
    oval(band(2,5,7),(4,4,1.5),welt,(A,Y,B))

# Front patch pocket follows the pleats.
def pocket(t,v):
    y=394+114*v+21*abs(t)
    return bib(.43*t,y,170+(y-406)*.128,143+(y-406)*.064)+B*(12+5*v)
grid([[pocket(t,v) for t in np.linspace(-1,1,23)] for v in np.linspace(0,1,16)],faded,False)
sweep([pocket(t,1) for t in np.linspace(-1,1,20)],4,welt)
for t in (-.94,0,.94):
    sweep([pocket(t,v)+B*1.4 for v in np.linspace(.05,1,10)],.9,thread)

def boot(ankle,side,rise,seated=False):
    def leather(rows,point,color):
        loft(rows,point,color,20 if seated else 40,2 if seated else 3)
    forward=side.cross(rise)
    def shoe(x,y,z):
        return ankle+side*x+rise*y+forward*z
    def last(a,y,w,d,z):
        return shoe(w*sin(a)*(1+.111*cos(a)-.13*sin(2*a)**2),max(y,-108.5),z+d*cos(a))
    leather([(-108.5,49,135,46),(-107,60,143,46),(-91,62,144,46),(-88,60,141,46)],last,sole)
    leather([(-89,61,143,46),(-83,62,142,46),(-76,60,137,46)],last,hide)
    leather([(-78,60,138,46),(-55,59,135,46),(-39,57,119,34),(-26,54,90,14),
          (5,51,70,-3),(32,54,67,-8),(100,56,63,-5)],last,hide)
    # A stitched toe cap, welt and laced tongue.
    for y,w,d,z,rad,col in [(-82,62,142,46,1.3,thread),(-50,59,131,44,1.8,sole)]:
        sweep([last(a,y,w,d,z) for a in np.linspace(-1.38,1.38,28)],rad,col,steps=1)
    for j in range(6):
        y=-29+j*14
        z=[99,80,67,62,58,57][j]
        for k in (-1,1):
            oval(shoe(k*24,y,z),(5,5,3),brass,(side,rise,forward),10,6)
            sweep([shoe(k*24,y,z),shoe(0,y+5,z+9),shoe(-k*24,y+12,z-5)],2.6,sole,n=5 if seated else 8,steps=2 if seated else 3)

# Inclined foot iron and two lengths of cable, from portraits.js.
def P(x,y,z=0):
    return V(((x-480)*(1000/165-z/1540),(402-y)*(1000/165-z/1540),z))
a,b,c=P(350,175),P(410,316),P(491,501)
rise=(b-c).normalized()
lateral=rise.cross(Z)
for s in (-1,1):
    near=s>0
    # Leave one quantization step at the inclined steel surface.
    ankle=c+rise*126.55+lateral*(57 if near else -58)+Z*(113 if near else -132)
    knee=P(459,436,164) if near else P(442,440,-205)
    hip=body(83*s,192,8)+Z*(62 if near else 0)
    # Bent knee: rotate cross sections through the patella.
    top=(hip-knee).normalized()
    low=(knee-ankle).normalized()
    folds=[(.0,268,97,19,17,1),(.6,205,68,16,23,1.2),(.38,128,74,13,16,1),
           (1.1,87,55,11,14,.8),(-.57,46,42,13,12,.81),(1.62,-12,-46,12,21,1),
           (.77,-72,-48,12,15,1),(.3,-128,51,13,16,.94),(-.48,-179,-38,10,13,.86),
           (1.36,-201,39,10,11,1),(2.9,19,-14,11,14,1)]
    def leg(a,y,w,d):
        t=max(0,min(1,.5+y/188))
        axis=(low*(1-t)+top*t).normalized()
        side=axis.cross(B).normalized()
        front=side.cross(axis)
        o=knee+(hip-knee)*max(0,y)/420+(ankle-knee)*min(0,y)/-322
        if near:
            o+=X*(12*G((y-245)/149))
        r=(1+.34*G((y-129)/192))*wrinkle(a,y+16*s,folds)+4*sin(7*a+.009*y+s)+3*sin(11*a-.011*y)
        point=o+side*((w+r)*sin(a))+front*((d+r)*cos(a))
        if near:
            # Press the inner seam away from the wire between his legs.
            gap=(point-c)@lateral
            depth=point[2]
            if gap<36 and -100<depth<80:
                point+=lateral*((36-gap)*G(depth/45)*G((y-181)/235))
        return point
    # Blend each thigh into its half of the waistband. The inner edges
    # meet at the fly and at the back seam above the fork.
    pant=[(-271,75,74),(-265,76,75),(-244,80,79),(-206,79,78),(-129,87,89),(-68,95,93),
          (-21,94,98),(27,93,97),(92,97,93),(212,105,103),(331,111,112),(421,107,118),(487,87,107)]
    def trouser(a,y,w,d):
        p=leg(a*s,y,w,d)
        u=(a+pi/3)%(2*pi)*.6
        if u>pi:
            u=pi
        seam=bib(s*u,*waist[0])
        if a>4*pi/3:
            seam=seam+(bib(0,*waist[0])-seam)*((a-4*pi/3)/(pi/3))
        factor=max(0,min(1,(y-225)/262))
        r=wrinkle(a,y,[(.72,352,89,18,21,.74),(.19,398,-63,16,12,.55),(1.45,414,37,17,11,.73),
                         (.25,298,79,15,13,.87),(-.45,233,-78,16,11,.52)])
        return p+(seam-p)*(factor**2)+(A*sin(a)*s+B*cos(a))*r*min(1,(487-y)/49)
    leg_start=len(vertices)
    trouser_angles=np.arange(72)*pi/36-pi/3
    grid([[trouser(a,*row) for a in trouser_angles] for row in spline(pant,9)],denim,flip=s<0)
    # Roll the hem back onto the same folds and nest its inside in the boot.
    cuff=[(-235,84,83),(-235,88,87),(-240,89,88),(-264,83,83),
          (-273,81,81),(-275,77,77),(-269,72,72)]
    grid([[leg(a,*row) for a in trouser_angles] for row in spline(cuff[::-1],3)],faded)
    sweep([leg(a,-240,89,88) for a in np.linspace(-pi,pi,80)],1.3,denim,steps=1)
    sweep([trouser(1.54,*row) for row in spline(pant[2:],6)],2.2,faded,steps=1)

    finishes.append((leg_start,len(vertices),'trousers'))
    side=rise.cross(B if near else Z-X*1.75).normalized()
    boot(ankle,side,rise)


def arm_sections(shoulder,elbow,wrist,raised=False,hand=None):
    # Continuous deltoid, triceps, flexor mass and wrist. Rotate the
    # section normals through the elbow so the crook lies inside the bend.
    upper=(shoulder-elbow).normalized()
    lower=(elbow-wrist).normalized()
    normal=lower.cross(upper).normalized()
    def forearm(y):
        p=elbow+(wrist-elbow)*(-y/274)
        if not raised:
            return p
        # Blend into the heel of the palm along the axis of the raised hand.
        t=min(1,max(0,(-y-179)/108))
        return p+(hand(44,-y-338,-8-.57*(y+268))-p)*t*t*(3-2*t)
    def muscle(a,y,w,d):
        t=max(0,min(1,.5+y/138))
        direction=(forearm(y+1)-forearm(y-1)).normalized()
        tangent=(direction*(1-t)+upper*t).normalized()
        across=tangent.cross(normal).normalized()
        surface=across.cross(tangent)
        o=forearm(min(0,y))+(shoulder-elbow)*max(0,y)/310
        o+= (upper-lower)*(.5*(sqrt(y*y+39*39)-abs(y)))
        o+=across*(11*G((y-150)/73)-6*G((y-53)/52)+4*G((y+89)/54))
        r=2.6*sin(3*a+.004*y)+1.7*cos(5*a-.006*y)+G((y-116)/80)*5*cos(2*a)
        r+=G((y+127)/80)*(2.5*sin(a*5+y*.009)+1.3*cos(8*a-y*.011))
        # Extensors fan out from the wrist towards the lateral epicondyle.
        line=a+.003*(y+258)
        r+=G((y+212)/92)*(1.6*cos(9*line)+1.1*sin(13*line))
        r+=G((y+114)/68)*(4.1*sin(4*a+.015*y)+2*cos(7*a-.004*y))
        r+=G((y+248)/14)*2.1*cos(2*a)
        r-=3*G((y-18*sin(a))/6)*max(0,sin(a))
        return o+across*((w+r)*sin(a))+surface*((d+r)*cos(a))
    limb=[(-309,13,14),(-287,26,27),(-268,30,31),(-239,32,32),(-172,39,38),(-123,47,44),
          (-80,54,50),(-48,54,52),(-15,54,49),(10,51,48),(49,46,48),
          (88,52,51),(145,65,56),(191,63,60),(225,64,63),(276,76,74),
          (319,70,69),(351,54,54),(370,26,29),(375,4,6)]
    return muscle,limb

def join_wrist(rings,arm_rows):
    n=len(rings[0])
    offset=min(range(n),key=lambda k:sum(np.linalg.norm(rings[-1][(j+k)%n]-arm_rows[0][j])
                                          for j in range(0,n,4)))
    rings=[r[offset:]+r[:offset] for r in rings]
    joined=rings+arm_rows
    for _ in range(9):
        smoothed=joined.copy()
        for j in range(len(rings)-4,len(rings)+10):
            smoothed[j]=[(p+2*q+r)/4 for p,q,r in zip(*joined[j-1:j+2])]
        joined=smoothed
    return joined

arms_start=len(vertices)
# Upper and lower grips. Local positive x is the palm side of the line.
for s in (-1,1):
    near=s>0
    q=b+.045*(c-b) if near else a+.28*(b-a)
    axis=rise if near else (a-b).normalized()
    radial=axis.cross(Z)*s
    radius=19 if near else 17
    first_arm=len(vertices)
    def hand(x,y,z):
        return q+radial*x+axis*y+Z*z
    wrist=hand(84,-13,15) if near else hand(45,-70,-9)
    shoulder=body(176*s,643-18*s,5)
    elbow=V((-157,458,98)) if near else V((-635,919,-148))
    muscle,limb=arm_sections(shoulder,elbow,wrist,not near,hand)
    # Join the heel of each palm directly to the forearm. The lower palm
    # runs across the line, the raised one along it.
    n=44
    angles=np.arange(n)*2*pi/n
    arm_rows=[[muscle(a,*row) for a in angles] for row in spline(limb[2:],4)]
    def palm(a,t,w,d):
        if near:
            x=t
            y=-.22*(x-32)-w*sin(a)
            z=12+d*cos(a)
        else:
            x=43+w*sin(a)
            y=t
            z=10+d*cos(a)+min(0,t)*.22
        # Knuckle heads, dorsal tendons and hollows between metacarpals.
        for k in range(4):
            dy=y-(31-20*k)
            z+=max(0,cos(a))*(4.6*G((x-42)/14)*G(dy/8)+
                 2.2*G((x-62)/20)*G((dy+.2*(x-42))/3.1))
        return hand(x,y,z)
    shape=([(19,21,7),(27,35,17),(38,43,23),(51,43,25),(65,38,25),(76,33,27)] if near else
           [(46,7,8),(40,18,17),(29,22,22),(6,25,24),(-23,26,25),(-50,27,26)])
    rings=[[palm(a,*row) for a in angles] for row in spline(shape,4)]
    joined=join_wrist(rings,arm_rows)
    # Soften the knuckle transitions by pushing the heel of the palm up
    # into the finger roots. Work on just the hand rings in cable space.
    basis=np.array([radial,axis,Z])
    patch=(np.array(joined[:len(rings)+3])-q)@basis.T
    x,y,z=patch.transpose(2,0,1)
    for k in range(4):
        target=30-19.9*k-1.1*sin(2*k)
        bump=np.exp(-((y-target+3)/10)**2-((x-48)/15)**2)
        z+=bump*(4.3-.87*k)*np.clip((z-4)/20,0,1)
    joined[:len(patch)]=[list(map(V,row)) for row in q+patch@basis]
    grid(joined,skin,caps=True)

    # Each phalanx has its own taper. On the inside the pad flattens
    # against the wire. On the outside a crease crosses the middle joint.
    def digit(path,scale,thumb=False):
        rows=[]
        samples=list(spline(path,4))
        for j,(x,y,z,w,d) in enumerate(samples):
            v=samples[min(j+1,len(samples)-1)][:3]-samples[max(0,j-1)][:3]
            tangent=(radial*v[0]+axis*v[1]+Z*v[2]).normalized()
            across=tangent.cross(axis).normalized()
            long=across.cross(tangent)
            row=[]
            for a in np.arange(16)*pi/8:
                crease=G((j-12-.64*sin(a))/.88)+.6*G((j-14+.45*sin(a))/.65)
                depth=d-(1.36*crease if not thumb else 0)
                p=hand(x,y,z)+scale*(long*w*sin(a)+across*depth*cos(a))
                rel=p-q
                out=rel-axis*(axis@rel)
                gap=np.linalg.norm(out)-radius
                if gap<1.6:
                    p+=out.normalized()*(.15+max(gap,0)**2/3.2-gap)
                row.append(p)
            rows.append(row)
        start=len(vertices)
        grid(rows,skin,flip=True,caps=True)
        for j,row in enumerate(rows):
            k=G((j-12)/3)+G((j-23)/3)+.7*G((j-4)/3)
            for m,p in enumerate(row):
                colors[start+16*j+m]=skin-0x020604*round(k*2)
        # A curved nail plate on the last segment, with a pale free edge.
        def nail(t,v):
            u=25.8+v*6.0+.85*t*t*(1-2*v)
            j=int(u)
            # Follow the dorsal side, including the opposed thumb.
            a=(8 if s>0 else 0)+(1.73 if thumb else 1.52)*t
            if thumb:
                a+=8
            l=int(np.floor(a))
            def edge(j):
                return rows[j][l%16]*(1-a+l)+rows[j][(l+1)%16]*(a-l)
            p=edge(j)*(1-u+j)+edge(j+1)*(u-j)
            return p+(p-np.mean(rows[j],axis=0))*.055
        for lo,hi,col in [(0,.86,0xd39478),(.86,1,0xe1b292)]:
            grid([[nail(t,v) for t in np.linspace(-1,1,9)] for v in np.linspace(lo,hi,5)],col,False,True)
    for i in range(4):
        y=30-i*19.9-1.1*sin(i*2)
        reach=[.94,1,.96,.79][i]
        path=[(56,y-4,12,5,6),(44,y-3,26-1.3*i,12.3,12.8),(32,y-1,30-i*.55,10.5,10.6),
              (14+i*1.35,y+1,radius+14+sin(i*2),11.5,12.2),(3,y+3,radius+11,9.8,10.4),
              (-10,y+3,radius+8,10.4,11.1),(-radius-5,y+1,14,9.6,9.3),
              (-radius-7,y-1,1,9.6,9.5),(-radius-5,y-6,-12*reach,7,7),
              (-radius-2,y-7,-15*reach,2.5,2.5)]
        digit(path,[.98,1,.97,.88][i])
    digit([(43,-28,4,8,9),(45,6,-10,17,18),(27,30,-24,15,16),
           (3,43,-29,13,14),(-17,47,-23,12.7,13),(-29,47,-8,12,12),
           (-34,48,8,12.2,11),(-29,44,22,11,10),(-22,40,30,8,8),
           (-19,38,32,3,3)],1,True)

    # Allow for chord sag between samples and the 0.05 mm export grid.
    for j in range(first_arm,len(vertices)):
        v=vertices[j]-q
        radial_v=v-axis*(axis@v)
        distance=np.linalg.norm(radial_v)
        if distance<radius+.39:
            vertices[j]+=radial_v*((radius+.39)/distance-1)

set_start=len(vertices)
# Linear variation across the skin in Cycles, with a small set of warm
# palette steps for both the player and the close-up render.
roughness=np.zeros(len(vertices),dtype='f')
def weather(i,warm,sun,matte):
    roughness[i]=min(.8,max(.38,matte))
    if warm>.12:
        colors[i]=skin+0x020000*round(3*warm)-0x000504*round(3*warm)
    elif sun>.15:
        colors[i]=skin+0x030100*round(sun*3)-0x000003*round(sun*3)

for i in range(face_count):
    x,y,z=turn.T@(vertices[i]-center)
    d=abs(x)
    temple=G((d-51)/17)*G((y+7)/18)
    nose=G(x/16)*G((y+33)/14)*max(0,min(1,(z-78)/20))
    sun=G((y-46)/22)*max(0,min(1,z/71))
    roughness[i]=.58+.17*temple-.115*nose-.056*sun+.025*sin(x*.42+y*.58)
    if (nose>.12 or sun>.15) and z>53 and y>-47:
        weather(i,nose,sun,roughness[i])
for start,end in ears:
    for i in range(start,end):
        x,y,z=turn.T@(vertices[i]-center)
        if colors[i]==skin:
            weather(i,.45+.37*G((y+34)/14),0,.57+.04*sin(y*.4))
for i in range(arms_start,set_start):
    p=vertices[i]
    if colors[i] not in (skin,skin-0x020604,skin-0x040c08):
        continue
    # Warm the backs of the knuckles, with a lighter sunburn down the
    # exposed ridges of the forearms. Leave nails and cable untouched.
    near=p[1]<720
    grip=b+.045*(c-b) if near else a+.28*(b-a)
    distance=np.linalg.norm(p-grip)
    k=G((distance-49)/21)
    sun=G((distance-189)/97)*(.66+.3*sin(p[2]*.043))
    weather(i,k*.78,sun,.56-.09*k+.032*sin(.05*p[1]+.03*p[2]))

# The line and foot iron belong to the set. Include only in review stills.
def supports():
    sweep([a,b],17,sole,n=20)
    sweep([b,c],19,sole,n=20)
    for start,end,r in [(a,b,17),(b,c,19)]:
        axis=(start-end).normalized()
        for i in range(6):
            sweep([start+(end-start)*t+(Z*cos(i*pi/3+t*73)+axis.cross(Z)*sin(i*pi/3+t*73))*(r-2)
                   for t in np.linspace(0,1,140)],3.4,0x49403a,n=5,steps=1)
    grid([[c+rise*y+lateral*x+Z*z for x,z in [(-75,192),(75,192),(75,-192),(-75,-192)]]
          for y in (-18,18)],welt,caps=True)

if '--supports' in sys.argv and '--export' not in sys.argv:
    supports()

# Seated study. Local zero is the top flange at plate (321,564).
# Re-sample the original facial grid before its eye patches are cut away.
# Keep the modelled mouth seam and nose, opening the eyes towards Hine.
def splice_cap(h):
    # Lower edge of NMFF.003711. The cloth stands up above the band
    # and drops on one side. The peak curves down past the brow.
    def cloth(a,y,w,d,offset):
        fold=G((y-94)/33)*(3*sin(6*a+.017*y)+2*cos(11*a-.03*y))
        lean=G((y-123)/41)
        edge=min(1,w/78)
        return h((w+fold)*sin(a)+9*lean,y+edge*((10+7*lean)*cos(a)-8*sin(a)),
                 (d+fold)*cos(a)+offset+12*lean*edge*max(0,cos(a))**3)
    loft([(13,75,104,-6),(18,80,110,-6),(37,81,110,-6),(42,82,112,-6)],
         cloth,0x40342c,48,2)
    loft([(34,84,113,-6),(40,92,119,-6),(58,101,129,-7),(85,98,131,-4),
          (102,94,122,1),(117,78,97,3),(130,41,55,4),(137,4,6,1)],
         cloth,0x584b3e,48,3)
    sweep([cloth(a,39,92,121,-6) for a in np.linspace(-pi,pi,61)],
          2.4,0x322921,n=6,steps=1)
    def peak(a,z,w,y):
        x=w*sin(a)
        return h(x,y+4*cos(a)-.005*x*x+.16*x,z)
    # Increasing z, with the section's depth along Y.
    loft([(28,73,36),(71,85,40),(112,91,36),(145,81,30),
          (162,56,26),(169,24,23),(170,3,22)],peak,0x40342c,32,3,flip=True)

    # The jaw turns with the cap. Taper the throat onto the neck of
    # the existing worker below the beam, in the same local frame.
    def jaw(a,y,w,d,z):
        r=4*G((abs(a-pi)-2.13-.006*(y+100))/.22)*G((y+108)/61)
        return h((w+r)*sin(a),y,z+(d+r)*cos(a))
    loft([(-163,62,66,-48),(-140,63,68,-44),(-102,58,68,-35),
          (-77,56,71,-24),(-48,55,63,-19),(-22,45,54,-18)],jaw,0x97644a,32,3)

def worker_head(points,swatches,origin,axis,style):
    width=dict(wrap=1.055,wave=.995,crop=1.11,cap=1.075)[style]
    def h(x,y,z):
        return origin+axis@V((x*width,y,z))
    height=face_count//face_width
    levels=sorted(set(range(0,height,3))|set(range(47,63,2))|{height-1})
    rows,tones=[],[]
    for j in levels:
        row=[]
        for col in range(0,face_width,2):
            i=j*face_width+col
            x,y,z=turn.T@(points[i]-center)
            row.append(h(x,y,z+2*G((y+34)/11)*G(x/11)))
            shade=G((abs(x)-31)/22)*G((y-1)/10) if z>40 else 0
            # Suppress the original raised-grip expression baked into
            # the Icarus brow. The new arch carries its own shadow.
            color=swatches[i]
            if z>40 and 7<y<24 and abs(x)<55:
                color=tint(color,0xaa7052,.67)
            tones.append(tint(color,0x402a21,.07)-0x090603*round(4*shade))
        rows.append(row)
    grid(rows,skin,caps=True)
    colors[-len(tones):]=tones
    for s in (-1,1):
        def mark(x,y,d):
            return h(s*x,y,face_z(x,y)+d)
        # Narrow lid opening under the bony arch. Keep the whole globe
        # in the shade of the brow, including the exposed sclera.
        def margin(t,v):
            return 31+13*t,.35+.75*t+max(0,1-t*t)**.68*v*(3.9 if v>0 else 3)
        def eye(t,v):
            x,y=margin(t,v)
            return h(s*x,y,max(face_z(x,y)+.8,78-5*t-6*t*t-1.8*v*v))
        ts=np.linspace(-1,1,21)
        start=len(vertices)
        grid([[eye(t,v) for t in ts] for v in np.linspace(-1,1,7)],0x705544,False,s<0)
        for j in range(7):
            for i,t in enumerate(ts):
                r=(13*t+s*2.6)**2+((j-3.5)*1.15)**2
                if r<32:
                    colors[start+j*len(ts)+i]=0x201916 if r<12 else 0x46342a
        for v,r,col in [(1,1.35,dark),(-1,.9,0x794935)]:
            def lid(t,u):
                x,y=margin(t,v)
                return eye(t,v)*(1-u)+mark(x,y+v*7,-1)*u+axis@Z*1.9*sin(u*pi)*(1-t*t)
            grid([[lid(t,u) for t in ts] for u in np.linspace(0,1,5)],
                 0x815039 if v>0 else 0x91583e,False,v*s<0)
            sweep([eye(t,v) for t in ts],r,col,n=6,steps=1)
        sweep([mark(x,16.5-.093*(x-29)-.008*(x-29)**2,1.35) for x in np.linspace(10,54,19)],
              [.7+2.55*sin(t*pi)**.5 for t in np.linspace(0,1,19)],0x5e3a2b,n=6,steps=1)
        sweep([mark(x,-41,1) for x in (7,10,14)],[.8,2.1,.6],dark,n=6)
        # Reuse the ear rims, omitting details hidden under the band.
        first=ears[int(s>0)][0]
        grid([[h(*(turn.T@(points[first+j*36+i]-center))) for i in range(0,36,2)]
              for j in range(0,22,2)],skin,flip=s<0,caps=True)
    sweep([h(x,-65-.002*x*x,face_z(x,-65)+2.1)
           for x in np.linspace(-25,25,17)],1.5,0x5b3329,steps=1)
    if style in ('wave','crop'):
        # The two heads against the sky. A loose wave on the standing
        # man, close sides and a falling forelock on the nearer profile.
        def cut(a,t):
            x,y,z=turn.T@(crown(a,t)-center)
            if style=='wave':
                y+=sin(t*pi)*(4+5*cos(7*a)+3*sin(12*a))-G((a+.2)/.65)*G((t-.47)/.3)*14
            else:
                y-=G((a+.26)/.49)*G(t/.39)*28
            return h(x,y,z)
        grid([[cut(a,t) for a in np.arange(-32,32)*pi/32]
              for t in np.linspace(0,1,17)],hair)
        for a in (-1.24,-.89,-.63,-.56,-.32,-.04,.07,.31,.47,.69,1.13):
            sweep([cut(a,t) for t in np.linspace(.025,.67,10)],
                  [1,2,3,3,3,3,2,2,1,.5],0x483025,n=5,steps=1)
        if style=='crop':
            # Dark projection at the lips, about 10 px long on the
            # 1680-wide print. Its material and purpose are unclear.
            sweep([h(-14,-63,94),h(-18,-69,110),h(-21,-83,132)],6,0x513d30,n=8,steps=1)
        return
    # The edge runs low behind the ear and turns up above the brow.
    # Follow the skull with overlapping cloth folds and a dark tuck at
    # the back. Neither the material nor the fastening is certain.
    def wrap(a,y,w,d):
        side=sin(a)
        front=cos(a)
        edge=13*front-6*side
        ripple=G((y-54)/46)*(2*cos(5*a+.04*y)+2.8*sin(.21*y+1.7*sin(2*a)))
        ripple+=2*sin(11*a+.027*y)*G((y-100)/27)
        return h((w+ripple)*side,y+edge*G((y-29)/67),(d+ripple)*front-6)
    def cropped(a,t):
        x,y,z=turn.T@(crown(a,t)-center)
        if style=='cap':
            return h(x*(1.01-.075*t),y,z-12*max(0,cos(a))**2)
        return h(x*(.99-.39*t),y,z-21*max(0,cos(a))**2)
    grid([[cropped(a,t) for a in np.arange(-32,32)*pi/32]
          for t in np.linspace(0,.19,6)],hair)
    if style=='cap':
        splice_cap(h)
        return
    loft([(12,72,102),(17,81,111),(30,83,111),(46,85,112),(68,80,108),
          (92,69,94),(114,53,70),(129,32,43),(135,6,9)],wrap,0x857661,48,3)
    for y in (21,35):
        sweep([wrap(a,y,84,112) for a in np.linspace(-pi,pi,49)],2.4,0x574c40,n=6,steps=1)
    for i in range(3):
        sweep([h(-49-i*6,24,-72),h(-52-i*6,51,-91+i*7),h(-52-i*5,98-6*i,-78+i*7)],
              [9,16,8],0x46392e,axis@X,n=10)

def seated_body():
    side,_,front=axes(1.24)
    def spine(y):
        return V((-38+((y-227)/52)**2*1.69,y,105+.08*(y-200)))
    # One skin from belt to hairline. Widen into the latissimus, then
    # taper from the shoulder blades up the trapezius into the neck.
    def torso_point(a,y,w,d,x):
        lateral=sin(a)
        q=abs(lateral)
        forward=cos(a)
        chest=max(0,forward)
        back=max(0,-forward)
        clavicle=607+21*q-9*sin(q*pi)
        r=chest*(10*G((y-clavicle)/10)-6*G((y-clavicle-16)/14))
        r+=chest*(13*G((y-535)/53)*G((q-.52)/.42)-5*G(q/.10)*G((y-535)/75))
        r+=back*(13*G((y-527+24*q)/69)*G((q-.63)/.34)-7*G(q/.15)*G((y-469)/147))
        r+=q**3*(7*G((y-448)/65)-4*G((y-314)/40))
        r+=6*G((q-.32-.006*(y-635))/.13)*G((y-683)/49)*chest
        c=V((x,y,105+.096*(y-200)))
        return c+side*((w+r)*lateral)+front*((d+r)*forward)+Y*(5*lateral)
    start=len(vertices)
    loft([(189,146,118,-36),(236,148,117,-42),(308,147,121,-50),
          (391,161,129,-48),(462,175,132,-27),(529,181,129,2),
          (575,180,120,27),(603,165,108,46),(629,131,86,69),
          (652,86,69,90),(684,64,61,118),(721,56,56,144),(773,43,43,161)],
         torso_point,skin,56,4)
    # Open two patches in the rib cage. Starting at the armpit, walk up
    # one edge, over the collarbone and down the opposite side. Each
    # boundary vertex also belongs to the last ring of the upper arm.
    sockets=[]
    for k in (14,46):
        def at(i,j):
            return start+j*56+k+i
        cut={at(i,j) for i in range(-4,5) for j in range(18,30)}
        faces[:]=[f for f in faces if cut.isdisjoint(f)]
        rim=([at(-i,17) for i in range(5)]+[at(-5,j) for j in range(17,30)]+
             [at(i,30) for i in range(-5,5)]+[at(5,j) for j in range(30,17,-1)]+
             [at(i,17) for i in range(5,0,-1)])
        sockets.append(rim)
    seated_arms(sockets)
    def waistline(a,y,w,d):
        r=3*sin(9*a+.016*y)+2*sin(14*a-.023*y)
        return spine(y)+side*((w+r)*sin(a))+front*((d+r)*cos(a))
    loft([(0,99,76),(9,147,127),(54,177,151),(139,178,144),
          (190,169,137),(234,163,131)],waistline,welt,40)
    loft([(196,171,139),(199,174,142),(234,170,140),(239,165,135)],waistline,hide,48,2)
    for a in (-2.4,-1.4,-.65,.5,1.3,2.4):
        sweep([waistline(a,y,w,d) for y,w,d in [(182,162,129),(197,177,145),(235,175,143),(239,147,112)]],8,denim)
    # A folded leather carrier, with the two tool shafts behind the arm.
    loop=waistline(-1.32,218,172,146)
    end=loop+V((-18,-142,50))
    for x in (-26,26):
        sweep([loop+X*x,loop+X*x+V((-3,-47,33)),end+X*x,end+X*x-Z*31],
              [10,13,10,7],hide)
        oval(loop+X*x+Z*9,(5,5,4),brass,n=8,m=5)
    sweep([end-X*54,end+Z*7,end+X*48],16,hide)
    sweep([end+Y*36,end-Y*35,end-Y*292],[15,13,6],0x79705d)
    sweep([end+V((-143,58,1)),end+Y*14,end+V((157,-59,3))],[13,14,9],0x8a7f69)
    sweep([end+V((-130,101,1)),end+V((-143,58,1)),end+V((-156,29,1))],[20,22,15],0x4c4742)

def seated_legs():
    # Work backwards from the lower ledge at -389 mm. Rotate each ring
    # through the bend at the knee. The cloth pools at the heel of the boot.
    for near in (False,True):
        hip=V((-63,118,187) if near else (-2,117,13))
        knee=V((377,111,306) if near else (424,116,133))
        ankle=V((236,-280.5,135) if near else (363,-280.5,4))
        boot(ankle,axes(1.36 if near else 1.44)[0],Y,True)
        folds=[(.6,219,75,14,19,.94),(-.8,124,-85,12,18,1.17),
               (1.28,34,25,11,14,.83),(-1.3,-64,46,16,16,.88),
               (.36,-153,-41,13,17,.96),(1.82,-214,36,12,16,.92)]
        def pant(a,y,w,d):
            t=min(1,max(0,.5+y/254))
            upper=(hip-knee)/430
            lower=(knee-ankle)/390
            tangent=(t*upper+(1-t)*lower).normalized()
            across=tangent.cross(Z).normalized()
            normal=across.cross(tangent)
            o=knee+upper*max(y,0)+lower*min(y,0)+(upper-lower)*(.5*(sqrt(y*y+57**2)-abs(y)))
            r=3*sin(7*a+.013*y)+2*cos(11*a-.021*y)+wrinkle(a,y+23*near,folds)
            p=o+across*((w+r)*sin(a))+normal*((d+r)*cos(a))
            # Clear the leading edge of the flange as the far shin
            # bends back to the footrest. Push along its outward normal.
            outward=V((.43,0,1)).normalized()
            if not near and -203<p[1]<68:
                m=min(1,(68-p[1])/48,(203+p[1])/123)
                p+=outward*max(0,204-p@outward)*m
            if y>110:
                p[1]=max(0,p[1])
            return p
        loft([(-321,76,76),(-292,80,76),(-251,75,74),(-214,85,79),(-170,78,73),
              (-124,90,82),(-48,90,85),(0,97,91),(80,98,91),(171,99,89),
              (275,111,92),(407,124,95),(457,111,72),(504,63,53)],pant,denim,36,4)
        loft([(-325,75,75),(-321,82,81),(-293,86,83),(-289,84,83),(-290,77,74)],pant,faded,32,2)
        sweep([pant(.04,*row) for row in spline([(-290,83,81),(-216,85,80),(-127,90,83),
               (-45,91,86),(48,98,92),(171,99,90),(290,112,93),(422,114,97)],4)],2.8,faded,steps=1)

def join_shoulder(muscle,limb,rim,near,angles,hand_rows):
    n=len(rim)
    # Turn the upper rings up over the deltoid. The inside stops short
    # at the armpit, while the outside reaches the crest of the shoulder.
    inward=axes(1.24)[0]*(1 if near else -1)
    phase=max(angles,key=lambda a:muscle(a,195,62,62)@inward)
    arm_rows=[[muscle(a+phase,*row) for a in angles] for row in spline(limb[2:12],3)]
    for t in np.linspace(.08,1,12):
        row=[]
        for a in angles:
            lift=.5-.5*cos(a)
            y=88+t*(66+161*lift)
            r=50+10*G((y-157)/52)+24*G((y-279)/55)
            row.append(muscle(a+phase,y,r,r-3))
        arm_rows.append(row)
    outer=arm_rows[-1]
    for t in (.2,.4,.6,.8):
        arm_rows.append([p*(1-t)+vertices[j]*t+Y*(sin(t*pi)*11*(1-cos(a)))
                         for a,p,j in zip(angles,outer,rim)])
    start=len(vertices)
    grid(join_wrist(hand_rows,arm_rows),skin)
    faces.append(tuple(range(start+n-1,start-1,-1)))
    end=len(vertices)-n
    for i in range(n):
        k=(i+1)%n
        faces.append((end+i,end+k,rim[k],rim[i]))
    # Relax across the join itself while keeping the collar and arm
    # profiles fixed outside a few rings either side of the socket.
    neighbors={}
    for face in faces:
        for a,b in zip(face,face[1:]+face[:1]):
            neighbors.setdefault(a,set()).add(b)
            neighbors.setdefault(b,set()).add(a)
    region=set(rim)
    for _ in range(5):
        region.update({j for i in region for j in neighbors[i]})
    for _ in range(12):
        updated={i:.36*vertices[i]+.64*sum(vertices[j] for j in neighbors[i])/len(neighbors[i])
                 for i in region}
        for i,v in updated.items():
            vertices[i]=v

def resting_hand(wrist,near,muscle,limb,rim):
    # Back of the near hand towards the camera, far palm down on denim.
    width,back=(Y,Z) if near else (-Z,Y)
    def hand(x,y,z):
        return wrist+X*x+width*y+back*z
    def palm(a,x,w,d):
        y=w*sin(a)
        z=d*cos(a)-.055*x
        for i in range(4):
            z+=max(cos(a),0)*(4*G((x-81)/15)+2*G((x-55)/29))*G((y-33+22*i)/6)
        if not near:
            z-=7*max(0,cos(a))*G((x-40)/43)
        return hand(x,y,z)
    # As on the cable, bridge corresponding rings, then soften the wrist.
    n=len(rim)
    angles=np.arange(n)*2*pi/n
    palm_rows=[(101,22,6),(96,36,13),(86,42,19),(68,44,23),(35,38,26),(8,32,29)]
    hand_rows=[[palm(a,*row) for a in angles] for row in spline(palm_rows,3)]
    join_shoulder(muscle,limb,rim,near,angles,hand_rows)

    def grip(u,v,z):
        return hand(119+u*cos(.17)+v*sin(.17),13-u*sin(.17)+v*cos(.17),z)
    for i in range(4):
        y=32-21*i
        reach=(.95,1,.92,.75)[i]
        if near:
            # In the plane of the cigarette, pinch the paper between
            # index and middle finger. Fold the other two into the palm.
            if i<2:
                s=1-2*i
                path=[(-43,y-19,-6,10),(-24,12*s,0,11),(-7,13*s,0,10),
                      (1,14*s,-2,10.7),(14,14*s,-4,9.6),(24,13*s,-6,9.4),
                      (33,12*s,-11,8.6),(39,12*s,-16,7),(43,11*s,-22,3)]
            else:
                k=i-2
                path=[(-43,-28-21*k,-6,10),(-24,-33-21*k,1,10),(-13,-35-20*k,1,10),
                      (-2-6*k,-36-20*k,0,10.5),(8-8*k,-37-20*k,-6,9),
                      (15-10*k,-38-19*k,-13,9),(17-11*k,-39-19*k,-24,8),
                      (16-11*k,-39-19*k,-33,7),(14-11*k,-39-19*k,-36,3)]
            points=[grip(u,v+(4 if i>=2 else 0),z) for u,v,z,_ in path]
            radii=[r*(.9 if i==3 else 1) for *_,r in path]
        else:
            path=[(0,0,10),(16,1,11),(36,0,9),(44,0,10.5),(53,-2,9),
                  (65,-4,9.4),(76,-8,8.8),(83,-11,7),(87,-13,2.5)]
            points=[hand(79+u*reach,y*(1+.0012*u),v-19*(u/80)**2) for u,v,_ in path]
            radii=[r*reach for _,_,r in path]
        start=len(vertices)
        sweep(points,radii,skin,back,12,2)
        if near and i<2:
            # Flatten the pads against tangent planes so even the
            # diagonals of the exported triangles clear the cylinder.
            axis=grip(1,0,-4)-grip(0,0,-4)
            outward=grip(0,s,-4)-grip(0,0,-4)
            for j in range(start,len(vertices)):
                p=vertices[j]-grip(-12,0,-4)
                if p@axis>-8:
                    vertices[j]+=outward*max(0,5.92-p@outward)
        # A sliver of nail and a darker crease at the first joint.
        if not near or i<2:
            sweep([points[5]+back*7*reach,points[6]+back*7*reach,points[7]+back*6*reach],
                  [2,4,2],0xd19173,width,6,2)
        sweep([points[3]+width*v+back*(10.4-.065*v*v)*reach for v in (-6,0,6)],
              [.3,1,.3],flush,width,5,2)
    thumb=([(6,16,0),(28,29,-10),(48,35,-17),(67,39,-23),
            (88,35,-24),(106,24,-23),(110,21,-22)] if near else
           [(6,16,0),(28,30,-6),(48,43,-9),(67,50,-12),
            (88,46,-17),(106,39,-17),(110,36,-17)])
    sweep([hand(*p) for p in thumb],
          [14,21,18,14,13,10,3],skin,back,14)
    if near:
        # Keep the paper and ash in the same moving mesh as the grip.
        sweep([grip(0,0,-4),grip(84,0,-4)],5.7,0xfffbee,Z,12,1)
        sweep([grip(84,0,-4),grip(88,0,-4)],[5.7,5.1],0xbb6741,Z,12,1)

def seated_arms(sockets):
    for near,rim in zip((False,True),sockets):
        shoulder=V((24,580,274) if near else (115,586,-9))
        elbow=V((57,332,347) if near else (149,301,-67))
        wrist=V((285,373,377) if near else (273,234,132))
        muscle,limb=arm_sections(shoulder,elbow,wrist)
        def exposed(a,y,w,d):
            # Broaden the shoulder into the back. Carve the inside of
            # the elbow and bring out the ridge of the ulna.
            p=muscle(a,y,w,d)
            p+=Z*(1 if near else -1)*(8*G((y-280)/76)-34*G((y-374)/45))
            p+=X*(8*G((y-159)/54)-6*G((y-37)/34))
            p-=Y*(6*G((y+13)/29)*G((cos(a)-.65)/.37))
            if near:
                # Deltoid insertion, lateral head of the triceps and
                # the bony point on the outside of the flexed elbow.
                p+=Z*G((p[2]-344)/44)*(6*G((y-255)/42)-4*G((y-187)/26)
                                       +5*G((y-130)/63)*G((p[0]-15)/27))
                p+=V((-.64,-.66,.5))*8*G((p[0]-25)/22)*G((y-7)/31)
            return p
        resting_hand(wrist,near,exposed,limb,rim)

def patina():
    # Matte vertex colours. Give the shoulder blade and elbow warmer
    # ridges, shade the armpit, jaw and inner arm, lift the finger planes.
    for i,(x,y,z) in enumerate(vertices):
        color=colors[i]
        if color==skin:
            grain=sin(x*.168+y*.29)*sin(z*.18)
            shade=G((x-26)/120)*G((y-459)/115)*G((z-245)/56)
            shade+=G((x-164)/85)*G((y-661)/50)
            shade+=.53*G((x-62)/43)*G((y-366)/22)*G((z-345)/47)
            shade+=.6*G((x+23)/75)*G((y-488)/43)*G((z-268)/80)
            warm=G((x-54)/65)*G((y-315)/55)+G((x-373)/54)*G((y-360)/52)
            light=G((y-594)/49)*G((x-39)/79)+G((x-401)/98)*G((y-386)/58)
            light+=.85*G((x-363)/24)*G((z-391)/20)*G((y-378)/41)
            light+=.78*G((x-37)/22)*G((y-317)/24)*G((z-385)/32)
            # The far hand sits in the shade of the near forearm.
            shade+=G((y-234)/76)*G((z-105)/110)*G((x-356)/146)
            shade+=.7*G((x+38)/56)*G((y-425)/135)*G((z-261)/103)
            shade+=G((y-496)/104)*G((x-134)/102)*G(z/118)
            value=round(2*light-5*shade+.55*grain)
            colors[i]=0xaf7858+0x080604*value-0x010605*round(warm*2)
        elif color==denim:
            wear=G((x-411)/95)*G((y-138)/120)
            shadow=G((y-9)/61)+G((x-10)/93)*G((y-254)/60)
            colors[i]+=0x040403*round(2*wear-2*shadow+.43*sin(y*.073+x*.037)+.41*sin(z*.106))

# Girders and Workers, NMFF.003711. Work in the floor set's millimetres
# until packing, so the hands can be laid out from the two steel sections.
def section(start,end,ref):
    up=(end-start).normalized()
    side=up.cross(ref).normalized()
    return side,up,side.cross(up)

def trousers(hip,knee,ankle,cloth):
    boot(ankle,-X,Y,True)
    # Break the hem over the boot and bunch the cloth behind the knee.
    # Parallel sections turn into the thigh around the kneecap.
    low=(knee-ankle).normalized()
    high=(hip-knee).normalized()
    normal=low.cross(high).normalized()
    folds=[(0,-328,23,13,8,1.4),(2,-292,-28,12,10,1.8),(-1,-257,41,18,8,1.7),
           (1,-51,25,14,9,2.2),(2,6,-28,11,7,1.7),(-1,36,-33,14,10,2),
           (.2,87,45,18,8,1.5),(2.2,235,64,16,8,1.6)]
    def leg(a,y,w,d):
        t=min(1,max(0,.5+y/205))
        axis=(low*(1-t)+high*t).normalized()
        side=axis.cross(normal)
        p=knee+(knee-ankle)*min(y,0)/390+(hip-knee)*max(y,0)/392
        p=p+(high-low)*.5*(sqrt(y*y+90**2)-abs(y))
        r=wrinkle(a,y,folds)+3.2*sin(6*a+.007*y)+1.6*sin(10*a-.018*y)
        # Ease the inside of the bend at deep flexion.
        inside=1-.42*t*(1-t)*(1-low@high)*max(0,-sin(a))
        return p+side*((w+r)*inside*sin(a))+normal*((d+r)*cos(a))
    loft([(-355,62,61),(-350,73,74),(-328,71,76),(-302,65,68),(-266,74,73),
          (-165,82,80),(-81,79,76),(-25,78,81),(17,83,81),(62,83,82),
          (143,91,89),(249,102,93),(343,104,98),(392,88,85),(421,54,54)],
         leg,cloth,28,3)

glove,gauntlet=0x604738,0x735544

def grip(edge,top,z,beam):
    # A leather palm across the flange, four fingers down the outside.
    # On the thin beam they return under the lip. The splice column has
    # a vertical wall here instead. Its opposite face catches the thumb.
    def g(x,y,d):
        return V((edge+x,top+y,z+d))
    reach=.62 if beam else .73
    def pad(a,x,y,w,d):
        return g(x*reach,max(.25,y+d*cos(a)),w*sin(a))
    loft([(78,108,32,29),(73,66,41,39),(57,32,45,31),
          (27,24,51,27),(8,24,48,23),(-2,22,40,14)],pad,glove,20,3,flip=True)
    first=len(vertices)
    for i,d in enumerate([-35,-12,12,35]):
        k=[6,0,2,11][i]
        path=[g(14,25,d),g(-8,21,d),g(-19,9,d),g(-19,-15,d)]
        if beam:
            path.extend([g(-13,-37,d),g(3,-38,d),g(18-k,-34,d)])
        else:
            path.extend([g(-14,-40+k,d),g(-11,-53+k,d),g(-10,-60+k,d)])
        sweep(path,[13,12,11,11,10,9,5],glove,Z,n=10,steps=3)
    # Flatten the inner knuckles along the outside face. Keep the
    # return under the beam clear of the small arris at y = -17.
    for p in vertices[first:]:
        y=p[1]-top
        if p[0]<edge and y<6 and (not beam or y>-30):
            gap=2 if beam else .3
            p[0]=min(edge-gap,p[0]+8.7*G((y+9)/21))
        if beam and y<-30 and p[0]>edge:
            p[1]+=min(-26.3-y,5.7)
    if beam:
        s=1 if z>-5500 else -1
        sweep([g(69,43,21*s),g(52,27,46*s),g(30,14,61*s),g(17,11,66*s)],
              [20,17,13,9],gauntlet)
    else:
        sweep([g(58,47,24),g(64,26,41),g(58,6,51),g(54,-18,53)],
              [19,16,12,8],gauntlet)
    return g(77*reach,92,0)

def loose_hand(wrist):
    def palm(a,y,w,d):
        return wrist+V((d*cos(a)-.25*y,y,w*sin(a)))
    loft([(-92,32,13),(-77,49,26),(-43,46,31),(-6,37,36),(22,30,28)],palm,glove,20,2)
    for i,d in enumerate([-34,-11,12,35]):
        k=[7,0,8,18][i]
        sweep([wrist+V((x,y,d)) for x,y in [(17,-72),(26,-100),(54,-122+k),
              (77,-118+k),(84,-98+k)]],[12,12,11,10,6],glove,n=9,steps=2)
    sweep([wrist+V(p) for p in [(5,-25,18),(7,-40,45),(18,-64,54),(39,-90,45)]],
          [16,17,14,7],gauntlet)

def connector_arm(shoulder,elbow,wrist,bare):
    surface,limb=arm_sections(shoulder,elbow,wrist)
    if bare:
        loft(limb,lambda a,y,w,d:surface(a,y,w*1.035,d*1.035),skin,28,3)
    else:
        def sleeve(a,y,w,d):
            r=wrinkle(a,y,[(1,35,-27,10,8,1.5),(-2,-35,33,11,6,2),
                           (.3,-86,32,15,8,2),(2,-165,-14,12,6,1.7),(-1,224,43,16,6,2)])
            r+=3*sin(7*a+.013*y)
            return surface(a,y,w+r+9,d+r+9)
        loft(limb[3:],sleeve,0xb39a77,24,3)
    loft([(-296,36,36),(-282,44,45),(-251,46,45),(-198,54,54),
          (-190,58,58),(-183,58,58),(-181,47,46)],surface,gauntlet,20,2)
    loft([(-197,57,57),(-193,60,60),(-187,60,60)],surface,hide,20,2)

def connectors(points,swatches):
    for bare in (False,True):
        if bare:
            hip,shoulder,head=map(V,[(2195,393,-4885),(2042,644,-5350),(1853,757,-5541)])
            nose=V((-.996,-.16,.11))
            cloth=0x50483f
            # Keep the knees either side of the rib cage.
            legs=[((1921,313,-5058),(2111,108.5,-4705)),
                  ((2370,352,-5274),(2247,108.5,-5043))]
            front=V((-.375,0,-1))
        else:
            hip,shoulder,head=map(V,[(2155,901,-6837),(1930,1351,-6910),(1784,1493,-6843)])
            nose=V((-.42,-.72,.63))
            cloth=denim
            legs=[((2044,527,-6610),(2140,108.5,-6655)),
                  ((2000,508,-7066),(2164,108.5,-7030))]
            front=V((-1,0,.095))
        side,up,fwd=section(hip,shoulder,front)
        def at(x,y,z):
            return hip+side*x+up*y+fwd*z
        def trunk(a,y,w,d):
            c,s=cos(a),sin(a)
            if bare:
                # Taper from the chest down into the waist. Paired planes
                # of the pectorals and shoulder blades meet at the sternum.
                r=(13*G((abs(s)-.48)/.36)-6*G(s/.1))*G((y-396)/77)
                r+=5*cos(5*a)*G((y-286)/109)-7*G((y-327-26*c)/12)*max(c,0)
                r+=7*cos(2*a)*G((y-123)/24)
                r+=5*sin(6*a+.018*y)*G((y-296)/109)+3*cos(8*a-.012*y)*G((y-350)/136)
            else:
                r=4*sin(7*a+.01*y)+3*cos(12*a+.004*y)
                r+=wrinkle(a,y,[(1,184,28,13,9,2),(-1,278,-43,16,9,1.8),(2,133,-30,14,9,1.6)])
            return at(s*(w+r),y,c*(d+r))
        for s,(knee,ankle) in zip((1,-1),legs):
            trousers(hip+side*87*s,V(knee),V(ankle),cloth)
        loft([(-111,67,66),(-86,141,109),(-41,175,136),(31,172,137),
              (84,155,119),(116,149,120)],trunk,cloth,32,3)
        loft([(81,158,126),(90,159,127),(115,156,126),(120,151,122)],trunk,cloth,32,2)
        chest=[(68,143,110),(134,150,118),(215,156,122),(318,180,133),
               (389,191,137),(440,194,127),(477,182,102),(500,140,79),(520,61,60)]
        loft(chest,trunk,skin if bare else 0xb39a77,40,4)
        nape=head-nose*37-Y*41
        sweep([shoulder-up*55,shoulder+up*23,nape,head-nose*37],
              [99,86,58,46],skin,side,n=24)
        if bare:
            for s in (-1,1):
                sweep([at(14*s,441,121),at(72*s,455,114),at(158*s,471,66)],
                      [6,10,5],skin,up)
            # One shoulder leads. Each palm turns over the near edge.
            connector_arm(shoulder+side*177,V((1922,355,-5272)),grip(2037.5,0,-5381,True),True)
            connector_arm(shoulder-side*176,V((2066,350,-5634)),grip(2037.5,0,-5665,True),True)
        else:
            # Full bib, bound edge, clasps and two continuous
            # braces following the shoulder seam onto the back.
            levels,*widths=np.array(chest).T
            def bib_panel(a,t):
                y=85+t*(292-65*a*a)
                w,d=[np.interp(y,levels,col) for col in widths]
                return trunk(a,y,w+14,d+13)
            grid([[bib_panel(a,t) for a in np.linspace(-1.56,1.56,33)]
                  for t in np.linspace(0,1,21)],denim,False)
            sweep([bib_panel(a,1) for a in np.linspace(-1.56,1.56,33)],4,faded,n=6,steps=1)
            for s in (-1,1):
                button=bib_panel(s*.56,.97)
                path=[button,at(111*s,437,113),at(119*s,486,73),at(120*s,510,6),
                      at(118*s,496,-65),at(104*s,443,-112),at(64*s,350,-129),
                      at(47*s,245,-124),at(36*s,108,-120)]
                grid([[V(p)+side*v for v in (-23,0,23)] for p in spline(path,4)],denim,False)
                for v in (-22,22):
                    sweep([p+side*v for p in path],3,faded,n=6)
                oval(button+fwd*6,(11,11,6),brass,(side,up,fwd),12,6)
                sweep([at(65*s,511,12),at(72*s,495,67),at(61*s,458,108),at(23*s,427,129)],
                      [27,23,15,2],shirt,n=12)
            connector_arm(shoulder-side*169,V((1866,1090,-7149)),grip(1600,1120,-7288,False),False)
            wrist=V((1818,903,-6634))
            connector_arm(shoulder+side*171,V((1986,1107,-6634)),wrist,False)
            loose_hand(wrist)
        horizontal=Y.cross(nose).normalized()
        axis=np.column_stack((horizontal,nose.normalized().cross(horizontal),nose.normalized()))
        axis=axis@rotate(0,1,.06 if bare else .29)
        worker_head(points,swatches,head,axis,'crop' if bare else 'wave')

    for i,p in enumerate(vertices):
        x,y,z=p
        if colors[i]==skin:
            shadow=G((y-670)/119)*G((z+5430)/165)+G((x-2145)/83)*G((y-398)/217)
            warm=G((y-335)/63)
            shade=G((x-1950)/135)*G((y-533)/89)+.55*G((z+5150)/140)*G((y-428)/88)
            colors[i]=0xb47a56-0x080503*round(shadow*4+shade*3)-0x010604*round(2*warm)
        if colors[i] in (denim,0x50483f,0xb39a77):
            colors[i]+=0x050504*round(.62*sin(y*.046+z*.036)+.68*sin(x*.031))
        vertices[i]=p-V((2000,800,-6000))

def pack():
    # Use a fixed diagonal for identical topology in the two interpreters.
    tri = np.array([(p[0],p[i],p[i+1]) for p in faces for i in range(1,len(p)-1)],dtype=int)
    # Drop the interior points of the two replaced socket patches. Keep
    # original indices for assigning finishes, then pack both outputs alike.
    used,packed=np.unique(tri.ravel(),return_inverse=True)
    packed=packed.reshape(tri.shape)
    palette = sorted(set(colors))
    dyes = np.array([[(int(c)>>i & 255)/255 for i in (16,8,0)]+[1] for c in palette])
    indices = np.searchsorted(palette,colors)
    return tri,used,packed,dyes,indices

def encode(tri,used,packed,dyes,indices):
    pos = np.rint(np.array(vertices)[used]*20)
    assert np.abs(pos).max()<32768 and len(dyes)<256
    return (struct.pack('<III',len(pos),len(tri),len(dyes))+bytes(np.rint(dyes*255).astype('u1'))
            +bytes(indices[used].astype('u1'))+bytes(np.diff(pos,axis=0,prepend=0).astype('<i2'))
            +bytes((packed-np.arange(len(tri))[:,None]//2).astype('<i4')))

def export(name,*meshes):
    path = root/'public/empire-state/figure'/(name+'.bin')
    path.parent.mkdir(exist_ok=True)
    path.write_bytes(gzip.compress(b''.join(meshes),compresslevel=9,mtime=0))
    print(name,sum(struct.unpack_from('<I',m)[0] for m in meshes),'vertices',
          sum(struct.unpack_from('<I',m,4)[0] for m in meshes),'triangles',path.stat().st_size,'bytes')

tri,used,packed,dyes,indices=pack()
if '--export' in sys.argv:
    export('icarus',encode(tri,used,packed,dyes,indices))
    original=vertices,faces,colors
    vertices,faces,colors=[],[],[]
    axis=rotate(0,1,-.09)@rotate(2,0,.485)@rotate(1,2,.08)
    worker_head(original[0],original[2],V((180,779,174)),axis,'wrap')
    seated_body()
    seated_legs()
    patina()
    export('rest',encode(*pack()))
    vertices,faces,colors=[],[],[]
    connectors(original[0],original[2])
    pair=encode(*pack())
    # Same request, separate local frame for the lower man's head turn.
    vertices,faces,colors=[],[],[]
    worker_head(original[0],original[2],V((0,0,0)),np.eye(3),'cap')
    export('iron',pair,encode(*pack()))
    vertices,faces,colors=original

if '--geometry-only' in sys.argv:
    sys.exit(0)

import bpy
from mathutils import Matrix, Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
# Assemble the same indexed surface for Cycles and the player.
mesh = bpy.data.meshes.new('Ironworker')
mesh.from_pydata([tuple(vertices[i]*.001) for i in used],[],packed.tolist())
mesh.update()
mesh.shade_smooth()
worker = bpy.data.objects.new('Icarus',mesh)
scene.collection.objects.link(worker)
attr = mesh.color_attributes.new(name='Dye',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',np.power(dyes[indices[used]],2.2).astype('f').ravel())
mat = bpy.data.materials.new('Workwear')
mat.use_nodes = True
nodes = mat.node_tree.nodes
bs = nodes.get('Principled BSDF')
dye = nodes.new('ShaderNodeVertexColor')
dye.layer_name = 'Dye'
mat.node_tree.links.new(dye.outputs[0],bs.inputs['Base Color'])
# Cycles-only microrelief in object metres. Fine roughness breaks up the
# broad highlight on the cotton while keeping the brass and eyes clear.
bs.inputs['Roughness'].default_value = .54
mesh.materials.append(mat)
surface_ids=np.zeros(len(vertices),dtype='i')
def finish(name,roughness,scale,strength,distance):
    material=mat.copy()
    material.name=name
    tree=material.node_tree
    shader=tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=roughness
    texture=tree.nodes.new('ShaderNodeTexNoise')
    texture.inputs['Scale'].default_value=scale
    texture.inputs['Detail'].default_value=2
    coord=tree.nodes.new('ShaderNodeTexCoord')
    bump=tree.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=strength
    bump.inputs['Distance'].default_value=distance
    tree.links.new(coord.outputs['Object'],texture.inputs['Vector'])
    tree.links.new(texture.outputs['Fac'],bump.inputs['Height'])
    tree.links.new(bump.outputs['Normal'],shader.inputs['Normal'])
    mesh.materials.append(material)
    return len(mesh.materials)-1

flesh=finish('Weathered skin',.57,1320,.24,.00024)
cotton=finish('Cotton drill',.83,880,.38,.0005)
trim=finish('Swept hair',.49,1750,.27,.00024)
surface_ids[:hair_start]=flesh
surface_ids[hair_start:neck_start]=trim
surface_ids[neck_start:fabric_start]=flesh
surface_ids[arms_start:set_start]=flesh
surface_ids[np.isin(colors,[denim,faded,welt,thread,shirt,rib])]=cotton
surface_ids[np.isin(colors,[0xd39478,0xe1b292])]=0
# Feed per-vertex roughness into skin only. Leave a broad, matte rim
# over the temples where the rear softbox grazes the cheek in close-up.
skin_mat=mesh.materials[flesh]
tree=skin_mat.node_tree
principled=tree.nodes.get('Principled BSDF')
principled.inputs['Specular IOR Level'].default_value=.24
values=np.full((len(vertices),4),.58,dtype='f')
values[:len(roughness),:3]=np.where(roughness>0,roughness,.58)[:,None]
values[:,3]=1
finish_attr=mesh.color_attributes.new(name='Skin roughness',type='FLOAT_COLOR',domain='POINT')
finish_attr.data.foreach_set('color',values[used].ravel())
read_finish=tree.nodes.new('ShaderNodeVertexColor')
read_finish.layer_name='Skin roughness'
tree.links.new(read_finish.outputs['Color'],principled.inputs['Roughness'])

def optical(name,rough,specular):
    material=mat.copy()
    material.name=name
    bsdf=material.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value=rough
    bsdf.inputs['Specular IOR Level'].default_value=specular
    mesh.materials.append(material)
    return len(mesh.materials)-1

surfaces={'trousers':finish('Worn denim',.64,880,.28,.00037),
          'eye':optical('Sclera',.31,.28),
          'iris':optical('Iris and pupil',.65,.05),
          'water':optical('Tear film',.145,.46),
          'lip':finish('Vermilion',.46,1660,.12,.00016),
          'lash':optical('Upper lashes',.58,.18)}
for start,end,kind in finishes:
    surface_ids[start:end]=surfaces[kind]
mesh.polygons.foreach_set('material_index',surface_ids[tri[:,0]])

# The player uses an opaque surface. Add a transparent corneal shell
# for Cycles only. The small reflected fraction images the actual area
# lights, so the highlight moves over the iris when the view changes.
clear=bpy.data.materials.new('Corneal reflection')
clear.use_nodes=True
tree=clear.node_tree
mirror=tree.nodes.get('Principled BSDF')
mirror.inputs['Metallic'].default_value=1
mirror.inputs['Base Color'].default_value=(1,1,1,1)
mirror.inputs['Roughness'].default_value=.085
window=tree.nodes.new('ShaderNodeBsdfTransparent')
mix=tree.nodes.new('ShaderNodeMixShader')
mix.inputs[0].default_value=.055
tree.links.new(window.outputs[0],mix.inputs[1])
tree.links.new(mirror.outputs[0],mix.inputs[2])
tree.links.new(mix.outputs[0],tree.nodes.get('Material Output').inputs['Surface'])
for index,(o,g,r) in enumerate(corneas):
    u=hy.cross(g).normalized()
    v=g.cross(u)
    points=[o+g*r]
    patches=[]
    segments=64
    for t in np.linspace(0,np.arcsin(limbus/r),17)[1:]:
        k=len(points)
        for j in range(segments):
            a=2*pi*j/segments
            points.append(o+r*(g*cos(t)+(u*cos(a)+v*sin(a))*sin(t)))
            p=k+j
            q=k+(j+1)%segments
            patches.append((0,p,q) if k==1 else (p-segments,p,q,q-segments))
    dome=bpy.data.meshes.new('Cornea')
    dome.from_pydata([tuple(p*.001) for p in points],[],patches)
    dome.update()
    dome.shade_smooth()
    dome.materials.append(clear)
    scene.collection.objects.link(bpy.data.objects.new('Cornea '+str(index+1),dome))

scene.render.engine='CYCLES'
scene.cycles.device='CPU'
final = '--final' in sys.argv
scene.cycles.samples=40 if final else 3
scene.cycles.max_bounces=3
scene.cycles.use_denoising=True
scene.world=bpy.data.worlds.new('Sky')
scene.world.color=(.36,.41,.47)
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.resolution_percentage=100 if final else 47
scene.render.image_settings.file_format='PNG'
def light(loc,energy,size,color):
    lamp = bpy.data.lights.new('Daylight','AREA')
    lamp.energy,lamp.size,lamp.color = energy,size,color
    ob = bpy.data.objects.new('Softbox',lamp)
    scene.collection.objects.link(ob)
    ob.location=loc
    ob.rotation_euler=(Vector(Y*.45-V(loc))).to_track_quat('-Z','Y').to_euler()
light((-3,3,2),360,1.7,(1,.88,.74))
light((1,2,-2),410,1.6,(.91,.94,1))
light((2,.3,3),85,3,(.85,.91,1))
cam=bpy.data.objects.new('Plate',bpy.data.cameras.new('Lens'))
scene.collection.objects.link(cam)
scene.camera=cam
output.mkdir(exist_ok=True,parents=True)
def view(name,target,direction,height,w=1200,h=1600,up=Y):
    if '--'+name not in sys.argv and '--all' not in sys.argv:
        return
    z=V(direction).normalized()
    x=up.cross(z).normalized()
    cam.rotation_euler=Matrix(np.array([x,z.cross(x),z]).tolist()).transposed().to_euler()
    cam.location=Vector(V(target)*.001+z*3)
    cam.data.type='ORTHO'
    cam.data.ortho_scale=height*.001*max(1,w/h)
    if name=='scene':
        # Crop the matched plate about the worker while retaining its perspective.
        cam.location=(0,0,1540/165)
        cam.data.type='PERSP'
        cam.data.sensor_fit='VERTICAL'
        cam.data.sensor_height=36
        cam.data.lens=36*(1540/165)/(height*.001)
        cam.data.shift_x=target[0]/height
        cam.data.shift_y=target[1]/height
    scene.render.resolution_x,scene.render.resolution_y=w,h
    scene.render.filepath=str(output/(name+'.png'))
    bpy.ops.render.render(write_still=True)
view('face',center,hz+hx*.36,341,1300,1500,hy)
view('front',(-235,309,-90),(-.64,.04,.77),2240)
view('three-quarter',(-240,320,-65),(.47,.08,.88),2150)
view('scene',(-255,320,-60),Z,2090)
view('hands',(-407,474,0),(-.4,.23,.93),440,1550,1200)
view('reach',(-659,1100,0),(.55,.22,1),370,1350,1350)
