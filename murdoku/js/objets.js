/* Le Carnet des mystères · Catalogue du mobilier
   Les plafonds comptent les meubles, jamais les cases.
   poids = fréquence relative parmi les meubles compatibles
   lieux, espaces, pieces = autorisations strictes (liste absente = tous)
   preferences = bonus de placement, regroupement = bonus (+) ou malus (−)
   pour chaque objet identique voisin. Une unité vaut environ une case de charge.
   apres = visites du lieu sans l'objet, hors prologue ; chance = % par enquête.
   quantites et formats = [nombre, poids relatif]. */
const Mobilier = (() => {
 const lieux = ['manoir','hotel','theatre','serres','chateau']
 const couverts = ['interieur','kiosque']
 const receptions = {
  manoir:['le salon','la véranda'],hotel:['le bar','la salle à manger','le salon'],
  theatre:['le foyer','la loge'],serres:[],chateau:['le salon','la cour']
 }
 function tablePreferee(piece,nbJardins){
  // Laisser de la place aux arbres si le domaine ne compte qu'un jardin.
  if(nbJardins)return nbJardins>1||piece.espace!=='jardin'
  return receptions[piece.lieu].includes(piece.nom)
 }
 const objets = {
  disc: {minimum:1,maxPuzzle:1,espaces:['interieur','kiosque','jardin'],
    preferences:['le salon','le bar','la scène','le foyer','le fumoir','la régie','kiosque']},
  plant: {minimum:2,poids:5,maxPiece:3,regroupement:.25,
    preferences:['la véranda','la galerie','la chapelle','la cour','le balcon']},
  clock: {poids:3,maxPuzzle:1,espaces:['interieur'],lieux:['manoir','hotel','theatre','chateau'],
    preferences:['le bureau','le hall','la réception','la loge','la régie','la tour','le cabinet']},
  piano: {minimum:1,poids:1,maxPuzzle:2,maxPiece:1,espaces:couverts,
    preferences:['le salon','le bar','la scène','kiosque']},
  wardrobe: {poids:3,maxPuzzle:2,maxPiece:1,espaces:['interieur'],contreMur:true,
    preferences:['la loge','la salle d’armes','atelier'],formats:[[1,70],[2,30]]},
  books: {poids:4,maxPiece:2,espaces:['interieur'],regroupement:-.6,
    preferences:['le bureau','le fumoir','la galerie','la chapelle','la tour','le cabinet']},
  teaChest: {poids:3,maxPuzzle:2,maxPiece:1,preferences:['la véranda','le salon','la salle à manger']},
  tree: {minimum:1,poids:5,maxPiece:3,espaces:['jardin'],preferences:['verger'],regroupement:.15},
  fountain: {poids:3,maxPuzzle:1,espaces:['jardin']},
  dial: {poids:3,maxPuzzle:1,espaces:['jardin']},
  bench: {poids:3,maxPuzzle:2,maxPiece:1,lieux:['serres'],espaces:['jardin','interieur'],preferences:['atelier']},

  // Le tirage des raretés précède les essais du solveur.
  divan: {lieux:['manoir'],apres:2,chance:35,quantites:[[1,65],[2,30],[3,5]],
    maxPiece:1,maxPuzzle:3,preferences:['le salon','le fumoir','la véranda'],surface:true},
  malle: {lieux:['hotel'],apres:2,chance:30,maxPuzzle:1,contreMur:true,pieces:['la réception','le hall']},
  coiffeuse: {lieux:['theatre'],apres:2,chance:35,maxPuzzle:1,contreMur:true,pieces:['la loge']},
  brouette: {lieux:['serres'],apres:2,chance:25,maxPuzzle:1,espaces:['jardin'],preferences:['verger','simples']},
  armure: {lieux:['chateau'],apres:2,chance:30,maxPuzzle:2,maxPiece:2,contreMur:true,
    quantites:[[1,75],[2,25]],espaces:['interieur'],regroupement:.8,preferences:['la salle d’armes','la tour']}
 }
 // Les fauteuils, les surfaces jouables et la table sont réservés séparément.
 // Nombre de cases bloquées hors table, corrigé si la table est courte.
 const obstacles = {6:8,7:11,8:15}
 const rares=Object.fromEntries(Object.entries(objets).filter(([,o])=>o.chance!=null))
 function tirer(paires,r){
  const total=paires.reduce((s,[,p])=>s+Math.max(0,p),0)
  let v=r()*total
  return paires.find(([,p])=>(v-=Math.max(0,p))<0)?.[0]
 }
 function rare(lieu,visites,r,n){
  const choix=Object.keys(rares).filter(t=>{
   const o=rares[t]
   return o.lieux.includes(lieux[lieu])&&visites>=o.apres&&r()*100<o.chance
  })
  if(!choix.length)return {rare:null,quantite:0}
  const rare=choix.length===1?choix[0]:choix[Math.floor(r()*choix.length)]
  const o=rares[rare]
  const limite=Math.min(o.maxPuzzle??Infinity,o.surface?n-4:Infinity)
  const quantite=tirer((o.quantites||[[1,1]]).filter(([a])=>a<=limite),r)
  return quantite?{rare,quantite}:{rare:null,quantite:0}
 }
 function secteurs(programme){
  const {lieu,types,noms,dehors}=programme
  return (types||noms).map((nom,m)=>{
   const espace=types?(m<programme.abris?'interieur':nom==='kiosque'?'kiosque':'jardin'):
     dehors?.m===m?dehors.type:'interieur'
   return {nom,espace,lieu:lieux[lieu]}
  })
 }
 function autorise(t,p){
  const o=objets[t]
  return (!o.lieux||o.lieux.includes(p.lieu))&&(!o.espaces||o.espaces.includes(p.espace))&&
    (!o.pieces||o.pieces.includes(p.nom))&&!o.interdit?.includes(p.nom)
 }
 return {objets,tablePreferee,obstacles,rares,tirer,rare,secteurs,autorise}
})()
if(typeof module!=='undefined')module.exports=Mobilier
