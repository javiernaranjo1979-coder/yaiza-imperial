import {isPublisher,rejectOrigin} from './_auth.js';

async function ensureTable(db){
  await db.prepare(`CREATE TABLE IF NOT EXISTS imperial_posts (id TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL, content TEXT NOT NULL, image_url TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`).run();
}
function error(message,status){return Response.json({error:message},{status,headers:{'Cache-Control':'no-store'}})}

export async function onRequestGet({request,env}){
  if(!await isPublisher(request,env))return error('Inicia sesión con la clave privada para descargar una copia.',401);
  if(!env.DB)return error('Almacenamiento de publicaciones sin configurar.',503);
  try{
    await ensureTable(env.DB);
    const result=await env.DB.prepare('SELECT id,title,category,content,image_url AS imageUrl,created_at AS createdAt FROM imperial_posts ORDER BY created_at DESC LIMIT 1000').all();
    return Response.json({format:'yaiza-imperial-completa',version:2,createdAt:new Date().toISOString(),posts:result.results||[]},{headers:{'Cache-Control':'no-store'}});
  }catch{return error('No se pudo crear la copia. Inténtalo otra vez.',503)}
}

export async function onRequestPost({request,env}){
  const originError=rejectOrigin(request);if(originError)return originError;
  if(!await isPublisher(request,env))return error('Inicia sesión con la clave privada para restaurar una copia.',401);
  if(!env.DB)return error('Almacenamiento de publicaciones sin configurar.',503);
  let backup;try{backup=await request.json()}catch{return error('El archivo de copia no es JSON válido.',400)}
  if(backup?.format!=='yaiza-imperial-completa'||backup?.version!==2||!Array.isArray(backup.posts)||backup.posts.length>1000)return error('La copia no tiene el formato esperado o contiene demasiadas publicaciones.',400);
  const allowed=new Set(['NOTICIAS','APPLE','ANDROID','PC','GAMING','IA','CIBERSEGURIDAD','FÚTBOL','REMEMBER','ACADEMIAS']);
  const posts=[];
  for(const item of backup.posts){
    const id=typeof item?.id==='string'?item.id.slice(0,80):'';
    const title=typeof item?.title==='string'?item.title.trim().slice(0,100):'';
    const category=typeof item?.category==='string'?item.category:'';
    const content=typeof item?.content==='string'?item.content.trim().slice(0,12000):'';
    let imageUrl='';try{const url=new URL(item?.imageUrl||'');if(url.protocol==='https:')imageUrl=url.href}catch{}
    const createdAt=typeof item?.createdAt==='string'&&Number.isFinite(Date.parse(item.createdAt))?new Date(item.createdAt).toISOString():new Date().toISOString();
    if(!id||!title||!content||!allowed.has(category))return error('La copia contiene una publicación incompleta o con una sección inválida.',400);
    posts.push({id,title,category,content,imageUrl,createdAt});
  }
  try{
    await ensureTable(env.DB);
    const statements=[env.DB.prepare('DELETE FROM imperial_posts')];
    for(const post of posts)statements.push(env.DB.prepare('INSERT INTO imperial_posts(id,title,category,content,image_url,created_at) VALUES(?,?,?,?,?,?)').bind(post.id,post.title,post.category,post.content,post.imageUrl,post.createdAt));
    await env.DB.batch(statements);
    return Response.json({restored:posts.length},{headers:{'Cache-Control':'no-store'}});
  }catch{return error('No se pudo restaurar la copia. No se han confirmado cambios.',503)}
}
