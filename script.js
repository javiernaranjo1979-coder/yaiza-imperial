const STORE_KEY='yaiza-imperial-local-v2';
const DEFAULT_NEWS_LIVE='rtve:24h';
const LEGACY_NEWS_LIVE='live:UC7QZIf0dta-XPXsp9Hv4dTw';
const LEGACY_NEWS_IDS=new Set([LEGACY_NEWS_LIVE,'ku09JnYKhz0']);
const defaults={news:window.YAIZA_NEWS||[],stations:[
  {name:'LOS40',url:'https://playerservices.streamtheworld.com/api/livestream-redirect/LOS40.mp3'},
  {name:'Loca FM',url:'https://s3.we4stream.com:2020/stream/locafm'},
  {name:'UNIKA FM',url:'https://server1.easystreaming.pro:8443/unika'},
  {name:'Cadena Dial',url:'https://playerservices.streamtheworld.com/api/livestream-redirect/CADENADIAL.mp3'},
  {name:'Cadena SER',url:'https://playerservices.streamtheworld.com/api/livestream-redirect/CADENASER.mp3'},
  {name:'MegaStar FM',url:'https://megastar-cope.flumotion.com/playlist.m3u8'}
],videoId:DEFAULT_NEWS_LIVE,community:[]};
function readState(){try{return {...defaults,...JSON.parse(localStorage.getItem(STORE_KEY)||'{}')}}catch{return {...defaults}}}
let state=readState();
let remoteNews=[];
let imperialPosts=[];
let publisherAuthenticated=false;
const categoryPostIds={APPLE:[790272274,790461455,790461688,36265994],ANDROID:[460858121,30174122,33447166],PC:[790634881],GAMING:[790634880,790673542,4380],IA:[790414261,790435481,790461572,790701840,769612184],'CIBERSEGURIDAD':[790634876],'FÚTBOL':[272583357,1164],REMEMBER:[790673536,33530360],ACADEMIAS:[460858121,790461455,790461688,790635533,790435481,790634876,790634881,272583357,790634880,790461572,790701840,790272274,790673542,790673536,396277735],NOTICIAS:[775]};
const categoryPostCache=new Map(),categoryPostPending=new Map();
const byId=id=>document.getElementById(id);
async function fetchJson(url,timeoutMs=12000){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);
  try{const response=await fetch(url,{headers:{Accept:'application/json'},cache:'no-store',signal:controller.signal});if(!response.ok)throw new Error(`Servicio temporalmente no disponible (${response.status}).`);return await response.json()}
  finally{clearTimeout(timer)}
}
const save=()=>{try{localStorage.setItem(STORE_KEY,JSON.stringify(state));return true}catch{const note=byId('storage-note');if(note)note.textContent='El navegador no permite guardar en este modo. Abre la página desde un alojamiento web seguro para conservar los cambios.';return false}};
const sampleCount=Array.isArray(state.news)?state.news.length:0;
state.news=(Array.isArray(state.news)?state.news:[]).filter(item=>!(/^ejemplo:/i.test(item?.title||'')&&item?.content==='Contenido de demostración. Sustitúyelo por tu artículo desde el botón de gestión.'));
if(state.news.length!==sampleCount)save();
const safeUrl=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:''}catch{return ''}};
const imageStyles=['phone','apps','game','ai-img'];
const categoryPriority=['APPLE','ANDROID','PC','GAMING','IA','CIBERSEGURIDAD','FÚTBOL','REMEMBER','NOTICIAS','ACADEMIAS'];
function categoryForPost(post){
  const assigned=new Set((Array.isArray(post.categories)?post.categories:[]).map(Number));
  for(const category of categoryPriority){if((categoryPostIds[category]||[]).some(id=>assigned.has(id)))return category}
  const text=`${post.slug||''} ${post.title?.rendered||''} ${post.excerpt?.rendered||''}`.toLowerCase();
  if(/apple|iphone|watch/.test(text))return 'APPLE';
  if(/android/.test(text))return 'ANDROID';
  if(/ciberseguridad|phishing|suplantaci[oó]n/.test(text))return 'CIBERSEGURIDAD';
  if(/f[uú]tbol/.test(text))return 'FÚTBOL';
  if(/remember|m[uú]sica/.test(text))return 'REMEMBER';
  if(/windows|ordenador|pc|hardware/.test(text))return 'PC';
  if(/juego|gaming|videojuego/.test(text))return 'GAMING';
  if(/inteligencia artificial|chatgpt|\bia\b/.test(text))return 'IA';
  if(/academia|curso|lecci[oó]n/.test(text))return 'ACADEMIAS';
  return 'NOTICIAS';
}

