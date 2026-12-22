const $=id=>document.getElementById(id),paths={
search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6M6 9q0-3 4-4',
plus:'M4 12h16M12 4v16',book:'M12 6Q7 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14',
gear:'M4 7h16M4 17h16M9 4v6M15 14v6',pin:'M19 9q0 5-7 13Q5 14 5 9a7 7 0 1 1 14 0M14 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
pen:'M3 21l1-5L18 2l4 4L8 20zM15 5l4 4M4 16l4 4',erase:'M9 20l-7-7L13 2l8 8-10 10H9m-3-11 8 8m-5 3h13',
undo:'M9 4L3 10l6 6M3 10h11q7 0 7 10',redo:'M15 4l6 6-6 6M21 10H10q-7 0-7 10',list:'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',note:'M6 3h15v18H6zM3 7h5M3 12h5M3 17h5M12 8h5M12 12h5',check:'M4 12l5 5L20 6'}
Object.assign(paths,{down:"M5 9l7 7 7-7",cross:"M5 5l14 14M19 5L5 19",mail:"M2 5h20v14H2zM2 6l10 8L22 6",map:"M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17",north:"M12 2L5 21l7-5 7 5zM12 2v14",bulb:"M9 18h6M10 22h4M9 15C9 12 5 12 5 8a7 7 0 1 1 14 0c0 4-4 4-4 7z",quill:"M2 22L17 7M7 17C6 7 12 2 22 2c0 5-1 8-4 11h-5l2 2c-2 2-5 2-8 2"})
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.i))
const E=Enquete,storeKey='carnetManoir5',modes=['pencil','cross','erase'],views=['clue','letter','note']
const sound=$('sound'),prefersQuiet=matchMedia('(prefers-reduced-motion: reduce)').matches
const blank=()=>({board:{},draft:{},pins:{},cross:[],skips:[],marked:[],notes:'',lines:[],done:false})
function loadData(){
 try{
  const d=JSON.parse(localStorage.getItem(storeKey))
  if(d?.g?.map?.n&&d.g.actors.length===d.g.map.n){
   // La partie antérieure garde les mêmes cases occupées et la même solution.
   for(const entry of [d,d.previous].filter(Boolean)){
    const game=entry.g
    const old=t=>t==='door'?'table':t
    game.map.tiles=game.map.tiles.map(old)
    for(const c of game.clues.flat())if(c.t)c.t=old(c.t)
    entry.play.skips??=[];entry.play.pins??={}
    if(game.seed===54&&game.storyId===0&&game.actors.join()==='0,1,2,3,4,5'){
     game.prologue=true
     const m=game.map,play=entry.play
     if(!m.table&&m.tiles[14]==='table'&&m.tiles[26]==='table'&&!m.tiles[20]&&
        !play.board[20]&&!play.cross.includes(20)&&!play.draft[20]?.length&&!play.lines.length){
      m.table=[14,20,26];m.tiles[20]='table';m.playable=m.playable.filter(x=>x!==20)
     }
    }
   }
   if(d.music==null)d.view='letter'
   d.music??=false;d.autoCross??=true;d.bruits??=true;d.famille??=true
   return d
  }
 }catch{}
 return {g:Recits.casting(E.openingPuzzle(),0,true),play:blank(),n:1,intro:true,seen:[0],level:0,volume:24,music:false,bruits:true,famille:true,view:'letter',autoCross:false,auto:false,big:false,fast:prefersQuiet}
}
let data=loadData(),g=data.g,p=data.play,selected=null,placement='draft',mode=placement,past=[],future=[],historyTimer,drag=null,writing=null,pending=false
let movingFrom=null,inkOnly=false
// Le crayon, la gomme et les croix ne remplacent le mode de placement que temporairement.
function usePlacement(kind=placement){
 placement=kind
 mode=kind
}
const nameOf=i=>E.cast[g.actors[i]],place=()=>PleinAir.noms(g,E.places),roomName=x=>place()[g.map.rooms[x]+1],item=x=>g.map.tiles[x],n=()=>g.map.n
const picture=i=>media(g.actors[i]+'.webp')
const ink = i =>
  Personnages.couleurs[g.actors[i]] ?? '#204b39'
const initial=i=>'<b aria-hidden="true">'+nameOf(i)[0]+'</b>'
const titleCase=s=>s[0].toUpperCase()+s.slice(1)
const label=s=>titleCase(s.replace(/^(le |la |un |une )/,''))
const roomLabel=x=>label(roomName(x))
const seq=()=>E.seq(n())
const at=x=>p.board[x]?.id
const locate=i=>Object.keys(p.board).find(x=>at(x)===i)
const savedNumber=()=>'Enquête n° '+String(data.n).padStart(2,'0')+'  ·  '+E.levels[g.level]
const pressed=(el,b)=>el.setAttribute('aria-pressed',String(b))
let messageTimer
function say(t,guide=false){
 const el=$('msg')
 el.textContent=t;clearTimeout(messageTimer)
 el.classList.toggle('notice',!guide)
 if(!guide)messageTimer=setTimeout(()=>el.classList.remove('notice'),3000)
}
const toggle=(a,x)=>a.includes(x)?a.splice(a.indexOf(x),1):a.push(x)
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify(data))}catch{say('Le navigateur ne permet pas de sauvegarder cette partie.')}
}
function remember(before=structuredClone(p)){
 past.push(before)
 if(past.length>80)past.shift()
 future=[]
}
function historyStep(from,to){
 if(!from.length)return
 to.push(p);p=data.play=from.pop();selected=null;draw()
}
function dialog(title,html,options=[],type=''){
 const m=$('modal')
 m.className=type
 $('body').innerHTML='<h2 id="modalName">'+title+'</h2>'+html
 options.forEach(([text,fn])=>{
  const b=document.createElement('button');b.innerHTML=text
  b.onclick=()=>{m.close();fn()}
  $('body').append(b)
 })
 if(!m.open)m.showModal()
 m.scrollTop=0
}
function mention(i){
 const who=nameOf(i),spent=locate(i)!=null||crossed(i)
 const half=(kind,label)=>'<button data-who="'+i+'" data-kind="'+kind+'" aria-label="'+label+who+'" title="'+label+who+'" draggable="false"><img src="'+picture(i)+'" alt="" draggable="false"></button>'
 return '<span class="mention'+(spent?' spent':'')+'" style="--who:'+ink(i)+'"><span class="halves">'+
  half('pen','Placer ')+half('draft','Brouillon de ')+
  '</span><button class="word" draggable="false" data-who="'+i+'" aria-pressed="'+(i===selected)+'">'+who+'</button></span>'
}
function paragraphs(parts,variant){
 let step=0
 return parts.map(s=>'<p>'+s.split(/([A-Za-zÀ-ÿ]+)/).map(w=>{
  const i=g.actors.findIndex(id=>E.cast[id]===w)
  if(variant==='letter')return i>=0?mention(i):w
  const txt=variant==='flow'?[...w].map(c=>'<span style="--time:'+(440+step++*18)+'ms">'+c+'</span>').join(''):w
  return i>=0?'<b style="color:'+ink(i)+'">'+txt+'</b>':txt
 }).join('')+'</p>').join('')
}
let lightSequence=0

function transitionLumiere(attendreImage=false){

  const root=document.documentElement
  const sequence=++lightSequence

  // Retour immédiat à la lumière naturelle
  root.classList.add('reset-light')
  root.dataset.light='day'

  // Forcer le navigateur à appliquer la réinitialisation
  getComputedStyle(root).getPropertyValue('--voile')

  root.classList.remove('reset-light')

  function lancer(){

    requestAnimationFrame(()=>{
      requestAnimationFrame(()=>{

        if(sequence!==lightSequence)return

        // Installation progressive de l'ambiance
        root.dataset.light=lumiereChoisie()

      })
    })
  }

  if(attendreImage && $('scene').decode){
    $('scene').decode().then(lancer,lancer)
  }else{
    lancer()
  }
}
let planPret = null

function actualiserPlan(){
  planPret = null

  if(!data.intro) return draw()

  const affaire = g

  function preparer(){
    if(!data.intro || pending || g !== affaire || planPret === g) return

    // Construction du jeu pendant le récit
    draw()
    planPret = g

    prechargerImages()
  }

  if(window.requestIdleCallback){
    window.requestIdleCallback(preparer, {timeout:600})
  }else{
    setTimeout(preparer, 80)
  }
}

