import {isPublisher,login} from './_auth.js';
export async function onRequestGet({request,env}){
  if(!env.PUBLISHER_PASSWORD)return Response.json({authenticated:false,configured:false},{status:503,'headers':{'Cache-Control':'no-store'}});
  return Response.json({authenticated:await isPublisher(request,env),configured:true},{headers:{'Cache-Control':'no-store'}});
}
export async function onRequestPost({request,env}){return login(request,env)}
