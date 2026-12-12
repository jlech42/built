const shape=u=>u*(1-u)*(2*u-1)*.66+u
export const dolly=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*shape(u))