function makeNewsCard(article){
  const isInternal=Boolean(article.content?.trim());
  const el=document.createElement(isInternal?'button':article.url&&safeUrl(article.url)?'a':'div');el.className='story';
  if(el.tagName==='BUTTON'){el.type='button';el.classList.add('story-button');el.addEventListener('click',()=>openArticle(article))}
  if(el.tagName==='A'){el.href=safeUrl(article.url);el.target='_blank';el.rel='noopener noreferrer'}
  const image=document.createElement('div');image.className='story-img '+(imageStyles.includes(article.image)?article.image:'');image.textContent=article.icon||'✦';
  if(article.imageUrl&&safeUrl(article.imageUrl)){image.style.backgroundImage=`linear-gradient(#0002,#0006),url("${safeUrl(article.imageUrl)}")`;image.style.backgroundSize='cover';image.style.backgroundPosition='center'}
  const title=document.createElement('b');title.textContent=article.title;
  const category=document.createElement('small');category.textContent=article.source?`${article.category} · ${article.source}`:article.category;
  el.append(image,title,category);return el;
}
function renderNews(){
  const list=byId('news-list');if(!list)return;list.replaceChildren();
  const filter=byId('news-filter')?.value||'TODAS';
  const selectedImperial=filter==='TODAS'?imperialPosts:imperialPosts.filter(item=>item.category===filter);
  [...selectedRemote,...selectedImperial].forEach(item=>list.append(makeNewsCard(item)));
  renderImperialPosts();
}
function renderImperialPosts(){
  const list=byId('imperial-post-list');if(list){list.replaceChildren();if(!imperialPosts.length){const empty=document.createElement('p');empty.className='local-note';empty.textContent='Aún no hay publicaciones propias. Entra en Gestionar para crear la primera.';list.append(empty)}else imperialPosts.slice(0,20).forEach(post=>list.append(makeNewsCard(post)))}
  const managed=byId('managed-articles');if(!managed)return;managed.replaceChildren();managed.hidden=!publisherAuthenticated;if(!publisherAuthenticated)return;
  imperialPosts.forEach(post=>{const row=document.createElement('div');row.className='managed-row';const label=document.createElement('span');label.textContent=`${post.category} · ${post.title}`;const remove=document.createElement('button');remove.type='button';remove.textContent='Eliminar';remove.addEventListener('click',async()=>{if(!window.confirm('¿Eliminar esta publicación de YAIZA IMPERIAL?'))return;remove.disabled=true;try{const response=await fetch(`/api/posts/${encodeURIComponent(post.id)}`,{method:'DELETE'});if(!response.ok)throw new Error();await loadImperialPosts();setPublisherStatus('Publicación eliminada.','ok')}catch{remove.disabled=false;setPublisherStatus('No se pudo eliminar. Comprueba tu sesión y vuelve a intentarlo.','error')}});row.append(label,remove);managed.append(row)})
}
function setPublisherStatus(message,stateName=''){
  const status=byId('publisher-status');if(!status)return;status.textContent=message;status.classList.toggle('publisher-status-error',stateName==='error');status.classList.toggle('publisher-status-ok',stateName==='ok');
}
function setPublisherUi(authenticated){
  publisherAuthenticated=authenticated;
  byId('publisher-login').hidden=authenticated;byId('publisher-controls').hidden=!authenticated;
  renderImperialPosts();
}
async function loadImperialPosts(){
  const target=byId('imperial-post-list');
  try{
    const data=await fetchJson(`/api/posts?fresh=${Date.now()}`);imperialPosts=(Array.isArray(data.posts)?data.posts:[]).map(post=>({id:String(post.id),title:String(post.title||''),category:String(post.category||'NOTICIAS'),content:String(post.content||''),imageUrl:safeUrl(post.imageUrl||''),createdAt:String(post.createdAt||''),source:'YAIZA IMPERIAL',icon:'✦',image:''}));
    renderNews();return true;
  }catch(error){imperialPosts=[];renderNews();if(target){const message=document.createElement('p');message.className='local-note';message.textContent=error?.name==='AbortError'?'La web tardó en cargar sus publicaciones. Actualiza para intentarlo otra vez.':'Las publicaciones propias aún no están disponibles. El editor seguro necesita terminar su configuración.';target.replaceChildren(message)}return false}
}
async function checkPublisherSession(){
  try{const response=await fetch(`/api/auth?check=${Date.now()}`,{headers:{Accept:'application/json'},cache:'no-store'});const data=await response.json();setPublisherUi(Boolean(data.authenticated));setPublisherStatus(data.authenticated?'Sesión privada activa. Ya puedes publicar en la sección que elijas.':data.configured?'Entra con tu clave privada para publicar.':'El editor seguro aún necesita su clave privada de acceso.',data.configured?'':'error')}
  catch{setPublisherUi(false);setPublisherStatus('El editor seguro todavía no está conectado.','error')}
}
function showCategoryLoading(category){const list=byId('news-list');if(!list)return;list.replaceChildren();const message=document.createElement('p');message.className='local-note';message.textContent=`Cargando publicaciones reales de ${category} desde YAIZA.ART.BLOG…`;list.append(message)}
async function loadCategoryPosts(category){
  if(category==='TODAS'){renderNews();return}if(categoryPostCache.has(category)){renderNews();return}if(categoryPostPending.has(category)){await categoryPostPending.get(category);renderNews();return}
  const ids=categoryPostIds[category];if(!ids){renderNews();return}showCategoryLoading(category);
  const request=(async()=>{const url=`https://public-api.wordpress.com/wp/v2/sites/yaiza.art.blog/posts?categories=${ids.join(',')}&per_page=24&_embed=1`;const posts=await fetchJson(url);categoryPostCache.set(category,posts.map(post=>({title:new DOMParser().parseFromString(post.title?.rendered||'Sin título','text/html').body.textContent.trim(),category,source:'YAIZA.ART.BLOG',url:safeUrl(post.link),imageUrl:safeUrl(post._embedded?.['wp:featuredmedia']?.[0]?.source_url||''),content:'',icon:'▤',image:''})).filter(post=>post.url))})();
  categoryPostPending.set(category,request);try{await request}catch{categoryPostCache.set(category,[])}finally{categoryPostPending.delete(category)}
  if((byId('news-filter')?.value||'TODAS')===category){renderNews();if(!categoryPostCache.get(category)?.length){const list=byId('news-list'),message=document.createElement('p');message.className='local-note';message.textContent='No hay publicaciones públicas en esta sección, o YAIZA.ART.BLOG tardó demasiado en responder. Pulsa «Actualizar» para reintentar.';list.append(message)}}
}
function openArticle(article){
  byId('reader-category').textContent=article.category;byId('reader-title').textContent=article.title;
  byId('reader-content').textContent=article.content||'';
  const img=byId('reader-image');img.hidden=!(article.imageUrl&&safeUrl(article.imageUrl));if(!img.hidden)img.src=safeUrl(article.imageUrl);
  const source=byId('reader-source');source.hidden=!(article.url&&safeUrl(article.url));if(!source.hidden)source.href=safeUrl(article.url);
  byId('article-reader').showModal();
}

