/* Fenêtre d'information + liste des objets (fonctionne même sans WebGL). */
export const $ = id => document.getElementById(id);
export const DATA = JSON.parse($('donnees').textContent);

/* Crochets que la scène 3D branche plus tard (zoom caméra, lueur au survol) */
export const hooks = { ouvrir() {}, fermer() {}, survol() {} };

let retour = null, courant = null;
const tiroir = $('tiroir'), onglet = $('onglet'), boutons = document.querySelectorAll('#liste-objets button');

export function ouvrir(k){
  retour = document.activeElement; courant = k;
  $('m-titre').textContent = DATA[k].nom;
  $('m-annee').textContent = DATA[k].annee;
  $('m-texte').textContent = DATA[k].texte;
  $('bulle').style.display = 'none';
  $('fond').classList.add('ouvert');
  $('fermer').focus();
  hooks.ouvrir(k); marquer(k);
}
function fermer(refocus = true){ $('fond').classList.remove('ouvert'); if (refocus && retour) retour.focus(); courant = null; hooks.fermer(); marquer(null); }
function marquer(k){ boutons.forEach(b => b.classList.toggle('actif', b.dataset.key === k)); }
function basculer(ouvert){ tiroir.classList.toggle('ouvert', ouvert); onglet.setAttribute('aria-expanded', ouvert); $('chevron').textContent = ouvert ? '‹' : '›'; }

$('fermer').addEventListener('click', () => fermer());
$('fond').addEventListener('click', e => { if (e.target === $('fond')) fermer(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
onglet.addEventListener('click', () => {
  const ouvre = !tiroir.classList.contains('ouvert');
  basculer(ouvre);
  // Refermer le menu = on désélectionne l'objet et la caméra revient à la vue de base
  if (!ouvre && courant) fermer(false);
});
boutons.forEach(b => {
  const k = b.dataset.key;
  b.addEventListener('click', () => { ouvrir(k); if (matchMedia('(max-width:700px)').matches) basculer(false); });
  b.addEventListener('mouseenter', () => hooks.survol(k, true));
  b.addEventListener('mouseleave', () => hooks.survol(k, false));
  b.addEventListener('focus', () => { if (b.matches(':focus-visible')) hooks.survol(k, true); });
  b.addEventListener('blur', () => hooks.survol(k, false));
});