function prechargerImages(){
  const images = new Map()

  // Portraits, mobilier et illustrations
  for(const img of $('game').querySelectorAll('img[src]')){
    images.set(img.src, img)
  }

  // Sols, tapis, fenêtres et décors extérieurs
  const decors = '.planks,.window,.runner .first,.pa-image,.pa-rive,.pa-rive i,.pa-lanterne,.pa-table'

  for(const el of $('grid').querySelectorAll(decors)){
    const fond = el.matches('.pa-table')
      ? getComputedStyle(el, '::before').borderImageSource
      : getComputedStyle(el).backgroundImage

    for(const [,src] of fond.matchAll(/url\("([^"]+)"\)/g)){
      if(images.has(src)) continue

      const img = new Image()
      img.src = src
      images.set(src, img)
    }
  }

  // Décodage anticipé des images
  for(const img of images.values()){
    img.decode?.().catch(()=>{})
  }
}
function showCase(replay=false){
 $('rubber').hidden=true
 rubMenu(false)
 const narr=Recits.story(g)
 $('caseTitle').textContent=place()[0]
 $('chapter').textContent=savedNumber()
 $('front').src=media('arrivee'+g.place+'.webp')
 document.body.style.setProperty(
  '--fond-lieu',
  'url("'+$('front').src+'")'
)
 $('inspector').src=media('inspecteur.webp')
 $('location').textContent=place()[0]
 $('number').textContent=savedNumber()
 $('scene').src=media('arrivee'+g.place+'.webp')
 
 $('storyTitle').textContent=narr.title
 $('nextLevel').textContent=E.levels[data.level]
 $('difficulty').setAttribute('aria-label','Prochaine enquête, niveau '+E.levels[data.level]+'. Changer la difficulté')
 const flow=!data.fast&&!prefersQuiet&&!replay&&data.intro
 $('prose').scrollTop=0
 $('paperScroll').scrollTop=0
 $('prose').innerHTML=paragraphs(narr.paras,flow?'flow':'')
 $('prose').className=flow?'flow':''
 $('instant').hidden=!flow
 clearTimeout(historyTimer)
 if(flow)historyTimer=setTimeout(complete,narr.paras.join('').length*18+800)
 $('arrival').hidden=!data.intro;$('game').hidden=data.intro
 document.documentElement.classList.toggle('big',!!data.big)
 actualiserPlan()
 transitionLumiere(data.intro)
 window.scrollTo(0,0)
 if(data.intro)$('arrival').scrollIntoView?.({block:'start'})
 save()
}
function complete(e){
 e?.stopPropagation();clearTimeout(historyTimer)
 $('prose').className='';$('instant').hidden=true
}
$('instant').onclick=complete
$('arrival').onclick=e=>{

  if(!data.intro||pending)return
  if($('prose').classList.contains('flow') && $('paper').contains(e.target) && !$('enter').contains(e.target))return complete(e)

  complete()

  data.intro=false
  $('arrival').hidden=true
  $('game').hidden=false
  
  if(planPret === g) save()
  else draw()

  // Nouvelle transition à l'entrée dans le bâtiment
  transitionLumiere()

  window.scrollTo(0,0)

  $('caseTitle').focus({
    preventScroll:true
  })
}
$('replay').onclick=()=>{data.intro=true;showCase(true)}
$('difficulty').onclick=()=>dialog('Niveau de la prochaine enquête','<p>Votre enquête en cours reste ouverte.</p>',E.levels.map((t,i)=>[
 (data.level===i?'✓ ':'')+t+' · '+(6+i)+' × '+(6+i)+'<small>'+['Six personnes. Croisez les objets et une direction pour procéder par élimination.','Sept personnes. Mettez en relation deux témoignages de position et les pièces.','Huit personnes. Trois relations entre suspects, des hypothèses à départager.'][i]+'</small>',()=>{data.level=i;$('nextLevel').textContent=t;$('difficulty').setAttribute('aria-label','Prochaine enquête, niveau '+t+'. Changer la difficulté');save()}
]))
function fresh(){
 if(pending)return
  // Distribution disponible pour la prochaine enquête
 const distribution=data.famille
   ? E.cast.map((nom,id)=>
       id>=32 && id<=46 ? nom : null
     )
   : E.cast

 // Vérifier qu'on dispose de suffisamment d'initiales
 const initiales=new Set(
   distribution.filter(Boolean).map(nom=>nom[0])
 )

 const necessaires=6+data.level

 if(initiales.size<necessaires){

   dialog(
     'Pas assez de personnages',
     '<p>Cette difficulté nécessite '+
     necessaires+
     ' initiales différentes.</p>'+
     '<p>La sélection actuelle en contient '+
     initiales.size+
     '.</p>'+
     '<p>Choisissez une difficulté inférieure ou désactivez le mode Famille.</p>',
     [['Fermer',()=>{}]]
   )

   return
 }
 pending=true;complete();$('fresh').disabled=true;$('difficulty').disabled=true
 const remaining=data.seen.length>=50?[]:data.seen
 let ids=E.seq(50).filter(i=>!remaining.includes(i))
 let diff=ids.filter(i=>Math.floor(i/10)!==g.place)
 if(diff.length)ids=diff
 let id=ids[Math.floor(Math.random()*ids.length)]
 let seed=crypto.getRandomValues(new Uint32Array(1))[0],level=data.level,r=E.rng(seed)
 // Choisir le plan avant de générer les témoignages. Ailleurs, aucun changement.
 const lieu=Math.floor(id/10)
 // Reprendre l’historique des anciennes sauvegardes. Le prologue ne compte pas.
 const total=data.total||data.n
 const cycles=Math.max(0,Math.floor((total-data.seen.length)/50))
 const visites=cycles*10+data.seen.filter(i=>Math.floor(i/10)===lieu).length
 const parc=E.domaine(level,seed,id,Math.max(0,visites-Number(lieu===0)))
 $('fresh').lastChild.textContent='Préparation…'
 const preview=new Image();preview.src=media('arrivee'+Math.floor(id/10)+'.webp')
 function batch(){
  let candidate
  const t=performance.now()
  do {candidate=E.tryPlan(level,r,parc)}while(!candidate&&performance.now()-t<25)
  if(!candidate)return setTimeout(batch,1)
  data.previous={g,play:p,n:data.n,intro:data.intro,view:data.view}
  g=data.g=Recits.casting(
    {...candidate,seed},
    id,
    false,
    g.actors,
    distribution
  )
  data.seen=[...remaining,id];data.n=(data.total||data.n)+1;data.total=data.n
  p=data.play=blank();data.intro=true;data.view='letter'
  past=[];future=[];selected=null;usePlacement('draft')
  pending=false;$('fresh').disabled=false;$('difficulty').disabled=false
  $('fresh').lastChild.textContent='Nouvelle enquête'
  if($('modal').open)$('modal').close()
  showCase()
 }
 setTimeout(batch,10)
}
$('fresh').onclick=fresh
function swap(){
 const prev=data.previous
 data.previous={g,play:p,n:data.n,intro:data.intro,view:data.view}
 Object.assign(data,prev);g=data.g;p=data.play
 past=[];future=[];selected=null;usePlacement('draft');showCase(true)
}
function face(i,draft){
 const swap=draft?'Confirmer la place de ':'Remettre en brouillon · '
 const action=(act,hint,symbol)=>'<span class="bubble '+act+'" data-act="'+act+'" title="'+hint+nameOf(i)+'">'+icon(symbol)+'</span>'
 return '<img draggable="false" alt="" src="'+picture(i)+'">'+initial(i)+action('remove','Retirer ','cross')+action('swap',swap,draft?'check':'pen')
}
function marker(x,bars){
 const b=p.board[x],i=b?.id,draft=p.draft[x]||[]
 if(b)return '<span class="token '+(i===n()-1?'victim ':'')+(selected===i&&mode==='pen'?'picked':'')+'" data-kind="pen" data-cell="'+x+'" data-who="'+i+'" style="--who:'+ink(i)+';left:'+b.u*100+'%;top:'+b.v*100+'%">'+face(i,false)+'</span>'
 if(bars.has(x))return '<span class="out '+bars.get(x)+'"></span>'
 if(!draft.length)return ''
 const spots=Gestures.portraits(draft.length,p.pins[x])
 return draft.map((id,j)=>{
  const loc=spots[j]
  return '<span class="ghost" data-kind="draft" data-who="'+id+'" data-cell="'+x+'" title="'+nameOf(id)+' · Brouillon" style="--d:'+loc.size*100+'%;left:'+loc.x*100+'%;top:'+loc.y*100+'%">'+face(id,true)+'</span>'
 }).join('')
}
function boardMarkup(){
 const {rooms,tiles}=g.map,N=n(),grid=$('grid'),keys=Plan.references(g)
 grid.style.setProperty('--n',N)
 grid.style.setProperty('--piece',Gestures.tokenSize*100+'%')
 const bars=Gestures.bars(g.map,p,data.autoCross)
 let html=''
 for(let x=0;x<N*N;x++){
  const m=rooms[x],t=tiles[x],i=at(x),draft=p.draft[x]||[],bad=bars.has(x)
  const {style,art}=Plan.cell(g,x,keys)
  const title=roomLabel(x)+' · '+(t==='disc'?'Tourne-disque, musique et volume':t?label(PleinAir.texte(g,E.thing[t])):label(E.sol(g.map,g.map.rooms[x])))+(i!=null?' · '+nameOf(i):bad?' · Case écartée':draft.length?' · Brouillon '+draft.map(nameOf).join(', '):'')
  html+='<button id="c'+x+'" class="cell room'+m+' '+t+(t==='disc'&&!sound.paused?' playing':'')+'" style="'+style+'" title="'+title+'" aria-label="'+title+', rangée '+(Math.floor(x/N)+1)+', colonne '+(x%N+1)+'" data-x="'+x+'">'+art+'<span class="marks" id="mark'+x+'">'+marker(x,bars)+'</span></button>'
 }
 // Étiqueter le plus long bord supérieur de chaque pièce.
 for(const m of new Set(rooms)){
  let start=0,width=0
  for(let x=0;x<N*N;x++)if(rooms[x]===m&&rooms[x-N]!==m){
   let len=1
   while(x%N+len<N&&rooms[x+len]===m&&rooms[x+len-N]!==m)len++
   if(len>width){width=len;start=x}
  }
  const span=Math.max(width,2),centre=Math.max(span/2,Math.min(N-span/2,start%N+width/2))
  html+='<span class="label" aria-hidden="true" style="top:'+100*Math.floor(start/N)/N+'%;left:'+100*centre/N+'%">'+roomLabel(start)+'</span>'
 }
 grid.innerHTML=html
 PleinAir.ciel(g,grid)
// Éclairage adapté à l'architecture et au mobilier

for(const m of new Set(rooms)){

  const cells=[]

  for(let x=0;x<N*N;x++){
    if(rooms[x]===m)cells.push(x)
  }

  const piece=roomName(cells[0])

  // Générateur stable propre à la pièce
  const random=E.rng(g.seed+m*7919+123)

  // Centre géométrique
  let cx=0
  let cy=0

  for(const x of cells){
    cx+=x%N+.5
    cy+=Math.floor(x/N)+.5
  }

  cx/=cells.length
  cy/=cells.length

  const centreX=cx
  const centreY=cy

  // Paramètres par défaut
  let mobilier=[]
  let influence=.55
  let portee=67
  let intensite=1
  let applique=false

  // Choix du type d'éclairage
  switch(piece){

    case 'le bureau':
    case 'le cabinet':
    case 'le labo':
    case 'la régie':
      mobilier=['table','books','chair']
      influence=.80
      portee=57
      intensite=1.15
      break

    case 'le fumoir':
    case 'la loge':
      mobilier=['chair','books','teaChest']
      influence=.75
      portee=55
      intensite=1.12
      break

    case 'le salon':
    case 'le foyer':
    case 'la rotonde':
      mobilier=['table','rug']
      influence=.25
      portee=75
      intensite=1.05
      break

    case 'le hall':
    case 'la galerie':
    case 'la tour':
    case 'la chapelle':
      applique=true
      influence=.65
      portee=62
      intensite=.90
      break

    case 'le bar':
    case 'la réception':
      mobilier=['teaChest','table','chair']
      influence=.70
      portee=63
      intensite=1.10
      break

    case 'la véranda':
    case 'la serre':
    case 'la terrasse':
    case 'le patio':
      portee=85
      intensite=.55
      break

    case 'la scène':
      portee=72
      intensite=1.20
      break
  }

  // Recherche du mobilier le plus pertinent
  let cible=null

  for(const type of mobilier){

    const candidats=cells.filter(
      x=>tiles[x]===type
    )

    if(candidats.length){

      cible=candidats[
        Math.floor(random()*candidats.length)
      ]

      break
    }
  }

  // Recherche d'une case proche d'un mur
  if(applique){

    const murs=cells.filter(x=>{

      const col=x%N

      return (
        col===0 ||
        col===N-1 ||
        rooms[x-N]!==m ||
        rooms[x+N]!==m ||
        rooms[x-1]!==m ||
        rooms[x+1]!==m
      )
    })

    if(murs.length){
      cible=murs[
        Math.floor(random()*murs.length)
      ]
    }
  }

  // Décalage de la source vers le mobilier
  if(cible!==null){

    const tx=cible%N+.5
    const ty=Math.floor(cible/N)+.5

    cx=centreX+(tx-centreX)*influence
    cy=centreY+(ty-centreY)*influence

  }else{

    // Petite imperfection naturelle
    cx+=(random()-.5)*.48
    cy+=(random()-.5)*.48
  }

  // Garder la source dans la pièce
  if(
    cx<0 || cy<0 ||
    cx>=N || cy>=N ||
    rooms[Math.floor(cy)*N+Math.floor(cx)]!==m
  ){

    const distance=k=>Math.hypot(
      k%N+.5-cx,
      Math.floor(k/N)+.5-cy
    )

    const nearest=cells.reduce((best,x)=>
      distance(x)<distance(best)?x:best
    )

    cx=nearest%N+.5
    cy=Math.floor(nearest/N)+.5
  }

  // Légère variation entre les pièces
  intensite*=.94+random()*.12

  const rayon=Math.sqrt(cells.length)*portee

  // Transmission des paramètres au CSS
  for(const x of cells){

    const cell=$('c'+x)

    cell.style.setProperty(
      '--lampe-x',
      (cx-x%N)*100+'%'
    )

    cell.style.setProperty(
      '--lampe-y',
      (cy-Math.floor(x/N))*100+'%'
    )

    cell.style.setProperty(
      '--lampe-rayon',
      rayon+'%'
    )

    cell.style.setProperty(
      '--lampe-intensite',
      intensite
    )
  }
}
}
function drawLineup(){
 const lineup=$('lineup')
 lineup.style.setProperty('--count',n())
 function row(kind,title,sub){
  const copy=kind==='draft'
  return '<span class="rowTitle">'+title+'<small>'+sub+'</small></span>'+seq().map(i=>{
   const name=nameOf(i)
   if(!copy&&locate(i)!=null)return '<span class="vacancy" role="img" aria-label="'+name+' est sur le plan" title="'+name+' est sur le plan">'+icon('check')+'</span>'
   const text=name+(copy?' · Copier en brouillon':' · Placer en couleur')
   return '<button class="photo '+(copy?'draftPhoto':'colourPhoto')+'" style="--who:'+ink(i)+'" id="'+kind+'Photo'+i+'" data-kind="'+kind+'" data-who="'+i+'" title="'+text+'" aria-label="'+text+'" aria-pressed="'+(selected===i&&mode===kind)+'"><img draggable="false" alt="" src="'+picture(i)+'">'+initial(i)+'</button>'
  }).join('')
 }
 const names=seq().map(i=>'<span class="fileName" style="--who:'+ink(i)+'"><span class="fullName">'+nameOf(i)+'</span><span class="shortName">'+nameOf(i)[0]+'.</span></span>').join('')
 lineup.innerHTML=row('draft','Brouillon','à copier')+'<span class="spacer" aria-hidden="true"></span>'+names+row('pen','Couleur','à placer')
}
function crossed(i){return p.marked.includes(i)!==(!!data.auto&&locate(i)!=null)}
function advice(){
 if(p.done)return 'Enquête résolue !'
 if(mode==='erase')return inkOnly?'La gomme efface seulement les traits de crayon.':'Glissez pour effacer traits, croix et portraits.'
 if(mode==='cross')return 'Glissez pour barrer. Partez d’une croix pour en retirer.'
 if(mode==='pencil')return 'Dessinez sur le plan ou le dossier. Retouchez le crayon pour le ranger.'
 if(selected!=null)return nameOf(selected)+(mode==='draft'&&movingFrom==null?' — touchez les cases possibles.':' — touchez sa place sur le plan.')
 if(data.view==='letter')return 'Portrait de la lettre · À gauche pour placer, à droite pour essayer.'
 if(mode==='draft')return 'Glissez un portrait gris pour essayer, un portrait en couleur pour confirmer.'
 return 'Une personne par ligne et par colonne, victime comprise.'
}
function draw(){
 const focus=document.activeElement?.id
 if(mode!=='draft'||!p.draft[movingFrom]?.includes(selected))movingFrom=null
if(mode!=='erase')rubMenu(false)
 document.documentElement.classList.toggle('big',!!data.big)
 for(const k of modes){pressed($(k),mode===k);$(k).classList.toggle('active',mode===k)}
 document.documentElement.classList.toggle('grille-jardin',!!data.grilleJardin)
 $('game').className=mode
 $('game').classList.toggle('placement-jardin',g.place===3&&selected!=null&&(mode==='draft'||mode==='pen'))
 if(mode!=='erase')$('rubber').hidden=true
 $('undo').disabled=!past.length;$('redo').disabled=!future.length
 for(const k of views)pressed($(k+'Tab'),data.view===k)
 $('pad').hidden=data.view!=='note';$('clues').hidden=data.view!=='clue';$('letter').hidden=data.view!=='letter'
 $('notes').value=p.notes
 boardMarkup()
 drawLineup()
 $('task').textContent='Choisissez un portrait, puis une case. Vous pouvez aussi le faire glisser sur le plan.'
 $('people').innerHTML=seq().map(i=>{
  let done=crossed(i),x=locate(i)
  return '<div class="person" style="--who:'+ink(i)+'"><button id="p'+i+'" data-who="'+i+'" aria-pressed="'+(selected===i)+'"><img draggable="false" alt="" src="'+picture(i)+'"><span><b>'+nameOf(i)+(i===n()-1?'<em>Victime</em>':'')+(x!=null?'<em class="placed">✓</em>':'')+'</b><span class="'+(done?'strike':'')+'">'+PleinAir.texte(g,E.describe(g,i))+'</span></span></button><button id="t'+i+'" aria-label="Barrer l’indice de '+nameOf(i)+'" aria-pressed="'+done+'"><span class="tick '+(done?'on':'')+'">'+(done?icon('check'):'')+'</span></button></div>'
 }).join('')
 for(const i of seq())$('t'+i).onclick=()=>{remember();toggle(p.marked,i);draw()}
 let story=Recits.story(g)
 $('letter').innerHTML='<h2>'+story.title+'</h2>'+paragraphs(story.paras,'letter')+'<p class="gloss">Une personne par ligne et par colonne, victime comprise. « À côté » signifie sur une case voisine par un côté, dans la même pièce, jamais en diagonale.</p>'
 refreshLines()
 say(advice(),true)
 if(data.intro)return
 if(focus&&$(focus))$(focus).focus({preventScroll:true})
 save()
}
function sourceKind(src){
 return src.dataset.kind||placement
}
function choose(i,kind=placement,from=null){
 const same=selected===i&&mode===kind
 selected=same?null:i
 movingFrom=from
 usePlacement(kind)
 draw()
 const rect=$('board').getBoundingClientRect()
 if(selected!=null&&(rect.bottom<120||rect.top>innerHeight-100))$('board').scrollIntoView({block:'center'})
}
function point(x,y){
 let r=$('grid').getBoundingClientRect(),a=n()*(x-r.left)/r.width,b=n()*(y-r.top)/r.height
 if(a<0||b<0||a>=n()||b>=n())return null
 return {x:Math.floor(b)*n()+Math.floor(a),u:a%1,v:b%1}
}
// Seule la couleur est unique. Une copie grise posée a sa propre origine.
function forgetDraft(x,i){
 const rest=(p.draft[x]||[]).filter(j=>j!==i)
 if(rest.length)p.draft[x]=rest
 else delete p.draft[x]
 delete p.pins[x]
}
function setPiece(i,pos,kind=mode,from=null,byDrag=false,keepSelection=false){
 const {x,u,v}=pos
 if(!E.free(item(x)))return say(g.map.divan?'Cet emplacement est occupé. Choisissez le sol, un fauteuil, le divan ou un tapis.':g.map.types?'Cet emplacement est occupé. Choisissez le sol, une allée fleurie ou un fauteuil.':'Ce meuble occupe la case. Choisissez le sol, un fauteuil ou un tapis.')
 if(kind==='draft'){
  if(at(x)!=null)return say('Un portrait en couleur est déjà posé ici.')
  const present=p.draft[x]?.includes(i)
  if(byDrag&&present&&from===null)return say('Ce brouillon figure déjà sur cette case.')
  remember()
  if(from!==null&&from!==x)forgetDraft(from,i)
  if(present&&!byDrag)forgetDraft(x,i)
  else{
   if(!present)(p.draft[x]??=[]).push(i)
   if(p.draft[x].length===1)p.pins[x]={u,v}
   else delete p.pins[x]
  }
  Gestures.mark(g.map,p,data.autoCross,x,false)
  if(byDrag)selected=null
 }else{
  remember()
  const prev=locate(i)
  if(prev!=null)delete p.board[prev]
  // Inclut les hypothèses masquées par une croix. Une seule annulation restaure le tout.
  for(const key of Object.keys(p.draft))if(p.draft[key].includes(i))forgetDraft(key,i)
  p.board[x]={id:i,u,v}
  p.skips=[];delete p.draft[x];delete p.pins[x]
  if(!keepSelection)selected=null;p.done=false
 }
 if(!keepSelection)usePlacement()
 p.cross=p.cross.filter(j=>j!==x)
 draw()
}
function takeOff(d,keepSelection=false){
 if(d.from==null)return
 remember()
 if(d.kind==='draft')forgetDraft(d.from,d.id)
 else{delete p.board[d.from];p.skips=[];p.done=false}
 if(!keepSelection)selected=null;draw()
 say(d.kind==='draft'?'Brouillon retiré.':nameOf(d.id)+' est de retour à l’interrogatoire.')
}
function editPiece(d,action){
 const {from:x,id:i}=d
 if(action==='remove')return takeOff(d,d.kind==='draft')
 if(d.kind==='draft'){
  const list=p.draft[x],spot=Gestures.portraits(list.length,p.pins[x])[list.indexOf(i)]
  return setPiece(i,{x,u:spot.x,v:spot.y},'pen',null,false,true)
 }
 const {u,v}=p.board[x]
 remember()
 delete p.board[x]
 p.skips=[];p.done=false
 p.draft[x]=[i];p.pins[x]={u,v}
 Gestures.mark(g.map,p,data.autoCross,x,false)
 selected=null;draw()
}
function portraitMenu(x){
 const placed=at(x)!=null,kind=placed?'pen':'draft',actions=[]
 for(const id of placed?[at(x)]:p.draft[x]){
  const d={id,from:x,kind},who=nameOf(id)
  actions.push(['Déplacer '+who,()=>choose(id,kind,x)],
   [(placed?'Remettre en brouillon · ':'Placer ')+who,()=>editPiece(d,'swap')],
   ['Retirer '+who,()=>editPiece(d,'remove')])
 }
 dialog('Sur le plan','',actions)
}
function clearCell(x,bar=false){
 if(bar&&at(x)!=null)return
 remember()
 if(!bar){
  if(at(x)!=null){p.done=false;p.skips=[]}
  delete p.board[x];delete p.draft[x];delete p.pins[x]
 }
 const add=bar&&!Gestures.bars(g.map,p,data.autoCross).has(x)
 Gestures.mark(g.map,p,data.autoCross,x,add)
 draw()
}
function use(pos){
 const x=pos.x,t=item(x)
 if(mode==='erase'&&inkOnly)return
 if(t==='disc')return record()
 if(!E.free(t))return say(label(PleinAir.texte(g,E.thing[t]))+' · '+roomLabel(x)+' — cette case est occupée par le décor.')
 if(mode==='erase'||mode==='cross')return clearCell(x,mode==='cross')
 if(selected!=null)return setPiece(selected,pos,mode,movingFrom,movingFrom!==null)
 if(at(x)!=null)return choose(at(x),'pen')
 dialog(roomLabel(x)+' · '+(t?label(PleinAir.texte(g,E.thing[t])):label(E.sol(g.map,g.map.rooms[x]))),'<p>'+(mode==='draft'?'Poser un portrait en gris':'Placer un personnage')+'</p><div class="choices'+(mode==='draft'?' drafting':'')+'">'+seq().map(i=>'<button style="color:'+ink(i)+'" id="put'+i+'" data-who="'+i+'" data-choice="yes"><img draggable="false" alt="" src="'+picture(i)+'">'+nameOf(i)+'</button>').join('')+'</div>',[
 [Gestures.bars(g.map,p,data.autoCross).has(x)?'Retirer la croix':'Écarter cette case ×',()=>clearCell(x,true)],['Effacer la case',()=>clearCell(x)]])
 for(let i of seq())$('put'+i).onclick=()=>{$('modal').close();setPiece(i,pos)}
}
function rubMenu(open){
 $('rubMenu').hidden=!open
 $('erase').setAttribute('aria-expanded',String(open))
}
function eraser(only,open=false){
  if(mode==='erase' && inkOnly===only){
   rubMenu(false)
   usePlacement()
   draw()
   return
  }
 mode='erase';selected=null;inkOnly=only
 pressed($('eraseAll'),!only);pressed($('eraseInk'),only)
 $('rubLabel').textContent=only?'Traits':'Gomme'
 $('erase').setAttribute('aria-label',only?'Gomme, crayon seul':'Gomme, tout')
 rubMenu(open);draw()
}
$('eraseAll').onclick=()=>eraser(false)
$('eraseInk').onclick=()=>eraser(true)