const audio=byId('radio-audio');
let hlsPlayer=null;
function setRadioStatus(message){const node=byId('radio-status');if(node)node.textContent=message}
function syncRadioButtons(playing){
  ['radio-play','header-radio-play'].forEach(id=>{const el=byId(id);if(el){el.textContent=playing?'Ⅱ':'▶';el.setAttribute('aria-label',playing?'Pausar radio':'Reproducir radio')}});
  ['radio-toggle','header-radio-toggle'].forEach(id=>{const el=byId(id);if(el){el.textContent=playing?'ON':'OFF';el.classList.toggle('on',playing);el.classList.toggle('off',!playing)}});
}
function renderStations(){
  const select=byId('station'),list=byId('managed-stations');if(!select)return;
  const current=select.value;select.replaceChildren();
  if(!state.stations.length){select.add(new Option('Añade una emisora en ⚙',''));select.disabled=true;setRadioStatus('Añade el enlace directo de la emisora en Gestionar.');syncRadioButtons(false)}
  else{select.disabled=false;state.stations.forEach((station,index)=>select.add(new Option(station.name,String(index))));select.value=state.stations[current] ? current : '0';select.dispatchEvent(new Event('change'))}
  if(!list)return;list.replaceChildren();
  state.stations.forEach((station,index)=>{const row=document.createElement('div');row.className='managed-row';const label=document.createElement('span');label.textContent=station.name;const remove=document.createElement('button');remove.type='button';remove.textContent='Eliminar';remove.addEventListener('click',()=>{if(String(index)===select.value){audio.pause();audio.removeAttribute('src');audio.load()}state.stations.splice(index,1);save();renderStations()});row.append(label,remove);list.append(row)});
}
function playRadio(){
  if(!state.stations.length){setRadioStatus('Primero añade una emisora con su dirección de streaming en Gestionar.');return}
  const station=state.stations[Number(byId('station').value)||0];if(!station)return;
  const onPlay=()=>audio.play().then(()=>{syncRadioButtons(true);setRadioStatus('Reproduciendo '+station.name)}).catch(()=>{syncRadioButtons(false);setRadioStatus('No se pudo reproducir esta señal. Comprueba tu conexión o vuelve a intentarlo.')});
  if(/\.m3u8(?:$|\?)/i.test(station.url)){
    if(window.Hls&&Hls.isSupported()){
      hlsPlayer?.destroy();hlsPlayer=new Hls({enableWorker:true});
      hlsPlayer.on(Hls.Events.ERROR,(_event,data)=>{if(data.fatal){syncRadioButtons(false);setRadioStatus('La señal de '+station.name+' no está disponible en este momento.')}});
      hlsPlayer.loadSource(station.url);hlsPlayer.attachMedia(audio);hlsPlayer.on(Hls.Events.MANIFEST_PARSED,onPlay);
    }else if(audio.canPlayType('application/vnd.apple.mpegurl')){audio.src=station.url;onPlay()}
    else setRadioStatus('Este navegador no puede reproducir la señal HLS de '+station.name+'.');
  }else{if(audio.src!==station.url)audio.src=station.url;onPlay()}
}
function setVideo(id){
  state.videoId=!id||LEGACY_NEWS_IDS.has(id)?DEFAULT_NEWS_LIVE:id;save();const frame=byId('news-frame'),video=byId('news-video');
  frame.removeAttribute('src');frame.hidden=true;byId('news-play').hidden=false;video.classList.remove('has-video');video.querySelectorAll(':scope > span,:scope > b').forEach(el=>el.hidden=false);
}
function playNews(){
  const choice=state.videoId||DEFAULT_NEWS_LIVE;let source='';
  if(choice==='rtve:24h')source='https://www.rtve.es/drmn/embed/video/1694255/?autoplay=1';
  else if(choice.startsWith('live:'))source=`https://www.youtube.com/embed/live_stream?channel=${encodeURIComponent(choice.slice(5))}&autoplay=1&playsinline=1&rel=0`;
  else source=`https://www.youtube.com/embed/${encodeURIComponent(choice)}?autoplay=1&playsinline=1&rel=0`;
  const frame=byId('news-frame'),video=byId('news-video');frame.src=source;frame.hidden=false;byId('news-play').hidden=true;video.classList.add('has-video');video.querySelectorAll(':scope > span,:scope > b').forEach(el=>el.hidden=true);
}
function youtubeId(value){
  try{const u=new URL(value);if(!['youtube.com','www.youtube.com','m.youtube.com','youtu.be'].includes(u.hostname))return'';if(u.hostname==='youtu.be')return u.pathname.split('/').filter(Boolean)[0]||'';return u.searchParams.get('v')||u.pathname.match(/\/(?:embed|live)\/([\w-]+)/)?.[1]||''}catch{return''}
}
let postsRequest=null;
async function loadYaizaPosts(){
  const target=byId('yaiza-posts');if(!target)return;if(postsRequest)return postsRequest;
  const refresh=byId('refresh-news');if(refresh){refresh.disabled=true;refresh.textContent='↻ Cargando…'}
  postsRequest=(async()=>{try{
    const posts=await fetchJson('https://public-api.wordpress.com/wp/v2/sites/yaiza.art.blog/posts?per_page=12&_embed=1');target.replaceChildren();renderCommunityPosts(posts);
    remoteNews=posts.map(post=>{
      const category=categoryForPost(post);
      return {title:new DOMParser().parseFromString(post.title?.rendered||'Sin título','text/html').body.textContent.trim(),category,source:'YAIZA.ART.BLOG',url:safeUrl(post.link),imageUrl:safeUrl(post._embedded?.['wp:featuredmedia']?.[0]?.source_url||''),content:'',icon:'▤',image:''};
    }).filter(post=>post.url);
    renderNews();
    for(const post of posts.slice(0,4)){
      const card=document.createElement('a');card.className='yaiza-post';card.href=safeUrl(post.link);card.target='_blank';card.rel='noopener noreferrer';
      const media=post._embedded?.['wp:featuredmedia']?.[0]?.source_url;
      if(media&&safeUrl(media)){const image=document.createElement('img');image.src=safeUrl(media);image.alt='';image.loading='lazy';card.append(image)}
      const title=document.createElement('b'),excerpt=document.createElement('span');
      title.textContent=new DOMParser().parseFromString(post.title?.rendered||'Sin título','text/html').body.textContent.trim();
      excerpt.textContent=new DOMParser().parseFromString(post.excerpt?.rendered||'','text/html').body.textContent.trim();
      card.append(title,excerpt);target.append(card);
    }
    if(!posts.length)target.textContent='Todavía no hay publicaciones públicas para mostrar.';
  }catch(error){
    target.replaceChildren();const message=document.createElement('p');message.className='local-note';message.textContent=error?.name==='AbortError'?'YAIZA.ART.BLOG tardó más de 12 segundos en responder. Pulsa «Actualizar» para volver a intentarlo.':'Ahora no se pudo cargar YAIZA.ART.BLOG. Pulsa «Actualizar» para volver a intentarlo.';target.append(message);
    renderCommunityPosts([]);
  }finally{if(refresh){refresh.disabled=false;refresh.textContent='↻ Actualizar'}postsRequest=null}})();return postsRequest;
}

