{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const EN=document.documentElement.lang==='en',tr=(h,e)=>EN?e:h;
const fold=s=>s.toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const mk=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k);return e};
const post=(id=>POSTS.find(p=>p[0]===id));

/* album: pamti se ID objave, ne broj */
const KEY='sp-album-2',art=$('article[data-id]'),wall=$('#wall');
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}};
if(art){const r=load();if(!r.includes(art.dataset.id)){r.push(art.dataset.id);try{localStorage.setItem(KEY,JSON.stringify(r))}catch{}}}
if(wall)wall.append(...[...POSTS].reverse().map(([id,n,t])=>{const a=mk('a','',String(n));a.dataset.id=id;a.href=`objava-${n}.html`;a.title=`${n}. ${t}`;a.setAttribute('aria-label',a.title);return a}));
const album=()=>{const has=new Set(load().filter(post));if(art)has.add(art.dataset.id);
 if($('#got'))$('#got').textContent=has.size;
 for(const a of $$('.st,.row,#wall a')){const on=has.has(a.dataset.id);if(on===a.classList.contains('has'))continue;a.classList.toggle('has',on);
  if(a.parentNode===wall){const p=post(a.dataset.id);if(on){const i=new Image();i.src=p[3];i.alt='';if(p[5]){i.style=p[5];a.classList.add('cr')}a.replaceChildren(i)}else a.textContent=p[1]}}};
album();
/* Natrag vraća zapamćenu stranicu bez ponovnog pokretanja skripte; storage javlja čitanje u drugom tabu */
addEventListener('pageshow',e=>{if(e.persisted)album()});addEventListener('storage',album);document.addEventListener('visibilitychange',()=>{if(!document.hidden)album()});

/* arhiva u bočnom stupcu */
for(const b of $$('.yt button'))b.onclick=()=>{b.closest('.s-arc').classList.add('tap');for(const c of $$('.yt button'))c.setAttribute('aria-pressed',c===b);for(const p of $$('.yp'))p.hidden=p.dataset.p!==b.dataset.y};