let rubPointer=null

// Afficher les choix dès l'appui
$('erase').onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary)return
 rubPointer=e.pointerId
 rubMenu(true)
}

// Valider le choix au relâchement
window.addEventListener('pointerup',e=>{
 if(e.pointerId!==rubPointer)return
 rubPointer=null

 const cible=document.elementFromPoint(e.clientX,e.clientY)

 if(cible?.closest('#eraseInk'))eraser(true)
 else if(cible?.closest('#eraseAll'))eraser(false)
 else if(cible?.closest('#erase'))eraser(inkOnly)
 else rubMenu(false)
},true)

// Annuler en cas d'interruption
function cancelRub(){
 rubPointer=null
 rubMenu(false)
}

window.addEventListener('pointercancel',cancelRub)
window.addEventListener('blur',cancelRub)

$('rubTool').onfocusout=e=>{
 if(e.relatedTarget&&!$('rubTool').contains(e.relatedTarget))
  cancelRub()
}

window.addEventListener('pointerdown',e=>{
 if(!$('rubMenu').hidden&&!$('rubTool').contains(e.target))
  cancelRub()
},true)

for(const k of ['pencil','cross'])$(k).onclick=()=>{
 selected=null
 mode=mode===k?placement:k
 draw()
}

// Gomme : clic clavier uniquement
$('erase').onclick=e=>{
 if(e.detail===0)rubMenu($('rubMenu').hidden)
}
for(const k of views)$(k+'Tab').onclick=()=>{if(data.view!==k)$('paperScroll').scrollTop=0;data.view=k;if(k==='note'&&['pencil','erase'].includes(mode))usePlacement();draw();if(k==='note')$('notes').focus()}
$('undo').onclick=()=>historyStep(past,future);$('redo').onclick=()=>historyStep(future,past)
$('notes').oninput=e=>{remember();p.notes=e.target.value;save();$('undo').disabled=false;$('redo').disabled=true}
// Le repère 0..1000 sert aux tracés, indépendamment de la taille de l’écran.
const ns='http://www.w3.org/2000/svg'
function poly(line){
 const node=document.createElementNS(ns,'polyline')
 node.setAttribute('points',line.pts.join(' '))
 node.setAttribute('fill','none')
 node.setAttribute('stroke','#253764')
 node.setAttribute('stroke-width','2.3')
 node.setAttribute('stroke-linecap','round');node.setAttribute('stroke-linejoin','round')
 node.setAttribute('vector-effect','non-scaling-stroke')
 return node
}
function refreshLines(){
 for(let [id,page] of [['inkBoard','board'],['inkPage',data.view]]){
  const el=$(id)
  el.innerHTML='';el.setAttribute('viewBox','0 0 1000 1000');el.setAttribute('preserveAspectRatio','none')
  p.lines.forEach(ln=>{if(ln.page===page)el.append(poly(ln))})
 }
}
function addPoint(e){
 const {el,ln,node}=writing,r=el.getBoundingClientRect()
 const clamp=a=>Math.min(1000,Math.max(0,Math.round(a*1000)))
 const x=clamp((e.clientX-r.left)/r.width),y=clamp((e.clientY-r.top)/r.height)
 ln.pts.push(x,y)
 node.setAttribute('points',ln.pts.join(' '))
}
// Capture sur le calque stable. Un trajet, même très rapide, est annulable en une fois.
const ring=$('rubber')
ring.style.width=(Gestures.radius*2)+'px'
function cursor(e){
 ring.hidden=mode!=='erase'||(e.pointerType==='touch'&&!writing)
 if(!ring.hidden){ring.style.left=e.clientX+'px';ring.style.top=e.clientY+'px'}
}
function sweep(e){
 const w=writing,el=w.el,rect=el.getBoundingClientRect()
 const pos={x:e.clientX-rect.left,y:e.clientY-rect.top}
 if(w.last&&w.last.x===pos.x&&w.last.y===pos.y)return
 let ink=false,markers=false
 Gestures.trace(w.last,pos,Gestures.radius/3,(x,y)=>{
  if(w.tool==='cross'){
   const hit=point(x+rect.left,y+rect.top)
   if(!hit||!E.free(item(hit.x))||at(hit.x)!=null||w.visited.has(hit.x))return
   w.visited.add(hit.x)
   w.add??=!Gestures.bars(g.map,p,data.autoCross).has(hit.x)
   if(Gestures.mark(g.map,p,data.autoCross,hit.x,w.add))markers=true
  }else{
   const next=Gestures.cut(p.lines,w.page,rect,x,y)
   if(next!==p.lines){p.lines=next;ink=true}
   if(!w.only&&w.page==='board'&&Gestures.rubGrid(g.map,p,data.autoCross,rect,x,y))markers=true
  }
 })
 w.last=pos
 if(markers){
  const marks=Gestures.bars(g.map,p,data.autoCross)
  for(const x of g.map.playable){
   const el=$('mark'+x),html=marker(x,marks)
   if(el.innerHTML!==html)el.innerHTML=html
  }
 }
 if(ink)refreshLines()
 if(markers||ink)w.changed=true
}
for(const id of ['inkBoard','inkPage']){
 const el=$(id)
 el.onpointerenter=cursor
 el.onpointerleave=()=>{if(!writing)ring.hidden=true}
 el.onpointerdown=e=>{
  if(!['pencil','cross','erase'].includes(mode)||e.button!==0||writing||drag)return
  if(mode==='cross'&&id!=='inkBoard')return
  e.preventDefault();el.setPointerCapture(e.pointerId)
  const page=id==='inkBoard'?'board':data.view
  writing={el,page,tool:mode,only:mode==='erase'&&inkOnly,pointer:e.pointerId,before:structuredClone(p)}
  cursor(e)
  if(mode!=='pencil'){
   writing.visited=new Set()
   const hit=page==='board'&&point(e.clientX,e.clientY)
   writing.disc=!writing.only&&hit&&item(hit.x)==='disc'?[e.clientX,e.clientY]:null
   sweep(e);return
  }
  let ln={page,pts:[]}
  const node=poly(ln)
  el.append(node);p.lines.push(ln)
  Object.assign(writing,{ln,node,changed:true});addPoint(e)
 }
 el.onpointermove=e=>{
  cursor(e)
  if(!writing||writing.pointer!==e.pointerId)return
  if(writing.tool==='pencil')addPoint(e)
  else sweep(e)
 }
 el.onpointerup=el.onlostpointercapture=el.onpointercancel=e=>{
  if(!writing||writing.pointer!==e.pointerId)return
  if(e.type==='pointerup'){
   if(writing.tool==='pencil')addPoint(e)
   else sweep(e)
  }
  const w=writing;writing=null
  if(e.pointerType==='touch'||e.type!=='pointerup')ring.hidden=true
  else{
   const r=el.getBoundingClientRect()
   ring.hidden=mode!=='erase'||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom
  }
  if(w.changed){
   remember(w.before)
   if(w.tool==='pencil'){$('undo').disabled=false;$('redo').disabled=true;save()}
   else draw()
  }else if(w.disc&&e.type==='pointerup'&&Math.hypot(w.disc[0]-e.clientX,w.disc[1]-e.clientY)<5){ring.hidden=true;record()}
 }
}
let noClick=false
function startPortrait(e){
 noClick=false
 const src=e.target.closest('[data-who]')
 if(!src||e.button!==0||drag||writing||e.isPrimary===false)return
 const from=src.dataset.cell==null?null:Number(src.dataset.cell)
 if(from!==null&&['pencil','cross','erase'].includes(mode))return
 const b=src.getBoundingClientRect(),placed=from!==null
 if(e.pointerType==='mouse')e.preventDefault()
 drag={src,id:+src.dataset.who,kind:sourceKind(src),from,pointer:e.pointerId,
  startX:e.clientX,startY:e.clientY,
  dx:placed?b.left+b.width/2-e.clientX:0,dy:placed?b.top+b.height/2-e.clientY:0}
}
$('game').addEventListener('pointerdown',startPortrait)
$('modal').addEventListener('pointerdown',startPortrait)
function showAim(x,y){
 const d=drag
 if(!d)return
 const token=$('drag')
 token.style.left=x+'px';token.style.top=y+'px'
 const hit=point(x,y)
 if(d.aim)d.aim.classList.remove('aim')
 d.aim=hit&&E.free(item(hit.x))?$('c'+hit.x):null
 if(d.aim)d.aim.classList.add('aim')
 $('forecourt').classList.toggle('returning',!hit&&d.from!==null)
}
function autoScroll(){
 if(!drag?.active)return
 // En vue centrée, le menu ne doit pas revenir pendant une pose en haut du plan.
 if(document.documentElement.classList.contains('vue-jeu') &&
    document.getElementById('game').offsetHeight <= innerHeight + 1) return
 const dy=drag.y<62?-12:drag.y>innerHeight-60?12:0
 if(dy){window.scrollBy(0,dy);showAim(drag.x,drag.y)}
 drag.frame=requestAnimationFrame(autoScroll)
}
window.addEventListener('pointermove',e=>{
 if(!drag||drag.pointer!==e.pointerId)return
 drag.x=e.clientX+drag.dx;drag.y=e.clientY+drag.dy
 if(!drag.active){
  if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<6)return
  drag.active=true
  if(drag.src.dataset.choice)$('modal').close()
  $('game').setPointerCapture(e.pointerId)
  $('game').classList.add('dragging')
  const token=$('drag')
  token.classList.toggle('guess',drag.kind==='draft')
  token.style.width=$('grid').getBoundingClientRect().width/n()*Gestures.tokenSize+'px'
  token.style.setProperty('--who',ink(drag.id))
  token.innerHTML='<img alt="" src="'+picture(drag.id)+'">'+initial(drag.id);token.hidden=false
  if(drag.from!==null||drag.src.dataset.kind==='pen')drag.src.style.opacity=.16
  drag.frame=requestAnimationFrame(autoScroll)
 }
 showAim(drag.x,drag.y)
})
function finishDrag(e){
 if(!drag||e.pointerId!==drag.pointer)return
 const d=drag;drag=null
 if(!d.active)return
 cancelAnimationFrame(d.frame);$('drag').hidden=true
 $('game').classList.remove('dragging')
 $('forecourt').classList.remove('returning')
 d.src.style.opacity='';if(d.aim)d.aim.classList.remove('aim')
 noClick=true
 if(e.type!=='pointerup')return
 const hit=point(e.clientX+d.dx,e.clientY+d.dy)
 if(hit)setPiece(d.id,hit,d.kind,d.from,true)
 else if(d.from!==null)takeOff(d)
 else say('Déposez le centre du portrait sur une case du plan.')
}
window.addEventListener('pointerup',finishDrag)
window.addEventListener('pointercancel',finishDrag)
window.addEventListener('blur',()=>{if(drag)finishDrag({pointerId:drag.pointer,type:'cancel'})})
$('game').addEventListener('click',e=>{
 if(noClick&&e.detail){noClick=false;e.stopPropagation();return}
 const src=e.target.closest('[data-who]'),cell=e.target.closest('.cell')
 if(src&&!cell)return choose(+src.dataset.who,sourceKind(src))
 if(!cell)return
 const x=+cell.dataset.x
 if(mode==='erase'&&inkOnly)return
 if(src&&e.target.dataset?.act)return editPiece({id:+src.dataset.who,from:x,kind:src.dataset.kind},e.target.dataset.act)
 if(selected===null&&(mode==='pen'||mode==='draft')&&(at(x)!=null||p.draft[x]?.length)&&
    (!e.detail||src&&(e.pointerType==='touch'||matchMedia('(hover: none)').matches)))return portraitMenu(x)
 if(src&&(mode==='erase'||mode==='cross'))return clearCell(x,mode==='cross')
 if(src&&selected===null)return choose(+src.dataset.who,sourceKind(src))
 if(src&&mode==='pen'&&selected===+src.dataset.who&&src.dataset.kind==='pen')return choose(selected,'pen')
 const hit=e.detail?point(e.clientX,e.clientY):null
 use(hit||{x,u:.5,v:.5})
},true)
window.addEventListener('keydown',e=>{
 if($('modal').open||data.intro||e.target.tagName==='TEXTAREA'||writing)return
 if(drag){if(e.key==='Escape')finishDrag({type:'cancel',pointerId:drag.pointer});return}
 if(e.key==='Escape'){selected=null;usePlacement();draw()}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault();$(e.shiftKey?'redo':'undo').click()
 }
 const b=e.target.closest('.cell')
 if(!b)return
 const x=+b.dataset.x
 const step={ArrowUp:-n(),ArrowDown:n(),ArrowLeft:-1,ArrowRight:1}[e.key]
 if(step){e.preventDefault();$('c'+(x+step))?.focus()}
 if(!(mode==='erase'&&inkOnly)&&['Delete','Backspace'].includes(e.key)&&E.free(item(x))){e.preventDefault();clearCell(x)}
})
// La préférence et la lecture réelle sont distinctes : le navigateur peut attendre un geste.
function audioUI(){
 const active=!sound.paused
 $('c'+g.map.tiles.indexOf('disc'))?.classList.toggle('playing',active)
 if($('power')&&$('modal').open){
  $('power').textContent=data.music?'Éteindre':'Allumer'
  pressed($('power'),data.music)
  $('modal').classList.toggle('run',active)
 }
}
let fadeMusicFrame
let fonduValse=1
let contexteSon
let gainGeneral

