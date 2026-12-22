/* Le Carnet des mystères. La grille, le texte et le solveur utilisent les mêmes faits. */
const Enquete=(()=>{
// FRÉQUENCES DES EXTÉRIEURS ET DES OBJETS RARES • en pourcentage, de 0 à 100.
// Balcon et cour sont indépendants. Les cinq lignes des Serres totalisent 100.
const frequences={
 balcon:45,  // Grand Hôtel des Dunes
 cour:40,    // Château de Valmont
 // Par lieu, hors prologue. « apres » indique le nombre de premières
 // enquêtes sans cet objet. Ensuite, chance est le pourcentage par enquête.
 rares:{
  divan:    {apres:2, chance:35},  // Manoir
  malle:    {apres:2, chance:30},  // Grand Hôtel
  coiffeuse:{apres:2, chance:35},  // Théâtre
  brouette: {apres:2, chance:25},  // Serres
  armure:   {apres:2, chance:30}   // Château
 },
 serres:[
  ['un','Un jardin',10],
  ['deux','Deux jardins',20],
  ['abri','Une seule pièce intérieure',30],
  ['kiosque','Kiosque central entouré de jardins',25],
  ['parc','Uniquement des jardins',15]
 ]
}

const levels=['Découverte','Intermédiaire','Difficile']
const {cast, female} =
  typeof Personnages !== 'undefined'
    ? Personnages
    : require('./personnages.js')
const places=[
 ['Le manoir des Roses','le salon','le bureau','la véranda','la galerie','le fumoir','le hall'],
 ['Le Grand Hôtel des Dunes','le bar','la réception','le salon','la terrasse','le hall','le bureau'],
 ['Le théâtre du Paon','le foyer','la loge','la scène','le parterre','le hall','la régie'],
 ['Les serres de Belvédère','la serre','le pavillon','le patio','la rotonde','le kiosque','le labo'],
 ['Le château de Valmont','la chapelle','le salon','la galerie','la tour','la salle d’armes','le cabinet']
]
const thing={malle:'une malle de voyage',coiffeuse:'une coiffeuse',brouette:'une brouette',armure:'une armure',divan:'un divan',plant:'une plante',table:'une table',wardrobe:'une armoire',books:'une bibliothèque',teaChest:'une commode à thé',chair:'un fauteuil',piano:'un piano',clock:'un réveil',disc:'le tourne-disque',rug:'un tapis',path:'une allée fleurie',tree:'un arbre',dial:'un cadran solaire',fountain:'une fontaine',bench:'un établi de jardinier'}
const directions=['au nord','au sud','à l’ouest','à l’est']
const plans=[
 [
 ['000111','000111','000011','220333','222333','222233'],
 ['001111','000111','000311','220333','222233','222233'],
 ['000011','000011','220111','222113','222333','223333']
 ],[
 ['0001111','0000111','0044411','2244433','2244433','2224333','2222333'],
 ['0001111','0001111','0004113','2044443','2244333','2224433','2222333'],
 ['0000111','0000111','2004411','2224444','2223444','2223333','2233333']
 ],[
 ['00011111','00001111','00444511','00444555','22444555','22245533','22223333','22233333'],
 ['00001111','00001111','00441115','24444555','22444555','22243355','22233333','22223333'],
 ['00000111','00004111','00444111','24444551','22245553','22225533','22255333','22555333']
 ]]
function rng(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
const seq=n=>Array.from({length:n},(_,i)=>i)
function shuffle(list,r){
 const a=list.slice()
 for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const pick=(a,r)=>a[Math.floor(r()*a.length)]
function neighbours(n,x){
 const ret=[]
 if(x>=n)ret.push(x-n)
 if(x<n*n-n)ret.push(x+n)
 if(x%n)ret.push(x-1)
 if(x%n<n-1)ret.push(x+1)
 return ret
}
function free(t){return !t||t==='chair'||t==='rug'||t==='path'||t==='divan'}
const typesJardin=['roses','tropical','iris','verger','simples','francais','ete']
function sol(map,m){
 return typesJardin.includes(map.types?.[m])?'la pelouse, hors des allées fleuries':'le sol nu'
}
const plansJardins=[
 [
  ['000111','000111','002211','002211','033331','333333'],
  ['000011','000011','002211','032211','333311','333331']
 ],[
  ['0000111','0001111','0044411','0044433','2244433','2223333','2222333'],
  ['0000111','0000111','0044411','2244411','2244433','2223333','2223333']
 ],[
  ['00001111','00000111','00444411','22444411','22444455','22444455','22233355','22333335'],
  ['00011111','00001111','00444411','00444455','22444455','22444455','22233355','22233335']
 ]]
// Le programme est tiré une seule fois, avant les essais du solveur.
const exterieurs={1:{m:3,type:'balcon'},4:{m:2,type:'cour'}}
function domaine(level,seed,id=0,visites=0){
 const lieu=Math.floor(id/10),total=level+4,r=rng(seed^0xc15145)
 // Tirage indépendant des extérieurs et des tentatives du solveur.
 const objet=['divan','malle','coiffeuse','brouette','armure'][lieu]
 const regle=frequences.rares[objet]
 const tirerObjet=()=>regle&&visites>=regle.apres&&r()*100<regle.chance?objet:null
 if(lieu!==3){
  const piece=exterieurs[lieu]
  const dehors=piece&&r()*100<frequences[piece.type]?{m:piece.m,type:piece.type}:null
  const noms=places[lieu].slice(1,total+1)
  if(lieu===1)noms[3]=dehors?'le balcon':'la salle à manger'
  if(lieu===4&&dehors)noms[2]='la cour'
  return {lieu,id,noms,dehors,kiosque:false,rare:tirerObjet()}
 }
 // Les poids sont normalisés si leur somme diffère de 100.
 const poid=v=>Number.isFinite(v)&&v>0?v:0
 const totalPoids=frequences.serres.reduce((s,t)=>s+poid(t[2]),0)
 let tirage=r()*totalPoids
 const mode=frequences.serres.find(t=>(tirage-=poid(t[2]))<0)?.[0]||'abri'
 const kiosque=mode==='kiosque'
 const abris=({un:total-1,deux:total-2,abri:1,kiosque:0,parc:0})[mode]
 const salles=shuffle(['serre','orangerie','pavillon','atelier','orchidees','hiver'],r)
 const jardins=shuffle(typesJardin.filter(t=>id!==35||t!=='ete'),r)
 const types=[...salles.slice(0,abris),...jardins.slice(0,total-abris-Number(kiosque))]
 if(kiosque)types.push('kiosque')
 return {lieu,id,types,abris,kiosque,mode,rare:tirerObjet()}
}
// Les pièces déterminent les emplacements privilégiés du mobilier.
const usages={
 'le salon':['piano','disc','teaChest'],'le bureau':['books','clock'],
 'la véranda':['plant','teaChest'],'la galerie':['books','plant'],
 'le fumoir':['disc','books'],'le hall':['clock','plant'],
 'le bar':['disc','piano'],'la réception':['clock','books'],
 'la salle à manger':['teaChest'],'le foyer':['disc','plant'],
 'la loge':['wardrobe','clock'],'la scène':['piano','disc'],
 'le parterre':['plant'],'la régie':['disc','clock'],
 'la chapelle':['books','plant'],'la tour':['armure','clock','books'],
 'la salle d’armes':['armure','wardrobe','books'],'le cabinet':['books','clock']
}
function scene(level,r,programme){
 const {lieu,kiosque,types,abris,noms,dehors:exterieur}=programme
 const parc=lieu===3
 const n=6+level,all=seq(n*n),ids=seq(n-2)
 const plan=pick((kiosque?plansJardins:plans)[level],r),flip=Math.floor(r()*8)
 const palette=shuffle(ids,r)
 function attribuer(piece,forme){
  const j=palette.indexOf(piece)
  ;[palette[forme],palette[j]]=[palette[j],palette[forme]]
 }
 if(kiosque)attribuer(types.length-1,+plan[2][2])
 if(exterieur||parc&&!kiosque){
  // Les jardins et balcons ont une rive libre. Choisir les formes avant
  // de poser la table, pour ne jamais devoir annuler un extérieur tiré.
  const formes=shuffle(ids,r).map(m=>{
   const cells=all.filter(x=>+plan[Math.floor(x/n)][x%n]===m)
   const xs=cells.map(x=>x%n),ys=cells.map(x=>Math.floor(x/n))
   const w=1+Math.max(...xs)-Math.min(...xs),h=1+Math.max(...ys)-Math.min(...ys)
   const bord=cells.some(x=>x<n||x>=n*(n-1)||x%n===0||x%n===n-1)
   const score=exterieur?.type==='balcon'?Math.max(w,h)/Math.min(w,h):cells.length/(w*h)
   return {m,bord,score:score+r()*.24}
  })
  if(exterieur){
   const emplacement=formes.filter(f=>f.bord||exterieur.type==='cour').sort((a,b)=>b.score-a.score)[0]
   attribuer(exterieur.m,emplacement.m)
  }else{
   const perimetre=formes.filter(f=>f.bord)
   if(!perimetre.some(f=>palette[f.m]>=abris))attribuer(abris,perimetre[0].m)
  }
 }
 const rooms=all.map(x=>{
  let i=Math.floor(x/n),j=x%n
  if(flip&1)i=n-1-i
  if(flip&2)j=n-1-j
  return palette[+((flip&4)?plan[j][i]:plan[i][j])]
 })
 const couvert=x=>parc?rooms[x]<abris||types[rooms[x]]==='kiosque':rooms[x]!==exterieur?.m
 const dehors=x=>rooms[x]!=null&&!couvert(x)
 const tiles=all.map(()=>''),edges=all.map(x=>neighbours(n,x).filter(y=>rooms[x]===rooms[y]))
 const place=x=>tiles[x]===''&&types?.[rooms[x]]!=='kiosque'
 function bandes(m,longueur){
  const choix=[]
  for(const x of all)if(place(x)&&(m==null||rooms[x]===m))for(const pas of [1,n]){
   const ligne=seq(longueur).map(i=>x+i*pas)
   if(ligne.every((y,i)=>place(y)&&(!i||edges[ligne[i-1]].includes(y))))choix.push(ligne)
  }
  return choix
 }
 const chemins=[],reserves=new Set()
 const jardins=parc?shuffle(ids.filter(i=>i>=abris&&types[i]!=='kiosque'),r):[]
 if(parc&&!jardins.length)return
 // Les deux parterres sont un aménagement du gazon. Aucune entrée imposée.
 // Préférer une extrémité dégagée et la préserver lors du choix des meubles.
 for(const m of jardins.slice(0,n-4)){
  const choix=[]
  for(const longueur of [2,3])for(const ligne of bandes(m,longueur)){
   if(ligne.length+2>rooms.filter(i=>i===m).length)continue
   const x=ligne[0],z=ligne[longueur-1],pas=ligne[1]-x
   const libres=[edges[x].includes(x-pas)?x-pas:null,edges[z].includes(z+pas)?z+pas:null].filter(y=>y!=null)
   const marge=ligne.reduce((s,i)=>s+edges[i].length,0)/longueur
   choix.push({ligne,libres,note:r()*3+Math.min(1,libres.length)*2+marge*.45-(longueur===3?.9:0)})
  }
  const voie=choix.sort((a,b)=>b.note-a.note)[0]
  if(!voie)return
  voie.ligne.forEach(x=>tiles[x]='path')
  chemins.push(voie.ligne)
  if(voie.libres.length)reserves.add(pick(voie.libres,r))
 }
 const longueur=pick(level?[2,3,3,4]:[2,2,3],r)
 const tables=bandes(null,longueur).filter(a=>a.every(x=>!reserves.has(x)&&edges[x].some(y=>!a.includes(y))))
 if(!tables.length)return
 // Une table de réception, de lecture ou de répétition selon le lieu.
 const receptions=[['le salon','la véranda'],['le bar','la salle à manger','le salon'],['le foyer','la loge'],[],['le salon','la cour']]
 const ideales=tables.filter(a=>parc?couvert(a[0])||jardins.length>1:receptions[lieu].includes(noms[rooms[a[0]]]))
 const table=pick(ideales.length&&r()<.8?ideales:tables,r)
 table.forEach(x=>tiles[x]='table')
 let stock
 if(parc){
  stock=['disc','plant','plant','tree','tree',pick(['fountain','dial'],r),'bench',abris||kiosque?'piano':'teaChest']
  if(level)stock.push('tree','plant','teaChest')
  if(level===2)stock.push('bench','plant','tree')
  for(let j=table.length;j<level+2;j++)stock.push(j===2?'plant':'tree')
  // Éviter de surcharger un petit jardin. Les autres pièces reçoivent
  // des casiers à outils, des livres ou un service à thé.
  // Avec un seul jardin, éviter un troisième obstacle exclusivement extérieur.
  if(programme.rare==='brouette')stock[jardins.length===1?5:6]='brouette'
  let arbres=jardins.length===1?1:jardins.length===2?2:5
  stock=stock.map(t=>t==='tree'&&arbres--<=0?pick(['books','teaChest','wardrobe'],r):t)
 }else{
  const rangements=[['books','teaChest','wardrobe'],['teaChest','wardrobe','books'],['wardrobe','books'],[],['books','wardrobe','teaChest']][lieu]
  stock=['disc','plant','plant',rangements[0],pick(rangements,r),'clock','piano','plant']
  // Une seule case de rangement est remplacée. Le divan remplace un tapis plus bas.
  if(programme.rare&&programme.rare!=='divan')stock[4]=programme.rare
  if(level)stock.push(pick(rangements,r),'piano','clock')
  if(level===2)stock.push('plant',pick(rangements,r),'piano','clock')
  for(let j=table.length;j<level+2;j++)stock.push(j===2?'plant':pick(rangements,r))
 }
 const load=ids.map(m=>table.filter(x=>rooms[x]===m).length)
 const priorite={brouette:1,piano:0,tree:1,bench:2,fountain:2,dial:2,disc:3,teaChest:4,plant:5}
 const ordre=shuffle(stock,r)
 if(parc)ordre.sort((a,b)=>(priorite[a]??3)-(priorite[b]??3))
 // Réserver d'abord le mur de la loge ou de la réception.
 if(['coiffeuse','malle'].includes(programme.rare))ordre.unshift(...ordre.splice(ordre.indexOf(programme.rare),1))
 for(const t of ordre){
  const candidats=all.filter(x=>{
   if(tiles[x]||reserves.has(x)||!edges[x].some(y=>free(tiles[y])))return false
   if(!parc){
    if(dehors(x)&&!['plant','teaChest'].includes(t))return false
    if(t==='coiffeuse'&&noms[rooms[x]]!=='la loge')return false
    if(t==='malle'&&!['la réception','le hall'].includes(noms[rooms[x]]))return false
    // Les objets adossés ont un mur derrière eux et de la place devant.
    if(['armure','coiffeuse','malle'].includes(t))return edges[x].some(y=>!edges[x].includes(2*x-y)&&free(tiles[y]))
    return edges[x].length<4||t==='plant'
   }
   const k=types[rooms[x]]==='kiosque'
   if(k&&(n===6&&t!=='piano'||n>6&&edges[x].length<3))return false
   if(['piano','books','wardrobe'].includes(t))return couvert(x)&&edges[x].length<4
   if(['tree','dial','fountain','brouette'].includes(t))return dehors(x)
   if(t==='bench')return !k&&edges[x].length<4
   return true
  })
  const note=x=>{
   const m=rooms[x]
   let s=load[m]*4+edges[x].filter(y=>tiles[y]===t).length*6
   if(!parc){
    if(usages[noms[m]]?.includes(t))s-=5
    if(t==='armure'&&noms[m]==='la salle d’armes')s-=5
    if(dehors(x)&&t==='plant')s-=5
    return s+edges[x].filter(y=>tiles[y]).length
   }
   const nom=types[m]
   if(t==='brouette'){
    if(edges[x].length===4)s+=5
    if(nom==='verger'||nom==='simples')s-=3
   }
   if(t==='tree'&&nom==='verger')s-=10
   if(t==='bench'&&nom==='atelier'||t==='disc'&&couvert(x))s-=4
   if(t==='plant'&&couvert(x))s-=2
   if(t==='tree'&&edges[x].length===4)s+=2
   return s
  }
  const x=shuffle(candidats,r).sort((a,b)=>note(a)-note(b))[0]
  if(x==null)return
  tiles[x]=t;load[rooms[x]]++
 }
 const rugs=[]
 let divan=null
 if(!parc){
  const ordre=shuffle(ids,r).filter(m=>m!==exterieur?.m)
  if(programme.rare==='divan'){
   // Le divan prend la place d'un tapis. Les deux assises restent jouables.
   const preferences=['le salon','le fumoir','la véranda','le bureau','la galerie','le hall']
   ordre.sort((a,b)=>preferences.indexOf(noms[a])-preferences.indexOf(noms[b]))
   const m=ordre.find(k=>bandes(k,2).some(a=>a.every(x=>edges[x].some(y=>!a.includes(y)))))
   if(m==null)return
   const choix=bandes(m,2).filter(a=>a.every(x=>edges[x].some(y=>!a.includes(y))))
   const contreMur=choix.filter(a=>{
    const cotes=a[1]===a[0]+1?[-n,n]:[-1,1]
    return cotes.some(d=>a.every(x=>!edges[x].includes(x+d))&&a.every(x=>edges[x].includes(x-d)))
   })
   divan=pick(contreMur.length?contreMur:choix,r)
   divan.forEach(x=>tiles[x]='divan')
   ordre.splice(ordre.indexOf(m),1)
  }
  const nombre=n-4-Number(!!divan)
  for(const m of shuffle(ordre,r)){
   const pairs=bandes(m,2)
   if(!pairs.length)continue
   const pair=pick(pairs,r),[a,b]=pair,c=b+b-a
   if(edges[b].includes(c)&&!tiles[c]&&r()<.7)pair.push(c)
   pair.forEach(x=>tiles[x]='rug');rugs.push(pair)
   if(rugs.length===nombre)break
  }
  if(rugs.length!==nombre)return
 }
 for(const m of ids){
  const x=pick(all.filter(y=>rooms[y]===m&&!tiles[y]&&!reserves.has(y)&&(types?.[m]!=='kiosque'||n===6||edges[y].length>=3)),r)
  if(x==null)return
  tiles[x]='chair'
 }
 const playable=all.filter(x=>free(tiles[x]))
 if(all.some(x=>!free(tiles[x])&&!edges[x].some(y=>free(tiles[y]))))return
 if(seq(n).some(i=>playable.filter(x=>x%n===i).length<2||playable.filter(x=>Math.floor(x/n)===i).length<2))return
 const map={n,rooms,tiles,playable,table,rugs}
 if(parc)return {...map,chemins,types,organisation:programme.mode,...(kiosque?{kiosque:types.length-1}:{})}
 return {...map,noms,exterieur,divan}
}
// Le prologue est un puzzle fixe. Le récit utilise les six témoignages de ce plan.
function openingPuzzle(){
 const n=6,rooms=[...'111133111333110333000022000222000222'].map(Number)
 const tiles=[
  '', '', 'disc', '', '', 'clock',
  '', '', 'chair', 'plant', '', '',
  'piano', '', '', '', 'chair', 'plant',
  'rug', 'table', 'table', 'table', 'rug', 'wardrobe',
  'rug', '', '', '', 'rug', 'chair',
  '', 'wardrobe', 'chair', 'plant', '', ''
 ]
 const map={n,rooms,tiles,rugs:[[18,24],[22,28]],table:[19,20,21],playable:seq(36).filter(x=>free(tiles[x]))}
 const clues=[
  [{k:'near',t:'plant'},{k:'dir',j:4,d:1}],
  [{k:'on',t:'chair',only:true}],
  [{k:'near',t:'clock'}],
  [{k:'in',m:2},{k:'bare'}],
  [{k:'on',t:'rug',only:true}],
  [{k:'victim'}]
 ]
 const {solutions,nodes}=solve(map,clues)
 return {map,clues,level:0,seed:54,solution:solutions[0],effort:{nodes,...grade(map,clues)}}
}
function beside(map,x,t){
 // Un tapis ne compte pas comme son propre voisin, quelle que soit sa longueur.
 if((t==='divan'||map.table&&(t==='rug'||t==='path'))&&map.tiles[x]===t)return false
 return neighbours(map.n,x).some(y=>map.rooms[y]===map.rooms[x]&&map.tiles[y]===t)}
function local(map,x,c){
 switch(c.k){
 case 'on':return map.tiles[x]===c.t
 case 'near':return beside(map,x,c.t)
 case 'far':return !beside(map,x,c.t)
 case 'in':return map.rooms[x]===c.m
 case 'bare':return !map.tiles[x]
 default:return true
 }
}
function compare(n,x,y,d){
 return [Math.floor(x/n)<Math.floor(y/n),Math.floor(x/n)>Math.floor(y/n),x%n<y%n,x%n>y%n][d]
}
function reference(map,t){
 if(t==='divan')return 'du divan'
 if(t==='armure')return 'de l’armure'
 const count=t==='table'&&map.table?1:map.tiles.filter(k=>k===t).length
 if(map.types&&t==='plant')return count===1?'de la plante en pot':'d’une plante en pot'
 const unique={malle:'de la malle de voyage',coiffeuse:'de la coiffeuse',brouette:'de la brouette',tree:'de l’arbre',fountain:'de la fontaine',dial:'du cadran solaire',bench:'de l’établi de jardinier',table:'de la table',plant:'de la plante',piano:'du piano',disc:'du tourne-disque',clock:'du réveil',wardrobe:'de l’armoire',books:'de la bibliothèque',teaChest:'de la commode à thé'}
 return count===1&&unique[t]?unique[t]:'d’'+thing[t]
}
function describe(g,i){
 let {actors,map,place,clues}=g, f=female.includes(actors[i]),s=f?'Elle':'Il',e=f?'e':'',rooms=PleinAir.noms(g,places)
 const person = j => cast[actors[j]]
 const de = Personnages.de
 return clues[i].map(c=>{
  switch(c.k){
  case 'on':return s+' était '+(c.only?'la seule personne ':'')+(c.t==='chair'?(c.only?'assise':'assis'+e)+' dans un fauteuil.':c.t==='divan'?'sur le divan.':c.t==='path'?'sur une allée fleurie.':'sur un tapis.')
  case 'near':return 'À côté '+reference(map,c.t)+'.'
  case 'far':return 'Pas à côté '+reference(map,c.t)+'.'
  case 'in':return s+' était '+(PleinAir.situer(rooms[c.m+1]))+rooms[c.m+1]+'.'
  case 'bare':return s+' était sur '+sol(map,clues[i].find(k=>k.k==='in')?.m)+'.'
  case 'dir':return directions[c.d][0].toUpperCase()+directions[c.d].slice(1)+' '+de(person(c.j))+'.'
  case 'alone':return s+' était seul'+e+' dans sa pièce.'
  case 'pair':return s+' partageait la pièce '+de(person(c.j))+'.'
  case 'victim':return s+' était seul'+e+' avec le coupable.'
  }
 }).join(' ')
}
// Domaines des indices individuels. Les contraintes entre personnes sont testées à part.
function compile(map,clues){
 const n=map.n,idx=seq(n),last=n-1,edges=[],lone=new Set(),only=[]
 clues.forEach((list,i)=>list.forEach(c=>{
  if(c.only)only.push([i,c.t])
  if(c.k==='alone')lone.add(i)
  if(c.k==='dir'||c.k==='pair')edges.push({...c,i})
 }))
 let domains=clues.map((a,i)=>map.playable.filter(x=>a.every(c=>local(map,x,c))&&only.every(([j,t])=>i===j||map.tiles[x]!==t)))
 const by=idx.map(i=>edges.filter(c=>c.i===i||c.j===i))
 const same=(x,y)=>map.rooms[x]===map.rooms[y]
 function ok(i,x,j,y){
  if(x%n===y%n||Math.floor(x/n)===Math.floor(y/n))return false
  if((lone.has(i)||lone.has(j))&&same(x,y))return false
  for(const c of by[i]){
   if(c.i===i&&c.j===j||c.i===j&&c.j===i){
    if(c.k==='pair'?!same(x,y):!compare(n,c.i===i?x:y,c.i===i?y:x,c.d))return false
   }
  }
  return true
 }
 return {domains,ok,last,idx,same}
}
function solve(map,clues,limit=2){
 const {domains,ok,last,idx,same}=compile(map,clues),solutions=[],p=idx.map(()=>-1)
 let nodes=0
 function visit(todo,D){
  nodes++
  if(!todo.length){
   if(p.filter(x=>same(x,p[last])).length===2)solutions.push([...p])
   return
  }
  let i=todo.reduce((a,b)=>D[a].length<=D[b].length?a:b),rest=todo.filter(j=>i!==j)
  outer:for(let x of D[i]){
   p[i]=x
   let F=D.slice()
   for(let j of rest){
    F[j]=D[j].filter(y=>ok(i,x,j,y))
    if(!F[j].length)continue outer
   }
   if(p[last]!==-1){
    const count=p.filter(y=>y!==-1&&same(p[last],y)).length
    if(count>2||count===1&&!rest.some(j=>F[j].some(y=>same(p[last],y))))continue
   }
   visit(rest,F)
   if(solutions.length>=limit)break
  }
  p[i]=-1
 }
 visit(idx,domains)
 return {solutions,nodes}
}
// Simulation des déductions sans hypothèse : éliminations par paires, lignes uniques et pièce de la victime.
function grade(map,clues){
 let {domains:D,idx,last,same,ok}=compile(map,clues),rounds=0,n=map.n
 for(;;){
  let F=D.map((a,i)=>a.filter(x=>{
   for(let j of idx)if(j!==i&&!D[j].some(y=>ok(i,x,j,y)))return false
   if(i===last){
    let suspects=D.slice(0,last)
    if(!suspects.some(b=>b.some(y=>same(x,y)&&ok(i,x,suspects.indexOf(b),y))))return false
    if(suspects.filter(b=>b.every(y=>same(x,y))).length>1)return false
   }
   return true
  }))
  for(let f of [x=>x%n,x=>Math.floor(x/n)])for(let line of idx){
   let claim=idx.filter(i=>F[i].some(x=>f(x)===line))
   if(claim.length===1){let i=claim[0];F[i]=F[i].filter(x=>f(x)===line)}
  }
  if(F.every((a,i)=>a.length===D[i].length))break
  D=F;rounds++
 }
 return {rounds,left:D.filter(a=>a.length>1).length}
}
function position(map,r){
 const {n,tiles,rooms}=map
 for(let tries=0;tries<90;tries++){
  const p=shuffle(seq(n),r).map((c,i)=>i*n+c)
  if(!p.every(x=>free(tiles[x])))continue
  let v=pick(p.filter(x=>p.filter(y=>rooms[y]===rooms[x]).length===2),r)
  if(v===undefined)continue
  let a=shuffle(p.filter(x=>x!==v),r)
  if(!a.some(x=>tiles[x]==='chair')||!a.some(x=>tiles[x]==='rug'||tiles[x]==='path'||tiles[x]==='divan'))continue
  return [...a,v]
 }
}
function build(map,p,level,r){
 let {n,rooms,tiles,playable}=map,last=n-1,S=seq(last),used=new Set()
 let clues=p.map((x,i)=>{
  if(i===last)return [{k:'victim'}]
  let options=[],t=tiles[x],m=rooms[x]
  function add(cs,weight){
   let count=playable.filter(y=>cs.every(c=>local(map,y,c))).length
   if(count<2||count>9)return
   let key=JSON.stringify(cs)
   if(!used.has(key))options.push({cs,key,score:r()*weight/(1+Math.abs(count-3-level)*.24)})
  }
  if(t){
   // Deux assises alignées ne peuvent jamais recevoir deux personnes.
   const plusieurs=t==='chair'||(t==='rug'?map.rugs.length>1:t==='path'&&map.chemins.length>1)
   add([{k:'on',t,only:plusieurs&&p.filter(y=>tiles[y]===t).length===1&&r()<.7}],3)
  }
  for(let obj of Object.keys(thing)){
   if(beside(map,x,obj))add([{k:'near',t:obj}],1.8)
  }
  let inside={k:'in',m}
  add([inside],.7)
  const excluded=pick([...new Set(tiles.filter((z,y)=>z&&rooms[y]===m&&!beside(map,x,z)&&!(z==='divan'&&t===z)))],r)
  if(excluded)add([inside,{k:'far',t:excluded}],.85)
  if(!t)add([inside,{k:'bare'}],.85)
  let best=options.sort((a,b)=>b.score-a.score)[0]
  if(!best)return [inside]
  used.add(best.key);return best.cs
 })
 let refs=new Set(),links=[],who=shuffle(S.filter(i=>clues[i].length===1),r)
 for(let i of who){
  if(links.length>=level+1)break
  let options=S.filter(j=>i!==j&&!refs.has([i,j].sort().join()))
  let j=pick(options,r)
  let c={k:'dir',j,d:pick(seq(4).filter(d=>compare(n,p[i],p[j],d)),r)}
  if(links.length&&level>0&&rooms[p[i]]===rooms[p[j]])c={k:'pair',j}
  refs.add([i,j].sort().join());links.push([i,c])
  if(r()<[.23,.27,.39][level])clues[i]=[c];else clues[i].push(c)
 }
 if(links.length<level+1)return
 if(level&&r()<.65){
  let i=pick(S.filter(i=>clues[i].length===1&&p.filter(y=>rooms[y]===rooms[p[i]]).length===1),r)
  if(i!=null)clues[i].push({k:'alone'})
 }
 let facts=clues.flat()
 if(!facts.some(c=>c.k==='on')||!facts.some(c=>c.k==='near'&&c.t!=='chair'&&c.t!=='rug'&&c.t!=='path'&&c.t!=='divan'))return
 let D=compile(map,clues).domains
 if(D.some(a=>a.length<2))return
 const {solutions,nodes}=solve(map,clues)
 if(solutions.length!==1)return
 const g=grade(map,clues)
 if(!level&&(g.left||g.rounds<2))return
 if(level===1&&(nodes<15||g.left>5))return
 if(level===2&&(g.left<4||nodes<38))return
 // Au moins un témoignage directionnel doit être indispensable.
 const without=clues.map(cs=>cs.filter(c=>c.k!=='dir'))
 if(solve(map,without).solutions.length<2)return
 return {clues,solution:p,effort:{...g,nodes}}
}
function tryPlan(level,r,programme){
 const map=scene(level,r,programme||domaine(level,0,0))
 if(!map)return
 for(let k=0;k<8;k++){
  let p=position(map,r)
  if(!p)continue
  for(let t=0;t<6;t++){
   let puzzle=build(map,p,level,r)
   if(puzzle)return {map,...puzzle,level}
  }
 }
}
function generate(level,seed,cap=300,id=0,visites=0){
 const programme=domaine(level,seed,id,visites)
 let r=rng(seed)
 for(let t=0;t<cap;t++){
  let p=tryPlan(level,r,programme)
  if(p)return {...p,seed,tries:t+1}
 }
}
return {openingPuzzle,reference,generate,describe,sol,solve,compile,free,beside,grade,compare,cast,levels,places,thing,female,shuffle,rng,seq,tryPlan,domaine,frequences}
})()
if(typeof module!=='undefined')module.exports=Enquete