/* filteri i pretraga */
for(const b of $$('button[data-f]'))b.onclick=()=>{for(const c of $$('button[data-f]'))c.setAttribute('aria-pressed',c===b);for(const s of $$('[data-s]'))s.hidden=!!b.dataset.f&&!s.dataset.s.split(' ').includes(b.dataset.f)};
const q=$('#q');
if(q){let g='',F=null;
 const load=()=>new Promise(r=>{if(F)return r();const s=mk('script');s.src='text.js';s.onload=()=>{F={};for(const n in TEXT)F[n]=fold(TEXT[n]);r()};document.head.append(s)});
 const run=async()=>{const w=fold(q.value.trim());if(w.length>1)await load();if(w!==fold(q.value.trim()))return;let any=0;
  for(const y of $$('.year')){let k=0;for(const r of $$('.row',y)){const n=r.dataset.n,tt=fold(r.children[1].firstChild.data).includes(w),at=!tt&&w.length>1?F[n].indexOf(w):-1;$('small',r)?.remove();
   r.hidden=!(tt||at>=0)||!!g&&!r.dataset.g.split(' ').includes(g);if(!r.hidden){k++;if(at>=0){const T=TEXT[n],a=Math.max(0,at-45);r.children[1].append(mk('small','',(a?'…':'')+T.slice(a,at),mk('mark','',T.slice(at,at+w.length)),T.slice(at+w.length,at+w.length+60)+'…'))}}}y.hidden=!k;any+=k}
  $('#none').hidden=!!any;$('#cnt').textContent=w||g?`${any} ${tr('objava','posts')}`:''};
 const set=v=>{g=v;for(const b of $$('.lg button'))b.setAttribute('aria-pressed',b.dataset.g===v);run()};
 q.oninput=run;for(const b of $$('.lg button'))b.onclick=()=>set(b.dataset.g);
 const hash=()=>{const v={'#hrvatski':'hrv','#english':'en'}[location.hash];if(v){set(v);scrollTo(0,0)}else if(/^#g\d/.test(location.hash)){set('');$(location.hash)?.scrollIntoView()}};addEventListener('hashchange',hash);hash();
 const p=new URLSearchParams(location.search).get('q');if(p){q.value=p;run()}
}

/* tijelo objave: redoslijed autorovog teksta i slika nikad se ne mijenja */
const body=$('.post-body');
if(body){
 const big=(u,s)=>u.replace(/\/(s\d+(-[a-z]+)*|w\d+-h\d+(-[a-z]+)*)\//,`/${s}/`);
 const items=[];let run=[],gap=0,brk=1;
 const mid0=n=>{for(let e=n.nodeType===1?n:n.parentNode;e&&e!==body.parentNode;e=e.parentNode){const a=e.style.textAlign||e.getAttribute('align')||(e.tagName==='CENTER'?'center':'');if(a)return a==='center'}return false};
 const BL=/^(DIV|P|H\d|UL|OL|BLOCKQUOTE|TABLE|CENTER|FIGURE|HR)$/,rich='iframe,video,table,object,embed';
 const flush=()=>{if(!run.length)return;const f=run.find(n=>n.textContent.trim())||run[0],one=f.nodeType===1&&f.children.length===1&&f.firstElementChild.textContent===f.textContent?f.firstElementChild:f,d0=mid0(one),d=mk('div','txt'+(d0?' c':''),...run);run=[];if(d.textContent.trim())brk=1;const s=d.textContent.replace(/[\u00a0\u200b\s]+/g,' ').trim();
  if(s||d.querySelector(rich)){items.push({el:d,s,gap,short:s.length<170&&!d.querySelector(rich+',ul,ol')});gap=0}else if(d.querySelector('br')||/\u00a0/.test(d.textContent))gap++};
 const walk=node=>{for(const c of [...node.childNodes]){
  if(c.nodeType===3){run.push(c);continue}
  if(c.nodeType!==1)continue;
  if(c.tagName==='IMG'){flush();items.push({img:c,gap,nl:brk});gap=0;brk=0;continue}
  if(c.tagName==='BR'){brk=1;if(run.some(n=>n.textContent.trim())){if(run.at(-1).nodeName==='BR'){flush();gap++}else run.push(c)}else gap++;continue}
  if(c.querySelector('img')){const k=BL.test(c.tagName)||/^(TR|LI)$/.test(c.tagName);if(k){flush();brk=1}walk(c);if(k){flush();brk=1}continue}
  if(BL.test(c.tagName)){flush();if([...c.children].some(k=>BL.test(k.tagName))&&!/^(UL|OL|TABLE)$/.test(c.tagName)){walk(c);flush()}else{run.push(c);flush()}continue}
  run.push(c)}};
 walk(body);flush();

 const name=im=>{try{return decodeURIComponent(im.src.split('/').pop().replace(/\+/g,' ').replace(/\.\w+$/,''))}catch{return im.src.split('/').pop()}};
 const tok=s=>new Set(fold(s).match(/\d{2,4}|[a-z]{3,}/g)||[]);
 const segs=[];
 for(let i=0;i<items.length;){if(items[i].img){i++;continue}let j=i;while(j<items.length&&!items[j].img)j++;segs.push({i,j,t:items.slice(i,j),P:items[i-1],N:items[j]});i=j}
 for(const g of segs){g.short=g.t.length<=6&&g.t.every(x=>x.short);if(!g.P||!g.N||!g.short)continue;
  const a=tok(name(g.P.img)),b=tok(name(g.N.img)),w=tok(g.t.map(x=>x.s).join(' '));let m=0,n=0;for(const x of w){if(a.has(x)&&!b.has(x))m++;if(b.has(x)&&!a.has(x))n++}
  g.tok=g.t.length===1||g.t.every((x,k)=>!k||!x.gap)?Math.sign(m-n):0;g.sp=Math.sign(g.N.gap-g.t[0].gap)}
 const mid=segs.filter(g=>g.tok!==undefined),sum=k=>mid.reduce((a,g)=>a+g[k],0),cnt=k=>mid.filter(g=>g[k]).length;
 const dash=segs.filter(g=>g.P&&/^[-–]/.test(g.t[0].s)).length;
 let dir=0;
 if(dash>segs.length/3)dir=1;
 else if(cnt('tok')>=2&&Math.abs(sum('tok'))>=cnt('tok')*.5)dir=Math.sign(sum('tok'));
 else if(cnt('sp')>=1&&Math.abs(sum('sp'))>=cnt('sp')*.6)dir=Math.sign(sum('sp'));
 else{const s=!!items[0]?.img,e=!!items.at(-1)?.img;dir=s&&!e?1:e&&!s?-1:0}
 body.dataset.smjer=dir;
 const loud=s=>s.length<70&&(/:$/.test(s)||(s.match(/\p{L}/gu)||[]).length>3&&s===s.toUpperCase());
 const head=x=>x.el.classList.add('mid');
 const cap=(im,xs,up)=>{im.cap=(im.cap||[]).concat(xs);im.up=up;for(const x of xs)x.used=1};
 for(const g of segs){
  if(g.P&&/^[-–]/.test(g.t[0].s)&&g.t[0].s.length<900&&dir>=0){const c=[g.t[0]];for(const x of g.t.slice(1)){if(!x.gap&&x.short&&/^[-–]/.test(x.s))c.push(x);else break}cap(g.P,c);g.t=g.t.slice(c.length)}
  else if(g.short&&g.P&&(dir>0||dir<0&&g.tok>0&&!loud(g.t[0].s))){let c=[...g.t];const ends=c.at(-1);if(g.N&&c.length>1&&ends.gap&&(/:$/.test(ends.s)||loud(ends.s)&&!loud(c[0].s)))c.pop();if(!/:$/.test(c[0].s)){cap(g.P,c);g.t=g.t.slice(c.length)}}
  else if(dir<0&&g.N&&g.t.at(-1).short&&(g.short||g.t.at(-1).gap)){const nx=segs[segs.indexOf(g)+1],more=items[g.j+1]?.img||loud(g.t.at(-1).s)&&nx&&!nx.short;if(!more&&!/:$/.test(g.t.at(-1).s)){let c=[...g.t];if(c.length>1&&(c.at(-1).gap||!g.short))c=[c.at(-1)];cap(g.N,c,1);g.t=g.t.slice(0,-c.length)}else if(g.t.at(-1).s.length<90)head(g.t.at(-1))}
  for(const x of g.t)if(!x.used&&x.short&&loud(x.s))head(x);
 }
 const total=items.filter(x=>x.img).length,title=$('h1').textContent;let no=0;
 /* autorov raspored: iste širine i isti redovi kao u starom stupcu od 578 px, sve povećano jednako */
 const OLD=578,K=760/OLD,em=(im,p)=>{const v=im.closest('a')?.style[p]||'';return parseFloat(v)*(v.endsWith('em')?13.2:1)||0};
 const pct=w=>Math.min(100,w/OLD*100);
 const fig=it=>{const im=it.img,h=im.closest('a')?.href||'',own=h&&!/googleusercontent|bp\.blogspot|ggpht/.test(h);
  const aw=+im.getAttribute('width'),ah=+im.getAttribute('height'),w=aw||400,hh=ah||300,r=w/hh,full=w+12+em(im,'marginLeft')+em(im,'marginRight');no++;
  im.loading='lazy';im.decoding='async';im.style.aspectRatio=`auto ${w}/${hh}`;
  if(aw&&ah){const S=[400,800,1200],px=Math.round(Math.min(760,w*K));im.srcset=S.map(s=>`${big(im.src,'s'+s)} ${Math.round(r>1?s:s*r)}w`).join(',');im.sizes=`min(92vw,${px}px)`}
  const words=(it.cap||[]).map(x=>x.s.replace(/^[-–]\s*/,'')).join(' ');if(!im.alt.trim())im.alt=words||im.title||`${title}, ${tr('slika','picture')} ${no}/${total}`;
  const a=mk('a',own?'own':'',im);a.href=own?h:big(im.src,'s1600');const f=mk('figure','',a);f.id='s'+no;f.style.setProperty('--w',pct(w)+'%');
  if(!aw){const fit=()=>{if(im.naturalWidth)f.style.setProperty('--w',pct(im.naturalWidth)+'%')};im.complete?fit():im.addEventListener('load',fit)}
  let c=null;if(it.cap){c=mk('figcaption');for(const x of it.cap){const d=mk('div');d.append(...x.el.childNodes);c.append(d)}}
  return Object.assign(f,{w,r,full,c,up:it.up,nl:it.nl})};
 const out=[];let row=[];
 const put=()=>{if(!row.length)return;const c=row.find(f=>f.c);let e=row[0];if(row.length>1){e=mk('figure','rw',mk('div','',...row));e.style.setProperty('--n',row.length)}
  if(c)c.up?e.prepend(c.c):e.append(c.c);if(c?.up)e.classList.add('up');out.push(e);row=[]};
 for(const it of items){if(it.img){const f=fig(it);if(row.length&&(f.nl||row.reduce((a,x)=>a+x.full+4,0)+f.full>OLD))put();row.push(f)}else if(!it.used){put();out.push(it.el)}}
 put();body.replaceChildren(...out);
 if(total>60){const n=mk('nav','jmp',mk('span','',tr('Slike','Pictures')));for(let k=1;k<=total;k+=50){const a=mk('a','',`${k}–${Math.min(total,k+49)}`);a.href='#s'+k;n.append(a)}body.before(n)}

 const D=mk('dialog');D.setAttribute('aria-label',tr('Slike iz objave','Pictures from this post'));
 D.innerHTML=`<div class="z"><img alt=""></div><p class="ct"></p><button class="x">${tr('Zatvori','Close')}</button><button class="p" aria-label="${tr('Prethodna slika','Previous picture')}">‹</button><button class="n" aria-label="${tr('Sljedeća slika','Next picture')}">›</button>`;document.body.append(D);
 const L=$$('figure>a:not(.own)',body);let at=0;const show=k=>{at=(k+L.length)%L.length;$('.z',D).classList.remove('in');const i=$('img',D);i.src=L[at].href;i.alt=$('img',L[at]).alt;$('.ct',D).textContent=`${at+1}/${L.length}  ${($('figcaption',L[at].closest('.rw')||L[at].parentNode)?.innerText||'').slice(0,160)}`};
 L.forEach((a,k)=>a.onclick=e=>{e.preventDefault();show(k);D.showModal()});
 $('.x',D).onclick=()=>D.close();$('.p',D).onclick=()=>show(at-1);$('.n',D).onclick=()=>show(at+1);$('img',D).onclick=()=>$('.z',D).classList.toggle('in');
 D.onkeydown=e=>{if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1)};
}

/* zaglavlje: sakrije se kad se cita prema dolje, vrati se na prvi pomak gore */
{const h=document.documentElement,top=$('.top');let y=scrollY,from=y;
 addEventListener('scroll',()=>{const n=Math.max(0,scrollY);if(n===y)return;
  if((n>y)!==(y>from))from=y;y=n;
  if(n<300||from-n>30)h.classList.remove('nh');
  else if(n-from>150&&!top.contains(document.activeElement))h.classList.add('nh')},{passive:true});
 top.addEventListener('focusin',()=>h.classList.remove('nh'))}
}