let arreterBruit=()=>{}

// Volume commun à tous les sons
function appliquerVolume(){

  const niveau=data.volume/100

  // Valse avec son fondu éventuel
  sound.volume=niveau*fonduValse
  sound.muted=niveau===0

  // Bruitages et révélation
  if(gainGeneral){
    gainGeneral.gain.value=niveau
  }
}

// Contexte partagé par les sons synthétisés
function ouvrirAudio(){

  const Audio=
    window.AudioContext||
    window.webkitAudioContext

  if(!Audio)return null

  if(!contexteSon || contexteSon.state==='closed'){

    contexteSon=new Audio()

    gainGeneral=contexteSon.createGain()

    gainGeneral.gain.value=data.volume/100

    gainGeneral.connect(
      contexteSon.destination
    )
  }

  return contexteSon
}

async function playMusic(fade=false){
 if(suspenseEnCours||!data.music||!sound.paused)return
 try{
  cancelAnimationFrame(fadeMusicFrame)
  
  fonduValse=fade ? 0 : 1
  appliquerVolume()
  
  await sound.play()
  
  if(!data.music){
    sound.pause()
    return
  }
  
  if(fade){
    const debut=performance.now()
    const duree=3000
  
    function montee(now){
  
      if(!data.music || sound.paused)return
  
      const progression=Math.min(1,Math.max(0,
        (now-debut)/duree
      ))
  
      // Courbe douce, sans démarrage ni arrêt brutal
      const douceur=progression*progression*
        (3-2*progression)
  
      fonduValse=douceur
      appliquerVolume()
  
      if(progression<1){
        fadeMusicFrame=requestAnimationFrame(montee)
      }
    }
  
    fadeMusicFrame=requestAnimationFrame(montee)
  }
  if($('audioStatus'))$('audioStatus').textContent=''
 }catch(err){
  if(data.music&&$('audioStatus')&&err.name!=='AbortError')$('audioStatus').textContent=
   err.name==='NotAllowedError'?'Touchez le panneau pour démarrer la musique.':'Lecture indisponible. Vérifiez le son du navigateur.'
 }
 audioUI()
}
sound.onplay=sound.onpause=audioUI
function unlock(e){
 if(data.music&&sound.paused&&e.target?.id!=='power')playMusic()
}
for(const type of ['pointerdown','click','keydown'])window.addEventListener(type,unlock,true)
function record(){
 const x=g.map.tiles.indexOf('disc')
 dialog('Le tourne-disque',`
  <div class="player">
    <div class="vinyl" aria-hidden="true"></div>

    <div class="control">
      <span id="knob" aria-hidden="true"></span>
      <button id="power"></button>
    </div>
  </div>

  <p id="track">
    La valse du soir · ${roomLabel(x)}
  </p>

  <label for="vol">
    Volume de la musique · <output id="volume"></output>
  </label>

  <input id="vol" type="range"
    min="0" max="100" step="1">

  <div id="audioStatus" role="status"></div>
`,[],'record')

 const knob=$('knob'),range=$('vol')
 function updateVolume(v){
  data.volume=Math.round(Math.max(0,Math.min(100,v)))
  range.value=data.volume
  $('volume').textContent=data.volume+' %'
  knob.style.transform='rotate('+(data.volume*2.7-135)+'deg)'
  appliquerVolume()
  save()
 }
 range.oninput=()=>updateVolume(+range.value)
 let start
 knob.onpointerdown=e=>{knob.setPointerCapture(e.pointerId);start={y:e.clientY,x:e.clientX,v:data.volume}}
 knob.onpointermove=e=>{if(start)updateVolume(start.v+start.y-e.clientY+e.clientX-start.x)}
 knob.onpointerup=knob.onpointercancel=()=>{start=null}
 $('power').onclick=()=>{
  data.music=!data.music
  save()
  if(data.music)playMusic()
  else{sound.pause();$('audioStatus').textContent=''}
  audioUI()
 }
 updateVolume(data.volume);audioUI()
}
$('help').onclick=()=>dialog('Comment jouer ?',`
 <p><b>Le but.</b> Retrouvez la place de chaque personne. La victime était seule dans une pièce avec le coupable. Les autres pièces peuvent être vides ou accueillir plusieurs personnes.</p>
 <p><b>Sur le plan.</b> Une personne par ligne et par colonne, victime comprise. On peut occuper ${g.map.types?'une case libre':'le sol nu'}, ${g.map.divan?'le divan, un tapis':g.map.types?'une allée fleurie':'un tapis'} ou un fauteuil. Tous les autres objets prennent la case.</p>
 <p><b>À côté</b> signifie une case voisine dans la même pièce, par un côté. Les diagonales et les murs ne comptent pas. ${g.map.divan?'Le divan occupe deux cases. On peut s’asseoir sur l’une ou l’autre. Une personne sur le divan ne compte pas comme étant à côté de celui-ci.':g.map.types?'Une allée fleurie ou une table de jardin peut couvrir plusieurs cases. On ne peut pas être à la fois sur une allée fleurie et à côté de cette même allée fleurie.':'Une table peut couvrir plusieurs cases. Toutes ses bordures comptent.'}</p>
 <p><b>Au sud</b> signifie plus bas, même de plusieurs cases ou dans une autre pièce. Nord en haut, est à droite, ouest à gauche.</p>
 <p><b>Placer.</b> Chaque enquête commence en mode Brouillon. Votre choix reste actif quand vous passez au personnage suivant. À l’interrogatoire, le gris permet d’essayer plusieurs positions et la couleur de confirmer. Glissez un portrait sur le plan ou touchez-le puis touchez une case. La case du centre du portrait compte. Dans la lettre, tirez le côté gauche du portrait pour placer et le côté droit pour essayer. Confirmer retire les autres brouillons de ce personnage.</p>
 <p><b>Déplacer.</b> Glissez un portrait déjà posé pour le déplacer. Survolez-le pour le retirer ou changer son statut. Sur un écran tactile, touchez-le pour ouvrir le menu. Sortez-le du plan pour supprimer cette copie grise ou rendre le portrait en couleur à l’interrogatoire.</p>
 <p><b>Annoter.</b> La gomme efface tout ce qu’elle touche, sauf si vous choisissez « Crayon seul » à l’ouverture. Le brouillon pose un ou plusieurs portraits gris. Le crayon écrit à main levée. Maintenez et glissez pour gommer ou tracer une série de croix. Partez d’une croix pour en retirer. Chaque geste s’annule en une fois. Touchez un rond pour barrer un indice.</p>
 <p><b>Musique.</b> Touchez le tourne-disque du plan pour régler ou éteindre la musique. Le navigateur peut attendre un premier clic pour lancer la valse. Le bouton de niveau à côté de « Nouvelle enquête » règle la prochaine partie.</p>`,[['Retour à l’enquête',()=>{}]])