byId('manage-open')?.addEventListener('click',()=>byId('manager').showModal());
byId('open-publisher')?.addEventListener('click',()=>{byId('manager').showModal();byId('gestionar-publicaciones')?.scrollIntoView({behavior:'smooth',block:'start'})});
byId('manage-close')?.addEventListener('click',()=>byId('manager').close());
byId('manager')?.addEventListener('click',event=>{if(event.target===byId('manager'))byId('manager').close()});
byId('export-data')?.addEventListener('click',async event=>{
  const button=event.currentTarget,status=byId('backup-status');button.disabled=true;if(status)status.textContent='Creando copia de publicaciones y ajustes…';
  try{
    const response=await fetch(`/api/backup?fresh=${Date.now()}`,{headers:{Accept:'application/json'},cache:'no-store'}),backup=await response.json();
    if(!response.ok)throw new Error(backup.error||'No se pudo crear la copia.');
    backup.settings=state;
    const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}),link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=`yaiza-imperial-copia-${new Date().toISOString().slice(0,10)}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    if(status)status.textContent=`Copia descargada: ${backup.posts.length} publicaciones y ajustes de este navegador.`;
  }catch(error){if(status)status.textContent=error.message||'No se pudo descargar la copia. Comprueba que sigues dentro de tu sesión privada.'}
  finally{button.disabled=false}
});
byId('import-data')?.addEventListener('change',async event=>{
  const input=event.currentTarget,file=input.files?.[0];if(!file)return;
  try{
    if(file.size>5_000_000)throw new Error('El archivo supera el límite de 5 MB.');
    const backup=JSON.parse(await file.text());
    if(backup.format!=='yaiza-imperial-completa'||backup.version!==2||!Array.isArray(backup.posts)||!backup.settings||!Array.isArray(backup.settings.stations))throw new Error('Formato de copia no válido.');
    if(!window.confirm(`Se reemplazarán las publicaciones actuales de YAIZA IMPERIAL por las ${backup.posts.length} de esta copia. Descarga una copia reciente antes de continuar. ¿Restaurar ahora?`)){input.value='';return}
    const response=await fetch('/api/backup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(backup)}),result=await response.json();if(!response.ok)throw new Error(result.error||'No se pudo restaurar la copia.');
    state={...defaults,...backup.settings,stations:backup.settings.stations.filter(item=>item&&typeof item.name==='string'&&safeUrl(item.url)).map(item=>({name:item.name.slice(0,60),url:safeUrl(item.url)}))};save();renderNews();renderStations();setVideo(state.videoId);await loadImperialPosts();
    byId('backup-status').textContent=`Copia restaurada: ${result.restored} publicaciones y ajustes del navegador.`;
  }catch(error){byId('backup-status').textContent=error.message||'No se pudo cargar esa copia. Elige un JSON descargado desde YAIZA IMPERIAL.'}
  input.value='';
});
byId('publisher-login')?.addEventListener('submit',async event=>{
  event.preventDefault();const form=event.currentTarget,button=form.querySelector('button');button.disabled=true;setPublisherStatus('Comprobando clave privada…');
  try{const response=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:String(new FormData(form).get('password')||'')})});const data=await response.json();if(!response.ok)throw new Error(data.error||'No se pudo iniciar sesión.');form.reset();setPublisherUi(true);setPublisherStatus('Sesión privada activa. Ya puedes publicar en la sección que elijas.','ok');renderImperialPosts()}
  catch(error){setPublisherStatus(error.message||'No se pudo iniciar sesión.','error')}
  finally{button.disabled=false}
});
byId('publisher-logout')?.addEventListener('click',async()=>{try{await fetch('/api/logout',{method:'POST'})}finally{setPublisherUi(false);setPublisherStatus('Sesión cerrada.','ok')}});
byId('article-form')?.addEventListener('submit',async event=>{
  event.preventDefault();const form=event.currentTarget,button=form.querySelector('button'),data=new FormData(form);const item={title:String(data.get('title')||'').trim(),category:String(data.get('category')||''),content:String(data.get('content')||'').trim(),imageUrl:String(data.get('imageUrl')||'').trim()};
  if(!item.title||!item.content){setPublisherStatus('Escribe un titular y el contenido antes de publicar.','error');return}
  button.disabled=true;setPublisherStatus('Publicando en YAIZA IMPERIAL…');
  try{const response=await fetch('/api/posts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(item)});const result=await response.json();if(!response.ok)throw new Error(result.error||'No se pudo publicar.');form.reset();const filter=byId('news-filter');if(filter)filter.value=item.category;await loadImperialPosts();setPublisherStatus('Publicación guardada en YAIZA IMPERIAL y visible para todas las visitas.','ok')}
  catch(error){setPublisherStatus(error.message||'No se pudo publicar. Comprueba la conexión e inténtalo otra vez.','error')}
  finally{button.disabled=false}
});
byId('reader-close')?.addEventListener('click',()=>byId('article-reader').close());
byId('news-filter')?.addEventListener('change',()=>loadCategoryPosts(byId('news-filter').value));
byId('refresh-news')?.addEventListener('click',()=>{
  categoryPostCache.clear();
  const list=byId('news-list');if(list){list.replaceChildren();const message=document.createElement('p');message.className='local-note';message.textContent='Actualizando publicaciones…';list.append(message)}
  loadYaizaPosts();
});
document.querySelectorAll('[data-category]').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();const category=link.dataset.category;const filter=byId('news-filter');if(filter){filter.value=category;loadCategoryPosts(category)}
  byId('noticias')?.scrollIntoView({behavior:'smooth',block:'center'});
}));
byId('station-form')?.addEventListener('submit',event=>{
  event.preventDefault();const form=event.currentTarget,data=new FormData(form),url=safeUrl(String(data.get('url')||''));
  if(!url){setRadioStatus('Usa una dirección HTTPS directa a la señal de audio');return}
  const name=String(data.get('name')).trim();if(!name){form.elements.name.focus();return}
  state.stations.push({name,url});save();form.reset();renderStations();byId('station').value=String(state.stations.length-1);byId('station').dispatchEvent(new Event('change'));
});
byId('station')?.addEventListener('change',()=>{
  const station=state.stations[Number(byId('station').value)];if(!station)return;
  const wasPlaying=!audio.paused;audio.pause();hlsPlayer?.destroy();hlsPlayer=null;audio.removeAttribute('src');audio.load();if(!/\.m3u8(?:$|\?)/i.test(station.url))audio.src=station.url;syncRadioButtons(false);setRadioStatus('Emisora seleccionada: '+station.name+(wasPlaying?' · pulsa reproducir para continuar':''));
});
['radio-play','header-radio-play','radio-toggle','header-radio-toggle'].forEach(id=>byId(id)?.addEventListener('click',()=>audio.paused?playRadio():audio.pause()));
audio?.addEventListener('playing',()=>syncRadioButtons(true));audio?.addEventListener('pause',()=>syncRadioButtons(false));audio?.addEventListener('error',()=>{syncRadioButtons(false);setRadioStatus('La emisora no está disponible o el enlace no apunta al audio.')});
byId('radio-volume')?.addEventListener('input',event=>{audio.volume=Number(event.target.value)/100});audio.volume=.75;
byId('video-form')?.addEventListener('submit',event=>{event.preventDefault();const form=event.currentTarget,id=youtubeId(String(new FormData(form).get('url')||''));if(!id){form.elements.url.setCustomValidity('Pega un enlace de vídeo o directo de YouTube.');form.elements.url.reportValidity();return}form.elements.url.setCustomValidity('');setVideo(id);form.reset()});
byId('video-form input')?.addEventListener('input',event=>event.target.setCustomValidity(''));
byId('clear-video')?.addEventListener('click',()=>setVideo(DEFAULT_NEWS_LIVE));
byId('news-play')?.addEventListener('click',playNews);
function renderCommunityPosts(posts){
  const list=byId('community-messages');if(!list)return;list.replaceChildren();
  if(!posts.length){const message=document.createElement('p');message.className='local-note';message.textContent='No se pudieron cargar publicaciones ahora. Puedes abrir YAIZA.ART.BLOG y participar allí.';list.append(message);return}
  posts.slice(0,3).forEach(post=>{
    const url=safeUrl(post.link);if(!url)return;
    const link=document.createElement('a');link.className='community-post';link.href=url;link.target='_blank';link.rel='noopener noreferrer';
    const title=document.createElement('b');title.textContent=new DOMParser().parseFromString(post.title?.rendered||'Publicación de YAIZA.ART.BLOG','text/html').body.textContent.trim();
    const action=document.createElement('small');action.textContent='Leer y comentar en YAIZA.ART.BLOG ↗';link.append(title,action);list.append(link);
  });
  if(!list.children.length){const message=document.createElement('p');message.className='local-note';message.textContent='Todavía no hay publicaciones públicas.';list.append(message)}
}
function addDirectGoogleLink(query){
  const target=byId('google-search-results');if(!target)return;
  target.replaceChildren();
  const link=document.createElement('a');link.className='ai-direct-google';link.href=`https://www.google.com/search?q=${encodeURIComponent(query)}`;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Ver resultados actuales en Google ↗';target.append(link);
}
function renderWebSearch(results){
  const target=byId('google-search-results');if(!target)return;target.replaceChildren();
  for(const item of results){const url=safeUrl(item.url);if(!url)continue;const link=document.createElement('a');link.className='ai-result';link.href=url;link.target='_blank';link.rel='noopener noreferrer';const title=document.createElement('b'),snippet=document.createElement('span');title.textContent=item.title;snippet.textContent=item.snippet||new URL(url).hostname;link.append(title,snippet);target.append(link)}
  return target.children.length;
}
function renderBlogSearch(posts){
  const target=byId('blog-search-results'),heading=byId('blog-search-heading');if(!target)return 0;target.replaceChildren();
  for(const post of posts){
    const postUrl=safeUrl(post.link);if(!postUrl)continue;const link=document.createElement('a');link.className='ai-result';link.href=postUrl;link.target='_blank';link.rel='noopener noreferrer';
    const title=document.createElement('b'),excerpt=document.createElement('span');title.textContent=new DOMParser().parseFromString(post.title?.rendered||'Artículo del blog','text/html').body.textContent.trim();excerpt.textContent=new DOMParser().parseFromString(post.excerpt?.rendered||'','text/html').body.textContent.trim();link.append(title,excerpt);target.append(link);
  }
  if(heading)heading.hidden=!target.children.length;return target.children.length;
}
async function searchBlog(query){
  const url=`https://public-api.wordpress.com/wp/v2/sites/yaiza.art.blog/posts?search=${encodeURIComponent(query)}&per_page=5&_embed=1`;
  return renderBlogSearch(await fetchJson(url));
}
document.querySelector('.ask-form')?.addEventListener('submit',async event=>{
  event.preventDefault();const form=event.currentTarget,query=form.querySelector('input').value.trim(),status=byId('ai-status');if(!query)return;
  status.textContent='Phoenix está buscando fuentes actuales en internet y YAIZA.ART.BLOG…';addDirectGoogleLink(query);byId('blog-search-results')?.replaceChildren();const heading=byId('blog-search-heading');if(heading)heading.hidden=true;
  const webPromise=fetchJson(`/api/search?q=${encodeURIComponent(query)}`,11000).then(data=>({ok:true,data})).catch(error=>({ok:false,error}));
  const blogPromise=searchBlog(query).then(count=>({ok:true,count})).catch(()=>({ok:false,count:0}));
  const [web,blog]=await Promise.all([webPromise,blogPromise]);
  const webCount=web.ok?renderWebSearch(web.data.results||[]):0,blogCount=blog.ok?blog.count:0,answer=byId('phoenix-answer');
  if(answer){answer.hidden=!(web.ok&&web.data.answer);answer.textContent=web.ok?web.data.answer:''}
  if(webCount||blogCount)status.textContent=web.ok&&web.data.answer?`Phoenix consultó ${webCount} resultados actuales y ${blogCount} artículos de YAIZA.ART.BLOG. Abre las fuentes para ver el contexto completo.`:`Phoenix encontró ${webCount} resultados actuales y ${blogCount} artículos de YAIZA.ART.BLOG. La síntesis generada no está disponible ahora; puedes consultar las fuentes.`;
  else status.textContent='Phoenix no pudo cargar resultados ahora. Puedes abrir Google con el enlace azul o intentarlo de nuevo.';
});
renderNews();renderStations();if(state.videoId)setVideo(state.videoId);loadYaizaPosts();loadImperialPosts();checkPublisherSession();
