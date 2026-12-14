import { toast, modal, sheet, el, esc } from './ui.js';
import { CONFIG } from './config.js';
import { latestRelease } from './cloud.js';

// ---------- private app updates (Android) ----------
export async function checkUpdate(quiet) {
  try {
    const rel = await latestRelease();
    if (!rel || rel.version_code <= (CONFIG.versionCode || 0)) { if (!quiet) toast('You have the latest version.'); return; }
    const mustUpdate = (CONFIG.versionCode || 0) < (rel.min_supported || 0);
    const v = await modal({ title: `Update ${rel.version_name} is ready`, html: `<p>${esc(rel.notes || '')}</p><p class="fine">${(rel.size_bytes / 1048576).toFixed(1)} MB</p>`, art: 'star', dismiss: !mustUpdate, buttons: [{ label: 'Update now', value: true, cls: 'honey' }, ...(mustUpdate ? [] : [{ label: 'Later', value: false }])] });
    if (v) runUpdate(rel);
  } catch (e) { if (!quiet) toast(e.message); }
}
async function runUpdate(rel) {
  const U = window.Capacitor?.Plugins?.AppUpdater;
  if (!U) return toast('Updater not available in this build.');
  const box = el('div', 'upd', `<h3>Downloading ${esc(rel.version_name)}</h3><i class="barw"><b></b></i><p class="fine">0%</p>`);
  const sh = sheet(box);
  const h = await U.addListener('progress', p => { const pct = Math.round(p.done / Math.max(1, p.total) * 100); box.querySelector('b').style.width = pct + '%'; box.querySelector('p').textContent = `${pct}% · ${(p.done / 1048576).toFixed(1)} MB`; });
  try {
    const r = await U.download({ url: rel.apk_url, sha256: rel.sha256, size: rel.size_bytes });
    box.querySelector('p').textContent = 'Download complete. SHA-256 matches.';
    const perm = await U.canInstall();
    if (!perm.allowed) { await modal({ title: 'One-time permission', html: '<p>Android will open settings. Turn on <b>Allow from this source</b> for EazyBee, then come back.</p>', art: 'lock' }); await U.openInstallSettings(); }
    await U.install({ path: r.path });
    box.querySelector('p').textContent = 'Android will ask you to confirm the install.';
  } catch (e) { box.querySelector('p').textContent = 'Update failed: ' + e.message + '. Your current app still works. Try again later.'; }
  finally { h?.remove?.(); }
}
