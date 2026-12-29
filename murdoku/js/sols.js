/* Le Carnet des mystères — Revêtements intérieurs.
   Charger juste après 06-plan.js. Les noms sont ceux des pièces dans le jeu.
   Le même matériau peut servir dans plusieurs pièces. Une pièce absente de
   cette liste garde son sol d'origine. Les extérieurs sont exclus du traitement. */
;(() => {
  'use strict'
  if (typeof Plan === 'undefined' || typeof Plan.cell !== 'function' ||
      typeof Enquete === 'undefined' || typeof PleinAir === 'undefined') return

  const lieux = [
    { // Manoir des Roses
      'le salon':'chevrons', 'le bureau':'noyer', 'la véranda':'herbier',
      'la galerie':'chevrons', 'le fumoir':'noyer', 'le hall':'damier'
    },
    { // Grand Hôtel des Dunes
      'le bar':'noyer', 'la réception':'marbre', 'le salon':'grenat',
      'la salle à manger':'terrazzo', 'le hall':'grenat', 'le bureau':'noyer'
    },
    { // Théâtre du Paon
      'le foyer':'terrazzo', 'la loge':'chevrons', 'la scène':'scene',
      'le parterre':'paon', 'le hall':'terrazzo', 'la régie':'scene'
    },
    { // Serres de Belvédère
      'la serre':'herbier', 'la serre aux orchidées':'herbier',
      'le jardin d’hiver':'damier', 'le pavillon':'chevrons',
      'l’orangerie':'tomettes', 'l’atelier du jardinier':'tomettes'
    },
    { // Château de Valmont
      'la chapelle':'calcaire', 'le salon':'versailles', 'la galerie':'cabochons',
      'la tour':'ardoise', 'la salle d’armes':'ardoise', 'le cabinet':'versailles'
    }
  ]

  // Un seul échantillon continu sur le plan. Les motifs de petite taille
  // se répètent sur une largeur constante, même sur les grilles de huit.
  const largeur = {grenat:3.75, paon:3.75, versailles:4.5}
  const cache = new WeakMap()
  function matieres(g) {
    if (!cache.has(g.map)) {
      const noms = PleinAir.noms(g, Enquete.places).slice(1)
      cache.set(g.map, noms.map(nom => lieux[g.place]?.[nom.replaceAll("'", "’")]))
    }
    return cache.get(g.map)
  }

  const dessiner = Plan.cell
  Plan.cell = function(g, x, ...suite) {
    const rendu = dessiner.call(this, g, x, ...suite)
    const fond = /<span class="planks floor\d+[^"]*"/
    if (!fond.test(rendu.art)) return rendu
    const {n, rooms} = g.map
    const sol = matieres(g)[rooms[x]]
    if (!sol) return rendu
    const l = largeur[sol]
    let position = ''
    if (l) {
      const debut = sol === 'versailles' ? 0.18 : 0.38
      const coord = k => (100*(k+debut)/(l-1)).toFixed(6)+'%'
      position = ' style="background-size:'+l*100+'% '+l*100+'%;background-position:'+
        coord(x%n)+' '+coord(Math.floor(x/n))+'"'
    }
    const art = rendu.art.replace(fond, '$& data-sol="'+sol+'"'+position)
    return {...rendu, art}
  }

  // La moquette fait partie du sol. Le tapis reste un objet.
  // Nommer la matière uniquement si la pièce est déjà donnée dans l'indice.
  function moquette(map, m) {
    if (m == null) return
    let matiere = cache.get(map)?.[m]
    if (!matiere && map.noms) {
      // La lettre peut être écrite avant le premier affichage du plan.
      const id = Enquete.places.findIndex(lieu => lieu[1] === map.noms[0])
      matiere = lieux[id]?.[map.noms[m]]
    }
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
