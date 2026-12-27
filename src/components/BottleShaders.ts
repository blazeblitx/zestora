// Project two depths inside the soda along the viewing ray. Each bubble lane
// has its own speed, drift and spacing; the label and liquid surface clip it.
export const sodaVertex = `
  varying vec3 n, eye, point, ray;
  varying float h;
  void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    point=position;
    h=position.y;
    n=normalMatrix*normal;
    eye=-v.xyz;
    ray=normalize((vec4(v.xyz,0.) * modelViewMatrix).xyz);
    gl_Position=projectionMatrix*v;
  }
`;

export const sodaFragment = `
  varying vec3 n, eye, point, ray;
  varying float h;
  uniform vec3 tint;
  uniform float pourLevel, seconds;
  float hash(vec2 p) {
    vec3 a = fract(vec3(p.xyx) * vec3(.1031,.1030,.0973));
    a += dot(a,a.yzx + 33.33);
    return fract((a.x + a.y) * a.z);
  }
  float fizz(vec3 p, float lanes,float seed,float pixel) {
    float col = (atan(p.x,p.z)*.15915494+.5)*lanes;
    float v = hash(vec2(floor(col),seed));
    float rise = seconds * (.097 + .195*v);
    float row = (p.y-rise)*17. + 15.*v;
    vec2 cell=vec2(floor(col),floor(row));
    float r=hash(cell+seed);
    float radius=.0017+.0078*r*r*r;
    vec2 q=fract(vec2(col,row))-.5;
    q.x+=.14*sin(38.*p.y+50.*v)+.1*(r-.5);
    q.y+=.52*(hash(cell+5.7)-.5);
    q*=vec2(max(.015,6.283185*length(p.xz)/lanes),.05882);
    float d=length(q);
    float aa=max(.0003,.58*pixel);
    float inside=1.-smoothstep(radius-aa,radius+aa,d);
    float rim=smoothstep(.48*radius,radius,d);
    vec2 unit=q/max(radius,aa);
    float gleam=1.-smoothstep(.05,.55,length(unit-vec2(-.28,.38)));
    float light=.14 + .53*rim + .92*gleam - .4*unit.y;
    return inside * light * min(1.,radius/aa) * smoothstep(.22,.44,r);
  }
  void main(){
    if(-eye.y>pourLevel)discard;
    vec3 N=normalize(n);
    float face=abs(dot(N,normalize(eye)));
    // More absorption through the thick centre, gold caustics near the foot.
    float path=max(.012,length(point.xz)*face);
    vec3 transmission=pow(max(tint,vec3(.001)),vec3(.72+1.15*path));
    float light=.32+.74*face+.25*N.x;
    light+=.56*exp(-abs(h+.758)*39.)+.23*exp(-abs(h-.245)*14.);
    light+=.30*exp(-abs(N.x-.68)*13.);
    vec3 col=transmission*light;
    col+=vec3(.074,.029,.009)*pow(face,4.);
    col+=.24*pow(abs(N.y),5.);
    float pixel=max(fwidth(h),.0001);
    float bubble=fizz(point+ray*(.18*path),29.,4.,pixel)*.92;
    bubble+=fizz(point+ray*(.61*path),19.,21.,pixel)*.58;
    float limit=pourLevel>5. ? .554-h : pourLevel+eye.y;
    col=mix(col,vec3(1.,.99,.87),clamp(bubble*smoothstep(.0,.02,limit),0.,.97));
    col+=vec3(.48,.36,.2)*exp(-abs(limit)*255.);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`;

// Studio strip lights, a tight Fresnel rim and a bevel at each end.
// Use the screen-space derivative to soften highlights smaller than one pixel.
export const glassShader = `
  varying vec3 n; varying vec3 eye; varying float h;
  varying vec3 axis;
  float band(float x,float p,float w){
    float size = max(w,.65*fwidth(x));
    float d=(x-p)/size;
    return exp(-d*d)*w/size;
  }
  void main(){
    vec3 N=normalize(n), V=normalize(eye);
    vec3 R=reflect(-V,N);
    vec2 across=normalize(vec2(axis.y,-axis.x));
    float x=dot(N.xy,across);
    float vertical=abs(dot(N,axis));
    float face=clamp(abs(dot(N,V)),0.,1.);
    float rim=pow(1.-face,3.);
    float spec=pow(max(0.,dot(R,normalize(vec3(-.68,.53,.51)))),100.);
    float strips=band(x,-.57,.096)*.19+band(x,-.63,.026)*.92+
      band(x,-.73,.014)*.63+band(x,.83,.037)*.96+band(x,.36,.1)*.075;
    strips*=1.-.64*vertical;
    float edge=.68*band(h,-.817,.009)+
      .35*band(h,.755,.004)+.30*band(h,.685,.005);
    float light=strips+spec+.75*band(vertical,.48,.035)*band(x,-.33,.16)+edge;
    light+=.74*pow(vertical,7.)+.64*band(face,.12,.055);
    float shade=.26*band(x,.75,.048)+.22*band(x,-.79,.06)+.52*rim;
    float alpha=clamp(.018+light+shade,0.,.98);
    vec3 colour=mix(vec3(.025,.10,.095),vec3(1.),clamp(light/max(alpha,.02),0.,1.));
    if(!gl_FrontFacing) alpha*=.42;
    gl_FragColor=vec4(colour,alpha);
    #include <colorspace_fragment>
  }
`;
