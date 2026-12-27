/* Vignettes autonomes du plan. Toutes les formes utilisent les coordonnées de
   l'objet vu du dessus. Aucun fichier graphique n'est requis pour les tracer. */
const Secours=(()=>{
 const bois='#815032', pin='#254b40', ivoire='#f5e2b9', or='#d5aa5b', rouge='#973934', ombre='#37271d'
 const r=(x,y,w,h,c,b=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${b}" fill="${c}"/>`
 const o=(x,y,d,c)=>`<circle cx="${x}" cy="${y}" r="${d}" fill="${c}"/>`
 const p=(d,c='none')=>`<path d="${d}" fill="${c}"/>`
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const autour=(n,d)=>rep(n,i=>`<g transform="rotate(${i*360/n} 50 50)">${d}</g>`)
 const plateau=r(3,14,94,72,bois,5)+r(7,18,86,64,'#ac7545',3)
 const tasse=(x,y)=>o(x,y,12,ivoire)+o(x+8,y,4,or)+o(x,y,7,'#794426')
 const mains=r(4,26,17,62,'#803228',8)+r(79,26,17,62,'#803228',8)
 const assise=(x,w)=>r(x,28,w,62,rouge,10)+r(x+3,31,w-6,55,'#ab4940',9)+
   r(x+6,35,w-12,47,'none',8)+o(x+w/2,58,2,or)
 const verre=o(50,50,37,'#bbcaba')+o(50,50,31,'#70a4a4')
 const feuilles=autour(9,p('M50 50 Q26 27 48 9 Q65 23 50 50Z','#618048')+p('M50 50L48 17'))
 const corps=r(4,7,92,42,bois,3)+r(9,12,82,32,ombre)
 const pages=['#dcb763',pin,rouge,'#e6d3ad','#405468']
 const formes={
  chair:r(5,9,90,81,rouge,18)+r(13,13,74,25,'#b95541',11)+assise(18,64)+mains,
  divan:r(4,9,192,82,rouge,18)+r(14,12,172,26,'#b95541',12)+assise(19,81)+assise(100,81)+r(5,26,16,62,rouge,8)+r(179,26,16,62,rouge,8),
  plant:o(50,50,32,'#b66743')+o(50,50,27,bois)+feuilles+autour(6,p('M50 50 Q32 35 50 26Q62 41 50 50','#95a95d'))+o(50,50,4,or),
  tree:o(50,50,38,pin)+autour(9,o(49,20,16,'#3f6741'))+autour(7,o(51,32,14,'#678345')+o(47,22,4,'#b4492a'))+o(50,50,20,'#879d57'),
  books:r(2,25,96,50,bois)+r(5,29,90,42,ombre)+rep(10,i=>r(7+8.6*i,31,8.5,38,pages[i%5],1))+
    p('M5 32Q19 27 31 33Q43 27 56 32V69Q42 65 31 70Q20 65 5 69Z',ivoire)+p('M31 33V70M10 40H26M36 40H51M10 46H26M36 46H51'),
  wardrobe:corps+rep(8,i=>r(12+9.5*i,13,9,28,pages[i%5],4))+r(8,22,84,3,or,1)+p('M5 47L12 47L18 95L11 96Z M95 47L88 47L82 95L89 96Z',bois)+o(9,81,3,or)+o(91,81,3,or),
  clock:r(24,7,52,87,bois)+r(29,13,42,65,'#a6412b')+r(23,43,54,10,or)+p('M20 50Q17 11 50 11Q83 11 80 50')+
   o(31,49,15,or)+o(69,49,15,or)+o(31,49,5,ivoire)+o(69,49,5,ivoire)+r(42,78,16,5,or),
  disc:r(5,4,90,92,bois)+r(10,9,80,82,'#a47042')+o(42,47,33,'#211f1c')+o(42,47,26,'#302d26')+o(42,47,11,rouge)+o(42,47,3,or)+o(81,18,7,or)+p('M81 18L83 57L68 76L64 72L78 55L77 18Z',or),
  piano:p('M10 87V34C12 -5 53 0 56 23C60 46 90 29 90 61V91Z','#22221f')+r(12,69,76,21,ivoire,1)+rep(12,i=>p('M'+(18+i*6)+' 69v20')+([2,6].includes(i%7)?'':r(15+i*6,69,5,12,ombre,0)))+p('M32 51Q41 48 50 52Q59 48 68 51V65H32Z',ivoire),
  teaChest:r(3,20,94,60,bois)+r(9,24,82,51,'#ba8348')+r(13,29,74,42,pin)+tasse(29,50)+o(58,50,17,ivoire)+p('M72 44L85 39L73 56Z',ivoire)+o(58,50,8,or)+r(42,76,16,4,or),
  table:plateau+r(11,21,78,57,pin)+tasse(29,40)+tasse(71,58)+o(53,38,10,ivoire)+o(47,61,9,or),
  bench:plateau+o(28,38,16,'#c27b52')+o(28,38,11,bois)+o(69,63,14,'#c27b52')+p('M65 70L56 52L69 56L81 48L77 69Z','#72914f')+p('M33 76L52 46L58 50L38 79Z',or)+p('M52 48Q40 30 71 24Q74 53 52 48Z','#949991'),
  armure:o(50,49,33,'#606867')+o(22,51,17,'#98a3a1')+o(78,51,17,'#98a3a1')+p('M24 28Q50 1 76 28V59L50 87L24 59Z','#9aa7a7')+p('M50 14V81M29 45H71L66 52H34Z',ombre)+p('M47 22Q27 -1 58 5L53 24Z',rouge)+rep(5,i=>p('M'+(38+6*i)+' 58v7')),
  coiffeuse:r(6,23,88,56,bois,10)+r(11,26,78,48,'#bd8652')+'<ellipse cx="50" cy="27" rx="32" ry="17" fill="#b9d1c9"/>'+p('M41 16L26 30M50 16L32 35')+o(27,58,10,'#b97073')+o(27,58,4,or)+r(44,55,33,8,or)+rep(7,i=>p('M'+(46+4*i)+' 62v6')),
  malle:r(35,12,30,17,bois)+r(3,21,94,59,'#935630',7)+r(9,26,82,47,'#9b6742')+r(19,20,10,60,bois)+r(71,20,10,60,bois)+r(40,68,20,11,or)+r(33,38,24,18,ivoire)+p('M35 41L54 53'),
  brouette:r(43,3,14,27,ombre,6)+p('M23 23L37 93H42L34 21M77 23L63 93H58L66 21',bois)+p('M15 22Q50 13 85 22L72 72H28Z','#648075')+p('M22 28Q50 22 78 28L68 64H32Z','#374f44')+o(45,41,12,bois)+o(59,51,10,'#8e5742'),
  fountain:o(50,50,46,'#9e9a86')+verre+autour(8,p('M50 39Q43 25 50 18M47 22L53 22'))+o(50,50,15,'#bebba7')+o(50,50,8,'#55849a')+o(50,50,4,ivoire),
  dial:o(50,50,43,'#a1997d')+o(50,50,35,or)+autour(12,p('M50 17V24'))+p('M50 18L44 62H55Z','#64452b')+o(50,57,4,ivoire),
  rug:r(3,20,94,60,rouge)+r(9,25,82,50,or)+r(14,30,72,40,rouge)+p('M23 50L50 35L77 50L50 65Z',ivoire)+o(50,50,6,rouge),
  path:r(0,0,100,100,'#82904f',0)+rep(5,i=>o(10+i*20,20,10,pin)+o(10+i*20,80,10,pin)+o(10+i*20,20,5,rouge)+o(10+i*20,80,5,ivoire))
 }
 const types={fern:'plant',armchair:'chair',tea:'table',rug0:'rug',rug1:'rug',etabli:'bench',cadran:'dial',fontaine:'fountain',
  erable:'tree',magnolia:'tree',pommier:'tree',osier:'chair',fer:'chair',rayures:'chair',laurier:'plant',geranium:'plant',
  hortensia:'plant',citron:'plant',service:'teaChest',jonc:'rug',tresse:'rug'}
 const dessins=new Map(),etat=new Map()
 function vignette(t){
  if(!dessins.has(t)){
   const largeur=t==='divan'?200:100
   const source=`<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="100" viewBox="0 0 ${largeur} 100" stroke="${ombre}" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">${formes[t]}</svg>`
   dessins.set(t,'data:image/svg+xml,'+encodeURIComponent(source))
  }
  return dessins.get(t)
 }
 // Une requête par illustration. Le dessin intégré reste en place tant que
 // l'original n'a pas chargé. Les images du plan et de la légende sont liées.
 function charger(src){
  if(typeof Image==='undefined'||etat.get(src)?.enCours)return
  const test=new Image()
  const suivi={enCours:true,pret:false,essais:(etat.get(src)?.essais||0)+1}
  etat.set(src,suivi)
  test.onload=()=>{
   suivi.enCours=false;suivi.pret=true
   for(const el of document.querySelectorAll('img[data-original]'))
    if(el.dataset.original===src)el.src=src
  }
  test.onerror=()=>{
   suivi.enCours=false
   if(suivi.essais===1 && navigator.onLine!==false)
    setTimeout(()=>{if(etat.get(src)===suivi&&!suivi.pret)charger(src)},1300)
  }
  test.src=src
 }
 function image(id,src,cls=''){
  const type=types[id]||id
  // Le plateau et les couverts utilisent déjà un repli CSS, case par case.
  if(!formes[type])return '<img class="'+cls+'" src="'+src+'" alt="" draggable="false">'
  if(!etat.has(src))charger(src)
  const url=etat.get(src)?.pret?src:vignette(type)
  return '<img class="'+cls+'" data-original="'+src+'" data-dessin="'+type+'" src="'+url+'" alt="" draggable="false">'
 }
 function restaurer(){
  for(const [src,f] of etat)if(!f.pret&&!f.enCours)charger(src)
 }
 if(typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('error',e=>{
   const el=e.target,src=el.dataset?.original
   if(!src||el.getAttribute('src')!==src)return
   el.src=vignette(el.dataset.dessin)
   const f=etat.get(src)
   if(f?.pret){f.pret=false;charger(src)}
  },true)
 }
 return {image,restaurer,vignette,exterieur:id=>image(id,'images/exterieurs/'+id+'.webp','pa-image pa-img-'+id)}
})()
