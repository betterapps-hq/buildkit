precision highp float;
/** @resolution */
uniform vec2 resolution;
/** @time */
uniform float time;
/**
 * @label Projection scale
 * @default 1
 * @range 0.25, 2
 */
uniform float scale;
/**
 * @label Ink
 * @color
 * @default #2663FF
 */
uniform vec3 ink;
void main(){
vec2 p=(gl_FragCoord.xy-.5*resolution)/resolution.x*900./scale;
vec2 v=vec2(p.y + p.x*.529,p.y - p.x*.529);
vec2 g=abs(mod(v+25.,50.)-25.);
float d=min(g.x,g.y);
float plane=smoothstep(227.,325.,abs(p.x)+abs(p.y)*1.04);
float edge=1.-smoothstep(310.,448.,abs(p.x));
float fade=1.-smoothstep(.27,.5,abs(gl_FragCoord.y/resolution.y-.5));
float alpha=plane*fade*edge;
float lines=1.-smoothstep(.10,.85,d);
float join=1.-smoothstep(.60,1.9,length(g));
float shift=mod(time*50.,900.)-450.;
float traces=(1.-smoothstep(.1,1.,min(abs(v.x-200.),abs(v.y+250.))))*exp(-.00019*pow(abs(p.x-shift),2.));
float light=exp(-.000007*dot(p,p));
float value=(.09*lines+.26*join+.63*traces+.044*light)*alpha;
gl_FragColor=vec4(mix(vec3(1.),ink,value),1.);
}