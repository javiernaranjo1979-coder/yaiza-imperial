import {isPublisher,logout,rejectOrigin} from './_auth.js';
export async function onRequestPost({request,env}){
  const originError=rejectOrigin(request);if(originError)return originError;
  if(!await isPublisher(request,env))return Response.json({authenticated:false},{status:401});
  return logout();
}
