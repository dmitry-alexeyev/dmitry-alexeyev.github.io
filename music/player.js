(()=>{"use strict";
const $=id=>document.getElementById(id),audio=$('audio'),list=$('tracklist'),wave=$('wave'),seek=$('seek'),play=$('play'),root=document.body;
const controls={prev:$('prev'),next:$('next'),shuffle:$('shuffle'),repeat:$('repeat'),mute:$('mute'),volume:$('volume')};
const icon={play:'<path d="M11 6v20l15-10z" fill="currentColor" stroke="none"/>',pause:'<path d="M10 7h5v18h-5zM19 7h5v18h-5z" fill="currentColor" stroke="none"/>'};
let index=0,loaded=-1,pendingSeek=null,shuffled=false,lastPlayed=-1,request=0,barNodes=[],lastBar=-1,lang='en';
const translations={en:{ready:'READY TO PLAY',playing:'NOW PLAYING',paused:'PAUSED',loading:'LOADING',error:'Could not play this track. Press play to retry.',play:'Play',pause:'Pause',original:'Original',soundtrack:'Soundtrack',cinematic:'Cinematic',piano:'Piano version',recordings:'recordings'},ru:{ready:'ГОТОВО К ПРОСЛУШИВАНИЮ',playing:'СЕЙЧАС ИГРАЕТ',paused:'ПАУЗА',loading:'ЗАГРУЗКА',error:'Не удалось воспроизвести трек. Нажми Play для повтора.',play:'Воспроизвести',pause:'Пауза',original:'Оригинал',soundtrack:'Саундтрек',cinematic:'Кинематографическая версия',piano:'Фортепианная версия',recordings:'треков'}};
const t=()=>translations[lang];
const kindName=x=>t()[({'Original':'original','Soundtrack':'soundtrack','Cinematic':'cinematic','Piano version':'piano'})[x.kind]]||x.kind;
const clock=n=>{n=Math.max(0,Math.floor(Number.isFinite(n)?n:0));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
const tracks=TRACKS;const rowPath='<svg class="row-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/></svg>';
const rowPause='<svg class="row-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM14 5h4v14h-4z" fill="currentColor" stroke="none"/></svg>';
audio.volume=.85;let lastVolume=.85;
function makeRows(){
 const frag=document.createDocumentFragment();
 tracks.forEach((track,i)=>{
   const li=document.createElement('li'),button=document.createElement('button');button.type='button';button.className='track-row';button.dataset.index=i;
   button.setAttribute('aria-label',track.title+' — '+clock(track.seconds));
   const num=document.createElement('span');num.className='track-num';num.innerHTML='<span class="row-index">'+String(i+1).padStart(2,'0')+'</span>'+rowPath;
   const img=document.createElement('img');img.src=window.SomnishadeArt?.thumbnail(track)||track.art;img.alt='';img.width=42;img.height=42;img.loading='lazy';img.decoding='async';
   const details=document.createElement('span');details.className='track-text';const title=document.createElement('span');title.className='track-title';title.textContent=track.title;const sub=document.createElement('span');sub.className='track-sub';sub.textContent='SOMNISHADE · '+kindName(track);details.append(title,sub);
   const dur=document.createElement('span');dur.className='track-time';dur.textContent=clock(track.seconds);
   button.append(num,img,details,dur);button.addEventListener('click',()=>i===index?toggle():choose(i,true));li.append(button);frag.append(li);
 });
 list.replaceChildren(frag);
}
function setStatus(status){$('playerState').textContent=t()[status]}
function currentDuration(){return loaded===index&&Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:tracks[index].seconds}
function buildWave(){
 const frag=document.createDocumentFragment();barNodes=tracks[index].wave.map(v=>{const el=document.createElement('i');el.style.setProperty('--h',v);frag.append(el);return el});wave.replaceChildren(frag);lastBar=-1;
}
function paint(pos){
 const dur=currentDuration(),ratio=Math.max(0,Math.min(1,pos/dur)),bars=Math.floor(ratio*barNodes.length);
 if(bars!==lastBar){for(let i=0;i<barNodes.length;i++)barNodes[i].classList.toggle('played',i<bars);lastBar=bars}
 seek.value=Math.round(ratio*1000);seek.setAttribute('aria-valuetext',clock(pos)+' / '+clock(dur));$('elapsed').textContent=clock(pos);$('duration').textContent=clock(dur);
}
function updateRows(){
 list.querySelectorAll('.track-row').forEach((row,i)=>{const active=i===index;row.classList.toggle('active',active);row.setAttribute('aria-current',active?'true':'false');const num=row.querySelector('.track-num');num.innerHTML='<span class="row-index">'+String(i+1).padStart(2,'0')+'</span>'+(active&&!audio.paused&&loaded===index?rowPause:rowPath);row.querySelector('.track-sub').textContent='SOMNISHADE · '+kindName(tracks[i]);});
}
function syncState(status){
 const playing=loaded===index&&!audio.paused&&!audio.ended;
 root.classList.toggle('playing',playing);$('playIcon').innerHTML=playing?icon.pause:icon.play;play.title=playing?t().pause:t().play;play.setAttribute('aria-label',play.title);
 setStatus(status||(playing?'playing':loaded===index?'paused':'ready'));updateRows();
 if('mediaSession' in navigator)try{navigator.mediaSession.playbackState=playing?'playing':'paused'}catch{}
}
function metadata(){if('mediaSession' in navigator&&'MediaMetadata'in window)try{const track=tracks[index];navigator.mediaSession.metadata=new MediaMetadata({title:track.title,artist:'SOMNISHADE',album:'Sound Archive',artwork:[{src:new URL(track.art,location.href).href}]})}catch{}}
function render(){
 const track=tracks[index];$('cover').src=track.art;$('cover').alt=track.title+' artwork';$('nowTitle').textContent=track.title;$('nowArtist').textContent='SOMNISHADE · '+kindName(track);$('trackIndex').textContent=String(index+1).padStart(2,'0')+' / '+String(tracks.length).padStart(2,'0');$('error').textContent='';buildWave();paint(0);window.SomnishadeArt?.setTrack(track);metadata();syncState('ready');
}
function load(){
 if(loaded!==index||audio.error){audio.src=tracks[index].src;audio.load();loaded=index}
}
async function start(){
 const token=++request;try{load();if(pendingSeek!==null&&audio.readyState>=1){audio.currentTime=Math.min(pendingSeek,currentDuration());pendingSeek=null}syncState('loading');await audio.play();if(token===request){$('error').textContent='';syncState('playing')}}catch(e){if(token!==request||e?.name==='AbortError')return;$('error').textContent=t().error;syncState('paused')}
}
function toggle(){if(loaded===index&&!audio.paused){++request;audio.pause();syncState('paused')}else start()}
function choose(i,autoplay=false){if(i<0||i>=tracks.length)return;request++;audio.pause();audio.removeAttribute('src');audio.load();loaded=-1;pendingSeek=null;lastPlayed=index;index=i;render();if(autoplay)start()}
function nextIndex(){if(!shuffled)return(index+1)%tracks.length;const opts=tracks.map((_,i)=>i).filter(i=>i!==index&&(tracks.length<3||i!==lastPlayed));return opts[Math.floor(Math.random()*opts.length)]}
function next(){choose(nextIndex(),true)}
function prev(){if(loaded===index&&audio.currentTime>3){audio.currentTime=0;paint(0);return}choose((index-1+tracks.length)%tracks.length,true)}
function setSeek(){const pos=Number(seek.value)/1000*currentDuration();if(loaded===index&&audio.readyState>=1){try{audio.currentTime=pos}catch{pendingSeek=pos}}else pendingSeek=pos;paint(pos)}
play.addEventListener('click',toggle);controls.prev.addEventListener('click',prev);controls.next.addEventListener('click',next);seek.addEventListener('input',setSeek);
controls.shuffle.addEventListener('click',()=>{shuffled=!shuffled;controls.shuffle.setAttribute('aria-pressed',String(shuffled))});controls.repeat.addEventListener('click',()=>{audio.loop=!audio.loop;controls.repeat.setAttribute('aria-pressed',String(audio.loop))});
controls.volume.addEventListener('input',()=>{audio.volume=Number(controls.volume.value);if(audio.volume>0)lastVolume=audio.volume;audio.muted=audio.volume===0});controls.mute.addEventListener('click',()=>{if(audio.muted||audio.volume===0){if(audio.volume===0)audio.volume=lastVolume;audio.muted=false}else{lastVolume=audio.volume;audio.muted=true}});
audio.addEventListener('volumechange',()=>{controls.mute.setAttribute('aria-pressed',String(audio.muted||audio.volume===0));controls.volume.value=audio.muted?0:audio.volume;controls.mute.title=audio.muted?'Unmute':'Mute';controls.mute.setAttribute('aria-label',controls.mute.title)});
audio.addEventListener('loadedmetadata',()=>{if(loaded!==index)return;if(pendingSeek!==null){try{audio.currentTime=Math.min(pendingSeek,currentDuration())}catch{}pendingSeek=null}paint(audio.currentTime)});
audio.addEventListener('timeupdate',()=>{if(loaded===index)paint(audio.currentTime)});audio.addEventListener('seeked',()=>{if(loaded===index)paint(audio.currentTime)});audio.addEventListener('playing',()=>{if(loaded===index){$('error').textContent='';syncState('playing')}});audio.addEventListener('waiting',()=>{if(loaded===index&&!audio.paused)setStatus('loading')});audio.addEventListener('pause',()=>{if(loaded===index)syncState('paused')});audio.addEventListener('error',()=>{if(loaded===index){$('error').textContent=t().error;syncState('paused')}});audio.addEventListener('ended',()=>{if(loaded!==index)return;if(!shuffled&&index===tracks.length-1){paint(currentDuration());syncState('paused')}else next()});
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('button,a,input,textarea,[contenteditable]')){e.preventDefault();toggle()}});
if('mediaSession'in navigator){for(const [name,fn] of Object.entries({play:start,pause:()=>audio.pause(),previoustrack:prev,nexttrack:next,seekto:d=>{if(loaded===index&&Number.isFinite(d.seekTime))audio.currentTime=d.seekTime}}))try{navigator.mediaSession.setActionHandler(name,fn)}catch{}}
const total=tracks.reduce((n,x)=>n+x.seconds,0);
makeRows();$('collectionTime').textContent=Math.round(total/60)+' min / original recordings';$('trackCount').textContent=String(tracks.length).padStart(2,'0')+' '+t().recordings;render();
})();
