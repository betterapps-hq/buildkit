precision highp float;
/** @resolution */
uniform vec2 resolution;
/** @time */
uniform float time;
/**
 * @label Cobalt
 * @color
 * @default #1C57FF
 */
uniform vec3 blue;
/**
 * @label Flow speed
 * @default 0.13
 * @range 0, 0.35
 */
uniform float speed;
void main(){
vec2 uv=gl_FragCoord.xy/resolution;
float t=time*speed;
float x=uv.x;
float y=uv.y;
float pi=3.14159265;
float outer=pow(abs(x*2.-1.),2.4);
vec3 c=vec3(.985,.996,1.);
float z=y-.048-.033*cos(x*7.2+t);
c=mix(c,vec3(.79,.867,1.),.76*exp(-6.*max(0.,z-outer*.12)));
for(int i=0;i<3;i++){
float k=float(i);
float a=k*2.25+t*.54;
float crest=.066+.035*k+(.31+.095*k)*outer+(.085+outer*.085)*sin(x*6.1+a+.63*cos(x*11.-a))+.047*cos(x*11.+a+t*.6);
float thick=(.043+.032*k+.16*outer)*(.70+.44*cos(10.*x-1.4*a));
float dist=(y-crest)/thick;
float marks=14.*dist+1.6*sin(3.4*dist+4.*x+a);
float alias=smoothstep(.038,.172,thick*resolution.y/500.);
float fil=pow(max(0.,cos(marks*6.283)),5.)*alias+.18*(1.-alias);
float body=exp(-dist*dist*1.65);
float veil=exp(-dist*dist*.45);
float rim=exp(-abs(dist-.53)*19.);
vec3 tone=mix(blue,vec3(.39,.69,1.),.5+.48*cos(a+x*7.+dist*.87));
c=mix(c,tone,min(.95,.06*veil+.26*body+.62*fil*veil+.17*rim));
c=mix(c,vec3(1.),min(.61,.29*body*pow(max(0.,-cos(marks*6.283)),3.)*alias));
}
c=mix(vec3(1.),c,(1.-smoothstep(.67,1.,y))*smoothstep(0.,.07,y));
float clear=smoothstep(.09,.40,y)*(1.-smoothstep(.18,.52,abs(x-.5)));
c=mix(c,vec3(.99,.995,1.),.86*clear);
gl_FragColor=vec4(c,1.);
}