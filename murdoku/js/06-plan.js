/* Le fond est indépendant des règles. Un meuble long ne possède qu'une seule
   emprise. Le dessin et les indices consultent les mêmes cases de map. */
const embeddedArt={

  ...Personnages.portraits,
  "malle.webp": "images/mobilier/malle.webp",
  "coiffeuse.webp": "images/mobilier/coiffeuse.webp",
  "brouette.webp": "images/mobilier/brouette.webp",
  "armure.webp": "images/mobilier/armure.webp",
  "divan.webp": "images/mobilier/divan.webp",
  "buissons.webp": "images/jardins/buissons.webp",
  "lavandes.webp": "images/jardins/lavandes.webp",
  "hortensias.webp": "images/jardins/hortensias.webp",
  "tulipes.webp": "images/jardins/tulipes.webp",
  "cadran.webp": "images/jardins/cadran.webp",
  "erable.webp": "images/jardins/erable.webp",
  "etabli.webp": "images/jardins/etabli.webp",
  "fleurs.webp": "images/jardins/fleurs.webp",
  "fontaine.webp": "images/jardins/fontaine.webp",
  "gazon.webp": "images/jardins/gazon.webp",
  "iris.webp": "images/jardins/iris.webp",
  "magnolia.webp": "images/jardins/magnolia.webp",
  "pommier.webp": "images/jardins/pommier.webp",
  "roses.webp": "images/jardins/roses.webp",
  
  "rug0.webp": "images/mobilier/tapis-0.webp",
  "arrivee2.webp": "images/lieux/arrivee-theatre.webp",
  "chair.webp": "images/mobilier/fauteuil.webp",
  "books.webp": "images/mobilier/bibliotheque.webp",
  "roast.webp": "images/table/roti.webp",
  "lieu1.webp": "images/lieux/vignette-hotel.webp",
  "fruit.webp": "images/table/fruits.webp",
  "piano.webp": "images/mobilier/piano.webp",
  "manoir.webp": "images/lieux/vignette-manoir.webp",
  "teaChest.webp": "images/mobilier/commode-the.webp",
  "setting1.webp": "images/table/couvert-vert.webp",
  "letters.webp": "images/table/courrier.webp",
  "arrivee4.webp": "images/lieux/arrivee-chateau.webp",
  "arrivee3.webp": "images/lieux/arrivee-serres.webp",
  "arrivee0.webp": "images/lieux/arrivee-manoir.webp",
  "lieu4.webp": "images/lieux/vignette-chateau.webp",
  "armchair.webp": "images/mobilier/fauteuil-club.webp",
  "tea.webp": "images/mobilier/table-the.webp",
  "arrivee1.webp": "images/lieux/arrivee-hotel.webp",
  "inspecteur.webp": "images/portraits/inspecteur.webp",
  "tray.webp": "images/table/plateau.webp",
  "disc.webp": "images/mobilier/tourne-disque.webp",
  "lieu2.webp": "images/lieux/vignette-theatre.webp",
  "lieu3.webp": "images/lieux/vignette-serres.webp",
  "wardrobe.webp": "images/mobilier/armoire.webp",
  "plant.webp": "images/mobilier/plante.webp",
  "setting2.webp": "images/table/couvert-rouge.webp",
  "fern.webp": "images/mobilier/fougere.webp",
  "clock.webp": "images/mobilier/reveil.webp",
};
const media=path=>embeddedArt[path]
const Plan=(()=>{
 const pic=(name,cls='')=>Secours.image(name,media(name+'.webp'),cls)
 const floors=[
  [0,1,2,3,4,5],[0,3,4,1,2,5],[1,3,0,4,5,2],[2,0,3,1,5,4],[1,0,3,2,4,5]
 ]
 function span(cells,content){
  const count=cells.length,vertical=cells[1]!==cells[0]+1
  // La première case porte la bande, tournée autour de son centre.
  return '<span class="strip" style="--cells:'+count+';--angle:'+(vertical?90:0)+'deg">'+content+'</span>'
 }
 // Limites mesurées sur les originaux. Répéter uniquement les étoffes ou
 // les reliures. Les portes, le fronton et le livre ouvert restent entiers.
 const coupes={
  wardrobe:[288,[[0,104],[58,104],[58,232],[189,232],[189,288]]],
  books:[257,[[0,138],[138,222],[138,222],[138,257]]]
 }
 function meubleLong(t,inverse=false){
  const [largeur,parties]=coupes[t]
  const total=parties.reduce((x,[a,b])=>x+b-a,0)
  const source=pic(t)
  const morceaux=parties.map(([a,b])=>{
   const style='width:'+100*(b-a)/total+'%;--largeur:'+100*largeur/(b-a)+'%;--decalage:'+(-100*a/(b-a))+'%'
   return '<span style="'+style+'">'+source+'</span>'
  })
  return '<span class="grandeArmoire'+(inverse?' retourne':'')+'">'+morceaux.join('')+'</span>'
 }
 function table(cells,seed){
  const props=[
   ['setting1','roast','setting2','fruit'],
   ['tray','fruit','setting1','setting2'],
   ['letters','tray','fruit','setting1']
  ][seed%3]
  const set=cells.map((_,j)=>'<span class="placeSetting">'+pic(props[j])+'</span>').join('')
  return span(cells,'<span class="banquet">'+set+'</span>')
 }
 function carpet(cells,variant){
  // Les bordures restent fixes. Seul le motif central se répète.
  const ends=['first',...cells.slice(2).map(()=>'middle'),'last']
  return span(cells,'<span class="runner textile'+variant+'">'+ends.map(side=>'<span class="'+side+'"></span>').join('')+'</span>')
 }
 function floorDetail(x,walls,edges,seed){
  const side=walls[(seed>>>8)%walls.length]
  let html=''
  if(edges.length&&seed%3===0){
   const angle=edges[0]*90
   html+='<span class="edge window" style="--turn:'+angle+'deg"></span>'
  }else if(walls.length&&seed%3!==0){
   html+='<span class="edge painting" style="--turn:'+side*90+'deg"></span>'
  }
  if(seed%4!==0){
   const scratch=seed%2===0?'M7 17l5 8-2 5 5 3 2 6m-7-9-5 3':'M7 28l15-12M13 26l12-10M11 20l5-4'
   html+='<svg aria-hidden="true" class="patina" style="transform:rotate('+(90*((seed>>>5)%4))+'deg)" viewBox="0 0 100 100"><path d="'+scratch+'" fill="none" stroke="#351f11" stroke-width=".92"/><circle cx="18" cy="21" r="1.1"/><circle cx="23" cy="29" r=".65"/></svg>'
  }
  return html
 }
 // La mise en valeur dépend uniquement des faits imprimés dans la lettre.
 // En particulier, un indice négatif conserve tous les exemplaires à comparer.
 function references(g){
  const kinds=new Set()
  for(const list of g.clues)for(const clue of list){
   if(clue.t)kinds.add(clue.t)
   if(clue.k==='bare'){kinds.add('divan');kinds.add('rug');kinds.add('path');kinds.add('chair')}
  }
  return kinds
 }
 function botanique(g,x){
  const t=g.map.tiles[x]
  if(t==='tree'){
   if(g.map.types[g.map.rooms[x]]==='verger')return 'pommier'
   return ['erable','magnolia','pommier'][(g.seed+g.map.tiles.slice(0,x).filter(v=>v===t).length)%3]
  }
  return {dial:'cadran',fountain:'fontaine',bench:'etabli'}[t]
 }
 function cell(g,x,keys=references(g)){
  const {n,rooms,tiles,rugs,table:area}=g.map,m=rooms[x],t=tiles[x],col=x%n,row=Math.floor(x/n)
  const adj=[x-n,col===n-1?-1:x+1,x+n,col===0?-1:x-1],sides=[0,1,2,3]
  const walls=sides.filter(j=>rooms[adj[j]]!==m),outer=walls.filter(j=>rooms[adj[j]]==null)
  const seed=(Math.imul(x+41,2654435761)^(g.seed+Math.imul(x,131071)))>>>0
  let art=''
  const meuble=g.map.objets?.find(o=>o.type===t&&o.cases.includes(x))
  if(coupes[t]&&meuble?.cases.length===2){
   const a=meuble.cases
   if(x===a[0])art=span(a,meubleLong(t,meuble.dos===(a[1]===x+1?n:-1)))
  }else if(t==='divan'){
   const a=meuble?.cases||g.map.divan
   if(x===a[0]){
    const horizontal=a[1]===x+1
    const mur=(k,d)=>adjacent(k,d)!==m
    function adjacent(k,d){
     if(!horizontal&&((d===1&&k%n===n-1)||(d===-1&&k%n===0)))return null
     return rooms[k+d]
    }
    const dos=horizontal?-n:1
    const inverse=a.every(k=>mur(k,-dos))&&!a.every(k=>mur(k,dos))
    art=span(a,pic('divan','coussins'+(inverse?' retourne':'')))
   }
  }else if(t==='path'){art=''}else if(t==='rug'){
   const k=rugs.findIndex(a=>a[0]===x)
   if(k!==-1)art=carpet(rugs[k],k%2)
  }else if(t==='table'&&area){
   if(area[0]===x)art=table(area,g.seed)
  }else if(t){
   const variations={plant:'fern',chair:'armchair'}
   const alt=tiles.slice(0,x).filter(k=>k===t).length%2
   const asset=botanique(g,x)||(t==='table'?'tea':(alt&&variations[t])||t)
   const wall=walls.length?walls[0]:0
   const face=wall*90
   // Adosser le meuble au mur en privilégiant une case libre devant lui.
   const dos=walls.find(d=>{
    const y=adj[(d+2)%4]
    return rooms[y]===m&&Enquete.free(tiles[y])
   })??walls.find(d=>rooms[adj[(d+2)%4]]===m)??wall
   const angle={malle:dos*90,coiffeuse:dos*90,brouette:dos*90+(seed%13)-6,armure:dos*90,bench:face,tree:seed%360,dial:0,fountain:0,plant:seed%360,chair:face+((seed%11)-5),piano:face,wardrobe:meuble?.dos!=null?[-n,1,n,-1].indexOf(meuble.dos)*90:face,books:face,teaChest:face,disc:face,clock:face,table:0}[t]
   art='<span class="object" style="--turn:'+angle+'deg">'+
    pic(asset,'furn')+
    (t==='disc'
      ? '<span class="recordLayer">'+
        pic(asset,'rotatingRecord')+
        '</span>'
      : '')+
    '</span>'
   if(t==='disc')art+='<span class="hint">♫</span>'
  }else art=floorDetail(x,walls,outer,seed)
  const borders=sides.map(j=>walls.includes(j)&&!outer.includes(j)?'var(--wall)':'0').join(' ')
  const shades=walls.map(j=>'linear-gradient('+[180,270,0,90][j]+'deg, #26130985, #54311424 11%, transparent 25%)')
  return {
   style:(t&&!keys.has(t)?'--decor-opacity:.86;':'')+'--walls:'+borders+';--shade:'+(shades.join(',')||'none')+';--px:'+col*100/(n-1)+'%;--py:'+row*100/(n-1)+'%',
   art:'<span class="planks floor'+floors[g.place][m]+'"></span>'+art
  }
 }
 function sample(g,kind){
  if(coupes[kind]&&g.map.objets?.some(o=>o.type===kind&&o.cases.length===2)){
   const simple=g.map.objets.some(o=>o.type===kind&&o.cases.length===1)
   return '<span class="formatsArmoire">'+(simple?pic(kind):'')+meubleLong(kind)+'</span>'
  }
  if(kind==='divan')return pic('divan','exemple-divan')
  if(['tree','bench','fountain','dial'].includes(kind)){
   const images=new Set(g.map.tiles.flatMap((t,x)=>t===kind?[botanique(g,x)]:[]))
   return '<span class="pa-exemples">'+[...images].map(i=>pic(i)).join('')+'</span>'
  }
  if(kind==='table'&&g.map.table){
   const count=g.map.table.length
   return '<span class="sample"><span style="width:'+100/count+'%">'+table(Array.from({length:count},(_,i)=>i),g.seed)+'</span></span>'
  }
  return pic(kind==='rug'?'rug0':kind==='table'?'tea':kind)
 }
 // Les deux cases de part et d'autre d'une cloison en dessinent chacune
 // la moitié. Dans un coude, le quart extérieur est dans la case diagonale.
 // Examiner chaque jonction une seule fois, depuis sa case en haut à gauche.
 const plan=PleinAir.plan({cell,references,sample})
 function avecRaccord(g,x,keys){
  const rendu=plan.cell(g,x,keys)
  const {rooms,n}=g.map
  if(g.place===3||x%n===n-1||x+n>=rooms.length)return rendu
  const a=rooms[x],b=rooms[x+1],c=rooms[x+n],d=rooms[x+n+1]
  const nord=a!==b,sud=c!==d,ouest=a!==c,est=b!==d
  // Un seul segment vertical et un seul horizontal. Ni T, ni croisement.
  if(nord===sud||ouest===est)return rendu
  // Même épaisseur CSS que les demi-murs, même à un zoom fractionnaire.
  const coin='<span aria-hidden="true" class="raccord-mur" style="position:absolute;bottom:0;right:0;width:0;height:0;transform:translate(50%,50%);border:var(--wall) solid #372219;border-radius:50%;pointer-events:none;z-index:3"></span>'
  return {...rendu,art:rendu.art+coin}
 }
 return {...plan,cell:avecRaccord}
})()
