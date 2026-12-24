const encoder=new TextEncoder();
const COOKIE='yaiza_publisher_session';

function safeEqual(a,b){
  const left=encoder.encode(a),right=encoder.encode(b);
  let diff=left.length^right.length;
  const size=Math.max(left.length,right.length);
  for(let i=0;i<size;i++)diff|=(left[i]||0)^(right[i]||0);
  return diff===0;
}
function cookieValue(request){
  const value=request.headers.get('Cookie')||'';
  return value.split(';').map(part=>part.trim()).find(part=>part.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';
}
function sameOrigin(request){
  const origin=request.headers.get('Origin');
  return !origin||origin===new URL(request.url).origin;
}
async function signature(password,expires){
  const key=await crypto.subtle.importKey('raw',encoder.encode(password),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const mac=await crypto.subtle.sign('HMAC',key,encoder.encode(`yaiza-imperial-publisher:${expires}`));
  return Array.from(new Uint8Array(mac),byte=>byte.toString(16).padStart(2,'0')).join('');
}
export async function isPublisher(request,env){
  if(!env.PUBLISHER_PASSWORD)return false;
  const [expires,provided]=cookieValue(request).split('.');
  const expiry=Number(expires);
  if(!Number.isSafeInteger(expiry)||expiry<Date.now()||!provided)return false;
  return safeEqual(provided,await signature(env.PUBLISHER_PASSWORD,expiry));
}
export async function login(request,env){
  if(!sameOrigin(request))return new Response('Origen no válido',{status:403});
  if(!env.PUBLISHER_PASSWORD)return Response.json({error:'Editor seguro sin configurar. Falta la clave privada de publicación.'},{status:503});
  let body;try{body=await request.json()}catch{return Response.json({error:'Solicitud no válida.'},{status:400})}
  const supplied=typeof body.password==='string'?body.password.slice(0,256):'';
  if(!safeEqual(supplied,env.PUBLISHER_PASSWORD))return Response.json({error:'La clave no es correcta.'},{status:401});
  const expiry=Date.now()+6*60*60*1000;
  const token=`${expiry}.${await signature(env.PUBLISHER_PASSWORD,expiry)}`;
  return Response.json({authenticated:true},{headers:{'Set-Cookie':`${COOKIE}=${token}; Path=/api; Max-Age=21600; Secure; HttpOnly; SameSite=Strict`,'Cache-Control':'no-store'}});
}
export function logout(){
  return Response.json({authenticated:false},{headers:{'Set-Cookie':`${COOKIE}=; Path=/api; Max-Age=0; Secure; HttpOnly; SameSite=Strict`,'Cache-Control':'no-store'}});
}
export function rejectOrigin(request){return sameOrigin(request)?null:new Response('Origen no válido',{status:403})}