$('legend').onclick=()=>{
 const present=k=>g.map.tiles.includes(k)
 const divan=present('divan')
 const assises=divan?'<div class="sieges-legende">'+
   '<div class="key">'+Plan.sample(g,'chair')+'<span>Fauteuil · 1 case</span></div>'+
   '<div class="key">'+Plan.sample(g,'divan')+'<span>Divan · 2 cases</span></div></div>'+
   '<p>Chaque coussin du divan occupe une case. Si un indice dit « dans un fauteuil », le divan est exclu. « À côté du divan » désigne une case voisine de l’un des deux coussins, dans la même pièce.</p>':''
 const objets=Object.entries(E.thing).filter(([k])=>present(k)&&!(divan&&['divan','chair'].includes(k)))
 const vignettes=objets.map(([k,t])=>'<div class="key">'+Plan.sample(g,k)+'<span>'+label(PleinAir.texte(g,t))+'</span></div>').join('')
 const sol=[g.map.types?'une case libre':'le sol nu',...['rug','path','chair','divan'].filter(present).map(k=>E.thing[k])]
 const positions=sol.length===1?sol[0]:sol.slice(0,-1).join(', ')+' ou '+sol.at(-1)
 dialog('Légende du plan',assises+'<p>On peut se tenir sur '+positions+'.</p><div class="choices">'+vignettes+'</div>'+
  PleinAir.legende(g)+'<p>Les cadres et les marques d’usure laissent la case libre.</p><p>Le nord est en haut, le sud en bas. L’ouest est à gauche, l’est à droite. Les murs séparent les pièces.</p><p>Touchez le tourne-disque sur le plan pour la musique.</p>')
 PleinAir.illustrerAllee?.(g,$('body').querySelector('.bv-exemple-allee'))
}
function lumiereChoisie(){
  return ['dawn','day','evening','night'].includes(data.ambiance)
    ? data.ambiance : Recits.light(g)
}

