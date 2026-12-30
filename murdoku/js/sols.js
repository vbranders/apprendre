/* Le Carnet des mystères — Revêtements intérieurs. Charger après 06-plan.js. */
;(() => {
  'use strict'
  if (typeof Plan === 'undefined' || typeof Plan.cell !== 'function' ||
      typeof Enquete === 'undefined' || typeof PleinAir === 'undefined') return

  // Chaque ligne définit une ambiance intérieure. Le pourcentage indique la
  // chance de tirer la famille « autre ». Les valeurs par pièce remplacent
  // le pourcentage du lieu. Exemple : 42 = 42 % de parquet dans le salon.
  // Une préférence ne bloque aucun revêtement. Pour imposer un sol, voir fixes.
  // Les nuances de chaque famille sont brassées sans répétition avant épuisement.
  // Seule la scène possède un plancher dédié. Les extérieurs gardent leur décor.
  const lieux = [
    { // Manoir des Roses
      principal:['chevrons miel','noyer tabac','chevrons ble','noyer cognac','chevrons chene','noyer miel'],
      autre:['herbier ivoire','herbier amande','herbier sauge'], pourcent:18,
      preferences:{'la véranda':70,'le hall':32,'le bureau':7,'le fumoir':6,'le salon':8}
    },
    { // Grand Hôtel des Dunes
      principal:['grenat griotte','paon bruyere','grenat rose','paon prune','grenat rubis','paon lilas'],
      autre:['marbre ivoire','marbre perle','marbre lin'], pourcent:17,
      preferences:{'la réception':52,'le hall':37,'le salon':5,'le bar':12,'le bureau':8}
    },
    { // Théâtre du Paon
      fixes:{'la scène':'scene plateau'},
      principal:['paon paon','paon lilas','paon velours','paon bruyere','paon prune'],
      autre:['noyer coulisse','noyer tabac','noyer cognac'], pourcent:34,
      preferences:{'la régie':84,'la loge':47,'le parterre':8,'le foyer':16,'le hall':25}
    },
    { // Serres de Belvédère, uniquement pour les espaces fermés
      principal:['herbier sauge','herbier amande','herbier tilleul','herbier ivoire','herbier lin'],
      autre:['calcaire sable','calcaire lin','calcaire perle'], pourcent:26,
      preferences:{'l’atelier du jardinier':76,'le pavillon':50,'la serre aux orchidées':9,'la serre':12}
    },
    { // Château de Valmont
      principal:['calcaire lin','calcaire sable','ardoise brume','ardoise etain','calcaire perle','ardoise ivoire'],
      autre:['versailles chene','versailles miel','versailles ble'], pourcent:20,
      preferences:{'la chapelle':5,'la tour':9,'la galerie':16,'la salle d’armes':8,'le cabinet':53,'le salon':42}
    }
  ]

  // Tirage local à partir du plan. La lettre, la légende et le rendu peuvent
  // ainsi retrouver les mêmes sols dans n'importe quel ordre, même après reprise.
  // Hauteurs de ton relatives. Un niveau d’écart suffit. La texture sert
  // à départager les nuances, sans jamais ajouter une troisième matière.
  const tons={
    tabac:0,cognac:1,chene:1,miel:2,ble:3,ivoire:3,amande:2,sauge:0,tilleul:1,
    griotte:0,prune:0,rubis:1,bruyere:2,rose:3,lilas:3,paon:1,velours:0,
    plateau:2,coulisse:0,etain:0,brume:1,perle:1,sable:2,lin:3
  }
  function repartir(lieu,pieces,graine,noms,rooms,n){
    const palette=lieux[lieu],resultat=[]
    let etat=(graine ^ Math.imul(lieu+1,0x9e3779b1))>>>0
    const hasard=()=>((etat=Math.imul(etat,1664525)+1013904223>>>0)/4294967296)
    const serie=hasard()<.5?0:1
    const sacs={principal:[],autre:[]}
    const voisinsDe=new Map(pieces.map(m=>[m,new Set()]))
    rooms.forEach((m,x)=>{
      for(const y of [x%n?x-1:-1,x-n]){
        const v=rooms[y]
        if(v!==m && voisinsDe.has(m) && voisinsDe.has(v)){
          voisinsDe.get(m).add(v)
          voisinsDe.get(v).add(m)
        }
      }
    })
    for(const m of pieces){
      const nom=(noms[m]||'').replaceAll("'", "’")
      const fixe=palette.fixes?.[nom]
      if(fixe){
        const [sol,ton]=fixe.split(' ')
        resultat[m]={sol,ton,serie:0}
        continue
      }
      const chance=palette.preferences?.[nom]??palette.pourcent
      const cle=hasard()*100<chance?'autre':'principal'
      const sac=sacs[cle]
      if(!sac.length)sac.push(...palette[cle])
      const proches=[...voisinsDe.get(m)].map(v=>resultat[v]).filter(Boolean)
      let meilleur=0,note=-Infinity
      sac.forEach((option,i)=>{
        const [sol,ton]=option.split(' ')
        let score=hasard()
        for(const v of proches){
          if(sol===v.sol&&ton===v.ton)score-=10
          else if(tons[ton]===tons[v.ton])score-=sol===v.sol?2:.55
          else if(sol===v.sol&&Math.abs(tons[ton]-tons[v.ton])===1)score-=.23
        }
        if(score>note){note=score;meilleur=i}
      })
      const [sol,ton]=sac.splice(meilleur,1)[0].split(' ')
      resultat[m]={sol,ton,serie}
    }
    return resultat
  }

  // Repères mesurés sur une planche de 300 × 300, indépendants de la
  // résolution du WebP. Les deux listes délimitent les cases en x et en y.
  // Une fleur de moquette par case, quatre petits carreaux pour l'herbier.
  const motifs = {
    paon:      [[5,78,152,225,298], [0,70,142,215,289]],
    herbier:   [[26,82,137,193,249], [27,83,139,194,249]],
    cabochons: [[54,119,183,246], [19,87,155,223,292]],
    damier:    [[43,96,148,201,254], [17,69,121,174,227,279]],
    tomettes:  [[0,41,84,127,170,213,257,300], [0,41,84,127,170,213,257,300]],
    marbre:    [[0,150,300], [0,150,300]],
    balcon:    [[36.5,74,112,149.5,187.5,225,262.5], [37.5,75,112.5,150,187.5,225.5,263]],
    noyer:     [[12,54,95,138,177,218,258], null],
    chevrons:  [[68,148,228], [0,80,160,240]],
    versailles:[[3,76,150,224,297], [3,76,150,224,297]],
    // Les extrémités clouées du plateau sont hors du cadre.
    scene:     [[30,78,126,174,222,270], [16,74,132,187,244]],
    calcaire:  [null, [59,124,192,254]]
  }
  // Les éventails sont imprimés en quinconce. Décaler la découpe des
  // rangées paires pour centrer chaque éventail sans rogner ses voisins.
  const grenat = [
    [[32,113,193,274], [2,67]],
    [[0,73,153,233], [67,133]],
    [[32,113,193,274], [133,200]],
    [[0,73,153,233], [200,268]]
  ]
  function axe(limites,k,n) {
    if (!limites) return [n*100,100*k/(n-1)]
    const i=k%(limites.length-1)
    const debut=limites[i], largeur=limites[i+1]-debut
    return [30000/largeur,100*debut/(300-largeur)]
  }
  // Pierre bleue du château. Chaque rectangle est prélevé dans ardoise.webp
  // avec les mêmes repères sur 300 que les autres sols (gauche, haut, droite, bas).
  const dalles = [
    // 0 à 5 : une grande pierre.
    [102,2,186,87], [118,93,210,180], [27,59,98,123],
    [94,220,182,298], [186,184,272,270], [1,163,73,227],
    // 6 à 9 : deux pierres, séparées horizontalement ou verticalement.
    [27,59,98,159], [140,220,211,270], [118,63,182,131], [163,1,238,53],
    // 10 à 14 : trois pierres, avec un joint en T.
    [1,1,99,55], [190,2,265,89], [118,127,182,215],
    [52,230,131,298], [120,183,181,271]
  ]
  // Les numéros désignent les découpes ci-dessus. Les joints fins
  // s'arrêtent aux bords des cases et ne dessinent pas de seconde grille.
  const dallage = [
    [ 0, 6, 2,10, 3],
    [13, 5, 7, 1, 8],
    [ 4,14, 0, 9, 2],
    [ 8, 3, 5, 6,11],
    [ 1, 9,12, 4, 5]
  ]
  function pierreBleue(col,ligne,seed) {
    // Une origine par enquête, indépendante des personnages et de la solution.
    const ligneModele=dallage[(ligne+(seed>>>0))%dallage.length]
    const id=ligneModele[(col+(seed>>>8))%ligneModele.length]
    const [x,y,d,b]=dalles[id]
    return [[x,d],[y,b]]
  }
  // Les échantillons de terrazzo évitent toutes les baguettes en laiton.
  const terrazzo = [10,86,162,238].flatMap((x,i) =>
    [0,1,2,3].filter(j => [1,3,5].includes(i+j)).map(j => {
      const y=10+76*j
      return [[x,x+61],[y,y+61]]
    })
  )
  function calage(sol,col,ligne,n,seed) {
    let repere=motifs[sol]
    if (sol==='grenat') repere=grenat[ligne%4]
    if (sol==='ardoise') repere=pierreBleue(col,ligne,seed)
    if (sol==='terrazzo') repere=terrazzo[(col+ligne*3+Math.floor(ligne/2))%terrazzo.length]
    if (!repere) return ''
    const [w,x]=axe(repere[0],col,n), [h,y]=axe(repere[1],ligne,n)
    const pct=v=>v.toFixed(5)+'%'
    return ' style="background-size:'+pct(w)+' '+pct(h)+';background-position:'+pct(x)+' '+pct(y)+'"'
  }

  // Usure des velours, en pourcentage des cases sans mobilier.
  const USURE_MOQUETTE = 32
  const accrocs = [
    'M0 5q4-3 8-1c8 5 10-5 5-4s-1 8 6 6q3-1 5 1',
    'M0 4q6 2 10-1t9 1m-13 0 3-3m2 2 3 2m0-3 3-2',
    'M0 2c5 0 4 5 10 3s6-5 10-3m-12 3 3 2m2-3 4 1'
  ]
  function usure(g,x) {
    // Tirage local déterministe. Aucun appel au générateur de l'enquête.
    let h=Math.imul((g.seed|0)^Math.imul(x+1,0x9e3779b1),0x85ebca6b)
    h=Math.imul(h^(h>>>16),0xc2b2ae35)>>>0
    if(h%100>=USURE_MOQUETTE) return ''
    const d=accrocs[(h>>>8)%accrocs.length]
    const angle=(h>>>16)%45-22
    const tour=((h>>>24)%4)*90
    const u=16+(h>>>12)%13, v=16+(h>>>20)%11
    return '<svg class="usure-velours" aria-hidden="true" viewBox="0 0 100 100">'+
      '<g transform="rotate('+tour+' 50 50) translate('+u+' '+v+') rotate('+angle+')">'+
      '<path d="'+d+'" stroke="#350f1a" stroke-width="1.8" transform="translate(0 1.1)"/>'+
      '<path d="'+d+'" stroke="#ffd9ae" stroke-width="1.1"/></g></svg>'
  }
  const cache = new WeakMap()
  function matieres(map,lieu){
    if(cache.has(map))return cache.get(map)
    if(lieu==null){
      if(map.types)lieu=3
      else if(map.noms)lieu=Enquete.places.findIndex(l=>l[1]===map.noms[0])
    }
    if(!lieux[lieu])return []
    const pieces=[...new Set(map.rooms)].filter(m=>map.types
      ? ['serre','orchidees','hiver','orangerie','pavillon','atelier'].includes(map.types[m])
      : map.exterieur?.m!==m)
    // Seule la géométrie intervient, jamais la position des personnages.
    const graine=map.rooms.reduce((h,m)=>Math.imul(h^m,16777619),2166136261)
    const noms=map.noms||(map.types?map.types.map(t=>({
      serre:'la serre',orchidees:'la serre aux orchidées',hiver:'le jardin d’hiver',
      orangerie:'l’orangerie',pavillon:'le pavillon',atelier:'l’atelier du jardinier'
    })[t]):Enquete.places[lieu].slice(1))
    const resultat=repartir(lieu,pieces,graine,noms,map.rooms,map.n)
    cache.set(map,resultat)
    return resultat
  }

  const dessiner = Plan.cell
  Plan.cell = function(g, x, ...suite) {
    const rendu = dessiner.call(this, g, x, ...suite)
    const fond = /<span class="planks floor\d+[^"]*"/
    if (rendu.art.includes('class="planks pa-sol pa-balcon"')) {
      const n=g.map.n
      const position=calage('balcon',x%n,Math.floor(x/n),n)
      return {...rendu,art:rendu.art.replace('class="planks pa-sol pa-balcon"', '$&'+position)}
    }
    if (!fond.test(rendu.art)) return rendu
    const {n, rooms} = g.map
    const choix = matieres(g.map,g.place)[rooms[x]]
    if (!choix) return rendu
    const {sol,ton,serie}=choix
    const position = calage(sol, x%n, Math.floor(x/n), n, g.seed)
    const fil = (sol==='grenat'||sol==='paon') && !g.map.tiles[x] ? usure(g,x) : ''
    const art = rendu.art.replace(fond, '$& data-sol="'+sol+'" data-ton="'+ton+'" data-serie="'+serie+'"'+position)
      .replace(/^(<span class="planks [^>]+>)/, '$1'+fil)
    return {...rendu, art}
  }

  // La moquette fait partie du sol. Le tapis reste un objet.
  // Nommer la matière uniquement si la pièce est déjà donnée dans l'indice.
  function moquette(map, m) {
    if (m == null) return
    const matiere = matieres(map)[m]?.sol
    if (matiere !== 'grenat' && matiere !== 'paon') return
    return map.tiles.some((t,x) => t === 'rug' && map.rooms[x] === m)
      ? 'la moquette, hors des tapis' : 'la moquette'
  }
  const solInitial = Enquete.sol
  const decrire = Enquete.describe
  if (typeof solInitial === 'function' && typeof decrire === 'function') {
    Enquete.sol = function(map, m, ...suite) {
      return moquette(map,m) || solInitial.call(this,map,m,...suite)
    }
    Enquete.describe = function(g, i, ...suite) {
      const texte = decrire.call(this,g,i,...suite)
      const indices = g.clues[i]
      if (!indices.some(c => c.k === 'bare')) return texte
      const m = indices.find(c => c.k === 'in')?.m
      const sol = moquette(g.map,m)
      return sol ? texte.replace('le sol nu',sol) : texte
    }
  }
})()
