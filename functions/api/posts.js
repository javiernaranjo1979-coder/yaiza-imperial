import {isPublisher,rejectOrigin} from './_auth.js';
const categories=new Set(['NOTICIAS','APPLE','ANDROID','PC','GAMING','IA','CIBERSEGURIDAD','FÚTBOL','REMEMBER','ACADEMIAS']);
async function ensureTable(db){
  await db.prepare(`CREATE TABLE IF NOT EXISTS imperial_posts (id TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL, content TEXT NOT NULL, image_url TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`).run();
}
function jsonError(message,status){return Response.json({error:message},{status,headers:{'Cache-Control':'no-store'}})}
export async function onRequestGet({request,env}){
  if(!env.DB)return jsonError('Almacenamiento de publicaciones sin configurar.',503);
  try{
    await ensureTable(env.DB);
    const category=new URL(request.url).searchParams.get('category');
    const query=category&&categories.has(category)?env.DB.prepare('SELECT id,title,category,content,image_url AS imageUrl,created_at AS createdAt FROM imperial_posts WHERE category=? ORDER BY created_at DESC LIMIT 100').bind(category):env.DB.prepare('SELECT id,title,category,content,image_url AS imageUrl,created_at AS createdAt FROM imperial_posts ORDER BY created_at DESC LIMIT 100');
    const result=await query.all();
    return Response.json({posts:result.results||[]},{headers:{'Cache-Control':'no-store'}});
  }catch{return jsonError('No se pudieron leer las publicaciones de YAIZA IMPERIAL.',503)}
}
export async function onRequestPost({request,env}){
  const originError=rejectOrigin(request);if(originError)return originError;
  if(!await isPublisher(request,env))return jsonError('Inicia sesión con la clave privada para publicar.',401);
  if(!env.DB)return jsonError('Almacenamiento de publicaciones sin configurar.',503);
  let body;try{body=await request.json()}catch{return jsonError('Solicitud no válida.',400)}
  const title=typeof body.title==='string'?body.title.trim().slice(0,100):'';
  const category=typeof body.category==='string'?body.category:'';
  const content=typeof body.content==='string'?body.content.trim().slice(0,12000):'';
  let imageUrl='';
  if(typeof body.imageUrl==='string'&&body.imageUrl.trim())try{const url=new URL(body.imageUrl);if(url.protocol==='https:')imageUrl=url.href}catch{}
  if(!title||!content||!categories.has(category))return jsonError('Añade titular, texto y una sección válida.',400);
  try{
    await ensureTable(env.DB);
    const id=crypto.randomUUID();
    await env.DB.prepare('INSERT INTO imperial_posts(id,title,category,content,image_url) VALUES(?,?,?,?,?)').bind(id,title,category,content,imageUrl).run();
    return Response.json({id,title,category,content,imageUrl},{status:201,headers:{'Cache-Control':'no-store'}});
  }catch{return jsonError('No se pudo guardar la publicación. Inténtalo otra vez.',503)}
}