function ajouterLumiere(){
  $('modalName').insertAdjacentHTML('afterend',`
    <label for="choixLumiere">Ambiance lumineuse
      <select id="choixLumiere"
        style="display:block;width:100%;margin-top:7px;padding:10px;font:inherit;color:inherit;background:#fcf5e6;border:1px solid #aa956e;border-radius:6px">
        <option value="auto">Selon le récit</option>
        <option value="dawn">Petit matin</option>
        <option value="day">Journée</option>
        <option value="evening">Soirée</option>
        <option value="night">Nuit</option>
      </select>
    </label>
  `)
  const select=$('choixLumiere')
  select.value=data.ambiance || 'auto'
  if(select.selectedIndex<0)select.value='auto'
  select.onchange=()=>{
    data.ambiance=select.value
    document.documentElement.dataset.light=lumiereChoisie()
    save()
  }
}
$('settings').onclick=()=>{
 const options=[
  ['autoCross','Croix automatiques sur la ligne et la colonne de chaque portrait placé'],
  ['auto','Barrer les indices à la pose du portrait'],
  ['big','Agrandir le texte'],
  ['famille','Famille — uniquement les proches dès la prochaine enquête'],
  ['fast','Afficher le récit sans animation'],
  ['bruits','Bruits du manoir']
 ]
 let actions=[
  ['Tourne-disque<small>Musique et volume</small>', record]
 ]
 if(installationCarnet.visible()){

   actions.push([
     'Installer le jeu<small>Gratuit · Sans passer par une boutique</small>',
     installationCarnet.installer
   ])
 
 }
 if(!data.intro)actions.push(['Recommencer cette enquête<small>Le plan sera vidé. Vos notes écrites seront conservées.</small>',()=>{remember();p=data.play={...blank(),notes:p.notes};selected=null;usePlacement('draft');draw()}])
 if(data.previous)actions.push(['Reprendre l’enquête n° '+data.previous.n+'<small>'+E.places[data.previous.g.place][0]+'</small>',swap])
 dialog('Options',options.map(([k,t])=>'<label><input type="checkbox" id="'+k+'"> '+t+'</label>').join('')+'<p>Votre partie est enregistrée dans ce navigateur.</p>',actions)
 
 const etat = document.createElement('p')

 etat.id = 'etatInstallation'
 
 etat.setAttribute('role','status')
 
 etat.textContent = installationCarnet.sousTitre()
 
 $('body').querySelector('p').after(etat)

 ajouterLumiere()
 // Version du jeu

const build = globalThis.CARNET_BUILD

if(build){

  const version = build.split('.').slice(0,3).join('.')

  const signature = document.createElement('small')

  signature.className = 'versionJeu'

  signature.textContent =
    'Le Carnet des mystères · v' + version

  signature.title = 'Build ' + build

  $('body').append(signature)

}
 for(const [k] of options){
  $(k).checked=data[k]
  $(k).onchange=e=>{data[k]=e.target.checked;if(k==='bruits'&&!data.bruits)arreterBruit();document.documentElement.classList.toggle('big',!!data.big);if(k==='grilleJardin')document.documentElement.classList.toggle('grille-jardin',!!data.grilleJardin);if(k==='autoCross')p.skips=[];if(data.fast)complete();actualiserPlan();save()}
 }
}
const wrong=()=>Object.keys(p.board).filter(x=>g.solution[at(x)]!==+x)
let suspenseEnCours=false

