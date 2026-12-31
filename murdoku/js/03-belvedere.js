/* Les serres de Belvédère. Charger après 03-exterieurs.js et avant 05-recits.js.
   Ce module décore le plan existant. Il n'examine ni la solution ni les portraits. */
;(()=>{
  'use strict'
  // Réglage commun aux jardins, au kiosque, aux cours et aux balcons.
  // Intensité en pourcentage, de 0 (invisible) à 100 (contraste maximal).
  const QUADRILLAGE_EXTERIEUR = 15

  const original={...PleinAir}
  const cache=new WeakMap()
  const noms={
    serre:'la serre', orangerie:'l’orangerie', pavillon:'le pavillon', kiosque:'le kiosque',
    ete:'le jardin d’été', tropical:'le jardin tropical', roses:'la roseraie',
    atelier:'l’atelier du jardinier',orchidees:'la serre aux orchidées',hiver:'le jardin d’hiver',
    francais:'le jardin français',simples:'le jardin des simples',iris:'le jardin d’iris', verger:'le verger'
  }
  const styles={
    simples:{siege:'osier',pot:'geranium',fleur:'#e6d9af'},
    francais:{siege:'fer',pot:'laurier',fleur:'#dfb98e'},
    ete:{siege:'osier',pot:'citron',tapis:'jonc',fleur:'#ffe093'},
    tropical:{siege:'fer',pot:'laurier',tapis:'tresse',fleur:'#f5a859'},
    roses:{siege:'rayures',pot:'geranium',tapis:'jonc',fleur:'#e47780'},
    iris:{siege:'fer',pot:'hortensia',tapis:'tresse',fleur:'#ae9dda'},
    verger:{siege:'osier',pot:'laurier',tapis:'jonc',fleur:'#fff7db'},
    kiosque:{siege:'rayures',pot:'geranium',tapis:'tresse',fleur:'#f9d595'}
  }
  const serre=g=>g.place===3
  const ferme=t=>['serre','orangerie','pavillon','atelier','orchidees','hiver'].includes(t)
  const jardin=t=>t!=null&&!ferme(t)&&t!=='kiosque'
  const index=(x,d,n)=>[x<n?-1:x-n,x%n===n-1?-1:x+1,x>=n*(n-1)?-1:x+n,x%n===0?-1:x-1][d]
  const directions=[0,1,2,3]
  // Repère partagé par tout le domaine. Les coordonnées sont celles du plan,
  // jamais celles du cadre rectangulaire d'un jardin isolé.
  const ombres={dawn:[-132,-35],day:[-8,-32],evening:[146,-39],night:[0,0]}
  function soleil(n,heure){
    const [dx,dy]=ombres[heure],L=n*100
    if(heure==='night')return [0,L*.20,L,L*.83]
    const k=L/(2*Math.max(Math.abs(dx),Math.abs(dy)))
    return [L/2-k*dx,L/2-k*dy,L/2+k*dx,L/2+k*dy]
  }
  function cote(n,x,d){
    const u=x%n*100,v=Math.floor(x/n)*100
    const a=[[0,0],[100,0],[100,100],[0,100],[0,0]]
    return [u+a[d][0],v+a[d][1],u+a[d+1][0],v+a[d+1][1]]
  }
  // Un arbre garde sa géométrie d'une heure à l'autre. La troisième coordonnée
  // est la hauteur, dans le même repère que les façades et les haies.
  function peuplement(g,arbres,limites){
    const {n,tiles}=g.map,r=Enquete.rng(g.seed^0x59fc12)
    const bois=[]
    function arbre(u,v,rayon,haut,image=null){
      const branches=[],feuilles=[]
      const tronc=[u,v,0],fourche=[u,v,haut*.37]
      branches.push([tronc,fourche,rayon*.14])
      function pousser(a,angle,longueur,etage){
        const b=[a[0]+longueur*Math.cos(angle),a[1]+longueur*Math.sin(angle),a[2]+haut*(.1+.08*r())]
        branches.push([a,b,Math.max(1.05,rayon*.085*.7**etage)])
        if(etage<3){
          pousser(b,angle-.34-r()*.56,longueur*(.6+r()*.24),etage+1)
          pousser(b,angle+.34+r()*.56,longueur*(.6+r()*.24),etage+1)
        }else{
          for(let j=0;j<10;j++){
            const l=r()*rayon*.24,t=r()*tour
            feuilles.push([b[0]+l*Math.cos(t),b[1]+l*Math.sin(t),b[2]+haut*(r()-.5)*.11,rayon*(.048+r()*.126),t])
          }
        }
      }
      const debut=r()*tour
      for(let j=0;j<8;j++)pousser(fourche,debut+j*tour/8+.2*r(),rayon*(.22+.18*r()),0)
      bois.push({u,v,rayon,haut,image,branches,feuilles})
    }
    for(const i of arbres)arbre(i%n*100+50,Math.floor(i/n)*100+50,40,.61+.13*r())
    // Les grands arbres sont réellement à l'extérieur. Les branches ne
    // dépassent que sur de l'herbe libre, loin du centre d'une case.
    for(const d of [1,3,2]){
      const rive=limites.filter(a=>a.sorte==='lisiere'&&a.d===d)
      if(!rive.length)continue
      const ordre=Enquete.shuffle(rive,r)
      const a=ordre.find(a=>!tiles[a.x])||ordre.find(a=>tiles[a.x]!=='tree')||ordre[0]
      const [x,y,u,v]=cote(n,a.x,d)
      const rayon=55+9*r(),recul=rayon-(tiles[a.x]?4:19+r()*7)
      arbre((x+u)/2+[0,1,0,-1][d]*recul,(y+v)/2+[-1,0,1,0][d]*recul,
        rayon,.92+r()*.19,d===3?'magnolia':'erable')
    }
    return bois
  }
  function ombreArbre(c,arbre,dx,dy){
    c.save()
    c.lineCap='round'
    c.fillStyle='#132437aa'
    for(const [[x,y,z],[u,v,h],e] of arbre.branches){
      filet(c,x+dx*z,y+dy*z,u+dx*h,v+dy*h,'#14223bd9',e)
    }
    for(const [x,y,z,r,a] of arbre.feuilles){
      c.beginPath();c.ellipse(x+dx*z,y+dy*z,r,r*.49,a,0,tour);c.fill()
    }
    c.restore()
  }
  // Les petites ombres du mobilier sont calculées depuis les mêmes vecteurs.
  // Les variables de l'heure sont animées sur la grille par le CSS du jeu.
  function orienterMobilier(grid){
    for(const [i,axe] of ['x','y'].entries()){
      const somme=['dawn','day','evening'].map((h,j)=>
        'var(--pa-'+['rosee','jour','soir'][j]+') * '+(ombres[h][i]*.042).toFixed(3)+'px'
      ).join(' + ')
      grid.style.setProperty('--bv-d'+axe,'calc('+somme+')')
    }
  }
  function ombreFleurs(c,lit,dx,dy){
    c.save()
    c.translate(lit.u,lit.v)
    c.translate(dx*.043,dy*.043)
    c.rotate(lit.angle)
    for(const t of lit.touffes)disque(c,t.x,t.y,t.taille*.32,'#172a1985')
    c.restore()
  }
  function projeter(c,p,heure){
    if(heure==='night')return
    const [dx,dy]=ombres[heure]
    // Un mur projette une ombre à l'opposé du soleil. Une haie est moins haute
    // et la toiture du kiosque est ajourée sur son pourtour.
    function ruban(a,hauteur,couleur,debut=0,fin=1){
      if(a.passage&&debut===0&&fin===1){
        ruban(a,hauteur,couleur,0,.28)
        ruban(a,hauteur,couleur,.72,1)
        return
      }
      const [x0,y0,u0,v0]=cote(p.n,a.x,a.d)
      const x=x0+(u0-x0)*debut,y=y0+(v0-y0)*debut
      const u=x0+(u0-x0)*fin,v=y0+(v0-y0)*fin
      c.fillStyle=couleur
      c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
      c.lineTo(u+hauteur*dx,v+hauteur*dy);c.lineTo(x+hauteur*dx,y+hauteur*dy)
      c.closePath();c.fill()
    }
    for(const arbre of p.bois)ombreArbre(c,arbre,dx,dy)
    for(const lit of p.lits)ombreFleurs(c,lit,dx,dy)
    // Les fleurs reçoivent le soleil sur leur sommet, l'ombre tombe au pied.
    c.save();c.globalCompositeOperation='destination-out'
    for(const lit of p.lits){
      c.save();c.translate(lit.u,lit.v);c.rotate(lit.angle)
      for(const t of lit.touffes)disque(c,t.x,t.y,t.taille*.33,'#000000aa')
      c.restore()
    }
    c.restore()
    for(const a of p.facade){
      if([dy,-dx,-dy,dx][a.d]>0)ruban(a,1,'#17263de8')
    }
    for(const a of p.limites){
      if(a.sorte==='rampe')continue
      ruban(a,a.sorte==='pierre' ? .13 : .25,'#142d37cd')
    }
  }
  // Tracer les rayons qui rasent chaque angle du secteur. On coupe le halo
  // au premier obstacle, y compris si le jardin fait un coude.
  function visible(c,p,a,recul){
    const {n,genre}=p,t=genre(a.x)
    const x0=a.x%n*100+50+[0,1,0,-1][a.d]*(50-recul)
    const y0=Math.floor(a.x/n)*100+50+[-1,0,1,0][a.d]*(50-recul)
    const segments=[]
    for(const x of p.cases)if(genre(x)===t)for(const d of directions){
      if(genre(index(x,d,n))!==t)segments.push(cote(n,x,d))
    }
    const angles=[]
    for(const [x,y] of segments){
      const z=Math.atan2(y-y0,x-x0)
      angles.push(z-.00001,z+.00001)
    }
    c.beginPath()
    for(const z of angles.sort((a,b)=>a-b)){
      const dx=Math.cos(z),dy=Math.sin(z)
      let r=200*n
      for(const [x,y,u,v] of segments){
        const vertical=x===u
        const l=vertical?(x-x0)/dx:(y-y0)/dy
        if(!(l>0&&l<r))continue
        const q=vertical?(y0+dy*l-y)/(v-y):(x0+dx*l-x)/(u-x)
        if(q>=0&&q<=1)r=l
      }
      c.lineTo(x0+dx*r,y0+dy*r)
    }
    c.closePath();c.clip()
  }
  function dessinerParc(g){
    if(cache.has(g))return cache.get(g)
    const {n,rooms,tiles}=g.map
    const liste=[...new Set(rooms)].sort((a,b)=>a-b)
    const hasard=Enquete.rng((g.seed^0x67452db1)>>>0)
    const bords=[],facade=[],fenetres=[],vitrages=[],lampes=[],limites=[],cases=[],sujets=[]
    const types=g.map.types||[]
    if(!g.map.types){
    if(g.map.kiosque!=null){
      // Seul le moteur peut réserver ce lieu, jamais le décor d'une pièce excentrée.
      types[g.map.kiosque]='kiosque'
    }else{
      const abris=Enquete.shuffle(liste,hasard)
      const piano=m=>rooms.some((v,i)=>v===m&&tiles[i]==='piano')
      abris.sort((a,b)=>Number(piano(b))-Number(piano(a)))
      const nb=Math.min(liste.length-2,Math.max(abris.filter(piano).length,hasard()<.27?2:1))
      for(let i=0;i<nb;i++)types[abris[i]]=['serre','orangerie','pavillon'][i]
    }
    const palette=Enquete.shuffle(Object.keys(styles).filter(jardin),hasard)
    for(const m of liste)if(!types[m])types[m]=palette.pop()
    }
    const genre=x=>types[rooms[x]]
    const paquets=new Map()
    const entre=(m,v)=>[Math.min(m,v),Math.max(m,v)].join('/')
    const separations=new Map()
    let haie=hasard()<.5
    for(let x=0;x<rooms.length;x++){
      const m=rooms[x],t=genre(x)
      if(ferme(t))continue
      bords[x]=[]
      cases.push(x)
      // Pour les jardins identifiés, conserver le même pot que le plan et la légende.
      const pot=g.map.types&&Mobilier.variantes.jardins[t]?null:styles[t].pot
      sujets[x]=({chair:styles[t].siege,plant:pot,teaChest:'service',rug:styles[t].tapis,table:'table'})[tiles[x]]
      for(const d of directions){
        const y=index(x,d,n)
        if(rooms[y]===m)continue
        const voisin=genre(y),a={x,y,d}
        if(y<0)bords[x].push(d)
        if(y>=0&&ferme(voisin)&&jardin(t))facade.push(a)
        if(jardin(t)){
          if(!paquets.has(m))paquets.set(m,[])
          paquets.get(m).push(a)
        }
        // Un trait unique, dessiné à cheval sur les deux cases.
        if(y>=0&&(ferme(voisin)||y<x))continue
        let sorte
        if(t==='kiosque'||voisin==='kiosque')sorte='rampe'
        else if(y<0)sorte='lisiere'
        else{
          const cle=entre(m,rooms[y])
          if(!separations.has(cle)){
            separations.set(cle,haie?'haie':'pierre')
            haie=!haie
          }
          sorte=separations.get(cle)
        }
        limites.push({...a,sorte})
      }
    }

    function choisir(items,evaluer){
      let retenu,max=-Infinity
      for(const a of items){
        const note=evaluer(a)+hasard()*.65
        if(note>max){max=note;retenu=a}
      }
      return retenu
    }
    // Une fenêtre peut éclairer un jardin seulement depuis une pièce fermée.
    for(const liste of paquets.values()){
      const vitre=choisir(liste.filter(a=>a.y>=0&&ferme(genre(a.y))&&fenetres[a.y]===undefined&&(!tiles[a.x]||tiles[a.x]==='rug')),
        a=>(tiles[a.y]?0:3)+(tiles[a.x]?0:2)+(a.d===0?0:1))
      if(vitre){
        vitrages.push(vitre)
        fenetres[vitre.y]=(vitre.d+2)%4
      }
    }
    // Une ouverture par frontière, en privilégiant deux cases libres.
    for(const cle of separations.keys()){
      const libre=x=>!tiles[x]||tiles[x]==='rug'
      const a=choisir(limites.filter(v=>v.y>=0&&entre(rooms[v.x],rooms[v.y])===cle&&libre(v.x)&&libre(v.y)),
        v=>Number(!tiles[v.x])+Number(!tiles[v.y]))
      if(a)a.passage=true
    }
    // Chaque réverbère se place à une intersection dégagée du jardin.
    // Les très petits secteurs utilisent à défaut le bord d'une case.
    const reverberes=[],details=[]
    for(const m of paquets.keys()){
      const coins=[]
      for(let i=1;i<n;i++)for(let j=1;j<n;j++){
        const x=i*n+j,quatre=[x-n-1,x-n,x-1,x]
        if(quatre.every(k=>rooms[k]===m)){
          // Préserver le dégagement devant les marches du 2 × 2.
          if(n===8&&g.map.kiosque!=null&&((i===4&&Math.abs(j-4)===2)||(j===4&&Math.abs(i-4)===2)))continue
          const prix=quatre.reduce((s,k)=>s+(tiles[k]==='path'||tiles[k]==='rug'||tiles[k]==='table'||tiles[k]==='chess'?2:tiles[k]?1:0),0)
          coins.push({u:j*100,v:i*100,prix})
        }
      }
      const ecart=a=>Math.min(300,...reverberes.map(b=>Math.hypot(a.u-b.u,a.v-b.v)))
      const a=choisir(coins,b=>ecart(b)/100-b.prix*.55)
      if(a)reverberes.push(a)
      else{
        const coteLibre=choisir(paquets.get(m).filter(b=>genre(b.y)!=='kiosque'&&
          !limites.some(w=>w.passage&&((w.x===b.x&&w.y===b.y)||(w.x===b.y&&w.y===b.x)))),
          b=>(tiles[b.x]?0:3)+(b.y<0?2:0)+(b.d===0?0:1))
        if(coteLibre){
          const {x,d}=coteLibre
          reverberes.push({u:x%n*100+50+[0,33,0,-33][d],v:Math.floor(x/n)*100+50+[-33,0,33,0][d]})
        }
      }
      const coin=choisir(coins.filter(b=>b.prix<4&&ecart(b)>120),b=>-b.prix)
      if(coin&&details.length<3)details.push({...coin,mode:((g.seed>>>0)+details.length+2)%3})
    }
    const kiosque=g.map.kiosque!=null
    // Kiosque compact · relire l'emprise du plan, y compris dans une ancienne enquête.
    const surface=kiosque?rooms.filter(z=>z===g.map.kiosque).length:0
    const croix=n===7&&surface===5
    const rayonKiosque=croix?130:surface===4?100:n*50-200
    // Les marches font face aux espaces dégagés. Ne pas couper une haie en deux.
    const acces=[]
    if(kiosque){
      const a=Math.floor((n-1)/2),b=Math.floor(n/2)
      const voies=directions.map(d=>{
        const bord=surface===4?n/2-2:1
        const fin=n-1-bord
        const entree=[a,b].map(i=>[bord*n+i,i*n+fin,fin*n+i,i*n+bord][d])
        const dessus=entree.map(x=>tiles[x+[n,-1,-n,1][d]])
        const score=entree.reduce((s,x)=>s+(!tiles[x]?4:tiles[x]==='rug'?2:0),0)
          -dessus.reduce((s,t)=>s+(!t?0:t==='chair'?1:4),0)
        // La marche du 7 × 7 donne sur une seule case de parquet.
        if(croix&&dessus[0])return {d,score:score-30}
        return {d,score:score+(rooms[entree[0]]===rooms[entree[1]]?12:0)+(d===0?0:1)}
      })
      for(let j=0;j<2;j++){
        const voie=choisir(voies.filter(v=>!acces.includes(v.d)),v=>v.score+(v.d===(acces[0]+2)%4?4:0))
        acces.push(voie.d)
      }
    }
    const arbres=cases.filter(x=>tiles[x]==='tree')
    const bois=peuplement(g,arbres,limites),lits=massifs(g,genre)
    const parc={bois,lits,arbres,soleil,projeter,visible,n,types,genre,bords,cases,facade,fenetres,vitrages,lampes,limites,sujets,kiosque,croix,rayonKiosque,acces,reverberes,details}
    cache.set(g,parc)
    return parc
  }
  function mots(g,texte){
    if(!serre(g))return original.texte(g,texte)
    if(g.map.types&&texte==='une plante')return 'une plante en pot'
    return texte
      .replaceAll('commode à thé','desserte à thé')
      .replaceAll('bibliothèque',(g.map.objets||g.map.styleTable)?'bibliothèque':'boîte à livres')
      .replaceAll('armoire','armoire à outils')
      .replaceAll('pour y suspendre un manteau','pour y ranger une cisaille')
      .replaceAll('pour y prendre une veste','pour y prendre un sécateur')
      .replaceAll('pour y chercher une écharpe','pour y chercher de la ficelle')
      .replaceAll('pour en brosser le velours','pour en retirer une feuille')
      .replaceAll('pour en examiner les coutures','pour y chercher ses lunettes')
      .replaceAll('pour y planter un tuteur','pour retirer une feuille sèche')
      .replaceAll('le jet d’eau du jardin sud','le jet d’eau des bassins au sud')
      .replaceAll('sous les verrières éclairées pour l’occasion','dans les jardins illuminés pour l’occasion')
      .replaceAll('s’attardent encore dans les serres','s’attardent encore à Belvédère')
      .replaceAll('assassinée sous les verrières','assassinée pendant les délibérations')
      .replaceAll('assassiné sous les verrières','assassiné pendant les délibérations')
      .replaceAll('dans sa pièce','dans son secteur')
      .replaceAll('la même pièce','le même secteur')
      .replaceAll('la pièce','le secteur')
  }
  PleinAir.noms=(g,lieux)=>{
    if(!serre(g))return original.noms(g,lieux)
    const p=dessinerParc(g)
    return [lieux[3][0],...p.types.map(t=>noms[t])]
  }
  PleinAir.situer=nom=>nom==='le kiosque'?'sous ':original.situer(nom)
  PleinAir.texte=mots
  PleinAir.recits=api=>{
    const standard=original.recits(api)
    return {...standard,story(g,...args){
      if(!serre(g))return standard.story(g,...args)
      const r=api.story(g,...args)
      return {...r,paras:r.paras.map(s=>mots(g,s))}
    }}
  }
  PleinAir.legende=g=>{
    if(!serre(g))return original.legende(g)
    const p=dessinerParc(g)
    const seuil=p.types.includes('kiosque')?' La rambarde délimite le kiosque, même là où sa lumière déborde.':''
    return '<p><b>Les serres de Belvédère.</b> Chaque secteur nommé compte comme une pièce. Les haies, les murets et les murs séparent les secteurs.'+seuil+' Les passages permettent de circuler, mais deux cases de secteurs différents ne sont jamais voisines pour les indices.</p><p>Un arbre occupe une case entière. Les indices sur les plantes désignent les plantes en pot. Trois pots sur une case comptent pour une seule plante. Les fleurs au sol, les branches en bordure et les lampadaires sont décoratifs. Une allée fleurie se reconnaît aux deux rangées de fleurs qui encadrent le gazon. Les passages dans les massifs font partie de l’allée. La teinte des fleurs ne change rien aux indices.</p>'
  }
  const image=id=>Secours.exterieur(id)
  const axe=(a,contenu,cls='')=>'<span aria-hidden="true" class="pa-axe bv-axe '+cls+'" style="--pa-a:'+a.d*90+'deg">'+contenu+'</span>'
  function planche(g,x,base){
    const p=dessinerParc(g),{tiles,n}=g.map,t=p.genre(x),objet=tiles[x]
    const adj=directions.map(d=>p.genre(index(x,d,n)))
    let art=base.art,style=base.style,ajouts=''
    if(ferme(t)){
      art=art.replace(/class="planks floor\d+"/,'class="planks floor'+(t==='serre'?1:3)+' bv-'+t+'"')
      if(p.fenetres[x]!=null){
        art=art.replace(/<span class="edge (?:painting|window)"[^>]*><\/span>/g,'')
          .replace(/(<span class="planks [^"]*"><\/span>)/,'$1<span class="edge window pa-vitre" style="--turn:'+90*p.fenetres[x]+'deg"></span>')
      }
      return {art,style}
    }
    const murs=adj.map(v=>ferme(v)?'var(--wall)':'0')
    style+=';--bv-limites:'+adj.map(v=>v!==t?'2px':'0').join(' ')
    const angles=adj.flatMap((v,d)=>v!==t?[d]:[])
    style+=';--walls:'+murs.join(' ')+';--shade:none'
    // Rentrer le mobilier sous les pans coupés du 7 × 7.
    const decalage=p.croix?18:6
    if(t==='kiosque')style+=';--bv-x:'+((angles.includes(3)?1:0)-(angles.includes(1)?1:0))*decalage+'%;--bv-y:'+((angles.includes(0)?1:0)-(angles.includes(2)?1:0))*decalage+'%'
    const id=p.sujets[x],angle=(angles[0]??0)*90
    if(objet==='table'&&Mobilier.tables(g.map).some(o=>o.cases[0]===x&&o.cases[1]===x+n))
      style+=';--bv-table-u:var(--bv-dy);--bv-table-v:calc(-1 * var(--bv-dx))'
    const fond='<span class="planks bv-sol bv-'+t+(jardin(t)?' pa-sol':'')+'"></span>'
    let contenu=art.replace(/^<span class="planks [^"]*"><\/span>/,'')
    if(!objet)contenu=''
    else if(objet==='path'){
      // Même en cas d'indisponibilité du canevas, les cases de l'allée se lisent.
      const groupe=g.map.chemins.find(a=>a.includes(x))
      const vertical=groupe&&Math.abs(groupe[1]-groupe[0])===n
      contenu='<span class="alleeRepli" style="--axe:'+(vertical?90:0)+'deg"></span>'
    }
    else if(objet==='table'||objet==='rug'){
      contenu=contenu.replace('class="banquet"','class="banquet pa-table"')
        .replace(/class="runner textile[01]"/,'class="runner pa-img-'+id+'"')
    }else if(id){
      const tour=objet==='plant'?(x*137+g.seed)%360:angle
      contenu='<span class="object pa-mobilier" style="--turn:'+tour+'deg">'+image(id)+'</span>'
    }
    for(const a of p.vitrages)if(a.x===x)ajouts+=axe(a,'<span class="pa-seuil"></span>')
    return {art:fond+contenu+ajouts,style}
  }
  PleinAir.plan=api=>{
    const standard=original.plan(api)
    return {...standard,
      cell(g,x,keys){return serre(g)?planche(g,x,api.cell(g,x,keys)):standard.cell(g,x,keys)},
      sample(g,kind){
        if(!serre(g))return standard.sample(g,kind)
        const p=dessinerParc(g),ids=g.map.tiles.flatMap((t,x)=>t===kind?[x]:[])
        if(kind==='path')return '<canvas class="bv-exemple-allee" aria-hidden="true"></canvas>'
        if(['tree','dial','fountain','bench'].includes(kind))return api.sample(g,kind)
        const variantes=[...new Set(ids.map(x=>p.sujets[x]).filter(Boolean))]
        const base=api.sample(g,kind)
        if(!variantes.length)return base
        if(kind==='table')return base
        const interieur=ids.some(x=>ferme(p.genre(x)))
        return '<span class="pa-exemples">'+(interieur?base:'')+variantes.map(image).join('')+'</span>'
      }
    }
  }
  // Dessin du domaine en coordonnées communes, 100 unités par case.
  function toile(n,classe){
    const c=document.createElement('canvas')
    c.width=c.height=classe==='bv-terrain'?Math.min(1400,n*208):Math.min(860,n*131)
    c.className='bv-toile '+classe
    c.setAttribute('aria-hidden','true')
    const q=c.getContext('2d')
    q.scale(c.width/(100*n),c.height/(100*n))
    return q
  }
  function orienter(c,p,a){
    c.translate(100*(a.x%p.n)+50,100*Math.floor(a.x/p.n)+50)
    c.rotate(a.d*Math.PI/2)
    c.translate(-50,-50)
  }
  function disque(c,x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function fleur(c,x,y,r,col){
    disque(c,x+.55,y+.8,r*1.14,'#2233179e')
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4
      disque(c,x+r*.57*Math.cos(a),y+r*.57*Math.sin(a),r*.57,col)
    }
    disque(c,x-.15,y-.25,r*.35,'#ffd978')
  }
  const tour=2*Math.PI
  function polygone(c,pts,fond,trait,largeur=1){
    c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
    c.closePath()
    if(fond){c.fillStyle=fond;c.fill()}
    if(trait){c.lineWidth=largeur;c.strokeStyle=trait;c.stroke()}
  }
  function filet(c,x,y,u,v,col,l=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
    c.strokeStyle=col;c.lineWidth=l;c.stroke()
  }
  function degrade(c,a,b,u,v,tons){
    const g=c.createLinearGradient(a,b,u,v)
    tons.forEach((v,i)=>g.addColorStop(i/(tons.length-1),v))
    return g
  }
  function reflet(c,x,y,r,tons){
    const g=c.createRadialGradient(x-.32*r,y-.38*r,.08*r,x,y,r)
    tons.forEach((v,i)=>g.addColorStop(i/(tons.length-1),v))
    disque(c,x,y,r,g)
  }
  const cuivre=['#ffefb5','#dba34c','#754428','#38251c']
  const fer=['#70917b','#365448','#173932','#0f2522']
  const opale=['#fffbe6','#ebe2be','#baaf8f','#535441']
  const pierre=['#eee0bd','#b8a588','#7d715a','#514834']
  // Un seul fond illustré pour tout le domaine. Les images sont aussi
  // accessibles dans le fichier autonome, sans téléchargement ni serveur.
  const planches={}
  function illustrations(){
    if(!planches.pret){
      planches.pret=Promise.all(['gazon','buissons','roses','iris','fleurs','erable','magnolia','pommier','hortensias','lavandes','tulipes'].map(id=>new Promise(fin=>{
        if(typeof Image==='undefined')return fin()
        const image=new Image()
        image.onload=()=>{planches[id]=image;fin()}
        image.onerror=()=>fin()
        image.src=media(id+'.webp')
      })))
    }
    return planches.pret
  }
  function plante(c,id,x,y,d,a=0){
    if(!planches[id])return
    c.save();c.translate(x,y);c.rotate(a)
    c.drawImage(planches[id],-d/2,-d/2,d,d)
    c.restore()
  }
  function terre(c,x,y,taille,r){
    for(let i=0;i<80;i++){
      const angle=r()*tour,l=(.56+r()*.4)*taille
      disque(c,x+l*Math.cos(angle),y+l*Math.sin(angle),1+r()*3.4,['#4437219b','#573c20bd','#855c32b8','#39361c8c'][i%4])
    }
    disque(c,x,y,taille*.88,'#533d25aa')
  }
  function sol(c,p,g){
    const L=p.n*100,r=Enquete.rng(g.seed^76118)
    c.fillStyle='#788d50';c.fillRect(0,0,L,L)
    if(planches.gazon)c.drawImage(planches.gazon,0,0,L,L)
    for(const a of [...p.limites,...p.facade]){
      if(a.sorte==='rampe')continue
      c.save();orienter(c,p,a)
      for(let j=0;j<390;j++){
        const x=r()*100,y=(r()-.5)*(a.sorte==='lisiere'?37:28)
        if(a.passage&&x>30&&x<70)continue
        disque(c,x,y,.3+r()*2.9,['#32281260','#4a371f66','#85603468','#ada06463'][j%4])
      }
      c.restore()
    }
    for(const x of p.cases){
      if(!jardin(p.genre(x)))continue
      const u=x%p.n*100,v=Math.floor(x/p.n)*100,t=g.map.tiles[x]
      if(t==='tree'){
        terre(c,u+50,v+50,43,r)
        for(let i=0;i<14;i++){
          const a=r()*tour,l=r()*9+39
          c.fillStyle=i%2?'#a18939':'#655528'
          c.beginPath();c.ellipse(u+50+l*Math.cos(a),v+50+l*Math.sin(a),2.6,1.3,a,0,tour);c.fill()
        }
      }
      if(t==='dial'||t==='fountain')terre(c,u+50,v+50,t==='dial'?34:43,r)
      if(!t&&r()<.72){
        const angles=Enquete.shuffle([[18,18],[82,18],[82,82],[18,82]],r)
        const coin=angles.find(([a,b])=>p.reverberes.every(l=>Math.hypot(l.u-u-a,l.v-v-b)>31))
        if(!coin)continue
        const [a,b]=coin
        const id=['roses','iris'].includes(p.genre(x))?p.genre(x):'fleurs'
        plante(c,id,u+a,v+b,14+10*r(),r()*tour)
        for(let i=0;i<8;i++){
          const xx=u+a+(r()-.5)*27,yy=v+b+(r()-.5)*27
          disque(c,xx,yy,.5+r()*.9,i%2?'#d8bd69':'#faf2d5')
        }
      }
    }
    for(const lit of p.lits)allee(c,lit)
    for(let i=1;i<p.n;i++)for(let j=1;j<p.n;j++){
      const x=j*100,y=i*100
      filet(c,x-4,y,x+4,y,'#2e412b8c',1.3);filet(c,x,y-4,x,y+4,'#2e412b8c',1.3)
      disque(c,x,y,1.35,'#ebdca58a')
    }
    if(p.kiosque)estrade(c,p,r)
  }
  function terrain(g,p){
    const c=toile(p.n,'bv-terrain')
    sol(c,p,g)
    if(!planches.fin)illustrations().then(()=>{planches.fin=true;sol(c,p,g)})
    return c.canvas
  }
  const varietes=['carmin','creme','hortensias','lavandes','tulipes']
  function massifs(g,genre){
    const n=g.map.n,aleatoire=Enquete.rng(g.seed^0x560b22)
    const reste=Enquete.shuffle(varietes,aleatoire)
    const preferences={roses:'carmin',iris:'hortensias',simples:'lavandes',ete:'creme',francais:'carmin',tropical:'tulipes',verger:'creme'}
    return (g.map.chemins||[]).map(cases=>{
      const x=cases[0],pas=cases[1]-x,angle=pas===1?0:pas===-1?Math.PI:pas===n?Math.PI/2:-Math.PI/2
      const type=preferences[genre(x)]
      const fleur=reste.splice(Math.max(0,reste.indexOf(type)),1)[0]||type
      const graine=(g.seed+7467*x)>>>0
      return composer({u:(x%n+.5)*100-50*Math.cos(angle),v:(Math.floor(x/n)+.5)*100-50*Math.sin(angle),
        longueur:cases.length*100,angle,fleur,graine,bords:bordures(g,cases,graine)})
    })
  }
  // Un seul flanc s'ouvre au raccord de deux cases. Sur trois cases,
  // la prochaine percée change de côté. Aucun changement de la carte.
  function bordures(g,cases,graine){
    const {n,rooms,tiles}=g.map
    const L=100*cases.length,pas=cases[1]-cases[0]
    const axe=pas===1?1:pas===n?2:pas===-1?3:0
    const libre=(x,d)=>{
      const y=index(x,d,n)
      return y>=0&&rooms[x]===rooms[y]&&!tiles[y]
    }
    const debut=libre(cases[0],(axe+2)%4)?10:30
    const fin=L-(libre(cases[cases.length-1],axe)?10:30)
    const r=Enquete.rng(graine^0x5c728639)
    // Privilégier les côtés dégagés. À égalité, le premier côté est tiré
    // une fois pour toute l'enquête, indépendamment du choix des fleurs.
    const score=premier=>{
      let s=0
      for(let i=1;i<cases.length;i++){
        const d=(axe+3+2*((premier+i-1)%2))%4
        for(const x of [cases[i-1],cases[i]])s+=Number(libre(x,d))
      }
      return s
    }
    const premier=score(0)+r()>score(1)?0:1
    const bords=[[],[]],depart=[debut,debut]
    for(let i=1;i<cases.length;i++){
      const cote=(premier+i-1)%2
      const demi=10+r()*2
      bords[cote].push([depart[cote],100*i-demi])
      depart[cote]=100*i+demi
    }
    for(let cote=0;cote<2;cote++)bords[cote].push([depart[cote],fin])
    return bords
  }
  // Les touffes se terminent en arrondi de chaque côté d'une ouverture.
  // Les ombres utilisent ces mêmes touffes, sans bande sombre dans le passage.
  function composer(lit){
    const r=Enquete.rng(lit.graine)
    const feuillage=[],boutons=[],roses=[]
    const rouge=lit.fleur==='carmin',rose=rouge||lit.fleur==='creme'
    const dense=r()<.5?1:-1
    // Une nuance par massif, toujours dans la même famille de couleurs.
    const tons=Enquete.shuffle([-1,0,1,0],Enquete.rng(lit.graine^0x70615973))
    const choix=n=>Math.floor(r()*n)
    for(const d of [-1,1]){
      const phase=r()*tour
      const ligne=x=>d*(31+2.1*Math.sin(x*.082+phase)+1.2*Math.cos(x*.17+phase))
      for(const [a,b] of lit.bords[d<0?0:1]){
        const largeur=b-a,ton=tons.pop()??0
        function ajouter(liste,x,id,taille,ecart){
          const s=Math.min(taille,largeur)
          const u=Math.min(b-s/2,Math.max(a+s/2,x))
          liste.push({x:u,y:ligne(u)+ecart,id,ton,taille:s,a:r()*tour})
        }
        for(let x=a+10;x<b-3;x+=7+r()*6)
          ajouter(feuillage,x,8+choix(4),17+8*r(),r()*5-2.5)
        const nb=Math.max(2,Math.round((largeur-16)/48)+(d===dense?1:0))
        const pas=(largeur-28)/(nb-1)
        for(let i=0;i<nb;i++){
          const x=a+14+i*pas+(r()-.5)*(i===0||i===nb-1?6:pas*.41)
          const grand=i%3!==1||r()>.6
          const id=rose?(rouge?choix(4):[4,6,7,5][choix(4)]):16+choix(6)
          ajouter(roses,x,id,(grand?29:22)+r()*5,r()*6-3)
          if(i===nb-1)continue
          const cote=r()<.5?1:-1
          const milieu=a+14+(i+.50)*pas+(r()-.5)*pas*.18
          const petit=rouge?(r()<.65?5:12):(r()<.5?13:15)
          ajouter(boutons,milieu,rose?petit:8+choix(4),21+5*r(),cote*(2+3*r()))
          if(rose&&r()<.65)ajouter(boutons,milieu+11,rouge?12:13,16+6*r(),-cote*4)
          ajouter(boutons,milieu-12,rouge?14:13,14+5*r(),-cote*(5+r()*2))
        }
      }
    }
    lit.touffes=[...feuillage,...boutons,...roses]
    return lit
  }
  // Pour les autres espèces, détacher des bouquets dans la planche d'origine.
  const bouquets=new Map()
  function bouquet(fleur,i){
    const cle=fleur+i
    if(bouquets.has(cle))return bouquets.get(cle)
    const source=planches[fleur]
    if(!source)return null
    const el=document.createElement('canvas');el.width=el.height=96
    const q=el.getContext('2d'),h=source.height
    q.drawImage(source,(source.width-h)*i/5,0,h,h,0,0,96,96)
    q.globalCompositeOperation='destination-in'
    const fondu=q.createRadialGradient(48,48,28,48,48,48)
    fondu.addColorStop(0,'black');fondu.addColorStop(1,'transparent')
    q.fillStyle=fondu;q.fillRect(0,0,96,96)
    bouquets.set(cle,el)
    return el
  }
  // Même dessin que le terrain, ramené à l’horizontale pour la légende.
  // Pas d'export de pixels : fonctionne aussi depuis un fichier local.
  PleinAir.illustrerAllee=(g,canvas)=>{
    if(!canvas||!serre(g))return
    const lits=dessinerParc(g).lits
    const lit=lits.find(l=>l.longueur===300)||lits[0]
    if(!lit)return
    function peindre(){
      const L=lit.longueur
      canvas.width=2*L;canvas.height=200
      const c=canvas.getContext('2d')
      if(!c)return
      c.scale(2,2)
      c.fillStyle='#788d50';c.fillRect(0,0,L,100)
      if(planches.gazon)c.drawImage(planches.gazon,0,0,600,600)
      allee(c,{...lit,u:0,v:50,angle:0})
    }
    peindre()
    if(!planches.fin)illustrations().then(peindre)
  }
  function allee(c,lit){
    const {u,v,longueur:L,angle,fleur,graine}=lit,r=Enquete.rng(graine)
    c.save();c.translate(u,v);c.rotate(angle)
    c.save();c.translate(L/2,0);c.scale(L/2,40)
    const vert=c.createRadialGradient(0,0,0,0,0,1)
    vert.addColorStop(0,'#bfdf623c');vert.addColorStop(.68,'#9cc2422a');vert.addColorStop(1,'#69953400')
    c.fillStyle=vert;c.fillRect(-1,-1,2,2);c.restore()
    for(const t of lit.touffes){
      const {x,y,id,a,taille:s}=t
      reflet(c,x,y,s*.59,['#1427079c','#22340f65','#17220800'])
    }
    const atlas=planches.buissons
    for(const {x,y,id,ton,a,taille:s} of lit.touffes){
      c.save();c.translate(x,y);c.rotate(a)
      if(id<16&&atlas){
        const w=atlas.width/4,h=atlas.height/4
        if(id<8||id>=12)c.filter='brightness('+(113+ton*3)+'%) saturate(108%) hue-rotate('+ton*6+'deg)'
        c.drawImage(atlas,id%4*w+2,Math.floor(id/4)*h+3,w-4,h-6,-s/2,-s/2,s,s)
      }else if(id>=16||id<8){
        const b=bouquet(fleur,id%6)
        if(b){
          c.filter='hue-rotate('+ton*5+'deg)'
          c.drawImage(b,-s/2,-s/2,s,s)
        }
        else disque(c,0,0,s*.21,fleur==='carmin'?'#ad3240':'#ffdfb6')
      }else disque(c,0,0,s*.36,'#455628')
      c.restore()
    }
    const couleur=({carmin:'#ffa399',creme:'#ffe6b4',hortensias:'#cbccff',lavandes:'#beb4ed',tulipes:'#ffaf90'})[fleur]
    for(const d of [-1,1])for(let i=0;i<L*.025;i++){
      const x=16+r()*(L-32),y=d*(8+13*r())
      c.fillStyle=couleur;c.beginPath();c.ellipse(x,y,.8+r()*.76,.84,r()*3,0,tour);c.fill()
    }
    c.restore()
  }
  function forme(p,retrait=0){
    const m=p.n*50,a=p.rayonKiosque-retrait
    const b=p.croix?36-retrait*(Math.SQRT2-1):a-Math.min(60,a*.51)
    return [[-b,-a],[b,-a],[a,-b],[a,b],[b,a],[-b,a],[-a,b],[-a,-b]].map(([x,y])=>[x+m,y+m])
  }
  function estrade(c,p,r){
    const m=p.n*50,R=p.rayonKiosque
    c.save()
    c.shadowBlur=15;c.shadowOffsetY=6;c.shadowColor='#182013ce'
    polygone(c,forme(p,-3),'#352d20')
    c.restore()
    // Deux volées de marches de pierre opposées.
    for(const entree of p.acces){
      const angle=entree*Math.PI/2
      c.save();c.translate(m,m);c.rotate(angle);c.translate(0,-R)
      for(let i=3;i>0;i--){
        const v=1-7*i,u=26+2.7*i
        c.fillStyle=degrade(c,0,v,0,v+9,['#4a4333','#e5d6ac','#ab9b78','#75624d'])
        c.fillRect(-u,v,2*u,9)
        c.strokeStyle='#3b372abb';c.lineWidth=1;c.strokeRect(-u,v,2*u,9)
        for(let x=-15+(i%2)*14;x<u;x+=29)filet(c,x,v,x,v+9,'#69573e91',.8)
      }
      c.restore()
    }
    polygone(c,forme(p,-3),'#b7a283','#443b28',2)
    polygone(c,forme(p,1),'#352c23','#eed9ad',1.7)
    polygone(c,forme(p,5),'#a36534','#48341c',2)
    c.save()
    c.clip()
    c.translate(m,m);c.rotate(Math.PI/4)
    for(let j=-R*1.5;j<R*1.5;j+=10){
      c.fillStyle=['#bd7f45','#c88e54','#be824e','#af703c','#c68c52'][Math.floor(r()*5)]
      c.fillRect(-2*R,j,4*R,10)
      filet(c,-2*R,j,2*R,j,'#512b1f95',.95)
      filet(c,-2*R,j+1,2*R,j+1,'#fbd99d70',.7)
      for(let i=0;i<38;i++){
        const x=(r()-.5)*R*3,y=j+r()*10
        filet(c,x,y,x+4+r()*56,y,r()>.5?'#76311555':'#f6c28870',r()*.85)
      }
      for(let x=r()*83-2*R;x<2*R;x+=83){
        filet(c,x,j,x,j+10,'#602d1c8b',1)
        disque(c,x+2,j+3,.67,'#623c27')
      }
    }
    c.restore()
    for(const [d,col,s] of [[11,'#4e2b1d',3],[13,'#fee19d',1.6],[16,'#55321f',1.1]])polygone(c,forme(p,d),null,col,s)
    const rayon=Math.min(R*.33,50)
    for(const [s,t] of [[1,'#41281c'],[.95,'#f7cf7e'],[.91,'#804821'],[.84,'#c78140'],[.78,'#6e3d25']])disque(c,m,m,s*rayon,t)
    for(let j=0;j<16;j++){
      const a=j*tour/16,b=tour/16
      const pt=(a,r)=>[m+rayon*r*Math.cos(a),m+rayon*r*Math.sin(a)]
      polygone(c,[[m,m],pt(a,j%2?.54:.88),pt(a+b,j%2?.88:.54)],j%2?'#9b592d':'#ebc07a','#6b4224',.8)
    }
    reflet(c,m,m,4,cuivre)
  }
  function balustrade(c,p){
    const pts=forme(p,3)
    function traversee(c,a,b){
      c.fillStyle=degrade(c,0,-6,0,7,['#101e1c','#44675b','#20483c','#122d26','#0a1c17'])
      c.fillRect(a,-6,b-a,12)
      const n=Math.max(1,Math.round((b-a)/13)),pas=(b-a)/n
      for(let i=0;i<n;i++){
        const x=a+pas*(i+.5)
        polygone(c,[[x-pas*.45,0],[x,4],[x+pas*.45,0],[x,-4]],'#152d24','#c8ae6b',.85)
        disque(c,x,0,1.2,'#d7aa61')
      }
      for(const d of [-6,6]){
        filet(c,a,d,b,d,'#241b12',2.4);filet(c,a,d-.5,b,d-.5,'#deb675',1)
      }
    }
    for(let i=0;i<8;i++){
      const [x,y]=pts[i],[u,v]=pts[(i+1)%8],l=Math.hypot(u-x,v-y)
      c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
      if(p.acces.includes(i/2)){
        traversee(c,0,l/2-24);traversee(c,l/2+24,l)
        for(const z of [-24,24]){reflet(c,l/2+z,0,6,fer);reflet(c,l/2+z,0,3.8,cuivre)}
      }else traversee(c,0,l)
      c.restore()
    }
    // Poteaux de la balustrade en fer, cerclés de cuivre.
    for(const [x,y] of pts){
      disque(c,x+1,y+2,8.5,'#281a11ae')
      reflet(c,x,y,8.2,cuivre)
      reflet(c,x,y,7,fer)
    }
  }
  // Une pierre de couvrement à chaque changement de direction.
  function chaperon(c,x,y,r,largeur=15){
    c.save();c.translate(x,y)
    const h=largeur/2
    c.shadowColor='#271e14bb';c.shadowBlur=3;c.shadowOffsetY=1
    c.fillStyle='#584733';c.fillRect(-h,-h,largeur,largeur)
    c.shadowColor='transparent'
    c.fillStyle=degrade(c,-h,-h,h,h,['#ead7ad','#bfaa84','#917c59'])
    c.fillRect(-h+1,-h+1,largeur-2,largeur-2)
    filet(c,1-h,1-h,h-1,1-h,'#fff0c692',1.5)
    for(let i=0;i<22;i++)disque(c,(r()-.5)*(largeur-3),(r()-.5)*(largeur-3),r()*.85,i%2?'#7b57336b':'#f9e9c669')
    c.restore()
  }
  function bordure(c,p,a,r){
    if(a.sorte==='rampe')return
    const exterieur=a.sorte==='lisiere',buis=a.sorte!=='pierre'
    c.save();orienter(c,p,a);c.translate(0,exterieur?5:0)
    for(const [x,w] of a.passage?[[0,28],[72,28]]:[[0,100]]){
      const h=buis?8:6
      c.fillStyle=degrade(c,0,-h-5,0,h+9,['#17241600','#17210f85','#211910aa','#26181075','#21180e00'])
      c.fillRect(x,-h-5,w,2*h+14)
      if(buis){
        c.lineCap='round'
        filet(c,x,0,x+w,0,'#1b3218',15)
        for(let i=0;i<w*4;i++){
          const u=x+r()*w,v=(r()-.5)*15
          c.fillStyle=['#132f18','#23472a','#374f1d','#4b672f','#77813c','#91a555'][Math.floor(r()*3+2.9-2.6*Math.abs(v/8))]
          c.beginPath();c.ellipse(u,v,1.4+r()*2.4,1.25,r()*3.14,0,tour);c.fill()
        }
      }else{
        c.fillStyle='#53432c';c.fillRect(x,-6,w,13)
        const compte=Math.round(w/14)
        let u=x
        for(let j=1;j<=compte;j++){
          const v=x+j*w/compte+(j===compte?0:(r()-.5)*4)
          const b=-6+r()*.9
          c.fillStyle=degrade(c,0,b,0,7,['#edddb6',r()<.5?'#b9a17c':'#d0bb92','#af9a74','#9a855e','#675538'])
          c.beginPath();c.roundRect(u+.35,b,v-u-.7,12,1.25);c.fill()
          for(let k=0;k<34;k++)disque(c,u+r()*(v-u),r()*10-5,.25+r()*.66,k%2?'#fcebbf88':'#7252325e')
          u=v
        }
      }
      for(const [type,dir] of [[p.genre(a.x),1],[p.genre(a.y),-1]]){
        if(!jardin(type)||r()>.57)continue
        const u=x+w*(.23+r()*.54)
        for(let i=0;i<12;i++){
          const v=dir*(h+r()*6-3),xx=u+(r()-.5)*Math.min(31,w*.6)
          c.fillStyle=['#486435','#64843a','#163323','#324924'][i%4]
          c.beginPath();c.ellipse(xx,v,type==='tropical'?7:4,2,r()*3.1,0,tour);c.fill()
          if(i%3===0)fleur(c,xx,v,1+r()*1.35,styles[type].fleur)
        }
      }
    }
    if(a.passage){
      c.fillStyle='#c1ab84';c.fillRect(29,-10,42,20)
      for(let i=0;i<160;i++)disque(c,29+r()*42,r()*22-11,r(),i%2?'#fcebc8bb':'#704e2899')
      for(const u of [28,72]){chaperon(c,u,0,r,13);reflet(c,u,0,4.2,pierre)}
    }
    c.restore()
  }
  function raccords(c,p,r){
    const points=new Map()
    for(const a of p.limites){
      if(a.sorte!=='pierre')continue
      const [x,y,u,v]=cote(p.n,a.x,a.d)
      for(const [i,j] of [[x,y],[u,v]]){
        const id=i+','+j
        if(!points.has(id))points.set(id,{i,j,axes:[],})
        points.get(id).axes.push(a.d%2)
      }
    }
    for(const {i,j,axes} of points.values()){
      if(axes.length===2&&axes[0]===axes[1])continue
      chaperon(c,i,j,r)
      for(let k=0;k<12;k++)disque(c,i-8+r()*5,j-6+r()*13,.5+r(),k%2?'#607135':'#434e25')
    }
  }
  function mobilier(c,p){
    for(const {u,v,mode} of p.details){
      // Petite vasque, grille en laiton et boule de pierre. Aucun cadran ni pot.
      disque(c,u+1,v+2,8.5,'#13281674')
      if(mode===0){
        reflet(c,u,v,8.6,pierre);disque(c,u,v,6.6,'#534f3c')
        disque(c,u,v,5.6,'#658d88');filet(c,u-3,v-2,u+2,v-2,'#d3e2d9',1.25)
        filet(c,u,v,u+3,v,'#e3ebdf',.9)
      }else if(mode===1){
        reflet(c,u,v,7.8,cuivre);disque(c,u,v,6,'#132b25')
        for(let k=-3;k<=3;k+=2)filet(c,u+k,v-5,u+k,v+5,'#c39652',1)
      }else{
        reflet(c,u,v,7.6,fer);reflet(c,u,v,5.5,pierre)
      }
    }
    for(const {u,v} of p.reverberes){
      disque(c,u+1.5,v+2,12.7,'#16201693')
      reflet(c,u,v,12,fer);reflet(c,u,v,10,cuivre);reflet(c,u,v,9,fer)
      reflet(c,u,v,7.5,opale)
      for(let i=0;i<6;i++)filet(c,u,v,u+9*Math.cos(i*tour/6),v+9*Math.sin(i*tour/6),'#3a3123',1.2)
      reflet(c,u,v,3,cuivre)
    }
  }
  function ornements(g,p){
    const c=toile(p.n,'bv-ouvrages'),r=Enquete.rng(g.seed^6349)
    for(const a of p.limites)bordure(c,p,a,r)
    raccords(c,p,r)
    // Seule une frange de la couronne extérieure dépasse des haies.
    function franges(){
      for(const {u,v,rayon,image} of p.bois)if(image)plante(c,image,u,v,rayon*2,1)
    }
    if(planches.fin)franges()
    else illustrations().then(franges)
    if(p.kiosque){
      // Les parterres au pied des pans coupés ferment les extrémités des haies.
      const m=p.n*50,a=p.rayonKiosque,h=Math.min(60,a*.51)
      for(const d of directions){
        c.save();c.translate(m,m);c.rotate(d*Math.PI/2);c.translate(-a,-a)
        if(p.croix){
          // Deux petits bouquets de chaque côté des marches. Le centre des quatre
          // cases diagonales reste entièrement en pelouse.
          for(const sens of [-1,1]){
            const u=a+sens*44
            for(let i=0;i<42;i++){
              const x=u+sens*(r()-.5)*12,y=-19+r()*29
              disque(c,x,y,1+r()*2.2,i%2?'#32532b':'#739043')
              if(i%11===0)fleur(c,x,y,1.4,'#ffe8be')
            }
          }
          c.restore()
          continue
        }
        const coins=[[0,0],[h,0],[0,h]]
        polygone(c,coins,'#344222','#645a38',2.4)
        for(let i=0;i<148;i++){
          let x=h*r(),y=h*r()
          if(x+y>h){x=h-x;y=h-y}
          c.fillStyle=['#486435','#64843a','#163323','#324924','#758140'][i%5]
          c.beginPath();c.ellipse(x,y,3+r()*3,1.8+r(),r()*Math.PI,0,tour);c.fill()
        }
        for(let j=0;j<10;j++){
          const x=r()*(h-17)+3,y=4+r()*(h-x-13)
          fleur(c,x,y,1+r()*1.8,j%3?'#fff4cf':'#f4af8b')
        }
        c.restore()
      }
      balustrade(c,p)
    }
    mobilier(c,p)
    return c.canvas
  }
  // Les deux calques sont précalculés une fois, dans le même repère que
  // les meubles. La nuit n'a ni orientation privilégiée ni rectangles par case.
  function eclairer(p,feuilles){
    const n=p.n,L=n*100
    // Prolonger la lumière au-delà de la dernière case, y compris le flou.
    // Les coordonnées de jeu restent inchangées.
    const marge=20,D=L+2*marge,S=D/2
    // Au tactile, dessiner le voile en transparence simple, sans dépendre
    // du mélange multiply entre le canevas et le décor de la grille.
    const voileSimple=!!globalThis.matchMedia?.('(pointer:coarse), (hover:none)')?.matches
    function etendue(classe){
      const c=toile(n,classe),el=c.canvas
      const direct=voileSimple&&classe==='bv-nuit'
      el.width=el.height=direct?S:Math.round(el.width*D/L)
      el.style.cssText='left:'+(-marge/n)+'%;top:'+(-marge/n)+'%;width:'+(D/n)+'%;height:'+(D/n)+'%'
      if(direct)el.style.mixBlendMode='normal'
      c.scale(el.width/D,el.height/D)
      c.translate(marge,marge)
      return c
    }
    const ombre=etendue('bv-nuit'),clair=etendue('bv-lueur')
    // Les bords du masque suivent les feuilles, y compris dans les angles.
    // Dans le carré, seules les cases du parc reçoivent cet éclairage.
    const contour=etendue('')
    if(feuilles){
      contour.drawImage(feuilles.image,...feuilles.zone)
      contour.clearRect(0,0,L,L)
    }
    contour.beginPath()
    for(const x of p.cases)contour.rect(x%n*100,Math.floor(x/n)*100,100,100)
    contour.fill()
    const murs=[...p.facade,...p.limites.filter(a=>a.y>=0&&a.sorte!=='rampe')]
      .map(a=>[...cote(n,a.x,a.d),a.sorte==='haie'?.26:a.sorte==='pierre'?.56:0,a.passage])
    const sources=[]
    for(const {u,v} of p.reverberes)sources.push([u,v,163,1,1])
    for(const a of p.vitrages){
      const [x,y,u,v]=cote(n,a.x,a.d)
      sources.push([(x+u)/2+[0,-2,0,2][a.d],(y+v)/2+[2,0,-2,0][a.d],73,.46])
    }
    // Une ligne droite traverse librement le passage, perd de l'intensité
    // dans les haies et s'arrête aux murs. La rampe est ajourée.
    function transmission(x,y,dx,dy,obstacles){
      let force=1
      for(const [a,b,u,v,t,ouvert] of obstacles){
        const vertical=a===u
        const f=vertical?(a-x)/dx:(b-y)/dy
        if(!(f>0&&f<1))continue
        const z=vertical?(y+dy*f-b)/(v-b):(x+dx*f-a)/(u-a)
        if(z<0||z>=1||(ouvert&&z>.28&&z<.72))continue
        force*=t
        if(!force)break
      }
      return force
    }
    // Une ombre courte à l'opposé d'un réverbère proche. La nuit ne reçoit
    // aucune projection solaire. Un mur ou une haie peut masquer la source.
    const ombresLocales=[]
    for(const arbre of p.bois){
      if(arbre.image)continue
      for(const [x,y,r,puis] of sources){
        const dx=arbre.u-x,dy=arbre.v-y,dist=Math.hypot(dx,dy)
        if(dist<1||dist>=r)continue
        const part=puis*(1-dist/r)*transmission(x,y,dx,dy,murs)
        if(part>.17)ombresLocales.push({arbre,dx:dx*68/dist,dy:dy*68/dist,part})
      }
    }
    // Mesure à demi-résolution puis interpolation douce à l'affichage.
    const champ=new Float32Array(S*S)
    for(const [x,y,r,puissance] of sources){
      const obstacles=murs.filter(([a,b,u,v])=>Math.min(a,u)<x+r&&Math.max(a,u)>x-r&&Math.min(b,v)<y+r&&Math.max(b,v)>y-r)
      const j0=Math.max(0,Math.floor((x+marge-r)/2)),j1=Math.min(S,Math.ceil((x+marge+r)/2))
      const i0=Math.max(0,Math.floor((y+marge-r)/2)),i1=Math.min(S,Math.ceil((y+marge+r)/2))
      for(let i=i0;i<i1;i++)for(let j=j0;j<j1;j++){
        const dx=2*j+1-marge-x,dy=2*i+1-marge-y,d=(dx*dx+dy*dy)/(r*r)
        if(d>1)continue
        const f=puissance*(1-d)*(1-d)/(1+3*d)
        champ[i*S+j]+=f*transmission(x,y,dx,dy,obstacles)
      }
    }
    const brut=document.createElement('canvas')
    brut.width=brut.height=S
    const ctx=brut.getContext('2d'),img=ctx.createImageData(S,S)
    for(const c of [ombre,clair]){
      c.save()
      const direct=voileSimple&&c===ombre
      for(let i=0;i<champ.length;i++){
        const f=Math.min(1,champ[i]),j=i*4,t=img.data
        if(direct){
          // Bleu nuit sur le gazon, transparent au pied des lampes.
          // L'intensité et le fondu restent pilotés par --pa-dose-nuit et --pa-nuit.
          t[j]=2;t[j+1]=10;t[j+2]=34;t[j+3]=162*(1-f)
        }else if(c===ombre){
          t[j]=65+190*f;t[j+1]=105+150*f;t[j+2]=163+85*f;t[j+3]=240
        }else{
          t[j]=255;t[j+1]=150+45*f;t[j+2]=48+35*f;t[j+3]=106*f
        }
      }
      if(direct){
        c.putImageData(img,0,0)
      }else{
        ctx.putImageData(img,0,0)
        c.filter='blur(2.4px)';c.drawImage(brut,-marge,-marge,D,D)
      }
      if(c===ombre&&ombresLocales.length){
        const masque=toile(n,'')
        for(const a of ombresLocales){
          masque.globalAlpha=a.part*.5
          ombreArbre(masque,a.arbre,a.dx,a.dy)
        }
        c.drawImage(masque.canvas,0,0,L,L)
      }
      c.restore()
    }
    if(p.kiosque){
      const m=L/2,pts=forme(p,3),q=etendue('')
      q.save()
      const sol=q.createRadialGradient(m,m,0,m,m,p.rayonKiosque+30)
      sol.addColorStop(0,'#8b4008f2')
      sol.addColorStop(1,'#492108c4')
      polygone(q,forme(p,-3),sol)

      for(let j=0;j<8;j++){
        const [x,y]=pts[j],[u,v]=pts[(j+1)%8]
        const h=Math.hypot(u-x,v-y)/2
        const recul=Math.hypot((x+u)/2-m,(y+v)/2-m)
        q.save()
        q.translate((x+u)/2,(y+v)/2)
        q.rotate(Math.atan2(v-y,u-x))

        // Les côtés de chaque trapèze suivent les rayons issus du centre.
        function projeter(a,b,portee){
          const k=(recul+portee)/(recul+6)
          const or=q.createLinearGradient(0,-6,0,-portee)
          or.addColorStop(0,'#ffba56fa')
          or.addColorStop(.50,'#ff9f3c95')
          or.addColorStop(1,'#ffb04a00')
          polygone(q,[[a,-6],[b,-6],[b*k,-portee],[a*k,-portee]],or)
        }
        function rampe(a,b){
          const nb=j%2 ? 1 : Math.ceil((b-a)/76)
          const pas=(b-a)/nb
          for(let i=0;i<nb;i++)projeter(a+i*pas+3,a+(i+1)*pas-3,60)
        }
        if(j%2===0&&p.acces.includes(j/2)){
          rampe(-h+3,-25)
          projeter(-20,20,77)
          rampe(25,h-3)
        }else rampe(-h+3,h-3)
        q.restore()
      }
      // Projeter aussi l’ombre des haies et des murets, en laissant les passages.
      q.globalCompositeOperation='destination-out'
      for(const [x,y,u,v,t,ouvert] of murs){
        q.globalAlpha=1-t
        const point=(s,k)=>[m+k*(x+(u-x)*s-m),m+k*(y+(v-y)*s-m)]
        for(const [a,b] of ouvert?[[0,.28],[.72,1]]:[[0,1]])
          polygone(q,[point(a,1),point(b,1),point(b,3),point(a,3)],'#000')
      }
      q.restore()
      for(const c of [ombre,clair]){
        c.save()
        if(c===ombre)c.globalCompositeOperation='destination-out'
        else c.globalAlpha=.56
        c.filter='blur(6.65px)'
        c.resetTransform()
        c.drawImage(q.canvas,0,0,c.canvas.width,c.canvas.height)
        c.restore()
      }
    }
    for(const [x,y,,,k] of sources){
      if(!k)continue
      const g=clair.createRadialGradient(x,y,0,x,y,27*k)
      for(const [a,b] of [[0,'#fffada'],[.15,'#ffec92ed'],[.37,'#ffb12875'],[1,'#ffad1600']])g.addColorStop(a,b)
      disque(clair,x,y,k*27,g);disque(clair,x,y,k*4,'#fff8c7')
    }
    for(const c of [ombre,clair]){
      c.save()
      c.resetTransform()
      c.globalCompositeOperation='destination-in'
      c.drawImage(contour.canvas,0,0,c.canvas.width,c.canvas.height)
      c.restore()
    }
    return [ombre.canvas,clair.canvas]
  }
  PleinAir.ciel=(g,grid)=>{
    // Appliqué aussi aux plans hors de Belvédère, avant le choix du décor.
    const dose=Math.max(0,Math.min(100,QUADRILLAGE_EXTERIEUR))/100
    grid.style.setProperty('--grille-exterieure',String(dose))
    grid.classList.remove('bv-parc','bv-dessine')
    if(!serre(g))return original.ciel(g,grid)
    const p=dessinerParc(g)
    grid.classList.add('bv-parc')
    orienterMobilier(grid)
    const feuilles=CielOuvert.installer(g,grid,p,{type:'jardin',m:g.map.rooms[p.cases[0]]})
    const ordre=[...new Set(g.map.rooms)]
    grid.querySelectorAll('.label').forEach((el,i)=>{
      const t=p.types[ordre[i]]
      if(t==='kiosque'&&p.croix){
        el.style.left='50%'
        el.style.top=(50-p.rayonKiosque/g.map.n)+'%'
      }
      if(jardin(t)){
        el.classList.add('pa-etiquette')
        // Placer les cartouches sur le bord du jardin, loin de l'estrade.
        if(p.kiosque||g.map.types){
          const n=p.n,bandes=[]
          for(const d of [0,1]){
            const ids=Array.from({length:n},(_,i)=>p.genre(d?n*(n-1)+i:i)===t)
            for(let i=0;i<n;i++)if(ids[i]){
              let j=i
              while(j<n&&ids[j])j++
              bandes.push({d,debut:i,longueur:j-i});i=j-1
            }
          }
          const b=bandes.sort((a,b)=>b.longueur-a.longueur)[0]
          if(b&&b.longueur>=2){
            el.style.top=b.d?'100%':'0%'
            el.style.left=(b.debut+b.longueur/2)*100/n+'%'
            if(b.d)el.classList.add('bv-bas')
          }
        }
      }
      el.classList.add('bv-nom-'+t)
      // Le texte long reste dans la lettre, le titre de la case et les indices.
      const courts={orangerie:'Orangerie',atelier:'Atelier',orchidees:'Orchidées',simples:'Simples',francais:'Jardin français',hiver:'Jardin d’hiver'}
      if(courts[t])el.textContent=courts[t]
    })
    if(!p.calques){
      try{p.calques=[terrain(g,p),ornements(g,p),...eclairer(p,feuilles)]}
      catch(err){p.calques=[];console.warn('Ornements de Belvédère indisponibles.',err)}
    }
    if(p.calques.length){
      const [sol,ornements,ombre,lampes]=p.calques
      grid.classList.add('bv-dessine')
      grid.insertBefore(sol,grid.querySelector('.pa-ombre'))
      grid.insertBefore(ornements,grid.querySelector('.pa-ombre'))
      grid.append(ombre,lampes)
    }
  }
})()
