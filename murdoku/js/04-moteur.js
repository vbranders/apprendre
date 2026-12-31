/* Le Carnet des mystères. La grille, le texte et le solveur utilisent les mêmes faits. */
const Enquete=(()=>{
// FRÉQUENCES DES EXTÉRIEURS ET DES OBJETS RARES • en pourcentage, de 0 à 100.
// Balcon et cour sont indépendants. Les cinq lignes des Serres totalisent 100.
const catalogue=typeof Mobilier!=='undefined'?Mobilier:require('./objets.js')
const frequences={
 // Poids relatifs des tracés à chaque tentative hors kiosque.
 // 0 exclut une famille. Trois zéros rétablissent les plans d'origine.
 plans:{avecL:55, rectangles:15, origine:30},
 balcon:45,  // Grand Hôtel des Dunes
 cour:40,    // Château de Valmont
 // Par lieu, hors prologue. « apres » indique le nombre de premières
 // enquêtes sans cet objet. Ensuite, chance est le pourcentage par enquête.
 rares:catalogue.rares,
 serres:[
  ['un','Un jardin',10],
  ['deux','Deux jardins',15],
  ['abri','Une seule pièce intérieure',25],
  ['kiosque','Kiosque central entouré de jardins',25],
  ['parc','Uniquement des jardins',25]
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
const thing={
 bureauMinistre:'un bureau de ministre',comptoir:'un comptoir de réception',
 coffre:'un coffre',chariot:'un chariot d’étage',
 malle:'une malle de voyage',coiffeuse:'une coiffeuse',brouette:'une brouette',armure:'une armure',divan:'un divan',plant:'une plante',table:'une table',chess:'un échiquier',wardrobe:'une armoire',books:'une bibliothèque',teaChest:'une commode à thé',chair:'un fauteuil',piano:'un piano',phone:'un téléphone',clock:'un réveil',disc:'le tourne-disque',rug:'un tapis',path:'une allée fleurie',tree:'un arbre',dial:'un cadran solaire',fountain:'une fontaine',bench:'un établi de jardinier'}
const directions=['Plus haut','Plus bas','Plus à gauche','Plus à droite']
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
// Un chiffre par pièce. Par taille : quatre plans associant des L et
// des rectangles, puis un second catalogue de pièces toutes rectangulaires.
const plansAvecL=[
 [
  ['000011','000011','002211','332211','332222','332222'],
  ['000111','000111','001111','222333','222333','222333'],
  ['000011','000011','002211','002233','222233','222233'],
  ['000011','000011','222211','222333','222333','222333']
 ],
 [
  ['0000111','0000111','0022111','0022333','4422333','4422233','4422233'],
  ['0001111','0001111','0022211','0022211','3322244','3333444','3333444'],
  ['0000111','0000111','0022111','0022111','3322244','3322244','3322244'],
  ['0001111','0001111','0001122','3334422','3334422','3334422','3334422']
 ],
 [
  ['00001111','00001111','00221111','00223333','44223333','44225555','44445555','44445555'],
  ['00011122','00011122','00001122','00001122','33334422','33334422','55554444','55554444'],
  ['00001111','00001111','00222211','00222211','33334455','33334455','33444455','33444455'],
  ['00001111','00001111','00002211','33332211','33332244','55552244','55552244','55552244']
 ]
]
const plansRectangles=[
 [
  ['000111','000111','222111','222333','222333','222333'],
  ['001111','001111','001111','222233','222233','222233']
 ],
 [
  ['0000111','0000111','2222111','2222111','3333444','3333444','3333444'],
  ['0001111','0001111','0001111','2233344','2233344','2233344','2233344']
 ],
 [
  ['00011111','00011111','00022222','00022222','33444555','33444555','33444555','33444555'],
  ['00001122','00001122','00001122','33331122','33331122','44445555','44445555','44445555']
 ]
]

function choisirPlan(n,kiosque,r){
 const taille=n-6
 if(kiosque)return pick(plansJardins[taille],r)
 const poids=v=>Number.isFinite(v)&&v>0?v:0
 const {avecL,rectangles,origine}=frequences.plans
 const a=poids(avecL),b=poids(rectangles),c=poids(origine)
 if(!a&&!b)return pick(plans[taille],r)
 // Un tirage unique pour la famille et le tracé. Réutiliser la fraction
 // restante dans l'intervalle de la famille sélectionnée.
 let u=r()*(a+b+c)
 for(const [part,catalogue] of [[a,plansAvecL],[b,plansRectangles],[c,plans]]){
  if(u<part){
   const choix=catalogue[taille]
   return choix[Math.min(choix.length-1,Math.floor(u/part*choix.length))]
  }
  u-=part
 }
 // Arrondi éventuel en fin d'intervalle.
 return (c?plans:b?plansRectangles:plansAvecL)[taille][0]
}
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
  // Kiosque compact · les quatre diagonales appartiennent aux jardins.
  ['0000111','0001111','0004111','2044413','2224333','2223333','2222333'],
  ['0001111','0000111','0004111','2244433','2224333','2222333','2223333']
 ],[
  ['00001111','00000111','00000111','22244115','22244155','22233555','22233355','22333355'],
  ['00011111','00001111','00000115','22244555','22244555','22233355','22233355','22233355']
 ]]
// Le programme est tiré une seule fois, avant les essais du solveur.
const exterieurs={1:{m:3,type:'balcon'},4:{m:2,type:'cour'}}
// La taille règle l'architecture et la densité. Le niveau intervient ensuite
// dans le choix des indices et les déductions requises. Sans taille explicite,
// conserver les valeurs des anciens appels de génération.
function domaine(level,seed,id=0,visites=0,n=6+level){
 if(![6,7,8].includes(n))throw new RangeError("Le plan doit compter 6, 7 ou 8 personnages.")
 const lieu=Math.floor(id/10),total=n-2,r=rng(seed^0xc15145)
 // Tirage indépendant des extérieurs et des tentatives du solveur.
 const tirerObjet=()=>({
  ...catalogue.rare(lieu,visites,r,n),
  // Tirages séparés des essais du solveur et des choix de lieux.
  accessoire:rng(seed^0x8c73aa)()*100<catalogue.variantes.telephone?'phone':'clock',
  decor:seed^0x51b752
 })
 if(lieu!==3){
  const piece=exterieurs[lieu]
  const dehors=piece&&r()*100<frequences[piece.type]?{m:piece.m,type:piece.type}:null
  const noms=places[lieu].slice(1,total+1)
  if(lieu===1)noms[3]=dehors?'le balcon':'la salle à manger'
  if(lieu===4&&dehors)noms[2]='la cour'
  return {n,lieu,id,noms,dehors,kiosque:false,...tirerObjet()}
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
 return {n,lieu,id,types,abris,kiosque,mode,...tirerObjet()}
}
function scene(r,programme){
 const {lieu,kiosque,types,abris,noms,dehors:exterieur}=programme
 const parc=lieu===3
 const n=programme.n,all=seq(n*n),ids=seq(n-2)
 const plan=choisirPlan(n,kiosque,r),flip=Math.floor(r()*8)
 const palette=shuffle(ids,r)
 function attribuer(piece,forme){
  const j=palette.indexOf(piece)
  ;[palette[forme],palette[j]]=[palette[j],palette[forme]]
 }
 if(kiosque)attribuer(types.length-1,+plan[Math.floor(n/2)][Math.floor(n/2)])
 if(exterieur||parc&&!kiosque){
  // Les jardins et balcons ont une rive libre. Choisir les formes avant
  // de placer le mobilier, pour ne jamais devoir annuler un extérieur tiré.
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
 const pieces=catalogue.secteurs(programme)
 const tiles=all.map(()=>''),edges=all.map(x=>neighbours(n,x).filter(y=>rooms[x]===rooms[y]))
 // Sur 7 × 7, laisser libre le gazon au pied des quatre pans coupés.
 const coinsKiosque=kiosque&&n===7?[16,18,30,32]:[]
 const place=x=>tiles[x]===''&&types?.[rooms[x]]!=='kiosque'&&!coinsKiosque.includes(x)
 function bandes(m,longueur){
  const choix=[]
  for(const x of all)if(place(x)&&(m==null||rooms[x]===m))for(const pas of [1,n]){
   const ligne=seq(longueur).map(i=>x+i*pas)
   if(ligne.every((y,i)=>place(y)&&(!i||edges[ligne[i-1]].includes(y))))choix.push(ligne)
  }
  return choix
 }
 const chemins=[],reserves=new Set(coinsKiosque)
 const jardins=shuffle(ids.filter(i=>pieces[i].espace==='jardin'),r)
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
 // Les surfaces utilisables sont choisies avant les obstacles simples.
 // Une assise par pièce reste disponible jusque dans les petits secteurs.
 const regles=catalogue.objets
 const libres=m=>all.filter(x=>rooms[x]===m&&!tiles[x]&&!reserves.has(x))
 const divans=[],rugs=[]
 const surfaces=shuffle(ids,r).filter(m=>pieces[m].espace==='interieur')
 const nbDivans=programme.rare==='divan'?programme.quantite:0
 function appui(a){
  // Pour une bande verticale, le dos est à droite ou à gauche.
  const pas=a[1]===a[0]+1?[-n,n]:[-1,1]
  return pas.find(d=>a.every(x=>!edges[x].includes(x+d)&&edges[x].includes(x-d)&&free(tiles[x-d])))
 }
 function poserSurface(t,m){
  if(libres(m).length<3)return false
  const candidats=bandes(m,2).filter(a=>a.every(x=>!reserves.has(x)))
  if(!candidats.length)return false
  const adosses=t==='divan'?candidats.filter(appui):[]
  const pair=pick(adosses.length?adosses:candidats,r),[a,b]=pair,c=b+b-a
  if(t==='rug'&&libres(m).length>3&&edges[b].includes(c)&&!tiles[c]&&!reserves.has(c)&&r()<.7)pair.push(c)
  pair.forEach(x=>tiles[x]=t)
  const groupe=t==='divan'?divans:rugs
  groupe.push(pair)
  return true
 }
 const prefere=(t,m)=>regles[t].preferences?.includes(pieces[m].nom)?1:0
 if(nbDivans){
  surfaces.sort((a,b)=>prefere('divan',b)-prefere('divan',a))
  for(const m of surfaces){
   if(catalogue.autorise('divan',pieces[m])&&regles.divan.maxPiece!==0)poserSurface('divan',m)
   if(divans.length===nbDivans)break
  }
  if(divans.length!==nbDivans)return
 }
 const nbTapis=jardins.length?0:n-4-nbDivans
 for(const m of shuffle(surfaces,r)){
  if(rugs.length===nbTapis)break
  if(!divans.some(a=>rooms[a[0]]===m))poserSurface('rug',m)
 }
 if(rugs.length!==nbTapis)return

 const mobilier=planifierMobilier({n,ids,programme,pieces,regles,rooms,tiles,
   libres,all,edges,reserves,appui,r})
 if(!mobilier)return
 for(const m of ids){
  const x=pick(libres(m),r)
  if(x==null)return
  tiles[x]='chair'
  mobilier.push({type:'chair',cases:[x]})
 }
 const playable=all.filter(x=>free(tiles[x]))
 if(all.some(x=>!free(tiles[x])&&!edges[x].some(y=>free(tiles[y]))))return
 if(seq(n).some(i=>playable.filter(x=>Math.floor(x/n)===i).length<2||playable.filter(x=>x%n===i).length<2))return
 if(!lignesCompatibles(n,tiles))return
 for(const o of mobilier)for(const x of o.cases)tiles[x]=o.type
 const objets=[...mobilier]
 for(const [type,groupes] of [['divan',divans],['rug',rugs],['path',chemins]]){
  for(const cases of groupes)objets.push({type,cases})
 }
 const decor=rng(programme.decor)
 for(const o of mobilier)if(o.type==='table'){
  const {espace}=pieces[rooms[o.cases[0]]]
  // Un meuble posé plus tard ne doit pas condamner la dernière place.
  if(!o.cases.some(x=>edges[x].some(y=>free(tiles[y])&&tiles[y]!=='divan')))return
  if(o.cases.length>1){
   o.style='banquet'
   o.dehors=espace!=='interieur'
   o.service=Math.floor(decor()*3)
  }else o.style='dinner'
 }
 for(const o of mobilier)if(o.type==='books'&&o.cases.length===2)
  o.escabeau=decor()*100<catalogue.variantes.escabeau
 const map={n,rooms,tiles,playable,rugs,objets,divans}
 if(parc)return {...map,chemins,types,organisation:programme.mode,...(kiosque?{kiosque:types.length-1}:{})}
 return {...map,noms,exterieur}
}

function lignesCompatibles(n,tiles){
 // Chaque ligne doit pouvoir disposer d'une colonne distincte.
 // Rejeter une emprise impossible avant d'en faire un plan pour les indices.
 const affectation=Array(n).fill(-1)
 function attribuerColonne(ligne,vues){
  for(let col=0;col<n;col++){
   if(vues[col]||!free(tiles[ligne*n+col]))continue
   vues[col]=true
   if(affectation[col]===-1||attribuerColonne(affectation[col],vues)){
    affectation[col]=ligne
    return true
   }
  }
  return false
 }
 return seq(n).every(i=>attribuerColonne(i,[]))
}

function planifierMobilier({n,ids,programme,pieces,regles,rooms,tiles,
  libres,all,edges,reserves,appui,r}){
 // Une seule sélection pondérée pour tous les lieux. Une option est un
 // meuble réalisable, quel que soit le nombre d'emplacements disponibles.
 const total={},parPiece=ids.map(()=>({})),dosProteges=new Set()
 const charge=ids.map(()=>0)
 const espace=ids.map(m=>libres(m).length)
 const mobilier=[],occupation=[]
 const prefere=(t,m)=>regles[t].preferences?.includes(pieces[m].nom)?1:0
 // Même décision à chaque essai du solveur pour cette enquête.
 const presence=rng(programme.decor^0x62e47f)
 const typesPossibles=Object.keys(regles).filter(t=>!regles[t].surface&&
   (!regles[t].presence||presence()*100<(regles[t].presence[pieces[0].lieu]??0))&&
   (t!=='phone'&&t!=='clock'||t===programme.accessoire)&&
   (regles[t].chance==null||programme.rare===t)&&pieces.some(p=>catalogue.autorise(t,p)))
 const impose=typesPossibles.flatMap(t=>Array(programme.rare===t?programme.quantite:regles[t].minimum||0).fill(t))
 impose.sort((a,b)=>Number(!!regles[b].contreMur)-Number(!!regles[a].contreMur)||
   pieces.filter(p=>catalogue.autorise(a,p)).length-pieces.filter(p=>catalogue.autorise(b,p)).length)
 let budget=catalogue.obstacles[n]
 const disponibles=t=>(total[t]||0)<(regles[t].maxPuzzle??Infinity)
 function placer(t,taille){
  const o=regles[t]
  if(!disponibles(t))return false
  const utilisable=x=>!tiles[x]&&!reserves.has(x)&&!dosProteges.has(x)
  let meilleur=null,score=Infinity
  for(const m of ids){
   if(!catalogue.autorise(t,pieces[m])||espace[m]<=taille||
      (parPiece[m][t]||0)>=(o.maxPiece??Infinity))continue
   const kiosque=pieces[m].espace==='kiosque'
   if(kiosque&&t!=='piano')continue
   const base=charge[m]-1.4*prefere(t,m)-(t==='disc'&&pieces[m].espace!=='jardin' ? .9 : 0)
   for(const x of all){
    if(rooms[x]!==m||!utilisable(x))continue
    for(const pas of taille===1?[0]:[1,n]){
     const a=pas?seq(taille).map(i=>x+i*pas):[x]
     // Contrôler chaque jonction, y compris au niveau d’un retour de mur.
     if(pas&&!a.every((z,i)=>!i||edges[a[i-1]].includes(z)&&utilisable(z)))continue
     if(a.some(z=>!edges[z].some(y=>!a.includes(y)&&free(tiles[y]))))continue
     let d
     if(o.contreMur){
      d=pas?appui(a):[-n,1,n,-1].find(v=>!edges[x].includes(x+v)&&edges[x].includes(x-v)&&free(tiles[x-v]))
      if(!d)continue
     }
     // Garder le centre de la croix accessible. En 2 × 2, tous les sommets conviennent.
     if(kiosque&&n===7&&edges[x].length===4)continue
     const voisins=new Set(a.flatMap(z=>edges[z]))
     let note=base+r()*1.7
     for(const y of voisins)if(occupation[y]===t)note-=o.regroupement??-1
     if(t==='table'||t==='chess'){
      // Préférer des places en vis-à-vis, sans réserver deux cases.
      const place=z=>voisins.has(z)&&!a.includes(z)&&free(tiles[z])&&tiles[z]!=='divan'
      const places=[...voisins].filter(place)
      if(!places.length)continue
      const face=a.some(z=>[1,n].some(d=>edges[z].includes(z-d)&&edges[z].includes(z+d)&&place(z-d)&&place(z+d)))
      note-=face ? 1.5 : places.length>=2 ? .75 : 0
     }else if(edges[x].length===4&&t!=='plant'&&t!=='tree'&&t!=='disc')note+=1
     if(note<score){score=note;meilleur={type:t,cases:a,dos:d}}
    }
   }
  }
  if(!meilleur)return false
  const {cases,dos}=meilleur,m=rooms[cases[0]]
  for(const x of cases){
   occupation[x]=t;tiles[x]='#'
   if(dos)dosProteges.add(x-dos)
  }
  espace[m]-=taille;charge[m]+=taille;budget-=taille
  total[t]=(total[t]||0)+1;parPiece[m][t]=(parPiece[m][t]||0)+1
  mobilier.push(meilleur)
  return true
 }
 // Chaque meuble imposé doit laisser au moins une case à chacun des suivants.
 function poserFormat(t,limite){
  const max=t==='table'?n-4:regles[t].dessins?3:2
  const formats=(regles[t].formats||[[1,1]]).filter(([a,p])=>a<=limite&&a<=max&&p>0)
  if(!formats.length)return false
  const taille=formats.length===1?formats[0][0]:catalogue.tirer(formats,r)
  for(let k=taille;k>=1;k--)if(formats.some(([a])=>a===k)&&placer(t,k))return true
  return false
 }
 for(let i=0;i<impose.length;i++)if(!poserFormat(impose[i],budget-(impose.length-i-1)))return
 while(budget>0){
  const options=typesPossibles.filter(t=>regles[t].poids>0&&disponibles(t))
  let pose=false
  while(!pose&&options.length){
   const t=catalogue.tirer(options.map(t=>[t,regles[t].poids]),r)
   options.splice(options.indexOf(t),1)
   pose=poserFormat(t,budget)
  }
  if(!pose)return
 }
 return mobilier
}
// Le prologue est un puzzle fixe. Le récit utilise les six témoignages de ce plan.
function openingPuzzle(){
 const n=6,rooms=[...'111133111333110333000022000222000222'].map(Number)
 const tiles=[
  '', '', 'disc', '', '', 'phone',
  '', '', 'chair', 'plant', '', '',
  'piano', '', '', '', 'chair', 'plant',
  'rug', '', 'table', '', 'rug', 'wardrobe',
  'rug', '', '', '', 'rug', 'chair',
  '', 'wardrobe', 'chair', 'plant', '', ''
 ]
 const map={n,rooms,tiles,rugs:[[18,24],[22,28]],table:[20],styleTable:'dinner',angleTable:90,playable:seq(36).filter(x=>free(tiles[x]))}
 const clues=[
  [{k:'near',t:'plant'},{k:'dir',j:4,d:1}],
  [{k:'on',t:'chair',only:true}],
  [{k:'near',t:'phone'}],
  [{k:'in',m:2},{k:'bare'}],
  [{k:'on',t:'rug',only:true}],
  [{k:'victim'}]
 ]
 const {solutions,nodes}=solve(map,clues)
 return {map,clues,level:0,seed:54,solution:solutions[0],effort:{nodes,...grade(map,clues)}}
}
function beside(map,x,t){
 // Une surface ne compte pas comme son propre voisin, quelle que soit sa longueur.
 if((t==='divan'||t==='rug'||t==='path')&&map.tiles[x]===t)return false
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
 if(t==='divan')return map.divans?.length>1?'d’un divan':'du divan'
 const count=map.objets?map.objets.filter(o=>o.type===t).length:t==='table'&&map.table?1:map.tiles.filter(k=>k===t).length
 if(t==='wardrobe'&&count===1&&map.objets?.some(o=>o.type===t&&o.cases.length>1))return 'de la grande armoire'
 if(map.types&&t==='plant')return count===1?'de la plante en pot':'d’une plante en pot'
 const unique={
  bureauMinistre:'du bureau de ministre',comptoir:'du comptoir de réception',
  coffre:'du coffre',chariot:'du chariot d’étage',
  armure:'de l’armure',malle:'de la malle de voyage',coiffeuse:'de la coiffeuse',brouette:'de la brouette',tree:'de l’arbre',fountain:'de la fontaine',dial:'du cadran solaire',bench:'de l’établi de jardinier',table:'de la table',chess:'de l’échiquier',plant:'de la plante',piano:'du piano',disc:'du tourne-disque',phone:'du téléphone',clock:'du réveil',wardrobe:'de l’armoire',books:'de la bibliothèque',teaChest:'de la commode à thé'}
 return count===1&&unique[t]?unique[t]:'d’'+thing[t]
}
function describe(g,i){
 let {actors,map,place,clues}=g, f=female.includes(actors[i]),s=f?'Elle':'Il',e=f?'e':'',rooms=PleinAir.noms(g,places)
 const person = j => cast[actors[j]]
 const de = Personnages.de
 return clues[i].map(c=>{
  switch(c.k){
  case 'on':return s+' était '+(c.only?'la seule personne ':'')+(c.t==='chair'?(c.only?'assise':'assis'+e)+' dans un fauteuil.':c.t==='divan'?(map.divans?.length>1?'sur un divan.':'sur le divan.'):c.t==='path'?'sur une allée fleurie.':'sur un tapis.')
  case 'near':return 'À côté '+reference(map,c.t)+'.'
  case 'far':return 'Pas à côté '+reference(map,c.t)+'.'
  case 'in':return s+' était '+(PleinAir.situer(rooms[c.m+1]))+rooms[c.m+1]+'.'
  case 'bare':return s+' était sur '+sol(map,clues[i].find(k=>k.k==='in')?.m)+'.'
  case 'dir':return Personnages.eliderQue(directions[c.d]+' que '+person(c.j)+'.')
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
// Ce raisonnement ne consulte ni la solution, ni le solveur par exploration.
// Chaque passe retire seulement les positions privées d'un appui nécessaire.
function grade(map,clues,plafond=3){
 const {domains:D,idx,last,same,ok}=compile(map,clues), n=map.n
 const lignes=[x=>Math.floor(x/n),x=>x%n]
 let rounds=0,technique=0,base=null
 const etapes=[]
 const reste=()=>D.filter(a=>a.length>1).length
 const taille=()=>D.reduce((t,a)=>t+a.length,0)
 function passe(niveau,nom,operation){
  if(niveau>plafond)return false
  const avant=taille()
  operation()
  if(taille()===avant)return false
  technique=Math.max(technique,niveau)
  rounds++
  etapes.push({nom,retraits:avant-taille()})
  return true
 }
 function simples(){
  for(const i of idx) D[i]=D[i].filter(x=>{
   for(const j of idx)if(j!==i&&!D[j].some(y=>ok(i,x,j,y)))return false
   if(i!==last)return true
   const suspects=idx.slice(0,last)
   return suspects.some(j=>D[j].some(y=>same(x,y)&&ok(i,x,j,y)))&&
     suspects.filter(j=>D[j].every(y=>same(x,y))).length<=1
  })
  for(const axe of lignes)for(const l of idx){
   const candidats=idx.filter(i=>D[i].some(x=>axe(x)===l))
   if(candidats.length===1){
    const i=candidats[0]; D[i]=D[i].filter(x=>axe(x)===l)
   }
  }
 }
 // Si k personnes ne disposent que de k lignes, elles les réservent toutes.
 function groupes(k){
  for(const axe of lignes){
   const masques=D.map(a=>a.reduce((bits,x)=>bits|(1<<axe(x)),0))
   function choisir(debut,membres,axes,nb){
    if(nb<k){
     for(let i=debut;i<=n-k+nb;i++)choisir(i+1,membres|1<<i,axes|masques[i],nb+1)
     return
    }
    let count=0
    for(let b=axes;b;b&=b-1)count++
    if(count!==k)return
    for(const i of idx)if(!(membres&1<<i))D[i]=D[i].filter(x=>!(axes&1<<axe(x)))
   }
   choisir(0,0,0,0)
  }
 }
 // Pour chaque place de la victime, énumérer les couples victime/suspect
 // encore possibles. Tous les autres doivent pouvoir rester hors de la pièce.
 function crime(){
  const permis=D.map(()=>new Set())
  for(const x of D[last])for(let i=0;i<last;i++)for(const y of D[i]){
   if(!same(x,y)||!ok(last,x,i,y))continue
   const tiers=idx.filter(j=>j!==i&&j!==last)
   const autres=tiers.map(j=>D[j].filter(z=>!same(x,z)&&ok(i,y,j,z)&&ok(last,x,j,z)))
   if(autres.some(a=>!a.length))continue
   permis[last].add(x);permis[i].add(y)
   tiers.forEach((j,k)=>autres[k].forEach(z=>permis[j].add(z)))
  }
  for(const i of idx)D[i]=D[i].filter(x=>permis[i].has(x))
 }
 // Cohérence par chemins. Un couple de cases ne peut coexister si une
 // troisième personne n'a plus de place compatible avec ces deux cases.
 function chaines(){
  const couples=D.map((a,i)=>a.map(x=>D.map((b,j)=>
   new Set(i===j?[]:b.flatMap((y,v)=>ok(i,x,j,y)?[v]:[])))))
  let change
  do{
   change=false
   for(const i of idx)for(let u=0;u<D[i].length;u++)for(let j=i+1;j<n;j++){
    const a=couples[i][u]
    for(const v of a[j]){
     const b=couples[j][v]
     for(const k of idx){
      if(k===i||k===j)continue
      let trouve=false
      for(const w of a[k])if(b[k].has(w)){
       // La pièce de la victime ne peut contenir un troisième portrait.
       if(k===last&&same(D[i][u],D[j][v])&&same(D[i][u],D[k][w]))continue
       trouve=true;break
      }
      if(!trouve){a[j].delete(v);b[i].delete(u);change=true;break}
     }
    }
   }
  }while(change)
  for(const i of idx)D[i]=D[i].filter((x,u)=>idx.every(j=>i===j||couples[i][u][j].size))
 }
 while(reste()&&D.every(a=>a.length)){
  if(passe(0,'croisements',simples))continue
  base??=reste()
  if(passe(1,'paires',()=>groupes(2))||passe(1,'victime',crime))continue
  if(passe(2,'triplets',()=>groupes(3))||passe(3,'chaînes',chaines))continue
  break
 }
 const left=D.filter(a=>a.length!==1).length
 return {rounds,left,technique,base:base??0,etapes,positions:D.map(a=>a.length===1?a[0]:-1)}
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
// Les mêmes voisinages servent à tous les essais sur ce plan.
function indexIndices(map){
 const {playable,tiles,rooms,n}=map
 const voisins=tiles.map((t,x)=>[...new Set(neighbours(n,x)
   .filter(y=>rooms[x]===rooms[y]&&tiles[y]&&!(['rug','path','divan'].includes(t)&&t===tiles[y]))
   .map(y=>tiles[y]))])
 const totaux={}
 for(const x of playable)for(const t of voisins[x])totaux[t]=(totaux[t]||0)+1
 return {voisins,totaux}
}
// Une seule précision, si elle écarte effectivement une solution concurrente.
// Le texte accepte déjà ces combinaisons. Jamais plus de deux faits par fiche.
function preciser(map,p,clues,autre,r){
 const n=map.n,suspects=shuffle(seq(n-1),r)
 for(const i of suspects){
  const liste=clues[i]
  if(liste.length!==1||!['near','on','in'].includes(liste[0].k))continue
  for(const j of suspects){
   if(i===j||clues[j].some(c=>c.j===i))continue
   const d=seq(4).find(k=>compare(n,p[i],p[j],k)&&!compare(n,autre[i],autre[j],k))
   if(d==null)continue
   liste.push({k:'dir',j,d})
   return true
  }
 }
 return false
}
function temoignages(map,p,level,r,index){
 let {n,rooms,tiles,playable}=map,last=n-1,S=seq(last),used=new Set()
 let clues=p.map((x,i)=>{
  if(i===last)return [{k:'victim'}]
  let options=[],t=tiles[x],m=rooms[x]
  function add(cs,weight){
   let count=cs[0].k==='near'?index.totaux[cs[0].t]:playable.filter(y=>cs.every(c=>local(map,y,c))).length
   if(count<2||count>9)return
   let key=JSON.stringify(cs)
   if(!used.has(key))options.push({cs,key,score:r()*weight/(1+Math.abs(count-3-level)*.24)})
  }
  if(t){
   // Deux assises alignées ne peuvent jamais recevoir deux personnes.
   const plusieurs=t==='chair'||(t==='divan'&&map.divans?.length>1)||(t==='rug'?map.rugs.length>1:t==='path'&&map.chemins.length>1)
   add([{k:'on',t,only:plusieurs&&p.filter(y=>tiles[y]===t).length===1&&r()<.7}],3)
  }
  for(const t of index.voisins[x])add([{k:'near',t}],1.8)
  let inside={k:'in',m}
  add([inside],.7)
  const excluded=pick([...new Set(tiles.filter((z,y)=>z&&rooms[y]===m&&!index.voisins[x].includes(z)&&!(z==='divan'&&t===z)))],r)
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
 return clues
}
// Toutes les affirmations d'une même fiche portent sur la même case.
// Les personnes citées conservent leurs positions réelles.
function concorde(map,p,i,x,c){
 const m=map.rooms[x]
 switch(c.k){
 case 'dir':return compare(map.n,x,p[c.j],c.d)
 case 'alone':return p.every((y,j)=>j===i||map.rooms[y]!==m)
 case 'pair':return map.rooms[p[c.j]]===m
 default:return local(map,x,c)&&(!c.only||p.every((y,j)=>j===i||map.tiles[y]!==c.t))
 }
}
function sans(clues,i){
 return clues.map((cs,j)=>i===j?[]:cs)
}
function fauxAlibi(map,p,clues,r,index){
 const temoins=shuffle(seq(map.n-1),r)
 const libres=map.playable.filter(x=>!p.includes(x))
 for(const i of temoins){
  // La déposition disparaît, le portrait et les références à cette
  // personne dans les autres témoignages restent sur le plan.
  const reste=sans(clues,i)
  const {solutions,nodes}=solve(map,reste)
  if(solutions.length!==1||!solutions[0].every((x,j)=>x===p[j]))continue
  const g=grade(map,reste)
  if(g.left||!g.positions.every((x,j)=>x===p[j]))continue
  for(const x of shuffle(libres,r).slice(0,12)){
   const fiction=p.slice()
   fiction[i]=x
   // Même tirage et même vocabulaire que pour les témoins sincères.
   const alibi=temoignages(map,fiction,2,r,index)?.[i]
   if(!alibi||!alibi.every(c=>concorde(map,p,i,x,c))||
      alibi.every(c=>concorde(map,p,i,p[i],c)))continue
   if(alibi.some(c=>c.j!=null&&(clues[c.j].some(d=>d.j===i)||
      x%map.n===p[c.j]%map.n||Math.floor(x/map.n)===Math.floor(p[c.j]/map.n))))continue
   if(reste.some(cs=>JSON.stringify(cs)===JSON.stringify(alibi)))continue
   const dossier=reste.slice()
   dossier[i]=alibi
   const {domains,ok}=compile(map,dossier)
   if(domains.some(a=>a.length<2))continue
   // Aucune contradiction immédiate entre deux dépositions prises isolément.
   if(!domains[i].some(y=>domains.every((a,j)=>i===j||a.some(z=>ok(i,y,j,z)))))continue
   if(solve(map,dossier,1).solutions.length)continue
   if(temoins.some(j=>j!==i&&solve(map,sans(dossier,j),1).solutions.length))continue
   return {clues:dossier,solution:p,alibi:{i},effort:{...g,nodes}}
  }
 }
}
function build(map,p,level,r,index,alibi){
 const clues=temoignages(map,p,level,r,index)
 if(!clues)return
 let facts=clues.flat()
 if(!facts.some(c=>c.k==='on')||!facts.some(c=>c.k==='near'&&c.t!=='chair'&&c.t!=='rug'&&c.t!=='path'&&c.t!=='divan'))return
 let D=compile(map,clues).domains
 if(D.some(a=>a.length<2))return
 let {solutions,nodes}=solve(map,clues)
 if(solutions.length>1){
  const autre=solutions.find(a=>a.some((x,i)=>x!==p[i]))
  if(!autre||!preciser(map,p,clues,autre,r))return
  ;({solutions,nodes}=solve(map,clues))
 }
 if(solutions.length!==1||!solutions[0].every((x,i)=>x===p[i]))return
 if(alibi)return fauxAlibi(map,p,clues,r,index)
 const g=grade(map,clues,[0,1,3][level])
 if(g.left||!g.positions.every((x,i)=>x===p[i]))return
 if(!level&&g.rounds<2)return
 if(level===1&&g.technique!==1)return
 if(level===2&&g.technique<2)return
 // Au moins un témoignage directionnel doit être indispensable.
 const without=clues.map(cs=>cs.filter(c=>c.k!=='dir'))
 if(solve(map,without).solutions.length<2)return
 return {clues,solution:p,effort:{...g,nodes}}
}
// Le Worker peut enchaîner les essais. Sur le fil de l'interface, le même
// parcours peut s'interrompre entre deux dossiers, sans changer le tirage.
function* essaisPlan(level,r,programme,alibi){
 const map=scene(r,programme||domaine(level,0,0))
 if(!map)return
 const index=indexIndices(map)
 for(let k=0;k<8;k++){
  let p=position(map,r)
  if(!p)continue
  for(let t=0;t<6;t++){
   let puzzle=build(map,p,level,r,index,alibi)
   if(puzzle)return {map,...puzzle,level}
   yield
  }
 }
}
function* recherche(level,seed,programme,cap,alibi=false){
 const r=rng(seed)
 for(let t=0;t<cap;t++){
  const p=yield* essaisPlan(level,r,programme,alibi)
  if(p)return {...p,seed,tries:t+1}
  yield
 }
}
function terminer(recherche){
 let etape
 do{etape=recherche.next()}while(!etape.done)
 return etape.value
}
function tryPlan(level,r,programme,alibi=false){
 return terminer(essaisPlan(level,r,programme,alibi))
}
function generate(level,seed,cap=300,id=0,visites=0,n=6+level,alibi=false){
 const programme=domaine(level,seed,id,visites,n)
 return terminer(recherche(level,seed,programme,cap,alibi))
}
return {recherche,terminer,concorde,openingPuzzle,reference,generate,describe,sol,solve,compile,free,beside,grade,compare,cast,levels,places,thing,female,shuffle,rng,seq,tryPlan,domaine,frequences}
})()
if(typeof module!=='undefined')module.exports=Enquete
