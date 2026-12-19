/* Le Carnet des mystères. La grille, le texte et le solveur utilisent les mêmes faits. */
const Enquete=(()=>{
const levels=['Découverte','Intermédiaire','Difficile']
const cast=['Adèle','Basile','Clémence','Daniel','Élise','Victor','Félix','Gabrielle','Henri','Iris','Karim','Louise','Marcel','Nora','Oscar','Rose',
 'Albert','Blanche','Charles','Diane','Émile','Violette','Florence','Georges','Hélène','Isidore','Kenza','Lucien','Madeleine','Nicolas','Odette','Raymond']
const female=[0,2,4,7,9,11,13,15,17,19,21,22,24,26,28,30]
const places=[
 ['Le manoir des Roses','le salon','le bureau','la véranda','la galerie','le fumoir','le hall'],
 ['Le Grand Hôtel des Dunes','le bar','la réception','le salon','la terrasse','le hall','le bureau'],
 ['Le théâtre du Paon','le foyer','la loge','la scène','le parterre','le hall','la régie'],
 ['Les serres de Belvédère','la serre','le pavillon','le patio','la rotonde','le kiosque','le labo'],
 ['Le château de Valmont','la chapelle','le salon','la galerie','la tour','la salle d’armes','le cabinet']
]
const thing={plant:'une plante',table:'une table',wardrobe:'une armoire',books:'une bibliothèque',teaChest:'une commode à thé',chair:'un fauteuil',piano:'un piano',clock:'un réveil',disc:'le tourne-disque',rug:'un tapis'}
const directions=['au nord','au sud','à l’ouest','à l’est']
const plans=[
 [
 ['000111','000111','000011','220333','222333','222233'],
 ['001111','000111','000311','220333','222233','222233'],
 ['000011','000011','220111','222113','222333','223333']
 ],[
 ['0001111','0000111','0044411','2244433','2244433','2224333','2222333'],
 ['0001111','0001111','0004113','2044443','2244333','2224433','2222333'],
 ['0000111','0000111','2004411','2224444','2223444','2223333','2233333']
 ],[
 ['00011111','00001111','00444511','00444555','22444555','22245533','22223333','22233333'],
 ['00001111','00001111','00441115','24444555','22444555','22243355','22233333','22223333'],
 ['00000111','00004111','00444111','24444551','22245553','22225533','22255333','22555333']
 ]]
function rng(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
const seq=n=>Array.from({length:n},(_,i)=>i)
function shuffle(list,r){
 const a=list.slice()
 for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const pick=(a,r)=>a[Math.floor(r()*a.length)]
function neighbours(n,x){
 const ret=[]
 if(x>=n)ret.push(x-n)
 if(x<n*n-n)ret.push(x+n)
 if(x%n)ret.push(x-1)
 if(x%n<n-1)ret.push(x+1)
 return ret
}
function free(t){return !t||t==='chair'||t==='rug'}
function scene(level,r){
 const n=level+6,all=seq(n*n),layout=pick(plans[level],r),flip=Math.floor(r()*8),palette=shuffle(seq(n-2),r)
 const rooms=all.map(x=>{
  let i=Math.floor(x/n),j=x%n
  if(flip&1)i=n-1-i
  if(flip&2)j=n-1-j
  return palette[+((flip&4)?layout[j][i]:layout[i][j])]
 })
 const tiles=all.map(()=>''),edges=all.map(x=>neighbours(n,x).filter(y=>rooms[x]===rooms[y]))
 // Les sections d'une table sont contiguës et ne peuvent pas traverser un mur.
 const length=pick(level===0?[2,2,3]:[2,3,3,4],r)
 const locations=[]
 for(const start of all)for(const step of [1,n]){
  const area=seq(length).map(j=>start+j*step)
  if(area.every((x,j)=>rooms[x]===rooms[start]&&(!j||edges[area[j-1]].includes(x)))&&
     area.every(x=>edges[x].some(y=>!area.includes(y))))locations.push(area)
 }
 if(!locations.length)return null
 const table=pick(locations,r)
 table.forEach(x=>tiles[x]='table')
 let stock=['disc','plant','plant','wardrobe','wardrobe','clock','piano','plant']
 if(level>0)stock.push('wardrobe','piano','clock')
 if(level>1)stock.push('plant','wardrobe','piano','clock')
 for(let j=length;j<level+2;j++)stock.push(j===2?'plant':'wardrobe')
 // Les rangements se choisissent avant les indices et la recherche de solution.
 const cabinets=shuffle(['books','teaChest','wardrobe'],r)
 let counter=0
 const families=pick([1,1,2],r)
 stock=stock.map(t=>t==='wardrobe'?cabinets[counter++%families]:t)
 const load=palette.map(()=>0)
 load[rooms[table[0]]]=length
 for(let t of shuffle(stock,r)){
  // Les meubles lourds restent contre un mur. Répartir les objets entre les pièces.
  let possible=all.filter(x=>!tiles[x]&&(edges[x].length<4||t==='plant')&&edges[x].some(y=>!tiles[y]))
  let score=x=>load[rooms[x]]*4 +edges[x].filter(y=>tiles[y]===t).length*6+edges[x].filter(y=>tiles[y]).length
  let at=shuffle(possible,r).sort((a,b)=>score(a)-score(b))[0]
  if(at===undefined)return null
  tiles[at]=t;load[rooms[at]]++
 }
 if(all.some(x=>tiles[x]&&!edges[x].some(y=>!tiles[y])))return null
 const rugs=[]
 for(const m of shuffle(palette,r)){
  if(rugs.length===2+level)break
  let pairs=[]
  for(let x of all)if(rooms[x]===m&&!tiles[x]){
   for(let y of edges[x])if(!tiles[y]&&x<y)pairs.push([x,y])
  }
  if(!pairs.length)continue
  let pair=pick(pairs,r),[a,b]=pair,c=b+b-a
  if(edges[b].includes(c)&&!tiles[c]&&r()<.7)pair.push(c)
  pair.forEach(x=>tiles[x]='rug');rugs.push(pair)
 }
 if(rugs.length!==2+level)return null
 for(let m of palette){
  let x=pick(all.filter(y=>rooms[y]===m&&!tiles[y]),r)
  if(x===undefined)return null
  tiles[x]='chair'
 }
 let playable=all.filter(x=>free(tiles[x]))
 if(seq(n).some(i=>playable.filter(x=>x%n===i).length<2||playable.filter(x=>Math.floor(x/n)===i).length<2))return null
 return {n,rooms,tiles,rugs,playable,table}
}
// Le prologue est un puzzle fixe. Le récit utilise les six témoignages de ce plan.
function openingPuzzle(){
 const n=6,rooms=[...'111133111333110333000022000222000222'].map(Number)
 const tiles=[
  '', '', 'disc', '', '', 'clock',
  '', '', 'chair', 'plant', '', '',
  'piano', '', '', '', 'chair', 'plant',
  'rug', 'table', 'table', 'table', 'rug', 'wardrobe',
  'rug', '', '', '', 'rug', 'chair',
  '', 'wardrobe', 'chair', 'plant', '', ''
 ]
 const map={n,rooms,tiles,rugs:[[18,24],[22,28]],table:[19,20,21],playable:seq(36).filter(x=>free(tiles[x]))}
 const clues=[
  [{k:'near',t:'plant'},{k:'dir',j:4,d:1}],
  [{k:'on',t:'chair',only:true}],
  [{k:'near',t:'clock'}],
  [{k:'in',m:2},{k:'bare'}],
  [{k:'on',t:'rug',only:true}],
  [{k:'victim'}]
 ]
 const {solutions,nodes}=solve(map,clues)
 return {map,clues,level:0,seed:54,solution:solutions[0],effort:{nodes,...grade(map,clues)}}
}
function beside(map,x,t){
 // Un tapis ne compte pas comme son propre voisin, quelle que soit sa longueur.
 if(map.table&&t==='rug'&&map.tiles[x]==='rug')return false
 return neighbours(map.n,x).some(y=>map.rooms[y]===map.rooms[x]&&map.tiles[y]===t)}
function local(map,x,c){
 switch(c.k){
 case 'on':return map.tiles[x]===c.t
 case 'near':return beside(map,x,c.t)
 case 'far':return !beside(map,x,c.t)
 case 'in':return map.rooms[x]===c.m
 case 'bare':return !map.tiles[x]
 default:return true
 }
}
function compare(n,x,y,d){
 return [Math.floor(x/n)<Math.floor(y/n),Math.floor(x/n)>Math.floor(y/n),x%n<y%n,x%n>y%n][d]
}
function reference(map,t){
 const count=t==='table'&&map.table?1:map.tiles.filter(k=>k===t).length
 const unique={table:'de la table',plant:'de la plante',piano:'du piano',disc:'du tourne-disque',clock:'du réveil',wardrobe:'de l’armoire',books:'de la bibliothèque',teaChest:'de la commode à thé'}
 return count===1&&unique[t]?unique[t]:'d’'+thing[t]
}
function describe(g,i){
 let {actors,map,place,clues}=g, f=female.includes(actors[i]),s=f?'Elle':'Il',e=f?'e':'',rooms=PleinAir.noms(g,places)
 const person=j=>cast[actors[j]],de=name=>(/^[AEÉHIO]/.test(name)?'d’':'de ')+name
 return clues[i].map(c=>{
  switch(c.k){
  case 'on':return s+' était '+(c.only?'la seule personne ':'')+(c.t==='chair'?(c.only?'assise':'assis'+e)+' dans un fauteuil.':'sur un tapis.')
  case 'near':return 'À côté '+reference(map,c.t)+'.'
  case 'far':return 'Pas à côté '+reference(map,c.t)+'.'
  case 'in':return s+' était '+(PleinAir.situer(rooms[c.m+1]))+rooms[c.m+1]+'.'
  case 'bare':return s+' était sur le sol nu.'
  case 'dir':return directions[c.d][0].toUpperCase()+directions[c.d].slice(1)+' '+de(person(c.j))+'.'
  case 'alone':return s+' était seul'+e+' dans sa pièce.'
  case 'pair':return s+' partageait la pièce '+de(person(c.j))+'.'
  case 'victim':return s+' était seul'+e+' avec le coupable.'
  }
 }).join(' ')
}
// Domaines des indices individuels. Les contraintes entre personnes sont testées à part.
function compile(map,clues){
 const n=map.n,idx=seq(n),last=n-1,edges=[],lone=new Set(),only=[]
 clues.forEach((list,i)=>list.forEach(c=>{
  if(c.only)only.push([i,c.t])
  if(c.k==='alone')lone.add(i)
  if(c.k==='dir'||c.k==='pair')edges.push({...c,i})
 }))
 let domains=clues.map((a,i)=>map.playable.filter(x=>a.every(c=>local(map,x,c))&&only.every(([j,t])=>i===j||map.tiles[x]!==t)))
 const by=idx.map(i=>edges.filter(c=>c.i===i||c.j===i))
 const same=(x,y)=>map.rooms[x]===map.rooms[y]
 function ok(i,x,j,y){
  if(x%n===y%n||Math.floor(x/n)===Math.floor(y/n))return false
  if((lone.has(i)||lone.has(j))&&same(x,y))return false
  for(const c of by[i]){
   if(c.i===i&&c.j===j||c.i===j&&c.j===i){
    if(c.k==='pair'?!same(x,y):!compare(n,c.i===i?x:y,c.i===i?y:x,c.d))return false
   }
  }
  return true
 }
 return {domains,ok,last,idx,same}
}
function solve(map,clues,limit=2){
 const {domains,ok,last,idx,same}=compile(map,clues),solutions=[],p=idx.map(()=>-1)
 let nodes=0
 function visit(todo,D){
  nodes++
  if(!todo.length){
   if(p.filter(x=>same(x,p[last])).length===2)solutions.push([...p])
   return
  }
  let i=todo.reduce((a,b)=>D[a].length<=D[b].length?a:b),rest=todo.filter(j=>i!==j)
  outer:for(let x of D[i]){
   p[i]=x
   let F=D.slice()
   for(let j of rest){
    F[j]=D[j].filter(y=>ok(i,x,j,y))
    if(!F[j].length)continue outer
   }
   if(p[last]!==-1){
    const count=p.filter(y=>y!==-1&&same(p[last],y)).length
    if(count>2||count===1&&!rest.some(j=>F[j].some(y=>same(p[last],y))))continue
   }
   visit(rest,F)
   if(solutions.length>=limit)break
  }
  p[i]=-1
 }
 visit(idx,domains)
 return {solutions,nodes}
}
// Simulation des déductions sans hypothèse : éliminations par paires, lignes uniques et pièce de la victime.
function grade(map,clues){
 let {domains:D,idx,last,same,ok}=compile(map,clues),rounds=0,n=map.n
 for(;;){
  let F=D.map((a,i)=>a.filter(x=>{
   for(let j of idx)if(j!==i&&!D[j].some(y=>ok(i,x,j,y)))return false
   if(i===last){
    let suspects=D.slice(0,last)
    if(!suspects.some(b=>b.some(y=>same(x,y)&&ok(i,x,suspects.indexOf(b),y))))return false
    if(suspects.filter(b=>b.every(y=>same(x,y))).length>1)return false
   }
   return true
  }))
  for(let f of [x=>x%n,x=>Math.floor(x/n)])for(let line of idx){
   let claim=idx.filter(i=>F[i].some(x=>f(x)===line))
   if(claim.length===1){let i=claim[0];F[i]=F[i].filter(x=>f(x)===line)}
  }
  if(F.every((a,i)=>a.length===D[i].length))break
  D=F;rounds++
 }
 return {rounds,left:D.filter(a=>a.length>1).length}
}
function position(map,r){
 const {n,tiles,rooms}=map
 for(let tries=0;tries<90;tries++){
  const p=shuffle(seq(n),r).map((c,i)=>i*n+c)
  if(!p.every(x=>free(tiles[x])))continue
  let v=pick(p.filter(x=>p.filter(y=>rooms[y]===rooms[x]).length===2),r)
  if(v===undefined)continue
  let a=shuffle(p.filter(x=>x!==v),r)
  if(!a.some(x=>tiles[x]==='chair')||!a.some(x=>tiles[x]==='rug'))continue
  return [...a,v]
 }
}
function build(map,p,level,r){
 let {n,rooms,tiles,playable}=map,last=n-1,S=seq(last),used=new Set()
 let clues=p.map((x,i)=>{
  if(i===last)return [{k:'victim'}]
  let options=[],t=tiles[x],m=rooms[x]
  function add(cs,weight){
   let count=playable.filter(y=>cs.every(c=>local(map,y,c))).length
   if(count<2||count>9)return
   let key=JSON.stringify(cs)
   if(!used.has(key))options.push({cs,key,score:r()*weight/(1+Math.abs(count-3-level)*.24)})
  }
  if(t)add([{k:'on',t,only:p.filter(y=>tiles[y]===t).length===1&&r()<.7}],3)
  for(let obj of Object.keys(thing)){
   if(beside(map,x,obj))add([{k:'near',t:obj}],1.8)
  }
  let inside={k:'in',m}
  add([inside],.7)
  const excluded=pick([...new Set(tiles.filter((z,y)=>z&&rooms[y]===m&&!beside(map,x,z)))],r)
  if(excluded)add([inside,{k:'far',t:excluded}],.85)
  if(!t)add([inside,{k:'bare'}],.85)
  let best=options.sort((a,b)=>b.score-a.score)[0]
  if(!best)return [inside]
  used.add(best.key);return best.cs
 })
 let refs=new Set(),links=[],who=shuffle(S.filter(i=>clues[i].length===1),r)
 for(let i of who){
  if(links.length>=level+1)break
  let options=S.filter(j=>i!==j&&!refs.has([i,j].sort().join()))
  let j=pick(options,r)
  let c={k:'dir',j,d:pick(seq(4).filter(d=>compare(n,p[i],p[j],d)),r)}
  if(links.length&&level>0&&rooms[p[i]]===rooms[p[j]])c={k:'pair',j}
  refs.add([i,j].sort().join());links.push([i,c])
  if(r()<[.23,.27,.39][level])clues[i]=[c];else clues[i].push(c)
 }
 if(links.length<level+1)return
 if(level&&r()<.65){
  let i=pick(S.filter(i=>clues[i].length===1&&p.filter(y=>rooms[y]===rooms[p[i]]).length===1),r)
  if(i!=null)clues[i].push({k:'alone'})
 }
 let facts=clues.flat()
 if(!facts.some(c=>c.k==='on')||!facts.some(c=>c.k==='near'&&c.t!=='chair'&&c.t!=='rug'))return
 let D=compile(map,clues).domains
 if(D.some(a=>a.length<2))return
 const {solutions,nodes}=solve(map,clues)
 if(solutions.length!==1)return
 const g=grade(map,clues)
 if(!level&&(g.left||g.rounds<2))return
 if(level===1&&(nodes<15||g.left>5))return
 if(level===2&&(g.left<4||nodes<38))return
 // Au moins un témoignage directionnel doit être indispensable.
 const without=clues.map(cs=>cs.filter(c=>c.k!=='dir'))
 if(solve(map,without).solutions.length<2)return
 return {clues,solution:p,effort:{...g,nodes}}
}
function tryPlan(level,r){
 let map=scene(level,r)
 if(!map)return
 for(let k=0;k<8;k++){
  let p=position(map,r)
  if(!p)continue
  for(let t=0;t<6;t++){
   let puzzle=build(map,p,level,r)
   if(puzzle)return {map,...puzzle,level}
  }
 }
}
function generate(level,seed,cap=300){
 let r=rng(seed)
 for(let t=0;t<cap;t++){
  let p=tryPlan(level,r)
  if(p)return {...p,seed,tries:t+1}
 }
}
return {openingPuzzle,reference,generate,describe,solve,compile,free,beside,grade,compare,cast,levels,places,thing,female,shuffle,rng,seq,tryPlan}
})()
if(typeof module!=='undefined')module.exports=Enquete
