/* LE CARNET DES MYSTÈRES — GUIDE DES RÉGLAGES DU MOBILIER
   Modifier les lignes de « const objets » ci-dessous. Aucun menu dans le jeu.
   Les changements s'appliquent aux nouvelles enquêtes aléatoires. Recharger la
   page après une modification locale. Pour publier, changer CARNET_BUILD dans
   js/version.js et envoyer ce fichier en dernier. Le prologue est fixe.

   1. Où le meuble peut-il apparaître ?
   lieux       liste parmi manoir, hotel, theatre, serres, chateau
   espaces     liste parmi interieur, balcon, cour, jardin, kiosque
   pieces      liste de pièces autorisées, par exemple ['la loge','le foyer']
   interdit    liste de pièces exclues, par exemple ['la chapelle']
   contreMur   true exige un dos au mur pour un obstacle. Par défaut false.
   Ces filtres s'additionnent. Liste omise = aucune restriction sur ce critère.
   Une liste d'autorisations vide exclut tout. Ne pas confondre avec preferences.

   Noms EXACTS pour pieces, interdit et preferences (accents et articles compris).
   Manoir    le salon, le bureau, la véranda, la galerie, le fumoir, le hall
   Hôtel     le bar, la réception, le salon, la salle à manger OU le balcon,
             le hall, le bureau
   Théâtre   le foyer, la loge, la scène, le parterre, le hall, la régie
   Château   la chapelle, le salon, la galerie OU la cour, la tour,
             la salle d’armes, le cabinet
   Serres    identifiants sans article : serre, orangerie, pavillon, atelier,
             orchidees, hiver, kiosque, roses, tropical, iris, verger, simples,
             francais, ete. La composition varie selon le tirage.

   2. Combien d'exemplaires ?
   minimum     nombre imposé si au moins une pièce autorise cet objet ordinaire
               (défaut 0). Le tourne-disque doit rester à 1 minimum et maximum.
   maxPuzzle   plafond dans l'enquête (défaut sans plafond explicite)
   maxPiece    plafond par pièce (défaut sans plafond explicite)
   poids       poids relatif pour remplir les places restantes. Un poids de 4
               vaut deux fois un poids de 2 parmi les candidats compatibles.
               Absent ou 0 = aucune copie facultative. Ce n'est pas un pourcentage.
   Les plafonds comptent les meubles. Une grande armoire occupe deux cases et
   compte une fois. Le budget obstacles, plus bas, compte les cases hors table.
   Exemple : pour deux plantes au plus par pièce, mettre maxPiece:2 sur plant.

   3. Où les placer de préférence ?
   preferences liste de pièces privilégiées. Les autres restent possibles.
   regroupement bonus par case voisine identique de la même pièce. Une valeur
               positive rapproche, 0 est neutre, une valeur négative éloigne.
               Si le champ est absent, la valeur est -1. Concerne les obstacles.
   formats     pour books et wardrobe, [[1,70],[2,30]] donne des poids de 70 et 30
               aux modèles simple et double. Un simple peut remplacer un double
               faute de place. Garder le format simple parmi les choix possibles.

   4. Objets rares
   chance      de 0 à 100, en pour cent par enquête éligible. La présence de
               ce champ désigne une rareté. Mettre 0 pour la désactiver.
   apres       nombre de visites du lieu avant le premier tirage, hors prologue.
               Pour toute rareté, renseigner lieux, chance et apres ensemble.
   quantites   [[1,65],[2,30],[3,5]] = [exemplaires, poids relatif] après succès.
               Sans ce champ, une seule copie. Les quantités au-delà de maxPuzzle
               sont exclues. Une seule famille rare est retenue par enquête.
   surface     réservé au divan. Il remplace un tapis et reste accessible.
               Un par pièce intérieure au plus, jusqu'à 2 sur 6×6, 3 sur 7×7
               ou 4 sur 8×8 avant application de maxPuzzle. Le mur est préféré.

   5. Limites
   Les tables, fauteuils, tapis et allées ont une construction dédiée dans
   js/04-moteur.js. Les probabilités des extérieurs sont dans frequences.
   Ajouter un nouveau type demande aussi ses visuels, sa légende et ses textes.
   Éviter les minima supérieurs aux plafonds et les raretés impossibles à placer.
   Contrôle facultatif depuis la racine du jeu avec node tests/mobilier.cjs
*/
const Mobilier = (() => {
 const lieux = ['manoir','hotel','theatre','serres','chateau']
 const couverts = ['interieur','kiosque']
 // Pourcentages de 0 à 100. Les retours sont calculés au dessin du plan.
 // telephone : parmi les tirages téléphone/réveil, un seul des deux par plan.
 // escabeau : parmi les grandes bibliothèques. echecs : parmi les tables.
 const variantes={
  telephone:80, escabeau:45,
  // Bibliothèques. Pourcentages exclusifs, somme de 100 au maximum.
  // Un mur latéral suffit pour le simple. Le double exige les deux murs.
  // Le reste donne un meuble droit. Pour supprimer une variante, mettre 0.
  retourSimple:100/3, retourDouble:100/5,
  echecs:{manoir:50,hotel:15,theatre:10,serres:10,chateau:70}
 }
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
  phone: {poids:3,maxPuzzle:1,contreMur:true,espaces:['interieur'],lieux:['manoir','hotel','theatre','chateau'],
    preferences:['le bureau','le hall','la réception','la loge','la régie','le cabinet']},
  clock: {poids:3,maxPuzzle:1,espaces:['interieur'],lieux:['manoir','hotel','theatre','chateau'],
    preferences:['le bureau','le hall','la réception','la loge','la régie','la tour','le cabinet']},
  piano: {minimum:1,poids:1,maxPuzzle:2,maxPiece:1,espaces:couverts,
    preferences:['le salon','le bar','la scène','kiosque']},
  wardrobe: {poids:3,maxPuzzle:2,maxPiece:1,espaces:['interieur'],contreMur:true,
    preferences:['la loge','la salle d’armes','atelier'],formats:[[1,70],[2,30]]},
  books: {contreMur:true,poids:4,maxPiece:2,espaces:['interieur'],regroupement:.3,
    preferences:['le bureau','le fumoir','la galerie','la chapelle','la tour','le cabinet'],formats:[[1,70],[2,30]]},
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
 return {objets,variantes,tablePreferee,obstacles,rares,tirer,rare,secteurs,autorise}
})()
if(typeof module!=='undefined')module.exports=Mobilier
