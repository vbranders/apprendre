/* Le Carnet des mystères · Le menu ne conserve qu'une seule boîte de dialogue.
   Les préférences sont enregistrées dès leur modification. */
const Reglages=(()=>{
 const chemins={
  historique:'M3 11a9 9 0 1 1 2.4 7M3 4v7h7M12 7v5l3 2',
  jeu:'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M9 3v18M15 3v18M3 9h18M3 15h18M5 5l2 2m0-2L5 7m12 10 2 2m0-2-2 2',
  ambiance:'M5 13l3-10h8l3 10H5M12 13v8M8 21h8M16 13v4m0 0v.5M2 5l2 2M22 5l-2 2',
  reprendre:'M3 5a2 2 0 0 1 2-2h10l5 5v4M15 3v6h5M3 5v14a2 2 0 0 0 2 2h5M7 8h4M7 12h4M14 13l7 4-7 4z',
  refaire:'M3 4v7h7M3 11a9 9 0 1 1 2 7',
  suite:'M9 5l7 7-7 7',retour:'M10 5l-7 7 7 7M4 12h17',
  installer:'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5'
 }
 const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+chemins[k]+'"/></svg>'
 const ligne=(id,titre,detail,icone=id)=>'<button type="button" class="rubrique" id="opt-'+id+'">'+svg(icone)+
    '<span>'+titre+(detail?'<small>'+detail+'</small>':'')+'</span>'+svg('suite')+'</button>'
 function ouvrir(titre,contenu,retour){
  const bas=retour?'<button id="retourOptions">'+svg('retour')+'Options</button>':''
  dialog(titre,contenu+bas,[],'reglages'+(retour?' sousMenu':''))
  if(retour)$('retourOptions').onclick=()=>accueil(retour)
  $('modalName').tabIndex=-1
  $('modalName').focus({preventScroll:true})
 }
 function resumer(){
  const choix=E.levels[data.level]+' · '+data.taille
  $('nextLevel').textContent=choix
  $('difficulty').setAttribute('aria-label','Prochaine enquête, '+choix+' personnages. Modifier la difficulté ou le nombre de personnages.')
  $('difficulty').title=choix+' personnages'
 }
 function prochaine(){
  const descriptions=['Croiser les indices et éliminer les cases impossibles.',
   'Repérer les paires et raisonner sur la pièce de la victime.',
   'Combiner les positions possibles de plusieurs personnes.']
  const choix=(cle,options,desc)=>options.map(([i,t])=>
    '<label><input type="radio" name="'+cle+'" value="'+i+'"'+(data[cle]===i?' checked':'')+'><span>'+t+
    (desc?'<small>'+desc[i]+'</small>':'')+'</span></label>').join('')
  ouvrir('Prochaine enquête',
   '<fieldset class="niveaux"><legend>Difficulté</legend>'+choix('level',E.levels.map((t,i)=>[i,t]),descriptions)+'</fieldset>'+
   '<fieldset class="effectifs"><legend>Personnages, victime comprise</legend><div>'+
   choix('taille',[6,7,8].map(n=>[n,n+' <small>'+n+' × '+n+'</small>']))+'</div></fieldset>'+
   '<p class="precision">Votre enquête en cours reste ouverte.</p><button class="green" id="finChoix">Terminé</button>')
  for(const champ of $('body').querySelectorAll('input[type=radio]')){
   champ.onchange=()=>{
    if(!champ.checked)return
    data[champ.name]=+champ.value
    resumer();save();anticiper()
   }
  }
  $('finChoix').onclick=()=>$('modal').close()
 }
 function accueil(focus){
  const installer=installationCarnet.visible()
  ouvrir('Options',ligne('historique','Mes enquêtes','Reprendre ou recommencer')+
   ligne('jeu','Jeu','Croix, indices, texte et récit')+
   ligne('ambiance','Ambiance','Lumière, famille et sons')+
   (installer?'<button id="installerCarnet">'+svg('installer')+'Installer le jeu</button>':'')+
   '<p class="precision" id="etatInstallation" role="status"></p><small class="versionJeu"></small>')
  $('etatInstallation').textContent=installationCarnet.sousTitre()
  $('body').querySelector('.versionJeu').textContent='Le Carnet des mystères · v'+globalThis.CARNET_BUILD.split('.').slice(0,3).join('.')
  if(installer)$('installerCarnet').onclick=()=>{$('modal').close();installationCarnet.installer()}
  $('opt-historique').onclick=historique
  $('opt-jeu').onclick=jeu
  $('opt-ambiance').onclick=ambiance
  if(focus)$('opt-'+focus).focus()
 }
 function historique(){
  const autre=data.previous
  ouvrir('Mes enquêtes',
   '<p class="precision">'+savedNumber()+' · '+g.map.n+' personnages</p>'+
   ligne('continuer','Continuer cette enquête',E.places[g.place][0],'reprendre')+
   (autre?ligne('reprendre','Reprendre l’enquête n° '+autre.n,E.places[autre.g.place][0]+' · '+E.levels[autre.g.level]):'')+
   ligne('refaire','Recommencer cette enquête','Seules vos notes écrites seront conservées.')+
   '<p class="precision">Votre partie est enregistrée dans ce navigateur.</p>','historique')
  $('opt-continuer').onclick=()=>{$('modal').close();if(data.intro)$('enter').click()}
  if(autre)$('opt-reprendre').onclick=()=>{$('modal').close();swap()}
  $('opt-refaire').onclick=()=>{
   ouvrir('Recommencer ?',
    '<p>Les portraits, les croix et les dessins seront retirés. Vos notes écrites seront conservées.</p>'+
    '<button id="confirmerReprise" class="green">Recommencer</button><button id="annulerReprise">Annuler</button>','historique')
   $('annulerReprise').onclick=historique
   $('confirmerReprise').onclick=()=>{
    $('modal').close()
    remember();p=data.play={...blank(),notes:p.notes}
    selected=null;usePlacement('draft')
    if(data.intro){planPret=null;$('enter').click()}else draw()
   }
  }
 }
 const caseOption=(id,titre,note='')=>'<label class="preference"><input type="checkbox" id="'+id+'"><span>'+titre+
  (note?'<small>'+note+'</small>':'')+'</span></label>'
 function lier(...cles){
  for(const k of cles){
   const el=$(k)
   el.checked=!!data[k]
   el.onchange=()=>{
    data[k]=el.checked
    if(k==='bruits'&&!data.bruits)arreterBruit()
    if(k==='fast'&&data.fast)complete()
    if(k==='autoCross')p.skips=[]
    if(k==='big')document.documentElement.classList.toggle('big',!!data.big)
    if(['autoCross','auto','big'].includes(k))actualiserPlan()
    save()
   }
  }
 }
 function jeu(){
  ouvrir('Jeu',
   caseOption('autoCross','Croix automatiques','Sur la ligne et la colonne du portrait placé.')+
   caseOption('auto','Barrer les indices à la pose du portrait')+
   caseOption('big','Agrandir le texte')+caseOption('fast','Afficher le récit sans animation'),'jeu')
  lier('autoCross','auto','big','fast')
 }
 function ambiance(){
  ouvrir('Ambiance',`
    <label for="choixLumiere">Lumière du plan et du récit</label>
    <select id="choixLumiere">
      <option value="auto">Selon le récit</option>
      <option value="dawn">Petit matin</option>
      <option value="day">Journée</option>
      <option value="evening">Soirée</option>
      <option value="night">Nuit</option>
    </select>
    ${caseOption('famille','Famille','Uniquement vos proches dès la prochaine enquête.')}
    ${caseOption('bruits','Bruits du manoir')}
    <div class="disqueOptions">
      <div><strong>Tourne-disque</strong><button id="power"></button></div>
      <label for="vol">Volume <output id="volume" for="vol"></output></label>
      <input id="vol" type="range" min="0" max="100" step="1">
      <div id="audioStatus" role="status"></div>
    </div>`,'ambiance')
  const select=$('choixLumiere')
  select.value=data.ambiance||'auto'
  if(select.selectedIndex<0)select.value='auto'
  select.onchange=()=>{
   data.ambiance=select.value
   document.documentElement.dataset.light=lumiereChoisie()
   save()
  }
  lier('famille','bruits')
  relierTourneDisque()
 }
 return {accueil,prochaine,resumer}
})()