async function playSuspense(){
  if(!data.volume || suspenseEnCours) return

 suspenseEnCours=true
 arreterBruit()
 let master

  try {
    const ctx=ouvrirAudio()

    if(!ctx)return
    
    if(ctx.state!=='running'){
      await ctx.resume()
    }

    const now = ctx.currentTime
    master = ctx.createGain()
	sound.pause()

    master.gain.value=1.55
    master.connect(gainGeneral)

    // Grande révélation — orchestre de vieux polar

	const compressor = ctx.createDynamicsCompressor()
	compressor.threshold.value = -18
	compressor.knee.value = 12
	compressor.ratio.value = 5
	compressor.attack.value = .008
	compressor.release.value = .25
	compressor.connect(master)

	function note(freq, start, duration, volume,
	              type='sawtooth', detune=0){

	  const osc = ctx.createOscillator()
	  const gain = ctx.createGain()
	  const filter = ctx.createBiquadFilter()
	  const t = now + start

	  osc.type = type
	  osc.frequency.value = freq
	  osc.detune.value = detune

	  // Timbre chaud des cuivres
	  filter.type = 'lowpass'
	  filter.frequency.setValueAtTime(2200,t)
	  filter.frequency.exponentialRampToValueAtTime(
	    650,t+duration
	  )

	  // Attaque franche, maintien, puis extinction
	  gain.gain.setValueAtTime(.0001,t)
	  gain.gain.linearRampToValueAtTime(volume,t+.035)
	  gain.gain.exponentialRampToValueAtTime(
	    volume*.65,t+duration*.55
	  )
	  gain.gain.exponentialRampToValueAtTime(
	    .0001,t+duration
	  )

	  osc.connect(filter)
	  filter.connect(gain)
	  gain.connect(compressor)

	  osc.start(t)
	  osc.stop(t+duration)

	  return osc
	}

	function orchestre(notes, start, duration, force){

	  notes.forEach(freq=>{

	    // Cuivres
	    note(freq,start,duration,force*.32)

	    // Cordes légèrement désaccordées
	    note(freq*2,start,duration,force*.10,'sawtooth',-7)
	    note(freq*2,start,duration,force*.10,'sawtooth',7)

	    // Corps de l'accord
	    note(freq,start,duration,force*.20,'triangle')
	  })
	}

	function timbale(start,force){
	  const osc = ctx.createOscillator()
	  const gain = ctx.createGain()
	  const t = now+start

	  osc.type='sine'
	  osc.frequency.setValueAtTime(135,t)
	  osc.frequency.exponentialRampToValueAtTime(46,t+.32)

	  gain.gain.setValueAtTime(force,t)
	  gain.gain.exponentialRampToValueAtTime(.001,t+.65)

	  osc.connect(gain)
	  gain.connect(compressor)

	  osc.start(t)
	  osc.stop(t+.7)
	}

	// TAN !
	orchestre([146.83,174.61,220],0,.36,.85)
	timbale(0,.75)

	// TAN !
	orchestre([155.56,185,233.08],.48,.36,.95)
	timbale(.48,.85)

	// TAAAAAAAAAN !
	orchestre(
	  [73.42,146.83,174.61,220,277.18],
	  1.12,2.85,1
	)

	timbale(1.12,1)

	// Note aiguë inquiétante
	note(554.37,1.15,2.55,.18,'triangle')

	// Résonance grave finale
	const fin = note(73.42,1.12,3.15,.55,'sine')

    // Laisser la dernière note résonner naturellement
    fin.onended = () => master.disconnect()
    
    // Instant de la révélation
    const revealDelay = 1800
    
    await new Promise(resolve => {
      setTimeout(resolve, revealDelay)
    })

  } catch (err) {
    master?.disconnect()
    console.warn('Erreur audio suspense', err)
  } finally {
  
    requestAnimationFrame(()=>{
      suspenseEnCours=false
  
      if(data.music) playMusic(true)
    })
  }
}
$('check').onclick=async ()=>{
 const errors=wrong(),left=n()-Object.keys(p.board).length

 if(left===0){
   const partie=g
   const positions=JSON.stringify(p.board)

   $('check').disabled=true

   try{
     await playSuspense()
   }finally{
     $('check').disabled=false
   }

   if(g!==partie || JSON.stringify(p.board)!==positions)return
 }
 if(errors.length){
  dialog('À revoir','<p>'+errors.map(x=>nameOf(at(x))).join(', ')+(errors.length===1?' est à déplacer.':' sont à déplacer.')+'</p>',[['Retour au plan',()=>{}]])
  return
 }
 if(left){
  dialog(left===n()?'À vous de jouer':'Sur la bonne piste',left===n()?'Commencez par un indice lié au mobilier.':'Tous les portraits placés sont au bon endroit. Il en reste '+left+' à placer.',[['Retour au plan',()=>{}]])
  return
 }
 const victim=n()-1,room=roomName(locate(victim))
 const culprit=seq().find(i=>i!==victim&&roomName(locate(i))===room)
 if(!p.done){p.done=true;draw()}
dialog('Enquête résolue !',`
  <p>Tous les portraits sont à leur place.</p>

  <p>
    <b>${nameOf(culprit)}</b> était la seule autre personne
    ${PleinAir.situer(room)}
    ${room} avec ${nameOf(victim)}.
  </p>

  <div class="revelation">

    <div class="guiltyPortrait">
      <div class="verdictLabel">
        ${E.female.includes(g.actors[culprit])
          ? 'La'
          : 'Le'} coupable
      </div>

      <img src="${picture(culprit)}"
           alt="${nameOf(culprit)}">

      <div class="verdictName">
        ${nameOf(culprit)}
      </div>
    </div>

    <div class="victimPortrait">
      <img src="${picture(victim)}"
           alt="${nameOf(victim)}">

      <div>
        <div class="victimLabel">Victime</div>
        <div class="victimName">${nameOf(victim)}</div>
      </div>
    </div>

  </div>
`,[
  ['Revoir le plan',()=>{}],
  ['Nouvelle enquête',fresh]
])
}
// Le billet reste indépendant du plan. Aucune case n’est mise en surbrillance.
function hintLines(){
 const errors=wrong()
 const domains=E.compile(g.map,g.clues).domains
 const left=seq().filter(j=>locate(j)==null).sort((a,b)=>domains[a].length-domains[b].length)
 if(!errors.length&&!left.length)return null
 const i=errors.length?at(errors[0]):left[0],x=g.solution[i]
 const row=Math.floor(x/n())+1,col=x%n()+1
 return [
  (errors.length?'Revoyez la place de ':'Suivez la piste de ')+nameOf(i)+'.',
  'Cherchez '+(PleinAir.situer(roomName(x)))+roomName(x)+'.',
  'Rangée '+row+' depuis le haut, case '+col+' depuis la gauche.'
 ]
}
$('hint').onclick=()=>{
 const lines=hintLines()
 if(!lines)return dialog('Coup de pouce','<p>Le plan est complet. Choisissez « Vérifier » pour conclure l’enquête.</p>',[['Retour au plan',()=>{}]])
 const ticket=lines.map((line,i)=>'<div class="stripHint"><span aria-hidden="true" id="secret'+i+'">'+line+'</span><canvas aria-hidden="true" id="film'+i+'"></canvas></div>').join('')
 dialog('Coup de pouce','<p>Frottez le billet en maintenant le doigt ou la souris. De haut en bas, découvrez le prénom, la pièce puis la case. Arrêtez-vous à tout moment.</p><div class="ticket" id="scratchArea">'+ticket+'</div><div class="hintCommands"><button id="unseal">Révéler une ligne</button><button class="green" id="backToPlan">Revenir au plan</button></div><div class="srOnly" id="spokenHint" aria-live="polite"></div>',[],'scratch')
 const films=lines.map((text,i)=>{
  const canvas=$('film'+i)
  canvas.width=1024;canvas.height=164
  const c=canvas.getContext('2d')
  const tint=c.createLinearGradient(0,0,1024,180)
  for(const [k,v] of [[0,'#a58a61'],[.38,'#dec799'],[.7,'#c7ae83'],[1,'#a88e68']])tint.addColorStop(k,v)
  c.fillStyle=tint;c.fillRect(0,0,1024,164)
  c.strokeStyle='#fff9dc50';c.lineWidth=2
  c.beginPath()
  for(let k=-160;k<1200;k+=13){
   c.moveTo(k,0);c.lineTo(k+164,164);c.moveTo(k,0);c.lineTo(k-164,164)
  }
  c.stroke()
  c.fillStyle='#594129';c.textAlign='center';c.font='italic 52px Georgia, serif'
  c.fillText(['I   ·   Le nom','II   ·   La pièce','III   ·   La case'][i],512,100)
  c.globalCompositeOperation='destination-out'
  c.lineCap=c.lineJoin='round'
  canvas.style.background='transparent'
  return {canvas,c}
 })
 const ticketEl=$('scratchArea')
 let active=null,prev=null
 function rub(e){
  if(e.pointerId!==active)return
  const x=e.clientX,y=e.clientY
  for(const {canvas,c} of films){
   const b=canvas.getBoundingClientRect()
   c.setTransform(canvas.width/b.width,0,0,canvas.height/b.height,0,0)
   c.lineWidth=e.pointerType==='touch'?34:24
   c.beginPath();c.moveTo((prev?.x??x)-b.left,(prev?.y??y)-b.top)
   c.lineTo(x-b.left+.01,y-b.top);c.stroke()
  }
  prev={x,y}
 }
 ticketEl.onpointerdown=e=>{
  if(e.button!==0||active!=null)return
  e.preventDefault();active=e.pointerId;ticketEl.setPointerCapture(active);rub(e)
 }
 ticketEl.onpointermove=rub
 ticketEl.onpointerup=ticketEl.onpointercancel=ticketEl.onlostpointercapture=e=>{
  if(e.pointerId===active){active=null;prev=null}
 }
 let index=0
 $('unseal').onclick=()=>{
  const {canvas,c}=films[index]
  c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height)
  $('secret'+index).setAttribute('aria-hidden','false')
  $('spokenHint').textContent=lines[index++]
  $('unseal').disabled=index===lines.length
  $('unseal').textContent=['','Révéler la pièce','Révéler la case','Billet révélé'][index]
 }
 $('backToPlan').onclick=()=>$('modal').close()
}
showCase()
playMusic()
/* ─── Lampe de poche de l'inspecteur ─── */

