const encoder=new TextEncoder();
function decodeHtml(value){
  return value.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#x27;|&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ').replace(/&#(\d+);/g,(_match,code)=>String.fromCodePoint(Number(code))).replace(/\s+/g,' ').trim();
}
function cleanUrl(value){
  try{const url=new URL(value);return ['http:','https:'].includes(url.protocol)?url.href:''}catch{return ''}
}
export async function onRequestGet({request}){
  const query=(new URL(request.url).searchParams.get('q')||'').trim().slice(0,180);
  if(query.length<2)return Response.json({results:[]},{headers:{'Cache-Control':'no-store'}});
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
  try{
    const response=await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`,{headers:{'Accept':'text/html','User-Agent':'Mozilla/5.0 (compatible; PhoenixSearch/1.0; +https://yaiza-imperial-web.pages.dev/) '},signal:controller.signal});
    if(!response.ok)throw new Error('search unavailable');
    const html=await response.text();
    const results=[];
    for(const match of html.matchAll(/<a[^>]*class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<a[^>]*class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi)){
      let raw=match[1].replace(/&amp;/g,'&');
      try{const candidate=new URL(raw,'https://html.duckduckgo.com');raw=candidate.searchParams.get('uddg')||raw}catch{}
      const url=cleanUrl(raw),title=decodeHtml(match[2]),snippet=decodeHtml(match[3]);
      if(url&&title)results.push({title,url,snippet});
      if(results.length>=8)break;
    }
    return Response.json({results,query,source:'DuckDuckGo',searchedAt:new Date().toISOString()},{headers:{'Cache-Control':'no-store'}});
  }catch{
    return Response.json({error:'La búsqueda web gratuita no respondió. Prueba de nuevo o abre Google.',results:[]},{status:502,headers:{'Cache-Control':'no-store'}});
  }finally{clearTimeout(timer)}
}
