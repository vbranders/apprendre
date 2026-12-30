/* Le Carnet des mystères · Album facultatif
   Aucune requête au serveur au démarrage ni pour les notes ordinaires.
   Une seule entrée IndexedDB par installation, indépendante de la version
   du jeu et du cache du service worker. */
const Album=(()=>{
 const premier=32, nombre=15
 const base=new URL('./',document.baseURI)
 const cle='carnet-album:'+base.href
 const prive=id=>id>=premier&&id<premier+nombre
 let disponible=false

 // La comparaison porte sur toute la valeur du champ, telle quelle.
 // Le texte du carnet reste dans le navigateur.
 async function dossier(note){
  if(typeof note!=='string'||note.length!==16||!globalThis.crypto?.subtle)return null
  const sha=b=>crypto.subtle.digest('SHA-256',b)
  const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('')
  const chemin=await sha(new TextEncoder().encode('carnet-album-v1/'+note))
  if(hex(await sha(chemin))!=='74e08971a51737439c1bbf797404e8ab73988cf8534ba669ae85fe1a4f9dbb59')return null
  return new URL('albums/'+hex(chemin).slice(0,32)+'/',base)
 }

 // L'option n'est débloquée qu'après validation de la transaction entière.
 function stockage(donnees){
  return new Promise((ok,ko)=>{
   const ouverture=indexedDB.open(cle,1)
   let fini=false
   const echec=err=>{fini=true;ko(err)}
   ouverture.onupgradeneeded=()=>ouverture.result.createObjectStore('albums')
   ouverture.onerror=()=>echec(ouverture.error)
   ouverture.onblocked=()=>echec(new Error('Stockage occupé'))
   ouverture.onsuccess=()=>{
    const db=ouverture.result
    if(fini){db.close();return}
    try{
     const transaction=db.transaction('albums',donnees?'readwrite':'readonly')
     const magasin=transaction.objectStore('albums')
     const demande=donnees?magasin.put(donnees,'prive'):magasin.get('prive')
     transaction.oncomplete=()=>ok(demande.result)
     transaction.onabort=()=>echec(transaction.error)
    }catch(err){echec(err)}
    finally{db.close()}
   }
  })
 }

 function verifier(fiches){
  if(!Array.isArray(fiches)||fiches.length!==nombre)throw Error('Fiches incomplètes')
  const noms=new Set(Personnages.cast.filter((_,id)=>!prive(id)))
  for(const [i,f] of fiches.entries()){
   if(f.id!==premier+i||!['F','M'].includes(f.genre)||
      typeof f.nom!=='string'||!/^[A-Za-zÀ-ÖØ-öø-ÿŒœ]+$/.test(f.nom)||noms.has(f.nom)||
      !/^#[a-f0-9]{6}$/i.test(f.couleur))throw Error('Fiche invalide')
   noms.add(f.nom)
  }
  if(new Set(fiches.map(f=>f.nom[0])).size<8)throw Error('Initiales insuffisantes')
 }
 function image(octets){
  if(!(octets instanceof ArrayBuffer)||octets.byteLength<20)throw Error('Portrait incomplet')
  const v=new DataView(octets)
  if(v.getUint32(0)!==0x52494646||v.getUint32(8)!==0x57454250||
     v.getUint32(4,true)+8!==octets.byteLength)throw Error('Portrait invalide')
  return URL.createObjectURL(new Blob([octets],{type:'image/webp'}))
 }
 function installer(fiches){
  if(disponible)return
  verifier(fiches)
  const urls=[]
  try{
   for(const f of fiches)urls.push(image(f.octets))
  }catch(err){urls.forEach(u=>URL.revokeObjectURL(u));throw err}
  // Le moteur possède déjà les références vers ces tableaux.
  const {cast,female,portraits,couleurs}=Personnages
  for(const [i,{id,nom,genre,couleur}] of fiches.entries()){
   cast[id]=nom
   if(genre==='F'&&!female.includes(id))female.push(id)
   couleurs[id]=couleur
   portraits[id+'.webp']=urls[i]
  }
  disponible=true
 }
 async function restaurer(){
  try{
   const fiches=await stockage()
   if(fiches)installer(fiches)
  }catch{
   // Le stockage privé indisponible ne doit pas empêcher la partie classique.
  }
 }
 async function telecharger(url,signal){
  const rep=await fetch(url,{signal,cache:'no-store',mode:'same-origin',redirect:'error',referrerPolicy:'no-referrer'})
  if(rep.status!==200)throw Error('Fichier indisponible')
  return rep
 }
 async function obtenir(racine,signal,progression){
  if(disponible)return
  const fiches=await (await telecharger(new URL('fiches.json',racine),signal)).json()
  verifier(fiches)
  let index=0,complets=0
  async function lot(){
   while(index<nombre){
    const f=fiches[index++]
    const adresse=new URL(f.id+'-portrait.webp',racine)
    const rep=await telecharger(adresse,signal)
    f.octets=await rep.arrayBuffer()
    const src=image(f.octets)
    try{
     const img=new Image()
     img.src=src
     await img.decode()
     if(!img.naturalWidth)throw Error('Portrait illisible')
    }finally{URL.revokeObjectURL(src)}
    if(signal.aborted)return
    progression(++complets,nombre)
   }
  }
  await Promise.all([lot(),lot(),lot()])
  if(signal.aborted)throw Error('Annulé')
  await stockage(fiches)
  installer(fiches)
 }

 // Le choix des proches ne concerne que les enquêtes à venir.
 function distribution(famille){
  const proches=disponible&&!!famille
  return Personnages.cast.map((nom,id)=>prive(id)===proches?nom:null)
 }
 // Anciennes sauvegardes publiques ou mixtes. Les indices et les portraits
 // posés sont indexés par rôle. Ne changer que les interprètes indisponibles.
 function adapter(jeu){
  if(disponible||!jeu.actors.some(prive))return
  const noms=Personnages.cast
  const prises=new Set(jeu.actors.filter(id=>!prive(id)).map(id=>noms[id][0]))
  jeu.actors=jeu.actors.map(id=>{
   if(!prive(id))return id
   const choix=noms.findIndex((nom,j)=>nom&&!prive(j)&&!prises.has(nom[0]))
   prises.add(noms[choix][0])
   return choix
  })
 }
 return {get disponible(){return disponible},dossier,restaurer,obtenir,distribution,adapter}
})()
