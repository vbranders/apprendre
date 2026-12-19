/* Géométrie des outils. Les points des tracés sont en millièmes de leur
   surface, la gomme est de taille constante en pixels CSS. */
const Gestures=(()=>{
 const radius=16
 const tokenSize=.54
 function portraits(count,pin){
  if(count===1)return [{x:pin?.u??.5,y:pin?.v??.5,size:tokenSize}]
  const cols=Math.ceil(Math.sqrt(count)),rows=Math.ceil(count/cols)
  const size=count===2?.44:.85/cols
  return Array.from({length:count},(_,i)=>{
   const row=Math.floor(i/cols),width=Math.min(cols,count-row*cols)
   return {x:.5+(i%cols-(width-1)/2)*.92/cols,y:.5+(row-(rows-1)/2)*.92/cols,size}
  })
 }
 function bars(map,state,auto){
  const n=map.n,axes=new Set(),marks=new Map()
  if(auto){
   for(const k of Object.keys(state.board)){axes.add(k%n);axes.add(n+Math.floor(k/n))}
   for(const x of map.playable)if((axes.has(x%n)||axes.has(n+Math.floor(x/n)))&&!state.skips?.includes(x))marks.set(x,'auto')
  }
  for(const x of state.cross)marks.set(x,'manual')
  for(const x of Object.keys(state.board))marks.delete(+x)
  return marks
 }
 function mark(map,state,auto,x,add){
  if(!map.playable.includes(x)||state.board[x]!=null)return false
  if(bars(map,state,auto).has(x)===add)return false
  if(add){
   state.cross.push(x)
   state.skips=(state.skips||[]).filter(y=>y!==x)
  }else{
   state.cross=state.cross.filter(y=>y!==x)
   if(bars(map,state,auto).has(x))(state.skips??=[]).push(x)
  }
  return true
 }
 // Découpe chaque segment au bord du cercle, même lorsque les deux
 // extrémités sont dehors. Les fragments restent des traits indépendants.
 function cut(lines,page,rect,x,y){
  const sx=rect.width/1000,sy=rect.height/1000,r2=(radius+1)**2,out=[]
  let changed=false
  for(const line of lines){
   if(line.page!==page){out.push(line);continue}
   let pts=line.pts,part=[],hit=false,fragments=[]
   const append=(a,b)=>{if(!part.length||a!==part.at(-2)||b!==part.at(-1))part.push(a,b)}
   const flush=()=>{if(part.length>=4)fragments.push({page,pts:part});part=[]}
   if(pts.length===2&&((sx*pts[0]-x)**2+(sy*pts[1]-y)**2<r2))hit=true
   for(let j=2;j<pts.length;j+=2){
    let a=pts[j-2],b=pts[j-1],du=pts[j]-a,dv=pts[j+1]-b
    let u=sx*a-x,v=sy*b-y,dx=sx*du,dy=sy*dv
    const A=dx*dx+dy*dy,B=u*dx+v*dy,C=u*u+v*v-r2
    const det=B*B-A*C
    if(!A){if(C<0){hit=true;flush()}continue}
    const root=Math.sqrt(Math.max(0,det)),lo=Math.max(0,(-B-root)/A),hi=Math.min(1,(-B+root)/A)
    if(det<=0||hi<=lo){append(a,b);append(a+du,b+dv);continue}
    hit=true
    if(lo>0){append(a,b);append(a+du*lo,b+dv*lo)}
    flush()
    if(hi<1){append(a+du*hi,b+dv*hi);append(a+du,b+dv)}
   }
   if(hit){flush();out.push(...fragments);changed=true}else out.push(line)
  }
  return changed?out:lines
 }
 // Échantillonnage continu en cas de déplacement rapide ou au stylet.
 function trace(from,to,step,visit){
  if(!from)return visit(to.x,to.y)
  const dx=to.x-from.x,dy=to.y-from.y
  let steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/step))
  for(let i=1;i<=steps;i++)visit(from.x+dx*i/steps,from.y+dy*i/steps)
 }
 function rubGrid(map,state,auto,rect,x,y){
  const unit=rect.width/map.n,reach=radius/unit,N=map.n
  const marks=bars(map,state,auto),touched=new Set()
  for(const k of map.playable){
   const u=x/unit-k%N,v=y/unit-Math.floor(k/N),token=state.board[k]
   if(token){
    if(Math.hypot(u-token.u,v-token.v)<reach+tokenSize/2){
     delete state.board[k];state.done=false;state.skips=[]
     touched.add(k)
    }
    continue
   }
   if(marks.has(k)){
    // Distance aux deux diagonales de la croix, bornées à leurs extrémités.
    const a=Math.abs(u-.5),b=Math.abs(v-.5),t=Math.min(.27,(a+b)/2)
    if(Math.hypot(a-t,b-t)<reach+.04){
     mark(map,state,auto,k,false);touched.add(k)
    }
    continue
   }
   const guesses=state.draft[k]
   if(guesses?.length){
    const spots=portraits(guesses.length,state.pins?.[k])
    const remain=guesses.filter((_,i)=>Math.hypot(u-spots[i].x,v-spots[i].y)>reach+spots[i].size/2)
    if(remain.length!==guesses.length){state.draft[k]=remain;if(state.pins)delete state.pins[k];touched.add(k)}
   }
  }
  return touched.size>0
 }
 return {radius,tokenSize,portraits,bars,mark,cut,trace,rubGrid}
})()
if(typeof module!=='undefined')module.exports=Gestures
