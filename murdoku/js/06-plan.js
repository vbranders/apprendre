/* Le fond est indépendant des règles. Un meuble long ne possède qu'une seule
   emprise. Le dessin et les indices consultent les mêmes cases de map. */
const embeddedArt={

  ...Personnages.portraits,
  "dinnerCorner.webp":"images/mobilier/tables/table-angle.webp",
  "dinnerSingle.webp":"images/mobilier/tables/table-solo.webp",
  "phoneRose.webp":"images/mobilier/telephones/telephone-rose.webp",
  "booksShortL.webp":"images/mobilier/bibliotheques/bibliotheque-courte-angle.webp",
  "booksShortU.webp":"images/mobilier/bibliotheques/bibliotheque-courte-alcove.webp",
  "booksLongL.webp":"images/mobilier/bibliotheques/bibliotheque-longue-angle.webp",
  "booksLongU.webp":"images/mobilier/bibliotheques/bibliotheque-longue-alcove.webp",
  "booksStepsL.webp":"images/mobilier/bibliotheques/bibliotheque-escabeau-angle.webp",
  "booksStepsU.webp":"images/mobilier/bibliotheques/bibliotheque-escabeau-alcove.webp",
  "phone.webp":"images/mobilier/telephones/telephone-noir.webp",
  "dinner.webp":"images/mobilier/tables/table-dressee.webp",
  "chess.webp":"images/mobilier/table-echecs.webp",
  "booksShort.webp":"images/mobilier/bibliotheques/bibliotheque-courte.webp",
  "booksLong.webp":"images/mobilier/bibliotheques/bibliotheque-longue.webp",
  "booksSteps.webp":"images/mobilier/bibliotheques/bibliotheque-escabeau.webp",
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
  
  "rug0.webp": "images/mobilier/tapis/tapis-0.webp",
  "arrivee2.webp": "images/lieux/arrivee-theatre.webp",
  "chair.webp": "images/mobilier/fauteuils/fauteuil.webp",
  "books.webp": "images/mobilier/bibliotheques/bibliotheque.webp",
  "roast.webp": "images/mobilier/tables/roti.webp",
  "lieu1.webp": "images/lieux/vignette-hotel.webp",
  "fruit.webp": "images/mobilier/tables/fruits.webp",
  "piano.webp": "images/mobilier/piano.webp",
  "manoir.webp": "images/lieux/vignette-manoir.webp",
  "teaChest.webp": "images/mobilier/commode-the.webp",
  "setting1.webp": "images/mobilier/tables/couvert-vert.webp",
  "letters.webp": "images/mobilier/tables/courrier.webp",
  "arrivee4.webp": "images/lieux/arrivee-chateau.webp",
  "arrivee3.webp": "images/lieux/arrivee-serres.webp",
  "arrivee0.webp": "images/lieux/arrivee-manoir.webp",
  "lieu4.webp": "images/lieux/vignette-chateau.webp",
  "armchair.webp": "images/mobilier/fauteuils/fauteuil-club.webp",
  "tea.webp": "images/mobilier/tables/table-the.webp",
  "arrivee1.webp": "images/lieux/arrivee-hotel.webp",
  "inspecteur.webp": "images/portraits/inspecteur.webp",
  "tray.webp": "images/mobilier/tables/plateau.webp",
  "disc.webp": "images/mobilier/tourne-disque.webp",
  "lieu2.webp": "images/lieux/vignette-theatre.webp",
  "lieu3.webp": "images/lieux/vignette-serres.webp",
  "wardrobe.webp": "images/mobilier/armoire.webp",
  "trio.webp": "images/mobilier/plantes/trois-pots.webp",
  "plant.webp": "images/mobilier/plantes/plante.webp",
  "setting2.webp": "images/mobilier/tables/couvert-rouge.webp",
  "fern.webp": "images/mobilier/plantes/fougere.webp",
  "clock.webp": "images/mobilier/reveil.webp",
};
const media=path=>embeddedArt[path]
const Plan=(()=>{
 const pic=(name,cls='')=>{
  const src=name.includes('/')?'images/'+name+'.webp':media(name+'.webp')
  const id=name.startsWith('mobilier/')?'mobilier/'+name.split('/').pop():name
  return Secours.image(id==='trio'?'plant':id,src,cls)
 }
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
 // Ce calcul ne consulte ni la solution ni les portraits placés. Les directions
 // 0, 1, 2, 3 suivent le sens horaire depuis le nord. -1 indique une cloison.
 function voisinsPiece({n,rooms},x){
  return [x-n,x%n===n-1?-1:x+1,x+n,x%n===0?-1:x-1]
    .map(y=>y>=0&&rooms[y]===rooms[x]?y:-1)
 }
 // 0 nord, 1 est, 2 sud, 3 ouest. On choisit le devant, puis on
 // retourne l'orientation du dossier utilisée par les illustrations.
 function dosAssise(map,x){
  const v=voisinsPiece(map,x),t=map.tiles[x]
  const oppose=d=>(d+2)%4
  const cible=v.findIndex(y=>y!==-1&&map.tiles[y]===(t==='chair'?'table':'chair'))
  if(cible>=0){
   // La table est prioritaire. Un piano ne pivote pas vers le dos
   // d'un fauteuil qui sert déjà à table.
   if(t==='chair'||!voisinsPiece(map,v[cible]).some(y=>y!==-1&&['table','chess'].includes(map.tiles[y])))
    return oppose(cible)
  }
  if(t==='chair'){
   const jeu=v.findIndex(y=>y!==-1&&map.tiles[y]==='chess')
   if(jeu>=0)return oppose(jeu)
   const piano=v.findIndex(y=>y!==-1&&map.tiles[y]==='piano')
   if(piano>=0)return oppose(piano)
  }
  // Sinon, regarder de préférence vers une case libre, avec le dos
  // au mur. À égalité, préférer le côté qui ouvre le plus la vue.
  let meilleur=0,note=-Infinity
  for(let d=0;d<4;d++){
   const y=v[d]
   if(y===-1)continue
   const libre=Enquete.free(map.tiles[y])
   const mur=v[oppose(d)]===-1
   let vue=0
   for(let z=y;z!==-1&&Enquete.free(map.tiles[z]);z=voisinsPiece(map,z)[d])vue++
   const score=(libre?30:0)+(mur?12:0)+vue
   if(score>note){note=score;meilleur=oppose(d)}
  }
  return meilleur
 }
 function dresser(map,meuble){
  const x=meuble.cases[0],voisins=voisinsPiece(map,x)
  const accessibles=voisins.map(y=>y!==-1&&Enquete.free(map.tiles[y]))
  // Un fauteuil club de travers ou un divan reste jouable. Un couvert
  // exige cependant de la place au sol ou un fauteuil face à la table.
  const places=voisins.map((y,i)=>{
   if(!accessibles[i]||map.tiles[y]==='divan')return false
   if(map.tiles[y]!=='chair')return true
   return dosAssise(map,y)===i
  })
  // Si deux services sont possibles, choisir celui qui inclut
  // le fauteuil. Conserver la préférence pour le face-à-face à égalité.
  const siege=voisins.findIndex(y=>y!==-1&&map.tiles[y]==='chair')
  const axes=meuble.angle===90?[1,0]:[0,1]
  const choix=[]
  function proposer(id,d,a,b){
   if(places[a]&&places[b])choix.push({id,angle:d*90,avecSiege:a===siege||b===siege})
  }
  for(const d of axes)proposer('dinner',d,d,d+2)
  for(let d=0;d<4;d++)proposer('dinnerCorner',d,(d+1)%4,(d+2)%4)
  if(choix.length)return choix.find(c=>c.avecSiege)||choix[0]
  const seul=places[siege]?siege:places.includes(true)?places.indexOf(true):accessibles.indexOf(true)
  return {id:'dinnerSingle',angle:seul<0?0:((seul+2)%4)*90}
 }

 function rayonnage({map,seed},o){
  const n=map.n,arriere=[-n,1,n,-1].indexOf(o.dos)
  const bord=d=>o.cases.some(x=>voisinsPiece(map,x)[d]===-1)
  const gauche=bord((arriere+3)%4),droite=bord((arriere+1)%4)
  const base=o.cases.length===1?'booksShort':o.escabeau?'booksSteps':'booksLong'
  if(!gauche&&!droite)return {id:base}
  // Tirage propre à ce meuble. Le plan et la légende retrouvent le même
  // dessin après une reprise, sans consommer de tirage de l’enquête.
  const r=Enquete.rng(Math.imul(seed,0x9e3779b1)^Math.imul(o.cases[0]+1,0x85ebca6b))
  const {retourSimple,retourDouble}=Mobilier.variantes
  const tirage=100*r()
  if(tirage<retourSimple)return {id:base+'L',miroir:droite&&(!gauche||r()<.5)}
  if(gauche&&droite&&tirage<retourSimple+retourDouble)return {id:base+'U'}
  return {id:base}
 }
 // La bordure extérieure est hors de la grille. Une cloison occupe la
 // largeur --wall dans la case. Garder du jeu seulement aux bouts libres.
 // Le calcul se fait dans le sens de la bande, avant la symétrie du dessin.
 function appuisBibliotheque({n,rooms},{cases,dos},angle){
  const debut=cases[0],fin=cases[cases.length-1],pas=[1,n,-1,-n][angle/90]
  function retrait(x,d){
   if((d===1&&x%n===n-1)||(d===-1&&x%n===0)||rooms[x+d]==null)return '0px'
   return rooms[x+d]===rooms[x]?'calc(var(--bout-libre) / '+cases.length+')':'var(--wall)'
  }
  return '--appui:'+retrait(debut,dos)+';--debut:'+retrait(debut,-pas)+';--fin:'+retrait(fin,pas)+';'
 }
 const accessoires=new WeakMap()
 function telephone(g){
  if(accessoires.has(g))return accessoires.get(g)
  // Tirage visuel reproductible. Respecter les récits qui citent le calepin.
  const rose=((Math.imul(g.seed,2654435761)>>>0)%100)<35
  const papier=g.prologue||rose&&g.actors&&Recits.story(g).paras.some(t=>/calepin|crayon/i.test(t))
  const id=rose&&!papier?'phoneRose':'phone'
  accessoires.set(g,id)
  return id
 }
 function angleTelephone(map,x,dos){
  const {n,rooms,tiles}=map,v=voisinsPiece(map,x)
  let dx=0,dy=0
  rooms.forEach((m,y)=>{
   if(m===rooms[x]){dx+=y%n-x%n;dy+=Math.floor(y/n)-Math.floor(x/n)}
  })
  const murs=[0,1,2,3].filter(d=>v[d]===-1)
  const choix=murs.length?murs:[0,1,2,3]
  const score=d=>{
   const face=v[(d+2)%4]
   const libre=face!==-1&&Enquete.free(tiles[face])
   return (libre?3:face!==-1?1:0)+[dy,-dx,-dy,dx][d]/(1+Math.hypot(dx,dy))+
     ([-n,1,n,-1][d]===dos ? .001 : 0)
  }
  return choix.reduce((a,b)=>score(b)>score(a)?b:a)*90
 }
 // La rotation s'effectue autour de la première case. Retourner ensuite
 // le dessin entier si le mur se trouve en bas ou à gauche de la bande.
 function nouveauMeuble(asset,angle=0,double=false,inverse=false,miroir=false){
  return '<span class="strip" style="--cells:'+(double?2:1)+';--angle:'+angle+'deg">'+
   pic(asset,'gravure '+asset+(inverse?' inverse':'')+(miroir?' miroir':''))+'</span>'
 }
 // Un tirage décoratif stable par case, séparé du solveur et des témoignages.
 function tirageDecor(g,x){
  return Enquete.rng(Math.imul(g.seed^0x61722d31,0x9e3779b1)^Math.imul(x+1,0x85ebca6b))()
 }
 // Les miniatures gardent leur identifiant, indépendamment du dossier de l’image.
 const dossiersLieu={bureauMinistre:'bureaux',comptoir:'comptoirs',coffre:'coffres',chariot:'chariots'}
 function gravureLieu(g,o){
  const liste=Mobilier.objets[o.type]?.dessins?.[o.cases.length]
  if(liste){
   const nom=liste[Math.floor(tirageDecor(g,o.cases[0])*liste.length)]
   const dossier=dossiersLieu[o.type]
   return 'mobilier/'+(dossier?dossier+'/':'')+nom
  }
 }
 function meubleDeLieu(g,o,id,walls){
  const {cases,dos}=o,n=g.map.n
  const vertical=cases[1]===cases[0]+n
  const inverse=cases.length>1&&dos===(vertical?-1:n)
  const angle=cases.length>1?(vertical?90:0):90*(dos?[-n,1,n,-1].indexOf(dos):(walls[0]??0))
  const cls='gravure meubleLieu'+(inverse?' inverse':'')
  return '<span class="strip" style="--cells:'+cases.length+';--angle:'+angle+'deg">'+pic(id,cls)+'</span>'
 }
 // Une case de pots reste un seul obstacle, même si le dessin en montre trois.
 const plantesParPlan=new WeakMap()
 function plantes(g){
  if(plantesParPlan.has(g.map))return plantesParPlan.get(g.map)
  const {tiles,rooms,types,exterieur}=g.map
  const pots=new Map()
  const {jardins,trioJardin}=Mobilier.variantes
  const seuil=Math.max(0,Math.min(100,trioJardin))
  let rang=(g.seed>>>9)%3
  tiles.forEach((t,x)=>{
   const m=rooms[x]
   if(t!=='plant'||m===exterieur?.m)return
   const serie=jardins[types?.[m]]
   if(serie){
    const u=100*tirageDecor(g,x)
    const variante=u<seuil?'trio':u<(100+seuil)/2?'1':'2'
    pots.set(x,'jardins/'+serie+'-'+variante)
    if(types[m]==='hiver')rang++ // préserver l’alternance des autres pièces
    return
   }
   if(types&&!['serre','orchidees','orangerie','pavillon','atelier'].includes(types[m]))return
   pots.set(x,['plant','fern','trio'][rang++%3])
  })
  plantesParPlan.set(g.map,pots)
  return pots
 }
 function cell(g,x,keys=references(g)){
  const {n,rooms,tiles,rugs}=g.map,m=rooms[x],t=tiles[x],col=x%n,row=Math.floor(x/n)
  const adj=[x-n,col===n-1?-1:x+1,x+n,col===0?-1:x-1],sides=[0,1,2,3]
  const walls=sides.filter(j=>rooms[adj[j]]!==m),outer=walls.filter(j=>rooms[adj[j]]==null)
  const seed=(Math.imul(x+41,2654435761)^(g.seed+Math.imul(x,131071)))>>>0
  let art='',appuis=''
  const meuble=g.map.objets?.find(o=>o.type===t&&o.cases.includes(x))
  if(t==='table'){
   const plateau=meuble?.style?meuble:Mobilier.tables(g.map).find(o=>o.cases.includes(x))
   if(!plateau)art='<span class="object">'+pic('tea','furn')+'</span>'
   else if(plateau.cases[0]===x){
    if(plateau.style==='banquet')art=table(plateau.cases,plateau.service??g.seed)
    else{
     const {id,angle}=dresser(g.map,plateau)
     art=nouveauMeuble(id,angle)
    }
   }
  }else if(t==='chess'){
   art=nouveauMeuble('chess')
  }else if(meuble&&Mobilier.objets[t]?.dessins){
   if(x===meuble.cases[0])art=meubleDeLieu(g,meuble,gravureLieu(g,meuble),walls)
  }else if(t==='phone'){
   art=nouveauMeuble(telephone(g),angleTelephone(g.map,x,meuble?.dos))
  }else if(t==='books'&&meuble?.dos){
   const {cases,dos}=meuble
   if(x===cases[0]){
    const double=cases.length===2,vertical=cases[1]===x+n
    const angle=double?(vertical?90:0):[-n,1,n,-1].indexOf(dos)*90
    const {id,miroir}=rayonnage(g,meuble)
    appuis=appuisBibliotheque(g.map,meuble,angle)
    art=nouveauMeuble(id,angle,double,double&&dos===(vertical?-1:n),miroir)
   }
  }else if(coupes[t]&&meuble?.cases.length===2){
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
  }else if(t){
   const variations={plant:'fern',chair:'armchair'}
   const alt=tiles.slice(0,x).filter(k=>k===t).length%2
   const asset=(t==='plant'&&plantes(g).get(x))||botanique(g,x)||((alt&&variations[t])||t)
   const wall=walls.length?walls[0]:0
   const face=wall*90
   // Adosser le meuble au mur en privilégiant une case libre devant lui.
   const dos=walls.find(d=>{
    const y=adj[(d+2)%4]
    return rooms[y]===m&&Enquete.free(tiles[y])
   })??walls.find(d=>rooms[adj[(d+2)%4]]===m)??wall
   const assise=(t==='chair'||t==='piano')?dosAssise(g.map,x)*90:0
   const angle={malle:dos*90,coiffeuse:dos*90,brouette:dos*90+(seed%13)-6,armure:dos*90,bench:face,tree:seed%360,dial:0,fountain:0,plant:asset==='trio'||asset.startsWith('jardins/')?90*(seed%4):seed%360,chair:assise+((seed%11)-5),piano:assise,wardrobe:meuble?.dos!=null?[-n,1,n,-1].indexOf(meuble.dos)*90:face,books:face,teaChest:face,disc:face,clock:face,table:0}[t]
   art='<span class="object" style="--turn:'+angle+'deg">'+
    pic(asset,asset==='trio'||asset.endsWith('-trio')?'furn trio':'furn')+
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
   style:appuis+(t&&!keys.has(t)?'--decor-opacity:.86;':'')+'--walls:'+borders+';--shade:'+(shades.join(',')||'none')+';--px:'+col*100/(n-1)+'%;--py:'+row*100/(n-1)+'%',
   art:'<span class="planks floor'+floors[g.place][m]+'"></span>'+art
  }
 }
 function sample(g,kind){
  if(Mobilier.objets[kind]?.dessins){
   const o=g.map.objets.find(o=>o.type===kind)
   if(o)return pic(gravureLieu(g,o),'exempleLieu')
  }
  if(kind==='plant'){
   const ids=[...new Set(plantes(g).values())]
   if(ids.length===1)return pic(ids[0])
   if(ids.length)return '<span class="pa-exemples pots">'+ids.map(id=>pic(id)).join('')+'</span>'
  }
  if(kind==='table'){
   const modeles=new Map()
   for(const o of Mobilier.tables(g.map)){
    if(o.style!=='banquet'){
     const {id}=dresser(g.map,o)
     modeles.set(id,pic(id,'exempleMobilier'))
    }else{
     const count=o.cases.length
     const m=g.map.rooms[o.cases[0]]
     const dehors=o.dehors??(g.map.exterieur?.m===m||g.map.chemins?.some(a=>g.map.rooms[a[0]]===m))
     let bande=table(Array.from({length:count},(_,i)=>i),o.service??g.seed)
     if(dehors)bande=bande.replace('class="banquet"','class="banquet pa-table"')
     modeles.set('longue'+count,'<span class="sample" style="height:'+Math.min(52,108/count)+'px"><span style="width:'+100/count+'%">'+bande+'</span></span>')
    }
   }
   if(modeles.size)return [...modeles.values()].join('')
  }
  if(kind==='chess')return pic('chess','exempleMobilier')
  if(kind==='phone')return pic(telephone(g),'exempleMobilier')
  if(kind==='books'){
   const modeles=new Set(g.map.objets?.filter(o=>o.type==='books'&&o.dos).map(o=>rayonnage(g,o).id))
   if(modeles.size)return '<span class="exemplesLivres">'+[...modeles].map(id=>pic(id,id)).join('')+'</span>'
  }
  if(coupes[kind]&&g.map.objets?.some(o=>o.type===kind&&o.cases.length===2)){
   const simple=g.map.objets.some(o=>o.type===kind&&o.cases.length===1)
   return '<span class="formatsArmoire">'+(simple?pic(kind):'')+meubleLong(kind)+'</span>'
  }
  if(kind==='divan')return pic('divan','exemple-divan')
  if(['tree','bench','fountain','dial'].includes(kind)){
   const images=new Set(g.map.tiles.flatMap((t,x)=>t===kind?[botanique(g,x)]:[]))
   return '<span class="pa-exemples">'+[...images].map(i=>pic(i)).join('')+'</span>'
  }
  return pic(kind==='rug'?'rug0':kind==='table'?'tea':kind)
 }
 // Les deux cases de part et d'autre d'une cloison en dessinent chacune
 // la moitié. Dans un coude, le quart extérieur est dans la case diagonale.
 // Examiner chaque jonction une seule fois, depuis sa case en haut à gauche.
 const plan=PleinAir.plan({cell,references,sample})
 function avecRaccord(g,x,keys){
  let rendu=plan.cell(g,x,keys)
  // Les sièges de jardin, de cour et de balcon reçoivent une autre
  // illustration après le premier dessin. Aligner cette version aussi.
  if(g.map.tiles[x]==='chair'&&rendu.art.includes('object pa-mobilier')){
   const angle=90*dosAssise(g.map,x)
   const art=rendu.art.replace(/class="object pa-mobilier" style="--turn:-?[0-9.]+deg"/,
    'class="object pa-mobilier" style="--turn:'+angle+'deg"')
   rendu={...rendu,art}
  }
  // Les façades remplacent parfois une fenêtre du pourtour. Ajouter le
  // reflet seulement après cette sélection, sous les meubles et les marques.
  if(rendu.art.includes('class="edge window')){
   const art=rendu.art.replace(/<span class="edge window(?: pa-vitre)?" style="(--turn:[^"]+)"><\/span>/,
    '<span aria-hidden="true" class="edge jour-vitre" style="$1"></span>$&')
   rendu={...rendu,art}
  }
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