/* Une seule position pour le plan, le décor et les marges du carnet. */
;(() => {
  const jeu = document.getElementById('game')
  const grille = document.getElementById('grid')
  const carnet = jeu.querySelector('aside')
  const modale = document.getElementById('modal')
  const calme = matchMedia('(prefers-reduced-motion: reduce)')
  const lampe = document.createElement('div')
  lampe.id = 'faisceauJeu'
  lampe.setAttribute('aria-hidden','true')
  document.body.append(lampe)

  const portee = 1      // En nombre de cases
  const inertie = 65    // Millisecondes
  let x = 0, y = 0, cibleX = 0, cibleY = 0
  let active = false, frame = 0, temps = 0, rayon = 0
  function eteindre() {
    if (!active && !frame) return
    active = false
    cancelAnimationFrame(frame)
    frame = temps = 0
    lampe.classList.remove('allume')
    carnet.classList.remove('eclaire')
  }
  function demander() {
    if (active && !frame) frame = requestAnimationFrame(eclairer)
  }
  function eclairer(t) {
    frame = 0
    if (!active || jeu.hidden || modale.open) return eteindre()
    const dt = temps ? Math.min(t - temps,50) : 16
    temps = t
    const nuit = document.documentElement.dataset.light === 'night'
    
    const retard = nuit ? 28 : inertie
    
    const f = calme.matches || retard <= 0
      ? 1
      : 1 - Math.exp(-dt / retard)
    x += (cibleX - x) * f
    y += (cibleY - y) * f
    const suite = Math.hypot(cibleX-x,cibleY-y) > .25
    if (!suite) { x = cibleX; y = cibleY; temps = 0 }

    const rect = carnet.getBoundingClientRect()
    const n = Number(grille.style.getPropertyValue('--n')) || 6
    const r = Math.round(Math.max(70, Math.min(155,
      portee * grille.getBoundingClientRect().width / n)))
    if (r !== rayon) {
      rayon = r
      lampe.style.setProperty('--rayon',r+'px')
      carnet.style.setProperty('--rayon',r+'px')
    }
    lampe.style.transform =
      'translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
    carnet.style.setProperty('--fx',(x - rect.left - carnet.clientLeft)+'px')
    carnet.style.setProperty('--fy',(y - rect.top - carnet.clientTop)+'px')
    lampe.classList.add('allume')
    carnet.classList.add('eclaire')
    if (suite) demander()
  }
  function suivreSouris(e) {
  if (
    e.pointerType !== 'mouse' ||
    jeu.hidden ||
    modale.open
  ) return eteindre()

  cibleX = e.clientX
  cibleY = e.clientY

  if (!active) {
    x = cibleX
    y = cibleY
    active = true
  }

  demander()
}

window.addEventListener(
  'pointermove',
  suivreSouris,
  {capture:true, passive:true}
)

// Allumage dès l'entrée dans le bâtiment
document.getElementById('arrival')
  .addEventListener('click', e => {
    if (e.pointerType !== 'mouse') return

    requestAnimationFrame(() => {
      suivreSouris(e)
    })
  })
  document.documentElement.addEventListener('pointerleave',eteindre)
  window.addEventListener('pointercancel',eteindre)
  window.addEventListener('blur',eteindre)
  document.addEventListener('visibilitychange',eteindre)
  window.addEventListener('scroll',demander,{passive:true})
  window.addEventListener('resize',demander)
  document.addEventListener('carnet-vue',demander)
  const etat = new MutationObserver(() => {
    if (jeu.hidden || modale.open) eteindre()
  })
  etat.observe(jeu,{attributes:true,attributeFilter:['hidden']})
  etat.observe(modale,{attributes:true,attributeFilter:['open']})
})()
