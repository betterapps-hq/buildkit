precision highp float;
/** @resolution */
uniform vec2 resolution;
/** @time */
uniform float time;
/**
 * @label Diagram background
 * @color
 * @default #091020
 */
uniform vec3 ground;
/**
 * @label Filament color
 * @color
 * @default #205AFB
 */
uniform vec3 strand;
/**
 * @label Signal speed
 * @default 0.24
 * @range 0, 0.5
 */
uniform float speed;
float rand(vec2 p){return fract(sin(dot(p,vec2(113.1,397.7)))*27845.492);}
void main(){
vec2 uv=gl_FragCoord.xy/resolution;
vec2 xy=vec2(uv.x*780.,(1.-uv.y)*620.);
vec2 p=xy-vec2(120.,310.);
vec2 g=mod(p+10.,20.)-10.;
float t=time*speed;
float r=length(p*vec2(1.,.7));
float dots=(1.-smoothstep(.18,1.15,length(g)))*.195;
float nebula=exp(-.000012*r*r);
vec3 c=ground+vec3(.17,.41,.94)*dots+strand*nebula*.126;
float u=clamp(p.x/290.,0.,1.);
float spread=sin(u*3.14159265);
float ears=smoothstep(-45.,3.,p.x)*(1.-smoothstep(288.,338.,p.x));
float join=u*u*(3.-2.*u);
float envelope=smoothstep(0.,.42,u)*(1.-smoothstep(.56,1.,u));
for(int i=0;i<3;i++){
float index=float(i)-1.;
float dy=p.y-index*170.*join;
float freq=6.283*(u*.84+t*.22+index*.45);
float offset=6.*sin(freq)*spread;
float width=3.4+spread*(20.+index*index*19.+5.*sin(freq+1.8));
float steep=(1.+.46*abs(index)*spread);
float d=(dy-offset)/steep;
float z=d/width;
float pulse=exp(-.0006*pow(abs(p.x-385.*fract(t+index*.34)+50.),2.));
float f=z*11.5+sin(4.6*z+freq)*1.5+sin(z*2.2-freq)*1.3;
float striation=abs(fract(f)-.5)*width/11.5;
float profile=exp(-2.*z*z);
float beam=(.13+.72*exp(-striation*striation*8.))*profile;
float rim=exp(-abs(d+.43*width)*1.12)+.65*exp(-abs(d-.63*width)*.87);
float flash=exp(-abs(d)*1.95);
float haze=exp(-abs(d)*.039);
c+=ears*((strand*(.30*haze+beam*1.1+.2*profile)+vec3(.30,.65,1.)*(.75*rim+.81*flash+.16*beam))*(.93+.67*pulse)+vec3(.75,.91,1.)*(flash+rim+beam*.23)*pulse);
}
c+=strand*exp(-r*.026)*1.5;
c=mix(ground,c,smoothstep(0.,100.,xy.x)*smoothstep(0.,86.,min(xy.y,620.-xy.y))*(1.-smoothstep(640.,780.,xy.x)));
gl_FragColor=vec4(c,1.);
}