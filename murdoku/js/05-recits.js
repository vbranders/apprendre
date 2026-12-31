/* Le prélude situe la soirée. La suite est rédigée à partir des contraintes
   de l’affaire tirée, sans exposer la solution dans le récit. */
const Recits=(()=>{
const E=Enquete
const book=[
[
['La valse interrompue','En début de soirée, pour les vingt ans de la roseraie, {v} veut faire écouter aux invités un aveu de vol gravé au dos d’une valse. Les lumières s’éteignent au deuxième refrain et, quand elles reviennent, on découvre le meurtre de {v} et la disparition du disque.'],
['Les roses de décembre','Au petit matin, en plein mois de décembre, {v} reçoit les mêmes roses blanches que les trois témoins d’un procès pour fraude. Après le meurtre de {v}, le fleuriste révèle que chaque bouquet contenait une menace pour faire taire son destinataire.'],
['La petite clef','Ce soir-là, la petite clef trouvée par {a} ouvre le coffre où le notaire conserve le vrai testament du manoir. On assassine {v} quelques minutes avant la lecture qui devait déshériter l’un des convives.'],
['Un couvert de trop','Ce soir, au dîner des cousins, {v} a mis un couvert de plus pour un témoin du vol des bijoux de famille. Le témoin arrive trop tard, la police est déjà là pour enquêter sur le meurtre de {v}.'],
['La voix sur la bande','Le jour se lève à peine sur le manoir lorsque {v}, qui a passé la nuit à écouter de vieilles bandes magnétiques, reconnaît la voix qui réclamait une rançon vingt ans plus tôt. Après le meurtre de {v}, l’inspecteur trouve la bobine intacte, à l’exception de onze secondes découpées aux ciseaux.'],
['Le concours de roses','À l’issue du concours de roses, {v} affirme pouvoir prouver que la variété primée a été volée à son père. Le jury suspend la remise des prix et laisse les invités vaquer à leurs occupations, mais lorsque la cérémonie doit reprendre, la police annonce le meurtre de {v}.'],
['Les yeux du portrait','À la tombée du soir, sous le portrait du fondateur, {v} a découvert le visage effacé d’une héritière que tout le monde disait imaginaire. Le soir du meurtre de {v}, quelqu’un a recouvert la peinture encore fraîche d’une épaisse couche de vernis noir.'],
['L’enveloppe bleue','Après le dîner, une partie de bridge s’éternise au manoir. Entre deux donnes, {a} découvre une enveloppe bleue contenant les reconnaissances de dettes de plusieurs joueurs. Les invités se dispersent le temps d’une pause et, lorsque vient l’heure de reprendre la partie, on découvre que {v} a été assassiné{e} et que les précieux papiers ont été brûlés.'],
['Trois coups au portail','En pleine nuit, trois coups au portail annoncent un paquet pour {v}, la montre dérobée lors d’un cambriolage jamais élucidé. La police vient la chercher et découvre un second crime, le meurtre de {v}.'],
['Le dernier négatif','Sur la dernière diapositive de l’été, {v} reconnaît l’un des invités qui quitte le manoir avec les bijoux de famille. Après le meurtre de {v}, la photo manque dans le projecteur, mais le négatif est encore chez le photographe.']
],[
['Marée haute','Ce soir, la marée a coupé la route des Dunes et {v} profite du dîner pour annoncer la découverte d’un trafic de bijoux à l’hôtel. Avant le reflux, {v} est assassiné{e} et les registres de douane ont disparu.'],
['Le bagage sans nom','Au petit matin, en ouvrant la mauvaise valise au Grand Hôtel, {v} tombe sur les billets numérotés d’une rançon. À son arrivée pour enquêter sur le meurtre de {v}, la police trouve les deux valises vides.'],
['La suite fermée','Peu après minuit, des bruits de pas réveillent plusieurs pensionnaires du Grand Hôtel. La suite condamnée depuis quinze ans servait de cachette aux tableaux volés du casino voisin. Une heure après avoir confié la clef à la police, {v} est assassiné{e}.'],
['Le prix des Dunes','Après le banquet du rallye des Dunes, {v} confie détenir une photographie prouvant que le vainqueur a triché. Les convives se sont dispersés dans l’hôtel en attendant la remise des prix lorsque {v} est assassiné{e} et que l’appareil disparaît.'],
['Le télégramme','Le veilleur de nuit s’apprête à quitter son service lorsque le premier télégramme du matin avertit {v} que la personne recherchée pour le vol des caisses du port séjourne aux Dunes. La police arrive pour procéder à une arrestation et se trouve face au meurtre de {v}.'],
['Une nuit offerte','Ce soir, les gagnants d’une tombola arrivent aux Dunes et {v} reconnaît parmi eux les anciens jurés d’un procès truqué. Le soir du meurtre de {v}, un billet glissé sous chaque porte intime aux autres de se taire.'],
['Le collier de corail','La nuit du bal, {v} découvre que le collier de corail mis en vente au profit des orphelins est un faux. On retrouve {v} sans vie avant la signature du reçu et l’argent de la vente s’est volatilisé.'],
['Chasse au trésor','Les enfants des Dunes ont déterré une boîte contenant la rançon d’un enlèvement vieux de six ans. Le meurtre de {v}, qui venait de prévenir la gendarmerie, interrompt la fête de la plage.'],
['La photo de groupe','Dans l’album des Dunes, {v} reconnaît sous un faux nom un héritier qui touche depuis dix ans la part de son frère disparu. Avant de pouvoir montrer la photo au notaire, {v} est assassiné{e} et la page est arrachée.'],
['Les lumières du large','À la nuit tombée, depuis les fenêtres du Grand Hôtel, {v} déchiffre les signaux qui guident les contrebandiers vers la plage. L’inspecteur chargé du meurtre de {v} retrouve sur une nappe le nom du prochain bateau.']
],[
['La dernière révérence','Ce soir, pour la centième représentation, {v} promet de révéler qui s’est attribué la pièce d’un auteur disparu. Les applaudissements couvrent le cri qui accompagne le meurtre de {v}.'],
['La loge aux œillets','Le soir de la première, chaque artiste reçoit une rose et {v} un bouquet d’œillets accompagné de ces mots, « Abandonnez les poursuites ». Le lendemain, le fleuriste livre à la police le bon de commande du bouquet envoyé le soir du meurtre de {v}.'],
['Le faux diamant','Les derniers spectateurs ont quitté le théâtre depuis longtemps lorsque {v} reçoit les conclusions de l’expert. La broche de scène porte un diamant volé au musée deux mois plus tôt. Avant la fin de la nuit, {v} est assassiné{e} et la pierre remplacée par un morceau de verre.'],
['Un fauteuil réservé','Au petit matin, pour une répétition à huis clos, {v} réserve le premier rang à la personne chargée de contrôler les comptes du théâtre. À son arrivée, le comptable trouve la troupe réunie autour de l’inspecteur chargé du meurtre de {v}.'],
['Le souffleur','Un soir de répétition, {v} reconnaît dans la voix du souffleur celle du maître chanteur qui rançonne la troupe. Le rideau tombe en plein acte et l’on découvre {v} sans vie, le billet de chantage encore en poche.'],
['Le rideau de velours','En décousant le rideau de velours, {v} retrouve la recette disparue le soir de la première. Quand la police arrive pour le meurtre de {v}, il ne reste dans l’ourlet qu’une pièce de dix francs.'],
['Les deux affiches','Deux affiches annoncent la tournée du Paon et promettent le même rôle à deux artistes différents. On assassine {v} juste avant la lecture du contrat original et les deux exemplaires signés disparaissent.'],
['La répétition générale','Les premières lueurs du jour traversent les hautes fenêtres du théâtre. Arrivé{e} avant le début de la répétition générale, {v} découvre un paquet de bulletins déjà remplis pour l’élection du prochain directeur. Tandis que chacun se prépare de son côté, {v} est assassiné{e} et les faux bulletins disparaissent.'],
['L’enregistrement interdit','À deux heures du matin, le téléphone sonne chez l’inspecteur. Sur un enregistrement de la première, {v} vient d’entendre deux voix convenir de l’incendie du théâtre pour toucher l’assurance. Lorsque l’inspecteur arrive sur place, il est déjà trop tard pour sauver {v}.'],
['Le masque fendu','Les douze coups de minuit résonnent encore lorsque {v} rapporte au théâtre un masque vénitien portant le numéro du coffre cambriolé au carnaval. Peu après le meurtre de {v}, l’inspecteur retrouve le masque réduit en miettes dans les coulisses.'],
],[
['La reine de nuit','Pour la floraison nocturne du grand cactus, {v} convoque les donateurs et promet de leur montrer où sont passés leurs dons. La fleur s’ouvre à minuit, juste au moment où l’on découvre {v} sans vie.'],
['Le carnet des semis','À l’aube, en comparant le carnet des semis aux factures, {v} découvre une filière de revente de graines protégées. Le jour du meurtre de {v}, toutes les pages portant le nom des acheteurs ont été découpées.'],
['La médaille du jardin','Le comité horticole apprend que sa médaille d’or a été vendue avant le vote. Avant de pouvoir montrer le reçu à la police, {v} est assassiné{e} sous les verrières.'],
['Les orchidées fantômes','Sur un cliché pris hier, {v} repère chez un collectionneur les trois orchidées volées aux serres. Quelqu’un assassine {v} avant le rendez-vous avec la police et tente de brûler la photographie.'],
['Le parfum oublié','La réception se prolonge tard dans la nuit, sous les verrières éclairées pour l’occasion. La formule du jasmin de Belvédère doit rapporter une fortune à la personne qui vient de la mettre en vente. Seul{e} à pouvoir prouver le vol de la formule, {v} est assassiné{e} alors que les derniers invités s’attardent encore dans les serres.'],
['Un hiver sous verre','Au petit matin, sur les verrières embuées, {a} lit une menace adressée à {v} pour avoir dénoncé un trafic de plantes rares. La buée a disparu quand la police arrive pour enquêter sur le meurtre de {v}.'],
['La carte de Java','Ce soir, dans les plis d’une carte de Java, {v} trouve le véritable acte de propriété des serres, promises à la démolition. Le soir du meurtre de {v}, la carte est toujours exposée, mais l’acte a disparu.'],
['Le pavillon des papillons','La caisse de papillons livrée pour la fête contient les lettres dont on se sert pour faire chanter les mécènes du jardin. On retrouve {v} sans vie quelques minutes après son appel à la police.'],
['Les pépins d’or','Au pied de l’oranger, {v} découvre la bague signalée dans l’avis de recherche d’une voyageuse disparue. Le jour même, {v} est assassiné{e} avant de pouvoir indiquer à la police qui a planté cet arbre.'],
['La vente des camélias','Lors de la vente des camélias, {v} reconnaît sur plusieurs chèques la signature imitée du fondateur. Le commissaire-priseur interrompt la séance en apprenant le meurtre de {v}.']
],[
['Le sceau de Valmont','Aux premières heures du matin, dans les archives de Valmont, {v} retrouve le faux sceau qui a servi à vendre des terres du domaine. La police vient enquêter sur le meurtre de {v} et le sceau est introuvable.'],
['Le trésor des douves','La brume flotte encore sur les douves de Valmont lorsque les ouvriers chargés de les vider découvrent le coffre volé à la banque du village. Le meurtre de {v} survient avant que les premiers rayons du soleil ne dissipent le brouillard, juste avant la révélation du nom gravé sur la clef.'],
['La neuvième cloche','À neuf heures du soir, le carillon sonne pour la première fois en trente ans et donne le signal convenu pour la remise d’une rançon. La police retrouve {v} sans vie et l’enveloppe des billets vide.'],
['La tapisserie','La restauration de la tapisserie révèle à {v} une couture récente et prouve que le château expose une copie. Après le meurtre de {v}, l’inspecteur apprend que l’original a été vendu à Londres.'],
['Le passage muré','À la faveur de la nuit, quelqu’un a descellé plusieurs pierres dans les caves de Valmont. Derrière le mur, {v} découvre un passage qui mène à la banque dont le coffre a été vidé en mai. Avant de pouvoir remettre le plan du souterrain à la police, {v} est assassiné{e}.'],
['La joute des héritiers','La famille se réunit pour vendre le château et {v} apporte la preuve que le testament est un faux. La vente est suspendue lorsque le notaire apprend le meurtre de {v}.'],
['Le bal des ombres','Ce soir, au bal des ombres, {v} reçoit dans un médaillon la photographie d’un invité en train de forcer le coffre du comte. Le médaillon est vide quand la police le retrouve après le meurtre de {v}.'],
['La pendule du comte','À une heure du matin, la vieille pendule du comte se remet mystérieusement à sonner. En ouvrant son boîtier, {v} découvre le registre des pots-de-vin du propriétaire de Valmont. Peu après en avoir lu la première page à voix haute, {v} est assassiné{e}.'],
['Le livre de comptes','Les travaux de toiture ont ruiné Valmont, mais {v} peut prouver que les mêmes ardoises ont été payées trois fois. Le meurtre de {v} interrompt la visite des experts et le livre de comptes est dérobé.'],
['La nuit des lanternes','En pleine nuit, à la fête de Valmont, une lanterne révèle à {v} la cachette des bijoux volés dans la chapelle. À la fin du défilé, on découvre le meurtre de {v} et la cachette vide.']
]]
// Le moment appartient à l’affaire et reste le même quand on rouvre le dossier.
// Le moment appartient à l'affaire et reste identique
// pendant toute l'enquête.

function light(g){

  const id=g.storyId

  // Petit matin — 10 scénarios
  if([
    1,4,11,14,23,27,31,35,40,41
  ].includes(id))return 'dawn'

  // Soirée — 12 scénarios
  if([
    0,2,3,6,10,15,20,21,24,36,42,46
  ].includes(id))return 'evening'

  // Nuit — 12 scénarios
  if([
    8,12,16,19,22,28,29,30,34,44,47,49
  ].includes(id))return 'night'

  // L'enveloppe bleue — soirée ou nuit
  // Tirage stable pour cette enquête
  if(id===7){
    return g.seed%2===0 ? 'evening' : 'night'
  }

  // Journée — 15 scénarios
  return 'day'
}
const nearby={
 bureauMinistre:['pour signer une lettre','pour remplir un stylo à l’encre','pour déplacer la lampe de lecture'],
 comptoir:['pour signer le registre','pour réclamer la clé de sa chambre','pour sonner à la réception'],
 coffre:['pour en soulever le couvercle','pour en vérifier le fermoir','pour examiner les ferrures'],
 chariot:['pour prendre une serviette propre','pour y déposer du linge','pour recompter les serviettes'],
 malle:['pour en resserrer une sangle','pour lire le nom sur l’étiquette','pour en vérifier les fermoirs','pour en essayer la petite clef de cuivre'],
 coiffeuse:['pour y reprendre un poudrier','pour y chercher une épingle à cheveux','pour reboucher un flacon de parfum','pour y déposer une brosse à cheveux'],
 brouette:['pour y reprendre ses gants de jardinage','pour y déposer une pelle à main','pour vérifier si la roue était bien gonflée','pour y prendre un peu de terreau'],
 armure:['pour examiner le blason du bouclier','pour redresser la plume du casque','pour observer les gravures de la cuirasse'],
 divan:['pour y reprendre une écharpe','pour chercher une clef entre les coussins','pour y poser le journal'],
 tree:['pour examiner son écorce','pour ramasser une branche cassée','pour dénouer le ruban attaché au tronc'],
 path:['pour y cueillir quelques fleurs','pour récupérer un gant tombé dans l’herbe','pour en admirer les fleurs'],
 fountain:['pour y rincer un sécateur','pour repêcher une feuille dans le bassin','pour y remplir un arrosoir'],
 dial:['pour déchiffrer la devise gravée sur le socle','pour retirer une feuille du cadran','pour recopier une inscription'],
 bench:['pour y reprendre une paire de gants','pour y poser un pot de terre cuite','pour y chercher une pelle à main'],
 plant:['pour l’arroser','pour en admirer les feuilles','pour en tailler les pousses','pour vérifier si la terre était sèche','pour y planter un tuteur','pour retirer une feuille jaunie'],
 chess:['pour étudier le prochain coup','pour reprendre la partie interrompue','pour examiner la position des noirs'],
 table:['pour y poser une lettre','pour en ôter les miettes','pour en retirer un verre vide','pour y déposer ses gants','pour y reprendre son carnet'],
 wardrobe:['pour y suspendre un manteau','pour en refermer les portes','pour y prendre une veste','pour y chercher une écharpe','pour en essayer la clef'],
 books:['pour y ranger un roman','pour chercher un atlas','pour retrouver un vers de Verlaine','pour remettre un livre à sa place','pour choisir un livre à emporter'],
 teaChest:['pour se verser du thé','pour remplir le sucrier','pour soulever le couvercle de la théière','pour y reposer une tasse','pour préparer un second service'],
 chair:['pour en redresser le coussin','pour en brosser le velours','pour en examiner les coutures','pour récupérer un gant tombé sous le siège','pour y déposer un châle'],
 piano:['pour tourner une page de la partition','pour en essayer les touches','pour en rabattre le couvercle','pour y poser une partition','pour chercher la première note de la valse'],
 phone:['pour rappeler le commissariat','pour noter un numéro sur le calepin','pour demander une communication à la standardiste','pour laisser un message au crayon'],
 clock:['pour le remonter','pour en régler les aiguilles','pour vérifier l’heure','pour en arrêter la sonnerie','pour le mettre à l’heure'],
 disc:['pour changer le disque','pour en baisser le volume','pour en relever le bras','pour choisir la face suivante','pour remettre la valse au début'],
 rug:['pour en redresser la frange','pour en inspecter la bordure','pour en soulever un coin','pour en examiner une tache','pour en aplatir un pli']
}
// Les bruits ne remplacent jamais la comparaison de position.
// Ces détails n'utilisent que le lieu et l'objet déjà nommé par l'indice.
// Aucun accès à la solution, aucune pièce déduite d'un autre témoignage.
const habitudes=[
 {books:['pour retrouver le livre de famille','pour y ranger un album de photographies'],
  piano:['pour déposer la partition du bal','pour retrouver la valse du dimanche'],
  table:['pour y reprendre une lettre du notaire','pour y compter les invitations'],
  disc:['pour retrouver un disque de famille','pour choisir la prochaine danse'],
  plant:['pour redresser un tuteur','pour retirer une feuille jaunie']},
 {clock:['pour le régler à l’heure du premier train','pour vérifier l’heure du départ'],
  teaChest:['pour préparer le thé des pensionnaires','pour y reprendre une soucoupe'],
  table:['pour y laisser la note d’un client','pour y reprendre un billet de train'],
  chair:['pour y chercher une clef de chambre','pour y déposer un chapeau de paille'],
  disc:['pour choisir un disque pour les pensionnaires','pour faire jouer la valse du bal'],
  piano:['pour y répéter un air à la demande d’un client','pour retrouver la partition du pianiste']},
 {wardrobe:['pour y chercher un costume','pour y remettre une cape de scène'],
  books:['pour y ranger un livret','pour y chercher le texte du deuxième acte'],
  piano:['pour reprendre les accords de l’ouverture','pour tourner la page de la partition'],
  chair:['pour y récupérer un programme','pour y poser un costume'],
  table:['pour y déposer un texte annoté','pour y reprendre la feuille de service'],
  clock:['pour vérifier l’heure de la répétition','pour le régler avant la répétition'],
  disc:['pour écouter la musique de scène','pour retrouver le début de l’ouverture']},
 {wardrobe:['pour y prendre une cisaille','pour ranger des gants de jardinage'],
  books:['pour y chercher un herbier','pour consulter un guide de botanique'],
  table:['pour y trier des sachets de graines','pour y reprendre le carnet des semis'],
  plant:['pour vérifier si la terre était sèche','pour en lire l’étiquette','pour en tailler les pousses'],
  chair:['pour y chercher un chapeau de paille','pour en retirer une feuille morte'],
  tree:['pour en observer l’écorce','pour ramasser une branche cassée']},
 {books:['pour consulter un armorial','pour y chercher une chronique de Valmont'],
  wardrobe:['pour y ranger une cape','pour y suspendre un manteau de voyage'],
  table:['pour y examiner une lettre scellée','pour y déplier un plan du château'],
  chair:['pour y récupérer le guide du château','pour y déposer un châle'],
  clock:['pour comparer l’heure à celle du carillon','pour le remonter'],
  piano:['pour reprendre une sarabande','pour y chercher la partition du récital']}
]
const gestesDeLieu=[
 ['relisait un billet du notaire','pliait une invitation au bal'],
 ['vérifiait un horaire de train','relisait une carte postale'],
 ['répétait une réplique','feuilletait un programme'],
 ['examinait un sachet de graines','classait des étiquettes de semis'],
 ['étudiait le plan du château','feuilletait un guide de Valmont']
]
// Le bruit donne du contexte. Seule la comparaison situe les deux témoins.
const cardinaux=['au nord','au sud','à l’ouest','à l’est']
const sounds=[
 ['les aboiements du chenil','le crissement du gravier','le grincement de la grille','le murmure de la fontaine'],
 ['la sirène du port','le ressac','les vagues contre la digue','les sabots des chevaux sur le quai'],
 ['les voix des machinistes','la toux du souffleur','des pas dans l’escalier','les applaudissements du public'],
 ['le ronronnement de la pompe','le clapotis de l’eau','le vent dans les saules','les oiseaux de la volière'],
 ['les cloches de la tour','les chevaux des écuries','le vent dans les créneaux','le grincement du pont']
]
const opening=['À l’instant du crime, ','D’après les témoignages, ','À ce moment précis, ','Au moment du drame, ','Selon les notes du brigadier, ','','']
const endings=[
 'Une certitude demeure, {v} se trouvait seul{e} avec le coupable au moment du meurtre.',
 'Pendant le crime, la pièce où se trouvait {v} ne comptait qu’une autre personne, le coupable.',
 'Selon l’inspecteur, personne d’autre que le coupable ne partageait la pièce de {v} au moment du meurtre.',
 'Au moment du crime, la victime et le coupable étaient seuls dans la même pièce.',
 'L’inspecteur en est sûr, {v} était seul{e} dans la pièce avec le coupable au moment du crime.'
]
function story(g,ouvertureSeule=false){
 const {actors,place,map,clues,storyId}=g,n=map.n,idx=storyId%10,r=E.rng(g.seed+43)
 const name = i => E.cast[actors[i]]
 const f = i => E.female.includes(actors[i])
 const v = name(n-1)
 
 // Le prologue conserve son puzzle et son histoire,
 // mais utilise désormais les fiches des personnages.
 
 if(g.prologue){
 
   const accord = i => f(i) ? 'e' : ''
 
   return {
     title:book[0][0][0],
 
     paras:[
 
       `Ce soir, au bal du manoir, ${v} promet de faire écouter un aveu de vol enregistré au dos d’un vieux disque. La salle plonge dans le noir au deuxième refrain de la valse et, quand la lumière revient, on retrouve ${v} sans vie et le disque a disparu.`,
 
       `${name(0)} se tenait à côté d’une plante pour l’arroser et se trouvait plus au sud que ${name(4)}, la seule personne sur un tapis. ${name(2)} se trouvait juste à côté ${map.tiles.includes('phone')?'du téléphone pour noter un numéro sur le calepin':'du réveil pour le remonter'}, tandis que ${name(3)} attendait sur le sol nu de la véranda. De toute la compagnie, seul${accord(1)} ${name(1)} était assis${accord(1)} dans un fauteuil.`,
 
       `L’inspecteur a établi que ${v} était seul${accord(n-1)} dans la pièce avec le coupable au moment du meurtre.`
 
     ].map(Personnages.eliderQue)
   }
 }
 
 let [title,intro] = book[place][idx]
 
 const nouveau=!!(map.noms||map.organisation)
 if(map.organisation&&storyId===35&&['parc','kiosque'].includes(map.organisation)){
  intro='Au petit matin, sur la vitre embuée de la voiture de {a}, une menace vise {v} qui vient de dénoncer un trafic de plantes rares. La buée a disparu quand la police arrive à Belvédère pour enquêter sur le meurtre de {v}.'
 }
 const fill = s => s
   .replaceAll('de {v}',Personnages.de(v))
   .replaceAll('{v}',v)
   .replaceAll('{e}',f(n-1)?'e':'')
   .replaceAll('{a}',name(0))
 // Le lieu, les noms et la prémisse sont fixés avant le calcul des cases.
 const debut=[fill(intro)]
 if(ouvertureSeule)return {title,paras:debut.map(Personnages.eliderQue)}
 const option=a=>a[Math.floor(r()*a.length)]
 const actions=E.shuffle(['cherchait ses lunettes','patientait','lisait une lettre','attendait des nouvelles','repliait un mouchoir','consultait sa montre','cherchait ses clefs','relisait un billet'],r)
 if(nouveau)actions.push(...E.shuffle([...gestesDeLieu[place],actions.pop()],r))
 let usedSound=false
 function part(i){
  const list=clues[i],base=list[0],who=name(i)
  let what='',suffix=''
  if(base.k==='near'){
   const choix=nouveau&&habitudes[place][base.t]
   let gestes=choix||nearby[base.t]
   if(base.t==='table'){
    // Un détail de service ne doit jamais désigner une seule des tables possibles.
    // Ne pas consulter la solution, y compris pour un faux témoignage.
    const tables=Mobilier.tables(map)
    const style=tables.length===1?tables[0].style:null
    if(style==='dinner')gestes=['pour rectifier un couvert','pour plier une serviette','pour remplir un verre']
    else if(style==='banquet'&&tables[0].service===0)gestes=['pour découper le rôti','pour proposer une seconde part du rôti']
    else gestes=choix||['pour y poser une lettre','pour y déposer ses gants','pour y reprendre son carnet']
   }
   const action=option(gestes)
   what=option(['se tenait à côté ','se trouvait juste à côté ','était à côté '])+E.reference(map,base.t)+' '+action
  }
  if(base.k==='on'){
   const chair=base.t==='chair'
   const surDivan=map.divans?.length>1?'sur un divan':'sur le divan'
   what=chair?option(['lisait dans un fauteuil','se reposait dans un fauteuil','attendait dans un fauteuil','somnolait dans un fauteuil','feuilletait le journal dans un fauteuil']):
    base.t==='divan'?option(['lisait','se reposait','était assis'+(f(i)?'e':'')])+' '+surDivan:
    base.t==='path'?option(['marchait sur une allée fleurie','s’était arrêté'+(f(i)?'e':'')+' sur une allée fleurie','faisait les cent pas sur une allée fleurie','attendait sur une allée fleurie']):
    option(['marchait sur un tapis','se tenait sur un tapis','faisait les cent pas sur un tapis','restait debout sur un tapis'])
   if(base.only)what=option(['était','restait'])+' la seule personne '+(chair?'assise dans un fauteuil':base.t==='divan'?'assise '+surDivan:base.t==='path'?'sur une allée fleurie':'sur un tapis')
  }
  if(base.k==='in'){
   const room=PleinAir.noms(g,E.places)[base.m+1]
   what=actions.pop()+' '+(PleinAir.situer(room))+room
  }
  for(const c of list){
   if(c.k==='bare')suffix=', sur '+E.sol(map,base.m)
   if(c.k==='far')suffix=option([', mais ne se trouvait pas à côté ', ' et n’était pas à côté '])+E.reference(map,c.t)
   if(c.k==='dir'){
    const position='plus '+cardinaux[c.d]+' que '+name(c.j)
    const style=r()
    if(!usedSound && style<.42){
     usedSound=true
     const bruit='entendait '+sounds[place][c.d]
     what=', '+position+', '+(what?what+' et ':'')+bruit
    }else if(!what){
     what='se trouvait '+position
    }else{
     what=style<.70?', qui '+what+', était '+position:', '+position+', '+what
    }
   }
   if(c.k==='pair'){
    const rel='dans la même pièce que '+name(c.j)
    what=what?', '+rel+', '+what:'se trouvait '+rel
   }
   if(c.k==='alone')suffix=', sans personne d’autre dans la pièce'
  }
  return who+(what.startsWith(',')?'':' ')+what+suffix
 }
 // Le tirage du texte est stable pour ce dossier. Les fiches gardent leur ordre.
 const statements=E.shuffle(E.seq(n-1),r).map(part)
 // Une déposition par paragraphe, toujours sous le nom de son auteur.
 if(g.alibi)return {title,paras:[...debut,...statements.map(s=>s+'.'),
  fill('L’inspecteur n’a que deux certitudes. Au moment du meurtre, {v} était seul{e} dans la pièce avec le coupable. Et l’un des témoins a menti sur sa position.')
 ].map(Personnages.eliderQue)}
 const groups=[[],[],[]]
 // Répartir les témoignages longs puis mélanger les phrases, même en découverte.
 statements.sort((a,b)=>b.length-a.length).forEach((text,j)=>groups[j%3].push(text))
 const phrases=E.shuffle(groups,r).map(row=>{
  const [a,b,c]=E.shuffle(row,r)
  if(!b)return a
  if(nouveau&&(a.length+b.length>155||a.endsWith(' '+b.split(/[ ,]/)[0])))return row.length===3?[a,b,c].join('. '):a+'. '+b
  if(c)return a+', tandis que '+b+' et que '+c
  return a+option([', tandis que ',', pendant que ',', alors que ',' et '])+b
 })
 const middle=option(opening)+phrases.join('. ')+'.'
 const last=fill(option(endings))
 return {
    title,
    paras:[fill(intro),middle,last]
      .map(Personnages.eliderQue)
  }
}
function casting(
  puzzle,
  id,
  first=false,
  previous=[],
  distribution=E.cast.slice(0,32)
){
 const r=E.rng(Math.imul(puzzle.seed+31,0x9e3779b1))
 // Un seul portrait par initiale. Le prologue a ses propres noms.
 const familles=new Map()
 distribution.forEach((nom,acteur)=>{

  // Personnage exclu de la distribution
  if(!nom)return

  const lettre=nom[0]
  if(!familles.has(lettre))familles.set(lettre,[])
  familles.get(lettre).push(acteur)
 })
 const groupes=E.shuffle([...familles.values()],r).slice(0,puzzle.map.n)
 const recents=new Set(E.shuffle(previous,r).slice(0,5))
 // Les six rôles d’ouverture appartiennent au catalogue public.
 const actors=first?[0,1,2,3,4,5]:groupes.map(groupe=>{
  const autres=groupe.filter(acteur=>!recents.has(acteur))
  const choix=autres.length?autres:groupe
  return choix[Math.floor(r()*choix.length)]
 })
 return {...puzzle,actors,prologue:first,place:Math.floor(id/10),storyId:id}
}
// Aucune grille temporaire ni déposition inventée pendant la recherche.
function apercu({seed,id,programme,alibi},precedents,distribution){
 const {n,types,mode,noms,dehors}=programme
 const map={n,types,organisation:mode,noms,exterieur:dehors}
 return casting({seed,map,alibi},id,false,precedents,distribution)
}
return PleinAir.recits({story,casting,book,light,apercu})
})()
