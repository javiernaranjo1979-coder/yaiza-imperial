import {isPublisher,rejectOrigin} from '../_auth.js';
export async function onRequestDelete({request,env,params}){
  const originError=rejectOrigin(request);if(originError)return originError;
  if(!await isPublisher(request,env))return Response.json({error:'Inicia sesión con la clave privada para borrar.'},{status:401});
  if(!env.DB)return Response.json({error:'Almacenamiento de publicaciones sin configurar.'},{status:503});
  try{await env.DB.prepare('DELETE FROM imperial_posts WHERE id=?').bind(String(params.id||'')).run();return Response.json({deleted:true},{headers:{'Cache-Control':'no-store'}})}
  catch{return Response.json({error:'No se pudo borrar la publicación.'},{status:503})}
}
