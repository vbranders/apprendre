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
   compte une fois. Le budget obstacles, plus bas, compte les cases, tables comprises.
   Exemple : pour deux plantes au plus par pièce, mettre maxPiece:2 sur plant.

   3. Où les placer de préférence ?
   preferences liste de pièces privilégiées. Les autres restent possibles.
   regroupement bonus par case voisine identique de la même pièce. Une valeur
               positive rapproche, 0 est neutre, une valeur négative éloigne.
               Si le champ est absent, la valeur est -1. Concerne les obstacles.
   formats     pour books et wardrobe, [[1,70],[2,30]] donne des poids de 70 et 30
               aux modèles simple et double. Un simple peut remplacer un double
               faute de place. Garder le format simple parmi les choix possibles.
               Pour table, de 1 à 4 cases, au plus 2 en 6×6 et 3 en 7×7.
               Les poids portent sur les longueurs possibles avant placement.
               Si la longueur tirée ne tient pas, essayer plus court.
               Le téléphone et l’échiquier ont chacun leur propre guéridon.
               Ce support ne compte jamais comme une table.
   presence    pourcentage par lieu avant les essais du solveur. Quand le
               tirage réussit, minimum s’applique normalement. Sans effet
               sur le tirage des objets rares.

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
   Les fauteuils, tapis et allées ont une construction dédiée dans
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
 // escabeau : parmi les grandes bibliothèques. echecs : chance de présence du guéridon avec échiquier par enquête.
 const variantes={
  // Par plante, pour les huit nouvelles séries seulement. 20 = 1 chance sur 5.
  // Le reste est réparti à égalité entre les deux pots simples.
  trioJardin:20,
  jardins:{roses:'roseraie',iris:'iris',francais:'francais',simples:'simples',
    verger:'verger',ete:'ete',tropical:'tropical',hiver:'hiver'},
  telephone:80, escabeau:45,
  // Bibliothèques. Pourcentages exclusifs, somme de 100 au maximum.
  // Un mur latéral suffit pour le simple. Le double exige les deux murs.
  // Le reste donne un meuble droit. Pour supprimer une variante, mettre 0.
  retourSimple:100/3, retourDouble:100/5,
  echecs:{manoir:50,hotel:15,theatre:10,serres:10,chateau:70}
 }
 const objets = {
  // Tables facultatives, au plus une par pièce et deux par plan.
  table: {minimum:0,poids:2,maxPuzzle:2,maxPiece:1,
    formats:[[1,85],[2,11],[3,3],[4,1]],
    preferences:['le salon','la véranda','le bar','la salle à manger','le foyer','la loge','la cour']},
  chess: {presence:variantes.echecs,minimum:1,maxPuzzle:1,maxPiece:1,
    preferences:['le salon','la véranda','le fumoir','le foyer','la galerie','la cour']},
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
  bench: {poids:3,maxPuzzle:2,maxPiece:1,lieux:['serres'],espaces:['jardin','interieur'],preferences:['atelier']},

  // Meubles de lieu, facultatifs. Poids relatif, au plus un de chaque par plan.
  // formats : [longueur en cases, poids]. Illustrations classées par longueur.
  // Ne pas ajouter de format sans image. Si trois cases ne tiennent pas, essayer deux.
  bureauMinistre:{lieux:['manoir'],espaces:['interieur'],poids:4,maxPuzzle:1,
    contreMur:true,preferences:['le bureau','le fumoir'],formats:[[2,70],[3,30]],
    dessins:{2:['bureau-de-ministre-2-cases'],3:['bureau-de-ministre-3-cases']}},
  comptoir:{lieux:['hotel'],espaces:['interieur'],poids:4,maxPuzzle:1,
    contreMur:true,pieces:['la réception','le hall'],preferences:['la réception'],
    formats:[[2,70],[3,30]],dessins:{2:['comptoir-2-cases'],3:['comptoir-3-cases']}},
  coffre:{lieux:['chateau'],espaces:['interieur'],poids:2,maxPuzzle:1,
    contreMur:true,preferences:['la tour','la salle d’armes','le cabinet'],
    dessins:{1:['coffre-chene-miel','coffre-chene-fonce']}},
  chariot:{lieux:['hotel'],espaces:['interieur'],poids:2,maxPuzzle:1,
    preferences:['le hall','la réception','le salon'],
    dessins:{1:['chariot-linge-ecru','chariot-linge-gris-vert']}},

  // Le tirage des raretés précède les essais du solveur.
  divan: {lieux:['manoir'],apres:2,chance:35,quantites:[[1,65],[2,30],[3,5]],
    maxPiece:1,maxPuzzle:3,preferences:['le salon','le fumoir','la véranda'],surface:true},
  malle: {lieux:['hotel'],apres:2,chance:30,maxPuzzle:1,contreMur:true,pieces:['la réception','le hall']},
  coiffeuse: {lieux:['theatre'],apres:2,chance:35,maxPuzzle:1,contreMur:true,pieces:['la loge']},
  brouette: {lieux:['serres'],apres:2,chance:25,maxPuzzle:1,espaces:['jardin'],preferences:['verger','simples']},
  armure: {lieux:['chateau'],apres:2,chance:30,maxPuzzle:2,maxPiece:2,contreMur:true,
    quantites:[[1,75],[2,25]],espaces:['interieur'],regroupement:.8,preferences:['la salle d’armes','la tour']}
 }
 // Budget en cases bloquées. Un plateau de trois cases consomme trois places.
 const obstacles = {6:10,7:14,8:19}
 // Un meuble par table. Les anciennes sauvegardes et le prologue ont un plan global.
 function tables(map){
  const liste=map.objets?.filter(o=>o.type==='table')||[]
  if(liste.length&&liste[0].style)return liste
  if(map.table?.length)return [{type:'table',cases:map.table,style:map.styleTable||'banquet',angle:map.angleTable}]
  return liste
 }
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
 return {objets,variantes,tables,obstacles,rares,tirer,rare,secteurs,autorise}
})()
if(typeof module!=='undefined')module.exports=Mobilier
