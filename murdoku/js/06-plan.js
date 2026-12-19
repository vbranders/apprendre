/* Le fond est indépendant des règles. Un meuble long ne possède qu'une seule
   emprise. Le dessin et les indices consultent les mêmes cases de map. */
const embeddedArt={
  "16.webp": "images/portraits/16-albert.webp",
  "17.webp": "images/portraits/17-blanche.webp",
  "18.webp": "images/portraits/18-charles.webp",
  "19.webp": "images/portraits/19-diane.webp",
  "20.webp": "images/portraits/20-emile.webp",
  "21.webp": "images/portraits/21-violette.webp",
  "22.webp": "images/portraits/22-florence.webp",
  "23.webp": "images/portraits/23-georges.webp",
  "24.webp": "images/portraits/24-helene.webp",
  "25.webp": "images/portraits/25-isidore.webp",
  "26.webp": "images/portraits/26-kenza.webp",
  "27.webp": "images/portraits/27-lucien.webp",
  "28.webp": "images/portraits/28-madeleine.webp",
  "29.webp": "images/portraits/29-nicolas.webp",
  "30.webp": "images/portraits/30-odette.webp",
  "31.webp": "images/portraits/31-raymond.webp",
  "rug0.webp": "images/mobilier/tapis-0.webp",
  "arrivee2.webp": "images/lieux/arrivee-theatre.webp",
  "14.webp": "images/portraits/14-oscar.webp",
  "chair.webp": "images/mobilier/fauteuil.webp",
  "books.webp": "images/mobilier/bibliotheque.webp",
  "roast.webp": "images/table/roti.webp",
  "lieu1.webp": "images/lieux/vignette-hotel.webp",
  "fruit.webp": "images/table/fruits.webp",
  "5.webp": "images/portraits/05-victor.webp",
  "13.webp": "images/portraits/13-nora.webp",
  "piano.webp": "images/mobilier/piano.webp",
  "10.webp": "images/portraits/10-karim.webp",
  "manoir.webp": "images/lieux/vignette-manoir.webp",
  "teaChest.webp": "images/mobilier/commode-the.webp",
  "11.webp": "images/portraits/11-louise.webp",
  "setting1.webp": "images/table/couvert-vert.webp",
  "letters.webp": "images/table/courrier.webp",
  "1.webp": "images/portraits/01-basile.webp",
  "arrivee4.webp": "images/lieux/arrivee-chateau.webp",
  "arrivee3.webp": "images/lieux/arrivee-serres.webp",
  "arrivee0.webp": "images/lieux/arrivee-manoir.webp",
  "0.webp": "images/portraits/00-adele.webp",
  "lieu4.webp": "images/lieux/vignette-chateau.webp",
  "armchair.webp": "images/mobilier/fauteuil-club.webp",
  "3.webp": "images/portraits/03-daniel.webp",
  "tea.webp": "images/mobilier/table-the.webp",
  "arrivee1.webp": "images/lieux/arrivee-hotel.webp",
  "inspecteur.webp": "images/portraits/inspecteur.webp",
  "tray.webp": "images/table/plateau.webp",
  "4.webp": "images/portraits/04-elise.webp",
  "6.webp": "images/portraits/06-felix.webp",
  "disc.webp": "images/mobilier/tourne-disque.webp",
  "lieu2.webp": "images/lieux/vignette-theatre.webp",
  "lieu3.webp": "images/lieux/vignette-serres.webp",
  "9.webp": "images/portraits/09-iris.webp",
  "wardrobe.webp": "images/mobilier/armoire.webp",
  "plant.webp": "images/mobilier/plante.webp",
  "setting2.webp": "images/table/couvert-rouge.webp",
  "fern.webp": "images/mobilier/fougere.webp",
  "7.webp": "images/portraits/07-gabrielle.webp",
  "12.webp": "images/portraits/12-marcel.webp",
  "15.webp": "images/portraits/15-rose.webp",
  "8.webp": "images/portraits/08-henri.webp",
  "clock.webp": "images/mobilier/reveil.webp",
  "2.webp": "images/portraits/02-clemence.webp"
};
const media=path=>embeddedArt[path]
const Plan=(()=>{
 const pic=(name,cls='')=>'<img class="'+cls+'" src="'+media(name+'.webp')+'" alt="" draggable="false">'
 const floors=[
  [0,1,2,3,4,5],[0,3,4,1,2,5],[1,3,0,4,5,2],[2,0,3,1,5,4],[1,0,3,2,4,5]
 ]
 function span(cells,content){
  const count=cells.length,vertical=cells[1]!==cells[0]+1
  // La première case porte la bande, tournée autour de son centre.
  return '<span class="strip" style="--cells:'+count+';--angle:'+(vertical?90:0)+'deg">'+content+'</span>'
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
   if(clue.k==='bare'){kinds.add('rug');kinds.add('chair')}
  }
  return kinds
 }
 function cell(g,x,keys=references(g)){
  const {n,rooms,tiles,rugs,table:area}=g.map,m=rooms[x],t=tiles[x],col=x%n,row=Math.floor(x/n)
  const adj=[x-n,col===n-1?-1:x+1,x+n,col===0?-1:x-1],sides=[0,1,2,3]
  const walls=sides.filter(j=>rooms[adj[j]]!==m),outer=walls.filter(j=>rooms[adj[j]]==null)
  const seed=(Math.imul(x+41,2654435761)^(g.seed+Math.imul(x,131071)))>>>0
  let art=''
  if(t==='rug'){
   const k=rugs.findIndex(a=>a[0]===x)
   if(k!==-1)art=carpet(rugs[k],k%2)
  }else if(t==='table'&&area){
   if(area[0]===x)art=table(area,g.seed)
  }else if(t){
   const variations={plant:'fern',chair:'armchair'}
   const alt=tiles.slice(0,x).filter(k=>k===t).length%2
   const asset=t==='table'?'tea':(alt&&variations[t])||t
   const wall=walls.length?walls[0]:0
   const face=wall*90
   const angle={plant:seed%360,chair:face+((seed%11)-5),piano:face,wardrobe:face,books:face,teaChest:face,disc:face,clock:face,table:0}[t]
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
  if(kind==='table'&&g.map.table){
   const count=g.map.table.length
   return '<span class="sample"><span style="width:'+100/count+'%">'+table(Array.from({length:count},(_,i)=>i),g.seed)+'</span></span>'
  }
  return pic(kind==='rug'?'rug0':kind==='table'?'tea':kind)
 }
 return PleinAir.plan({cell,references,sample})
})()
