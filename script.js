const STORE_KEY='yaiza-imperial-local-v2';
const DEFAULT_NEWS_LIVE='live:UC7QZIf0dta-XPXsp9Hv4dTw';
const defaults={news:window.YAIZA_NEWS||[],stations:[
  {name:'LOS40',url:'https://playerservices.streamtheworld.com/api/livestream-redirect/LOS40.mp3'},
  {name:'Loca FM',url:'https://s3.we4stream.com:2020/stream/locafm'},
  {name:'UNIKA FM',url:'https://server1.easystreaming.pro:8443/unika'},
  {name:'Cadena Dial',url:'https://playerservices.streamtheworld.com/api/livestream-redirect/CADENADIAL.mp3'},
  {name:'Cadena SER',url:'https://playerservices.streamtheworld.com/api/livestream-redirect/CADENASER.mp3'},
  {name:'MegaStar FM',url:'https://megastar-cope.flumotion.com/playlist.m3u8'}
],videoId:DEFAULT_NEWS_LIVE,community:[]};
function readState(){try{return {...defaults,...JSON.parse(localStorage.getItem(STORE_KEY)||'{}')}}catch{return {...defaults}}}
let state=readState();let remoteNews=[];
const categoryPostIds={APPLE:[790272274,790461455,790461688,36265994],ANDROID:[460858121,30174122,33447166],PC:[790634881],GAMING:[790634880,790673542,4380],IA:[790414261,790435481,790461572,790701840,769612184],CIBERSEGURIDAD:[790634876],'FÚTBOL':[272583357,1164],REMEMBER:[790673536,33530360],ACADEMIAS:[460858121,790461455,790461688,790635533,790435481,790634876,790634881,272583357,790634880,790461572,790701840,790272274,790673542,790673536,396277735],NOTICIAS:[775]};
const categoryPostCache=new Map(),categoryPostPending=new Map();
const byId=id=>document.getElementById(id);const save=()=>{try{localStorage.setItem(STORE_KEY,JSON.stringify(state));return true}catch{const note=byId('storage-note');if(note)note.textContent='El navegador no permite guardar en este modo. Abre la página desde un alojamiento web seguro para conservar los cambios.';return false}};
const sampleCount=Array.isArray(state.news)?state.news.length:0;
state.news=(Array.isArray(state.news)?state.news:[]).filter(item=>!(/^ejemplo:/i.test(item?.title||'')&&item?.content==='Contenido de demostración. Sustitúyelo por tu artículo desde el botón de gestión.'));
if(state.news.length!==sampleCount)save();
const safeUrl=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:''}catch{return ''}};
const imageStyles=['phone','apps','game','ai-img'];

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
  const filter=byId('news-filter')?.value||'TODAS';  const selected=filter==='TODAS'?remoteNews:(categoryPostCache.get(filter)||remoteNews.filter(item=>item.category===filter)); const stories=[...selected,...(state.news||[])].filter(item=>filter==='TODAS'||item.category===filter);
  stories.forEach(item=>list.append(makeNewsCard(item)));
  if(!stories.length){const empty=document.createElement('p');empty.className='news-empty';empty.textContent=filter==='TODAS'?'Publica en YAIZA.ART.BLOG y tus noticias aparecerán aquí.':'Todavía no hay publicaciones en esta sección.';list.append(empty)}
  const managed=byId('managed-articles');if(!managed)return;managed.replaceChildren();
  state.news.forEach((item,index)=>{
    const row=document.createElement('div');row.className='managed-row';
    const label=document.createElement('span');label.textContent=`${item.category} · ${item.title}`;
    const edit=document.createElement('button');edit.type='button';edit.textContent='Editar';edit.addEventListener('click',()=>{const form=byId('article-form');form.elements.title.value=item.title;form.elements.category.value=item.category;form.elements.content.value=item.content||'';form.elements.imageUrl.value=item.imageUrl||'';form.elements.url.value=item.url||'';form.dataset.editIndex=String(index);form.querySelector('button').textContent='Guardar cambios';form.scrollIntoView({behavior:'smooth',block:'center'})});
    const remove=document.createElement('button');remove.type='button';remove.textContent='Eliminar';remove.addEventListener('click',()=>{state.news.splice(index,1);const form=byId('article-form'),editIndex=Number(form.dataset.editIndex);if(form.dataset.editIndex!==undefined){if(editIndex===index){delete form.dataset.editIndex;form.reset();form.querySelector('button').textContent='Añadir contenido'}else if(editIndex>index)form.dataset.editIndex=String(editIndex-1)}save();renderNews()});
    row.append(label,edit,remove);managed.append(row);
  });
}async function loadCategoryPosts(category){if(category==='TODAS'){renderNews();return}if(categoryPostCache.has(category)){renderNews();return}if(categoryPostPending.has(category)){await categoryPostPending.get(category);renderNews();return}const ids=categoryPostIds[category];if(!ids){renderNews();return}const list=byId('news-list');list.replaceChildren();const loading=document.createElement('p');loading.className='local-note';loading.textContent=`Cargando publicaciones reales de ${category}…`;list.append(loading);const request=(async()=>{const response=await fetch(`https://public-api.wordpress.com/wp/v2/sites/yaiza.art.blog/posts?categories=${ids.join(',')}&per_page=24&_embed=1`,{headers:{Accept:'application/json'}});if(!response.ok)throw new Error('Feed no disponible');const posts=await response.json();categoryPostCache.set(category,posts.map(post=>({title:new DOMParser().parseFromString(post.title?.rendered||'Sin título','text/html').body.textContent.trim(),category,source:'YAIZA.ART.BLOG',url:safeUrl(post.link),imageUrl:safeUrl(post._embedded?.['wp:featuredmedia']?.[0]?.source_url||''),content:'',icon:'▤',image:''})).filter(post=>post.url))})();categoryPostPending.set(category,request);try{await request}catch{categoryPostCache.set(category,[])}finally{categoryPostPending.delete(category)}if((byId('news-filter')?.value||'TODAS')===category){renderNews();if(!categoryPostCache.get(category).length){const empty=document.createElement('p');empty.className='news-empty';empty.textContent='No hay entradas públicas en esta sección o el blog no respondió. Prueba «Actualizar» más tarde.';list.append(empty)}}}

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
  state.videoId=id||DEFAULT_NEWS_LIVE;save();const frame=byId('news-frame'),video=byId('news-video');
  frame.removeAttribute('src');frame.hidden=true;byId('news-play').hidden=false;video.classList.remove('has-video');video.querySelectorAll(':scope > span,:scope > b').forEach(el=>el.hidden=false);
}
function playNews(){
  const choice=state.videoId||DEFAULT_NEWS_LIVE;let source='';
  if(choice.startsWith('live:'))source=`https://www.youtube-nocookie.com/embed/live_stream?channel=${encodeURIComponent(choice.slice(5))}&autoplay=1&rel=0`;
  else source=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(choice)}?autoplay=1&rel=0`;
  const frame=byId('news-frame'),video=byId('news-video');frame.src=source;frame.hidden=false;byId('news-play').hidden=true;video.classList.add('has-video');video.querySelectorAll(':scope > span,:scope > b').forEach(el=>el.hidden=true);
}
function youtubeId(value){
  try{const u=new URL(value);if(!['youtube.com','www.youtube.com','m.youtube.com','youtu.be'].includes(u.hostname))return'';if(u.hostname==='youtu.be')return u.pathname.split('/').filter(Boolean)[0]||'';return u.searchParams.get('v')||u.pathname.match(/\/(?:embed|live)\/([\w-]+)/)?.[1]||''}catch{return''}
}
async function loadYaizaPosts(){
  const target=byId('yaiza-posts');if(!target)return;
  try{
    const response=await fetch('https://public-api.wordpress.com/wp/v2/sites/yaiza.art.blog/posts?per_page=12&_embed=1',{headers:{Accept:'application/json'},cache:'no-store'});
    if(!response.ok)throw new Error('Publicaciones no disponibles');
    const posts=await response.json();target.replaceChildren();
    remoteNews=posts.map(post=>{
      const terms=(post._embedded?.['wp:term']||[]).flat().map(term=>`${term.slug||''} ${term.name||''}`.toLowerCase()).join(' ');
      const category=/(apple|iphone|watch)/.test(terms)?'APPLE':/(android)/.test(terms)?'ANDROID':/(juego|gaming|videojuego)/.test(terms)?'GAMING':/(inteligencia|chatgpt|\bia\b|artificial)/.test(terms)?'IA':/(futbol|fútbol)/.test(terms)?'FÚTBOL':/(remember|musica|música)/.test(terms)?'REMEMBER':/(academia|curso|leccion|lección)/.test(terms)?'ACADEMIAS':/(ciberseguridad|seguridad)/.test(terms)?'CIBERSEGURIDAD':/(windows|ordenador|pc|hardware)/.test(terms)?'PC':'NOTICIAS';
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
  }catch{
    target.replaceChildren();const message=document.createElement('p');message.className='local-note';message.textContent='Ahora no se pudo cargar el feed. Usa los accesos del blog para ver sus contenidos.';target.append(message);
  }
}

byId('manage-open')?.addEventListener('click',()=>byId('manager').showModal());
byId('manage-close')?.addEventListener('click',()=>byId('manager').close());
byId('manager')?.addEventListener('click',event=>{if(event.target===byId('manager'))byId('manager').close()});
byId('export-data')?.addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify({format:'yaiza-imperial',version:1,exportedAt:new Date().toISOString(),data:state},null,2)],{type:'application/json'});
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='yaiza-imperial-contenidos.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
});
byId('import-data')?.addEventListener('change',async event=>{
  const input=event.currentTarget,file=input.files?.[0];if(!file)return;
  try{
    if(!window.confirm('La copia sustituirá los contenidos guardados en este navegador. ¿Quieres continuar?')){input.value='';return}
    const backup=JSON.parse(await file.text());
    if(backup.format!=='yaiza-imperial'||!backup.data||!Array.isArray(backup.data.news)||!Array.isArray(backup.data.stations))throw new Error('Formato inválido');
    state={...defaults,news:backup.data.news.filter(item=>item&&typeof item.title==='string'&&typeof item.category==='string').map(item=>({...item,title:item.title.slice(0,100),category:item.category.slice(0,40),content:String(item.content||''),url:safeUrl(item.url||''),imageUrl:safeUrl(item.imageUrl||'')})),stations:backup.data.stations.filter(item=>item&&typeof item.name==='string'&&safeUrl(item.url)).map(item=>({name:item.name.slice(0,60),url:safeUrl(item.url)})),videoId:typeof backup.data.videoId==='string'&&(backup.data.videoId===DEFAULT_NEWS_LIVE||/^[\w-]{6,}$/.test(backup.data.videoId))?backup.data.videoId:DEFAULT_NEWS_LIVE,community:Array.isArray(backup.data.community)?backup.data.community.filter(item=>item&&typeof item.text==='string').slice(-100).map(item=>({text:item.text.slice(0,180),at:Number(item.at)||Date.now()})):[]};
    const saved=save();renderNews();renderStations();renderCommunity();setVideo(state.videoId);byId('storage-note').textContent=saved?'Copia cargada. Los cambios siguen guardados solo en este navegador.':'Copia cargada en pantalla, pero el navegador no permite guardarla de forma persistente.';
  }catch{byId('storage-note').textContent='No se pudo cargar esa copia. Elige un archivo JSON exportado desde YAIZA IMPERIAL.'}
  input.value='';
});
byId('article-form')?.addEventListener('submit',event=>{
  event.preventDefault();const form=event.currentTarget,data=new FormData(form);const title=String(data.get('title')||'').trim();if(!title)return;
  const item={title,category:String(data.get('category')),content:String(data.get('content')||'').trim(),imageUrl:safeUrl(String(data.get('imageUrl')||'')),url:safeUrl(String(data.get('url')||'')),icon:'✦',image:''};
  if(!item.content&&!item.url){byId('storage-note').textContent='Añade el texto del contenido o un enlace original antes de guardar.';form.elements.content.focus();return}
  if(form.dataset.editIndex!==undefined)state.news[Number(form.dataset.editIndex)]=item;else state.news.unshift(item);
  delete form.dataset.editIndex;const saved=save();form.reset();form.querySelector('button').textContent='Añadir contenido';byId('storage-note').textContent=saved?'Contenido guardado en este navegador. Para publicarlo en internet, habrá que conectarlo al gestor de la web.':'Contenido añadido a esta sesión, pero el navegador no permite guardarlo de forma persistente.';const filter=byId('news-filter');if(filter)filter.value=item.category;renderNews();
});
byId('reader-close')?.addEventListener('click',()=>byId('article-reader').close());byId('news-filter')?.addEventListener('change',()=>loadCategoryPosts(byId('news-filter').value));byId('refresh-news')?.addEventListener('click',event=>{const button=event.currentTarget;button.disabled=true;button.textContent='Cargando…';loadYaizaPosts().finally(()=>{button.disabled=false;button.textContent='↻ Actualizar'})});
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
function renderCommunity(){
  const list=byId('community-messages');if(!list)return;list.replaceChildren();
  state.community.slice(-8).reverse().forEach((post,index)=>{const row=document.createElement('div');row.className='message';const avatar=document.createElement('b');avatar.className='avatar';avatar.textContent='Y';const content=document.createElement('p');const name=document.createElement('strong');name.textContent='Yaiza Imperial';const text=document.createElement('small');text.textContent=post.text;content.append(name,text);const remove=document.createElement('button');remove.className='delete-post';remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Eliminar mensaje');remove.addEventListener('click',()=>{state.community.splice(state.community.length-1-index,1);save();renderCommunity()});row.append(avatar,content,remove);list.append(row)});
}
document.querySelector('.message-form')?.addEventListener('submit',event=>{event.preventDefault();const input=event.currentTarget.querySelector('input'),text=input.value.trim();if(!text)return;state.community.push({text,at:Date.now()});save();input.value='';renderCommunity()});
document.querySelector('.ask-form')?.addEventListener('submit',async event=>{
  event.preventDefault();const form=event.currentTarget,query=form.querySelector('input').value.trim(),status=byId('ai-status'),results=byId('ai-results');if(!query)return;
  status.textContent='Buscando artículos públicos de YAIZA.ART.BLOG…';results.replaceChildren();
  try{
    const url=`https://public-api.wordpress.com/wp/v2/sites/yaiza.art.blog/posts?search=${encodeURIComponent(query)}&per_page=5&_embed=1`;
    const response=await fetch(url,{headers:{Accept:'application/json'}});if(!response.ok)throw new Error('Búsqueda no disponible');
    const posts=await response.json();
    if(!posts.length){status.textContent='No encontré artículos del blog para esa búsqueda. Imperial IA todavía no genera respuestas generales.';return}
    for(const post of posts){
      const postUrl=safeUrl(post.link);if(!postUrl)continue;const link=document.createElement('a');link.className='ai-result';link.href=postUrl;link.target='_blank';link.rel='noopener noreferrer';
      const title=document.createElement('b'),excerpt=document.createElement('span');title.textContent=new DOMParser().parseFromString(post.title?.rendered||'Artículo del blog','text/html').body.textContent.trim();excerpt.textContent=new DOMParser().parseFromString(post.excerpt?.rendered||'','text/html').body.textContent.trim();link.append(title,excerpt);if(link.href)results.append(link);
    }
    status.textContent=`Encontré ${results.children.length} fuente${results.children.length===1?'':'s'} en YAIZA.ART.BLOG. La respuesta generativa aún requiere conexión.`;
  }catch{status.textContent='No se pudo consultar el blog ahora. Prueba más tarde o usa los enlaces del apartado YAIZA.ART.BLOG.'}
});
renderNews();renderStations();renderCommunity();if(state.videoId)setVideo(state.videoId);loadYaizaPosts();
