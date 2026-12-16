export const cols=[];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function resolve(p,r){p.x=clamp(p.x,-60,60);p.z=clamp(p.z,-72,68);for(const c of cols){const cx=clamp(p.x,c.x0,c.x1),cz=clamp(p.z,c.z0,c.z1),dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;if(d2<r*r){if(d2>1e-6){const d=Math.sqrt(d2);p.x+=dx/d*(r-d);p.z+=dz/d*(r-d)}else p.x=c.x1+r}}}
