/* TriCoach Pro - sync.js (localStorage, Supabase Cloud Sync, Intervals.icu) */

/* --- localStorage helpers --- */
function safeStorageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function safeStorageSet(key, val) {
  try {
    localStorage.setItem(key, val);
    return true;
  } catch (e) {
    console.warn('localStorage indisponible ou plein:', e);
    return false;
  }
}


/* --- saveState + Supabase cloud sync --- */
let _cloudPushTimer = null;
function saveState(skipCloud = false) {
  if (!skipCloud) state.lastModified = Date.now();
  safeStorageSet('tricoach_v13', JSON.stringify(state));
  if (!skipCloud && _sbClient && _sbUser) {
    clearTimeout(_cloudPushTimer);
    _cloudPushTimer = setTimeout(() => pushStateToCloud(true), 1500);
  }
}

// ================= SUPABASE CLOUD SYNC =================
let _sbClient = null;
let _sbUser = null;
const DEFAULT_SB_URL = 'https://umudjurbgyyvcjxjmbuu.supabase.co';
const DEFAULT_SB_KEY = 'sb_publishable_oC3q4rh0n9eLDLuswW6NlQ_79kcXD2k';
function getSbConfig() {
  const saved = safeParseJson(safeStorageGet('tricoach_sb_cfg'), null) || {};
  return {
    url: saved.url || DEFAULT_SB_URL,
    key: saved.key || DEFAULT_SB_KEY,
    email: saved.email || ''
  };
}
function saveSbConfig(url, key, email) {
  safeStorageSet('tricoach_sb_cfg', JSON.stringify({ url, key, email }));
}
function updateCloudBadge(label, cls = '') {
  const b = document.getElementById('cloudStatusBadge');
  if (!b) return;
  b.className = 'badge' + (cls ? ' ' + cls : '');
  b.textContent = label;
}
async function connectSupabase() {
  const url = (document.getElementById('sbUrl')?.value || DEFAULT_SB_URL).trim();
  const key = (document.getElementById('sbKey')?.value || DEFAULT_SB_KEY).trim();
  const email = (document.getElementById('sbEmail')?.value || '').trim();
  const password = document.getElementById('sbPassword')?.value || '';
  if (!url || !key || !email || !password) {
    showToast("Renseigne URL, Anon Key, e-mail et mot de passe");
    return;
  }
  if (!window.supabase) { showToast("SDK Supabase non chargé (vérifie le réseau)"); return; }
  try {
    saveSbConfig(url, key, email);
    _sbClient = window.supabase.createClient(url, key);
    let { data, error } = await _sbClient.auth.signInWithPassword({ email, password });
    if (error && /invalid login/i.test(error.message)) {
      const signUpRes = await _sbClient.auth.signUp({ email, password });
      if (signUpRes.error) throw signUpRes.error;
      data = signUpRes.data;
    } else if (error) {
      throw error;
    }
    _sbUser = data?.user || null;
    if (_sbUser) {
      updateCloudBadge('Connecté ✓', 'green');
      showToast("☁️ Cloud Supabase connecté !");
      await pullStateFromCloud(true);
    }
  } catch (e) {
    updateCloudBadge('Erreur', 'red');
    showToast("Erreur Supabase : " + (e.message || e));
  }
}
async function pushStateToCloud(silent = false) {
  if (!_sbClient || !_sbUser) { if (!silent) showToast("Connecte-toi d'abord à Supabase"); return; }
  try {
    const payload = { user_id: _sbUser.id, data: state, updated_at: new Date().toISOString() };
    const { error } = await _sbClient.from('user_state').upsert(payload, { onConflict: 'user_id' });
    if (error) throw error;
    const el = document.getElementById('cloudLastSync');
    if (el) el.textContent = `Dernière sauvegarde cloud : ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
    if (!silent) showToast("☁️ Données sauvegardées dans le cloud !");
  } catch (e) {
    if (!silent) showToast("Erreur sauvegarde cloud : " + (e.message || e));
  }
}
async function pullStateFromCloud(silent = false) {
  if (!_sbClient || !_sbUser) { if (!silent) showToast("Connecte-toi d'abord à Supabase"); return; }
  // Annule un push différé pour éviter qu'un ancien état local n'écrase le cloud
  clearTimeout(_cloudPushTimer);
  try {
    const { data, error } = await _sbClient.from('user_state').select('data, updated_at').eq('user_id', _sbUser.id).single();
    if (error && error.code !== 'PGRST116') throw error;
    if (data && data.data && typeof data.data === 'object') {
      const remoteTs = Number(data.data.lastModified) || (data.updated_at ? Date.parse(data.updated_at) : 0) || 0;
      const localTs = Number(state.lastModified) || 0;
      const forceApply = !silent;
      const el = document.getElementById('cloudLastSync');
      if (forceApply || remoteTs >= localTs || localTs === 0) {
        state = ensureStateShape({
          ...state,
          ...data.data,
          profile: { ...state.profile, ...(data.data.profile || {}) },
          metrics: { ...state.metrics, ...(data.data.metrics || {}) },
          lastModified: Math.max(remoteTs, localTs)
        });
        migrateFeedbackKeysToIso();
        migrateLegacyWeekKeys();
        saveState(true);
        renderAll();
        if (el) el.textContent = `Dernière synchro cloud : ${new Date(data.updated_at).toLocaleString('fr-FR')}`;
        if (!silent) showToast("⬇️ Données restaurées depuis le cloud !");
      } else {
        if (el) el.textContent = `Version locale plus récente conservée (cloud : ${new Date(data.updated_at).toLocaleString('fr-FR')})`;
        await pushStateToCloud(true);
      }
    } else if (!silent) {
      showToast("Aucune sauvegarde cloud trouvée — clique sur Sauvegarder");
    }
  } catch (e) {
    if (!silent) showToast("Erreur restauration cloud : " + (e.message || e));
  }
}
async function disconnectSupabase() {
  clearTimeout(_cloudPushTimer);
  if (_sbClient) await _sbClient.auth.signOut().catch(() => {});
  _sbUser = null;
  _sbClient = null;
  updateCloudBadge('Déconnecté');
  showToast("Cloud déconnecté");
}
async function autoRestoreSupabaseSession() {
  const cfg = getSbConfig();
  if (document.getElementById('sbUrl')) document.getElementById('sbUrl').value = cfg.url || '';
  if (document.getElementById('sbKey')) document.getElementById('sbKey').value = cfg.key || '';
  if (document.getElementById('sbEmail')) document.getElementById('sbEmail').value = cfg.email || '';
  if (!cfg.url || !cfg.key || !window.supabase) return;
  try {
    _sbClient = window.supabase.createClient(cfg.url, cfg.key);
    const { data } = await _sbClient.auth.getSession();
    if (data?.session?.user) {
      _sbUser = data.session.user;
      updateCloudBadge('Connecté ✓', 'green');
      await pullStateFromCloud(true);
    }
  } catch (e) {}
}

// Re-synchronisation automatique au retour au premier plan (PWA iOS / onglet web)
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible') {
    if (_sbClient && _sbUser) {
      await pullStateFromCloud(true);
    } else if (typeof renderAll === 'function') {
      const local = safeParseJson(safeStorageGet('tricoach_v13'), null);
      if (local && typeof local === 'object') {
        state = ensureStateShape(local);
      }
      renderAll();
    }
    const fiveMin = 5 * 60 * 1000;
    if (
      state.profile?.ivAthlete &&
      state.profile?.ivKey &&
      Date.now() - (Number(state.lastIvSync) || 0) > fiveMin &&
      typeof syncIntervals === 'function'
    ) {
      syncIntervals(true).catch(() => {});
    }
  }
});


/* --- export/import JSON --- */
function exportUserData() {
  const dateStr = getTodayIso();
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tricoach-backup-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("📤 Sauvegarde .json téléchargée !");
}

function importUserData(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const imported = JSON.parse(e.target.result);
      if (!imported || typeof imported !== 'object') throw new Error("Format invalide");
      state = ensureStateShape({
        ...state,
        ...imported,
        profile: { ...state.profile, ...(imported.profile && typeof imported.profile === 'object' ? imported.profile : {}) },
        metrics: { ...state.metrics, ...(imported.metrics && typeof imported.metrics === 'object' ? imported.metrics : {}) }
      });
      migrateFeedbackKeysToIso();
      migrateLegacyWeekKeys();
      saveState();
      renderAll();
      if (state.profile.ivAthlete && state.profile.ivKey) {
        const st = document.getElementById('connStatus');
        if (st) { st.textContent = "Connecté ✓"; st.classList.add('live'); }
      }
      showToast("📥 Données importées avec succès !");
    } catch (err) {
      showToast("Erreur : fichier .json invalide");
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

/* --- Intervals.icu workout builder & push --- */
function scaleIvDocByReps(ivDoc, targetMin) {
  if (!ivDoc || typeof ivDoc !== 'string') return ivDoc;
  const targetSec = Math.max(600, Math.round((Number(targetMin) || 30) * 60));
  const vma = Number(state.profile?.vma) || DEFAULTS.vma;

  const parseStepSec = (line) => {
    const t = String(line || '').trim();
    if (!t.startsWith('-')) return 0;
    // Distance explicite (mtr / km) ou grand nombre suivi de m (ex: 400m, 1000m)
    const dm = t.match(/^-\s*(\d+(?:\.\d+)?)\s*(mtr|km|m)\b(?!\s*\d+\s*s)/i);
    if (dm) {
      const val = Number(dm[1]);
      const unit = dm[2].toLowerCase();
      if (unit === 'mtr' || unit === 'km' || (unit === 'm' && val >= 100)) {
        const meters = unit === 'km' ? val * 1000 : val;
        // Estime la durée depuis l'allure écrite dans la ligne (ex: 3:47-3:55/km)
        const pm = t.match(/(\d+):(\d{2})(?:-(\d+):(\d{2}))?\s*\/km/i);
        let secPerKm = 3600 / Math.max(8, vma * 0.88);
        if (pm) {
          const s1 = Number(pm[1]) * 60 + Number(pm[2]);
          const s2 = pm[3] ? (Number(pm[3]) * 60 + Number(pm[4])) : s1;
          secPerKm = (s1 + s2) / 2;
        }
        return Math.round((meters / 1000) * secPerKm);
      }
    }
    const hm = t.match(/^-\s*(?:(\d+)\s*h)?\s*(?:(\d+)\s*m(?!tr))?\s*(?:(\d+)\s*s)?\b/i);
    if (hm && (hm[1] || hm[2] || hm[3])) {
      return (Number(hm[1] || 0) * 3600) + (Number(hm[2] || 0) * 60) + Number(hm[3] || 0);
    }
    return 0;
  };

  const isTimeStepLine = (line) => {
    const m = String(line || '').match(/^\s*-\s*((?:\d+\s*h)?(?:\s*\d+\s*m(?!tr))?(?:\s*\d+\s*s)?)(?:\s|$)/i);
    if (!m || !m[1] || !m[1].trim()) return false;
    const tok = m[1].trim();
    if (/^\d+\s*m$/i.test(tok) && parseInt(tok, 10) >= 100) return false;
    return true;
  };

  const replaceTimeToken = (line, newSec) => {
    const rounded = Math.max(60, Math.round(newSec / 60) * 60);
    const m = String(line || '').match(/^(\s*-\s*)((?:\d+\s*h)?(?:\s*\d+\s*m(?!tr))?(?:\s*\d+\s*s)?)(\s*.*)$/i);
    if (!m || !m[2] || !m[2].trim()) return line;
    const tok = m[2].trim();
    if (/^\d+\s*m$/i.test(tok) && parseInt(tok, 10) >= 100) return line;
    return `${m[1]}${secToIvDur(rounded)}${m[3]}`;
  };

  const rawBlocks = ivDoc.trim().split(/\n\s*\n/).map(b => b.split('\n'));
  const blocks = rawBlocks.map(lines => {
    const head = (lines[0] || '').trim();
    const repMatch = head.match(/^(.*?)(\d+)\s*x$/i);
    if (repMatch) {
      const unitSec = lines.slice(1).reduce((s, l) => s + parseStepSec(l), 0);
      const r = Math.max(1, parseInt(repMatch[2], 10));
      return { kind: 'repeat', prefix: repMatch[1], lines, origR: r, r, unitSec };
    }
    const kind = /^warmup/i.test(head) ? 'warmup' : (/^cooldown/i.test(head) ? 'cooldown' : 'steady');
    const sec = lines.slice(1).reduce((s, l) => s + parseStepSec(l), 0);
    return { kind, lines, sec };
  });

  const adjustWarmupCooldown = (diffSec) => {
    const wu = blocks.find(b => b.kind === 'warmup' && b.sec > 0 && b.lines.length === 2 && isTimeStepLine(b.lines[1]));
    const cd = blocks.find(b => b.kind === 'cooldown' && b.sec > 0 && b.lines.length === 2 && isTimeStepLine(b.lines[1]));
    if (wu && cd) {
      const wuNew = Math.max(480, Math.min(1800, wu.sec + diffSec * 0.55));
      const cdNew = Math.max(300, Math.min(1200, cd.sec + diffSec * 0.45));
      wu.lines[1] = replaceTimeToken(wu.lines[1], wuNew);
      cd.lines[1] = replaceTimeToken(cd.lines[1], cdNew);
    } else if (wu) {
      const wuNew = Math.max(480, Math.min(2400, wu.sec + diffSec));
      wu.lines[1] = replaceTimeToken(wu.lines[1], wuNew);
    } else if (cd) {
      const cdNew = Math.max(300, Math.min(1800, cd.sec + diffSec));
      cd.lines[1] = replaceTimeToken(cd.lines[1], cdNew);
    }
  };

  const repeats = blocks.filter(b => b.kind === 'repeat' && b.unitSec > 0);
  const totalDur = () => blocks.reduce((s, b) => s + (b.kind === 'repeat' ? b.r * b.unitSec : b.sec), 0);

  if (repeats.length) {
    // Ajuste UNIQUEMENT le nombre de répétitions (jamais la durée d'un intervalle ni d'une récup)
    const fixedSec = blocks.filter(b => b.kind !== 'repeat').reduce((s, b) => s + b.sec, 0);
    const origRepSec = repeats.reduce((s, b) => s + b.origR * b.unitSec, 0);
    const desiredRepSec = Math.max(repeats.reduce((s, b) => s + b.unitSec, 0), targetSec - fixedSec);
    const repRatio = origRepSec > 0 ? desiredRepSec / origRepSec : 1;
    repeats.forEach(b => {
      b.r = Math.max(1, Math.min(20, Math.round(b.origR * repRatio)));
    });
    // Affinage : retire 1 rep tant qu'on dépasse fortement targetSec (sans descendre sous 1)
    let guard = 0;
    while (totalDur() > targetSec + 120 && guard < 20) {
      const cand = repeats.filter(b => b.r > 1).sort((a, b) => b.r - a.r)[0];
      if (!cand) break;
      cand.r -= 1;
      guard++;
    }
    // Si encore trop long/court après ajustement des reps, adapte doucement warmup/cooldown
    const diff = targetSec - totalDur();
    if (Math.abs(diff) > 240) adjustWarmupCooldown(diff);
    repeats.forEach(b => { b.lines[0] = `${b.prefix || ''}${b.r}x`; });
    return blocks.map(b => b.lines.join('\n')).join('\n\n');
  }

  // Séance continue sans répétitions (ex: Endurance Z2) : uniquement si 1 seule étape temps dans le bloc
  const steadyBlocks = blocks.filter(b => b.kind === 'steady' && b.sec > 0 && b.lines.length >= 2);
  const singleTimeSteady = steadyBlocks.find(b => {
    const stepLines = b.lines.slice(1).filter(l => l.trim().startsWith('-'));
    return stepLines.length === 1 && isTimeStepLine(stepLines[0]);
  });
  if (singleTimeSteady) {
    const otherSec = blocks.filter(b => b !== singleTimeSteady).reduce((s, b) => s + b.sec, 0);
    const newSec = Math.max(300, targetSec - otherSec);
    const stepIdx = singleTimeSteady.lines.findIndex((l, i) => i > 0 && isTimeStepLine(l));
    if (stepIdx > 0) singleTimeSteady.lines[stepIdx] = replaceTimeToken(singleTimeSteady.lines[stepIdx], newSec);
    return blocks.map(b => b.lines.join('\n')).join('\n\n');
  }

  // Bloc multi-étapes sans rép (ex: 2000m + 2000m + 1000m) : conserve les intervalles intacts, ajuste warmup/cooldown
  const diff = targetSec - totalDur();
  if (Math.abs(diff) > 120) {
    adjustWarmupCooldown(diff);
    return blocks.map(b => b.lines.join('\n')).join('\n\n');
  }
  return ivDoc;
}

function mapSportToIntervalsType(sport) {
  if (/Vélo|HT D100|MyWhoosh|Bike/i.test(sport)) return 'Ride';
  if (/CAP|Run/i.test(sport)) return 'Run';
  if (/Natation|Swim/i.test(sport)) return 'Swim';
  return 'Workout';
}

function secToIvDur(sec) {
  const s = Math.max(0, Math.round(sec));
  if (s % 60 === 0) return `${s / 60}m`;
  const m = Math.floor(s / 60), rem = s % 60;
  return m > 0 ? `${m}m${rem}s` : `${rem}s`;
}

function scaleErgStepsByReps(ergSteps, targetMin) {
  if (!Array.isArray(ergSteps) || !ergSteps.length) return ergSteps;
  const targetSec = Math.max(300, Math.round(targetMin * 60));
  const hasInterval = ergSteps.some(s => s.t === 'interval' || s.t === 'repeat');
  const origTotal = ergSteps.reduce((sum, s) => {
    if (s.t === 'interval' || s.t === 'repeat') return sum + (s.r || s.reps || 1) * ((s.onD || 0) + (s.offD || 0));
    return sum + (s.d || 0);
  }, 0);
  if (origTotal <= 0) return ergSteps;
  const ratio = targetSec / origTotal;

  if (!hasInterval) {
    // Séance continue (Z2) : on conserve un plancher warmup/cooldown (5') et on ajuste le steady
    let wu = ergSteps.filter(s => s.t === 'warmup').reduce((sum, s) => sum + s.d, 0);
    let cd = ergSteps.filter(s => s.t === 'cooldown').reduce((sum, s) => sum + s.d, 0);
    const minEdge = 300;
    const newWu = Math.min(wu, Math.max(minEdge, Math.round((wu * ratio) / 30) * 30));
    const newCd = Math.min(cd, Math.max(minEdge, Math.round((cd * ratio) / 30) * 30));
    const rem = Math.max(300, targetSec - newWu - newCd);
    const steadyTotal = ergSteps.filter(s => s.t === 'steady').reduce((sum, s) => sum + s.d, 0) || 1;
    return ergSteps.map(s => {
      if (s.t === 'warmup') return { ...s, d: newWu };
      if (s.t === 'cooldown') return { ...s, d: newCd };
      if (s.t === 'steady') return { ...s, d: Math.max(60, Math.round((s.d / steadyTotal) * rem)) };
      return { ...s };
    });
  }

  // Séance à intervalles : on conserve onD/offD, on planche warmup (10') / cooldown (5'), et on ajuste le nombre de répétitions r
  const origWu = ergSteps.filter(s => s.t === 'warmup').reduce((sum, s) => sum + s.d, 0);
  const origCd = ergSteps.filter(s => s.t === 'cooldown').reduce((sum, s) => sum + s.d, 0);
  const newWu = origWu ? Math.max(Math.min(origWu, 600), Math.round((origWu * Math.min(1, ratio)) / 60) * 60) : 0;
  const newCd = origCd ? Math.max(300, Math.round((origCd * Math.min(1, ratio)) / 60) * 60) : 0;
  const availMain = Math.max(300, targetSec - newWu - newCd);

  let usedMain = 0;
  const scaled = ergSteps.map(s => {
    if (s.t === 'warmup') return { ...s, d: newWu };
    if (s.t === 'cooldown') return { ...s, d: newCd };
    if (s.t === 'interval' || s.t === 'repeat') {
      const unit = (s.onD || 0) + (s.offD || 0);
      const origR = s.r || s.reps || 1;
      const newR = unit > 0 ? Math.max(1, Math.round(availMain / unit)) : origR;
      usedMain += newR * unit;
      return { ...s, r: newR };
    }
    return { ...s };
  });
  // Absorbe l'écart résiduel dans le cooldown (plancher 3')
  const diff = targetSec - (newWu + newCd + usedMain);
  if (Math.abs(diff) >= 60) {
    for (let i = scaled.length - 1; i >= 0; i--) {
      if (scaled[i].t === 'cooldown') {
        scaled[i].d = Math.max(180, scaled[i].d + diff);
        break;
      }
    }
  }
  return scaled;
}

function computeTssFromErgSteps(ergSteps) {
  if (!Array.isArray(ergSteps) || !ergSteps.length) return null;
  let totalTss = 0;
  ergSteps.forEach(s => {
    if (s.t === 'warmup' || s.t === 'cooldown') {
      const avgP = ((Number(s.pLow) || 0) + (Number(s.pHigh) || 0)) / 2;
      totalTss += ((Number(s.d) || 0) / 3600) * avgP * avgP * 100;
    } else if (s.t === 'steady') {
      const p = Number(s.p) || 0;
      totalTss += ((Number(s.d) || 0) / 3600) * p * p * 100;
    } else if (s.t === 'interval') {
      const r = Number(s.r) || 1;
      const onP = Number(s.onP) || 0;
      const offP = Number(s.offP) || 0;
      totalTss += r * (((Number(s.onD) || 0) / 3600) * onP * onP * 100 + ((Number(s.offD) || 0) / 3600) * offP * offP * 100);
    }
  });
  return Math.round(totalTss);
}

function parseCssToSec(cssStr) {
  const s = String(cssStr || state.profile?.css || DEFAULTS.css || '1:50').trim();
  const m = s.match(/^(\d{1,2})\s*[:'m]\s*(\d{1,2})/);
  if (!m) return 110;
  const sec = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  return Math.max(65, Math.min(210, sec));
}
function formatSwimPaceUnit(secPer100) {
  const s = Math.max(60, Math.min(240, Math.round(secPer100)));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}/100m`;
}
function buildSwimIntervalsDoc(w) {
  const cssSec = parseCssToSec(state.profile?.css);
  const easyPace = formatSwimPaceUnit(cssSec + 12);
  const cssPace = formatSwimPaceUnit(cssSec);
  const fastPace = formatSwimPaceUnit(cssSec - 4);
  const dur = Math.max(20, Number(w.dur) || 45);
  const isQuality = (Number(w.zHigh) || 0) >= 8;
  const name = w.name || '';
  const estTotalM = Math.max(800, Math.round((dur * 0.72 * 60 / (cssSec + 8)) * 100 / 100) * 100);
  const wu = estTotalM >= 1800 ? 400 : 300;
  const cd = 200;
  const mainM = Math.max(400, estTotalM - wu - cd);

  if (/Pyramide/i.test(name)) {
    const peak = mainM >= 1600 ? '\n- 400mtr ' + cssPace + ' Pace\n- 25s' : '';
    return `Warmup\n- ${wu}mtr ${easyPace} Pace\n\nMain set\n- 100mtr ${fastPace} Pace\n- 15s\n- 200mtr ${cssPace} Pace\n- 20s\n- 300mtr ${cssPace} Pace\n- 25s${peak}\n- 300mtr ${cssPace} Pace\n- 25s\n- 200mtr ${cssPace} Pace\n- 20s\n- 100mtr ${fastPace} Pace\n\nCooldown\n- ${cd}mtr ${easyPace} Pace`;
  }
  if (isQuality) {
    const repDist = mainM >= 1400 ? 200 : 100;
    const reps = Math.max(3, Math.min(12, Math.round(mainM / repDist)));
    const restSec = repDist === 200 ? 20 : 15;
    return `Warmup\n- ${wu}mtr ${easyPace} Pace\n\n4x\n- 50mtr ${easyPace} Pace\n- 15s\n\nMain set\n${reps}x\n- ${repDist}mtr ${cssPace} Pace\n- ${restSec}s\n\nCooldown\n- ${cd}mtr ${easyPace} Pace`;
  }
  const blockDist = mainM >= 1200 ? 300 : 200;
  const reps = Math.max(2, Math.min(8, Math.round((mainM - 200) / blockDist)));
  return `Warmup\n- ${wu}mtr ${easyPace} Pace\n\n4x\n- 50mtr ${easyPace} Pace\n- 15s\n\nEndurance\n${reps}x\n- ${blockDist}mtr ${easyPace} Pace\n- 20s\n\nCooldown\n- ${cd}mtr ${easyPace} Pace`;
}

function buildIntervalsWorkoutDoc(w) {
  const type = w.disc === 'ride' ? 'Ride' : w.disc === 'run' ? 'Run' : w.disc === 'swim' ? 'Swim' : mapSportToIntervalsType(w.sport);
  const p = (v) => `${Math.round(v * 100)}%`;

  if (type === 'Ride' && Array.isArray(w.ergSteps) && w.ergSteps.length) {
    const lines = [];
    const warmups = w.ergSteps.filter(s => s.t === 'warmup');
    const cooldowns = w.ergSteps.filter(s => s.t === 'cooldown');
    const mids = w.ergSteps.filter(s => s.t !== 'warmup' && s.t !== 'cooldown');

    if (warmups.length) {
      lines.push("Warmup");
      warmups.forEach(s => lines.push(`- ${secToIvDur(s.d)} ${p(s.pLow)}-${p(s.pHigh)}`));
      lines.push("");
    }
    if (mids.length) {
      const hasInterval = mids.some(s => s.t === 'interval');
      lines.push(hasInterval ? "Main set" : "Endurance");
      mids.forEach(s => {
        if (s.t === 'steady') lines.push(`- ${secToIvDur(s.d)} ${p(s.p)}`);
        else if (s.t === 'interval') {
          lines.push(`${s.r}x`);
          lines.push(`- ${secToIvDur(s.onD)} ${p(s.onP)}`);
          lines.push(`- ${secToIvDur(s.offD)} ${p(s.offP)}`);
        }
      });
      lines.push("");
    }
    if (cooldowns.length) {
      lines.push("Cooldown");
      cooldowns.forEach(s => lines.push(`- ${secToIvDur(s.d)} ${p(s.pLow)}-${p(s.pHigh)}`));
    }
    return lines.join("\n").trim();
  }

  const r = (typeof w.ratio === 'number' && w.ratio > 0) ? w.ratio : 1;
  const scReps = (baseReps, minReps = 1) => Math.max(minReps, Math.round(baseReps * r));
  const scWarmup = (sec) => secToIvDur(Math.max(Math.min(sec, 600), Math.round((sec * Math.min(1, r)) / 60) * 60));
  const scCooldown = (sec) => secToIvDur(Math.max(300, Math.round((sec * Math.min(1, r)) / 60) * 60));

  if (type === 'Run' && w.ivDoc) return w.ivDoc;
  if (type === 'Run') {
    const name = w.name || '';
    const vma = Number(state.profile.vma) || DEFAULTS.vma;
    const kHr = getKarvonenZ2HrPct();
    const wuHr = `${kHr.lowPct}-${kHr.highPct}% HR`;
    const cdHr = `${kHr.coolLowPct}-${kHr.coolHighPct}% HR`;
    if (/Seuil|Blocs/i.test(name)) {
      return `Warmup\n- ${scWarmup(900)} ${wuHr}\n\n${scReps(3)}x\n- 8m ${vmaRangeToIvPace(0.85, 0.88, vma)} Pace\n- 2m30s\n\nCooldown\n- ${scCooldown(600)} ${cdHr}`;
    }
    if (/Fartlek|30\/30/i.test(name)) {
      const reps = scReps(10, 4);
      return `Warmup\n- ${scWarmup(900)} ${wuHr}\n\n${reps}x\n- 30s ${vmaRangeToIvPace(1.00, 1.05, vma)} Pace\n- 30s\n\nRest\n- 4m\n\n${reps}x\n- 30s ${vmaRangeToIvPace(1.00, 1.05, vma)} Pace\n- 30s\n\nCooldown\n- ${scCooldown(540)} ${cdHr}`;
    }
    if (/Pyramide/i.test(name)) {
      return `Warmup\n- ${scWarmup(900)} ${wuHr}\n\nMain set\n- 1m ${vmaRangeToIvPace(0.92, 0.95, vma)} Pace\n- 30s\n- 2m ${vmaRangeToIvPace(0.88, 0.92, vma)} Pace\n- 1m\n- 3m ${vmaRangeToIvPace(0.85, 0.88, vma)} Pace\n- 1m30s${r >= 0.85 ? `\n- 4m ${vmaRangeToIvPace(0.84, 0.87, vma)} Pace\n- 2m` : ''}\n- 3m ${vmaRangeToIvPace(0.85, 0.88, vma)} Pace\n- 1m30s\n- 2m ${vmaRangeToIvPace(0.88, 0.92, vma)} Pace\n- 1m\n- 1m ${vmaRangeToIvPace(0.92, 0.95, vma)} Pace\n\nCooldown\n- ${scCooldown(600)} ${cdHr}`;
    }
    if (/Lignes Droites/i.test(name)) {
      return `Warmup\n- ${Math.max(20, w.dur - 7)}m ${wuHr}\n\n${scReps(5, 3)}x\n- 15s ${vmaRangeToIvPace(0.95, 1.00, vma)} Pace\n- 45s`;
    }
    return `Endurance Z2\n- ${w.dur}m ${wuHr}`;
  }

  if (type === 'Swim') {
    if (w.ivDoc && String(w.ivDoc).trim()) return String(w.ivDoc).trim();
    return buildSwimIntervalsDoc(w);
  }

  return `${w.desc}\n\nDurée cible : ${w.dur} min | TSS estimé : ${w.tss}`;
}

async function pushWorkoutToIntervals(w, iso, toastLabel, opts = {}) {
  if (!state.profile.ivAthlete || !state.profile.ivKey) {
    if (!opts.silent) {
      showToast("Configure d'abord ton ID et Clé API Intervals.icu");
      switchTab('profile');
    }
    return false;
  }
  if (!w || Number(w.dur) <= 0) return false;
  const auth = 'Basic ' + btoa('API_KEY:' + state.profile.ivKey);
  const startTime = opts.startTime || '08:00:00';
  const ivType = w.disc === 'ride' ? 'Ride' : w.disc === 'run' ? 'Run' : w.disc === 'swim' ? 'Swim' : mapSportToIntervalsType(w.sport);
  const payload = {
    category: 'WORKOUT',
    start_date_local: `${iso}T${startTime}`,
    type: ivType,
    name: `${w.name}`,
    description: buildIntervalsWorkoutDoc(w),
    moving_time: Math.round(w.dur * 60),
    icu_training_load: Math.round(Number(w.tss) || 0)
  };
  try {
    let existingId = opts.existingEventId || null;
    if (!existingId && Array.isArray(opts.existingEvents)) {
      const match = opts.existingEvents.find(ev =>
        ev && ev.category === 'WORKOUT'
        && String(ev.start_date_local || '').slice(0, 10) === iso
        && (ev.type === ivType || String(ev.name || '').trim() === payload.name)
      );
      if (match && match.id) existingId = match.id;
    }
    const url = existingId
      ? `https://intervals.icu/api/v1/athlete/${state.profile.ivAthlete}/events/${existingId}`
      : `https://intervals.icu/api/v1/athlete/${state.profile.ivAthlete}/events`;
    const res = await fetch(url, {
      method: existingId ? 'PUT' : 'POST',
      headers: { 'Authorization': auth, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    if (!opts.silent && toastLabel) showToast(toastLabel);
    return true;
  } catch (e) {
    if (!opts.silent) showToast("Erreur lors de l'envoi vers Intervals.icu");
    return false;
  }
}
async function pushDayToIntervals(dayIdx) {
  const w = buildWeekPlan(state.activeWeek)[dayIdx];
  if (!w || Number(w.dur) <= 0) {
    showToast("Aucune séance à envoyer ce jour-là.");
    return;
  }
  const iso = getIsoForWeekDay(state.activeWeek, dayIdx);
  const hasSec = Boolean(w.secondary && Number(w.secondary.dur) > 0);
  const ok1 = await pushWorkoutToIntervals(w, iso, hasSec ? '' : `📤 "${w.name}" (blocs structurés Garmin) envoyé !`, { silent: hasSec });
  if (hasSec) {
    const secTime = w.secondary.isBrick ? '09:30:00' : '18:00:00';
    const ok2 = await pushWorkoutToIntervals(w.secondary, iso, '', { startTime: secTime, silent: true });
    if (ok1 && ok2) showToast(`📤 2 séances envoyées (${w.name} + ${w.secondary.name}) !`);
    else if (ok1 || ok2) showToast(`⚠️ 1 séance sur 2 envoyée vers Intervals.icu`);
    else showToast("Erreur lors de l'envoi vers Intervals.icu");
  }
}
async function pushSecondaryToIntervals(dayIdx) {
  const w = buildWeekPlan(state.activeWeek)[dayIdx];
  if (!w || !w.secondary || Number(w.secondary.dur) <= 0) return;
  const iso = getIsoForWeekDay(state.activeWeek, dayIdx);
  const secTime = w.secondary.isBrick ? '09:30:00' : '18:00:00';
  return pushWorkoutToIntervals(w.secondary, iso, `📤 "${w.secondary.name}" envoyé vers Intervals !`, { startTime: secTime });
}
async function pushTodayToIntervals() {
  const dayIdx = getTodayJsIndex();
  const w = getTodayAdaptedWorkout().workout;
  const iso = getIsoForWeekDay(state.activeWeek, dayIdx);
  return pushWorkoutToIntervals(w, iso, `📤 "${w?.name || ''}" (adapté) envoyé vers Intervals !`);
}
async function pushWeekToIntervals() {
  if (!state.profile.ivAthlete || !state.profile.ivKey) {
    showToast("Configure d'abord ton ID et Clé API Intervals.icu");
    switchTab('profile');
    return;
  }
  const week = buildWeekPlan(state.activeWeek);
  const todayIso = getTodayIso();
  const startIso = getIsoForWeekDay(state.activeWeek, 0);
  const endIso = getIsoForWeekDay(state.activeWeek, 6);
  const items = [];
  week.forEach((w, idx) => {
    const iso = getIsoForWeekDay(state.activeWeek, idx);
    if (iso < todayIso) return;
    if (w && Number(w.dur) > 0 && !w.aiPending) {
      items.push({ w, iso, startTime: '08:00:00' });
    }
    if (w && w.secondary && Number(w.secondary.dur) > 0) {
      items.push({ w: w.secondary, iso, startTime: w.secondary.isBrick ? '09:30:00' : '18:00:00' });
    }
  });
  if (!items.length) {
    showToast("Aucune séance à venir à envoyer sur cette semaine.");
    return;
  }
  const btn = document.getElementById('btnPushWeekIv');
  if (btn) btn.disabled = true;
  showToast(`📤 Synchronisation de ${items.length} séance(s) vers Intervals.icu…`);
  let existingEvents = [];
  try {
    const auth = 'Basic ' + btoa('API_KEY:' + state.profile.ivKey);
    const evRes = await fetch(`https://intervals.icu/api/v1/athlete/${state.profile.ivAthlete}/events?oldest=${startIso}&newest=${endIso}`, {
      headers: { 'Authorization': auth }
    });
    if (evRes.ok) {
      const data = await evRes.json();
      if (Array.isArray(data)) existingEvents = data;
    }
  } catch (_) {}
  let okCount = 0;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const ok = await pushWorkoutToIntervals(it.w, it.iso, '', {
      startTime: it.startTime,
      existingEvents,
      silent: true
    });
    if (ok) okCount++;
  }
  if (btn) btn.disabled = false;
  if (okCount === items.length) showToast(`✅ ${okCount} séance(s) envoyée(s) / mise(s) à jour sur Intervals.icu !`);
  else if (okCount > 0) showToast(`⚠️ ${okCount}/${items.length} séance(s) envoyée(s) vers Intervals.icu.`);
  else showToast("Erreur lors de l'envoi de la semaine vers Intervals.icu.");
}


/* --- Intervals.icu interval cache --- */
const _ivIntervalCache = new Map();

/* --- Intervals.icu laps & streams fetch --- */
async function fetchDetailedIntervalsForAct(act) {
  if (!act) return '';
  const already = formatDetailedActivityLaps(act);
  if (already) return already;
  if (!act.id || !state.profile.ivKey) return '';
  if (_ivIntervalCache.has(act.id)) {
    return _ivIntervalCache.get(act.id);
  }
  try {
    const auth = 'Basic ' + btoa('API_KEY:' + state.profile.ivKey);
    const res = await fetch(`https://intervals.icu/api/v1/activity/${encodeURIComponent(act.id)}/intervals`, {
      headers: { 'Authorization': auth }
    });
    if (!res.ok) return '';
    const data = await res.json();
    const enriched = {
      ...act,
      icu_intervals: Array.isArray(data) ? data : (Array.isArray(data?.icu_intervals) ? data.icu_intervals : [])
    };
    const formatted = formatDetailedActivityLaps(enriched);
    _ivIntervalCache.set(act.id, formatted);
    return formatted;
  } catch (e) {
    return '';
  }
}
function formatDetailedActivityLaps(act) {
  if (!act) return '';
  const list = Array.isArray(act.icu_intervals) && act.icu_intervals.length
    ? act.icu_intervals
    : (Array.isArray(act.intervals) && act.intervals.length
      ? act.intervals
      : (Array.isArray(act.laps) && act.laps.length ? act.laps : null));
  if (!list || !list.length) return '';
  const fmtDur = (sec) => {
    const t = Math.max(0, Math.round(Number(sec) || 0));
    const m = Math.floor(t / 60), rem = t % 60;
    return m > 0 ? `${m}'${String(rem).padStart(2, '0')}"` : `${rem}s`;
  };
  const fmtPace = (mps, isSwim) => {
    if (!mps || mps <= 0) return '';
    const secRef = Math.round((isSwim ? 100 : 1000) / mps);
    const m = Math.floor(secRef / 60), rem = secRef % 60;
    return `${m}'${String(rem).padStart(2, '0')}"/${isSwim ? '100m' : 'km'}`;
  };
  const typeStr = String(act.type || '');
  const isSwim = /swim/i.test(typeStr);
  const isRun = /run/i.test(typeStr);
  const lines = list.slice(0, 20).map((it, idx) => {
    const dur = it.moving_time || it.elapsed_time || 0;
    const dist = it.distance ? `${Math.round(it.distance)}m` : '';
    const hr = it.average_heartrate ? `${Math.round(it.average_heartrate)}bpm` : '';
    const maxHr = it.max_heartrate ? `max ${Math.round(it.max_heartrate)}` : '';
    const w = it.average_watts ? `${Math.round(it.average_watts)}W` : '';
    const cad = it.average_cadence ? `${Math.round(it.average_cadence)}rpm` : '';
    const pace = (isSwim || isRun) && it.average_speed ? fmtPace(it.average_speed, isSwim) : '';
    const zone = it.zone_info || it.type || '';
    const label = it.label || (it.type === 'RECOVERY' ? 'Récup' : `Bloc ${idx + 1}`);
    const metrics = [dist, fmtDur(dur), pace, w, hr, maxHr, cad, zone].filter(Boolean).join(' · ');
    return `  - ${label}: ${metrics}`;
  });
  return `Circuits/Intervalles réalisés (${lines.length}) :\n${lines.join('\n')}`;
}

const _ivStreamCache = new Map();
function summarizeActivityStreams(rawStreams, act) {
  if (!rawStreams || !act) return '';
  const pick = (name) => {
    if (Array.isArray(rawStreams)) {
      const found = rawStreams.find(s => s && s.type === name && Array.isArray(s.data));
      return found ? found.data : null;
    }
    return Array.isArray(rawStreams[name]) ? rawStreams[name] : null;
  };
  const hrArr = pick('heartrate');
  const wArr = pick('watts');
  const vArr = pick('velocity_smooth');
  const cadArr = pick('cadence');
  const altArr = pick('altitude');
  const timeArr = pick('time');
  const len = Math.max(hrArr?.length || 0, wArr?.length || 0, vArr?.length || 0);
  if (len < 60) return '';

  const typeStr = String(act.type || '');
  const isSwim = /swim/i.test(typeStr);
  const isRun = /run/i.test(typeStr);
  const isBike = /ride|bike|virtualride/i.test(typeStr);
  const avg = (arr) => arr.length ? arr.reduce((s, x) => s + x, 0) / arr.length : 0;
  const fmtPace = (mps) => {
    if (!mps || mps <= 0.3) return '';
    const sec = Math.round((isSwim ? 100 : 1000) / mps);
    return `${Math.floor(sec / 60)}'${String(sec % 60).padStart(2, '0')}"/${isSwim ? '100m' : 'km'}`;
  };

  // Filtrage des points actifs (ignore les pauses évidentes)
  const pts = [];
  for (let i = 0; i < len; i++) {
    const hr = hrArr ? Number(hrArr[i]) : 0;
    const w = wArr ? Number(wArr[i]) : 0;
    const v = vArr ? Number(vArr[i]) : 0;
    const cad = cadArr ? Number(cadArr[i]) : 0;
    const alt = altArr ? Number(altArr[i]) : NaN;
    const active = isBike ? (w > 15 || v > 1.0 || hr > 80) : ((isRun || isSwim) ? (v > 0.4 || hr > 80) : hr > 70);
    if (!active) continue;
    pts.push({
      hr: hr >= 60 && hr <= 230 ? hr : 0,
      w: w >= 0 && w <= 2000 ? w : 0,
      v: v > 0.3 && v <= 25 ? v : 0,
      cad: cad > 10 && cad <= 240 ? cad : 0,
      alt
    });
  }
  if (pts.length < 45) return '';

  const n = pts.length;
  const t1 = pts.slice(0, Math.floor(n / 3));
  const t2 = pts.slice(Math.floor(n / 3), Math.floor((2 * n) / 3));
  const t3 = pts.slice(Math.floor((2 * n) / 3));
  const lines = [];

  const hr1 = avg(t1.map(p => p.hr).filter(Boolean));
  const hr2 = avg(t2.map(p => p.hr).filter(Boolean));
  const hr3 = avg(t3.map(p => p.hr).filter(Boolean));
  const hrMax = Math.max(0, ...pts.map(p => p.hr));
  if (hr1 > 0 && hr3 > 0) {
    const hrDriftPct = ((hr3 - hr1) / hr1) * 100;
    lines.push(`  - FC par tiers : ${Math.round(hr1)} → ${Math.round(hr2)} → ${Math.round(hr3)} bpm (dérive ${hrDriftPct >= 0 ? '+' : ''}${hrDriftPct.toFixed(1)}%, pic ${Math.round(hrMax)} bpm)`);
  }

  if (isBike && wArr) {
    const w1 = avg(t1.map(p => p.w));
    const w2 = avg(t2.map(p => p.w));
    const w3 = avg(t3.map(p => p.w));
    const wAll = pts.map(p => p.w);
    const wAvg = avg(wAll);
    const coastPct = Math.round((wAll.filter(x => x < 20).length / wAll.length) * 100);
    const wDeltaPct = w1 > 0 ? ((w3 - w1) / w1) * 100 : 0;
    lines.push(`  - Puissance par tiers : ${Math.round(w1)} → ${Math.round(w2)} → ${Math.round(w3)} W (moy ${Math.round(wAvg)} W, T3 vs T1 ${wDeltaPct >= 0 ? '+' : ''}${wDeltaPct.toFixed(1)}%, roue libre <20W : ${coastPct}%)`);
    if (hr1 > 0 && hr3 > 0 && w1 > 0 && w3 > 0) {
      const ef1 = w1 / hr1, ef3 = w3 / hr3;
      const efDrift = ((ef3 - ef1) / ef1) * 100;
      lines.push(`  - Efficacité (W/bpm) : T1 ${ef1.toFixed(2)} → T3 ${ef3.toFixed(2)} (${efDrift >= 0 ? '+' : ''}${efDrift.toFixed(1)}%${efDrift <= -6 ? ' · baisse d’efficacité/fatigue marquée' : ''})`);
    }
  } else if ((isRun || isSwim) && vArr) {
    const v1 = avg(t1.map(p => p.v).filter(Boolean));
    const v2 = avg(t2.map(p => p.v).filter(Boolean));
    const v3 = avg(t3.map(p => p.v).filter(Boolean));
    if (v1 > 0 && v3 > 0) {
      const vDeltaPct = ((v3 - v1) / v1) * 100;
      lines.push(`  - Allure par tiers : ${fmtPace(v1)} → ${fmtPace(v2)} → ${fmtPace(v3)} (vitesse T3 vs T1 ${vDeltaPct >= 0 ? '+' : ''}${vDeltaPct.toFixed(1)}%)`);
      if (hr1 > 0 && hr3 > 0) {
        const ef1 = (v1 * 60) / hr1, ef3 = (v3 * 60) / hr3;
        const efDrift = ((ef3 - ef1) / ef1) * 100;
        lines.push(`  - Efficacité aérobie (m/min÷bpm) : T1 ${ef1.toFixed(2)} → T3 ${ef3.toFixed(2)} (${efDrift >= 0 ? '+' : ''}${efDrift.toFixed(1)}%${efDrift <= -6 ? ' · dérive cardiaque marquée' : ''})`);
      }
    }
  }

  if (cadArr) {
    const c1 = avg(t1.map(p => p.cad).filter(Boolean));
    const c3 = avg(t3.map(p => p.cad).filter(Boolean));
    if (c1 > 0 && c3 > 0) {
      const unit = isBike ? 'rpm' : (isRun ? 'ppm' : 'mvts/min');
      lines.push(`  - Cadence : T1 ${Math.round(c1)} → T3 ${Math.round(c3)} ${unit}`);
    }
  }

  if (altArr) {
    let gain = 0;
    for (let i = 1; i < pts.length; i++) {
      const a0 = pts[i - 1].alt, a1 = pts[i].alt;
      if (!isNaN(a0) && !isNaN(a1)) {
        const d = a1 - a0;
        if (d > 0.3 && d < 15) gain += d;
      }
    }
    if (gain >= 20) lines.push(`  - D+ estimé sur la trace : ~${Math.round(gain)} m`);
  }

  const hrParts = String(state.profile?.hr || '').split('/').map(x => parseInt(x.trim(), 10));
  const maxHr = (hrParts.length === 2 && hrParts[1] >= 130) ? hrParts[1] : 0;
  if (maxHr && hrArr) {
    const hVals = pts.map(p => p.hr).filter(Boolean);
    if (hVals.length >= 30) {
      const zLow = Math.round((hVals.filter(h => h < maxHr * 0.78).length / hVals.length) * 100);
      const zMid = Math.round((hVals.filter(h => h >= maxHr * 0.78 && h < maxHr * 0.90).length / hVals.length) * 100);
      const zHigh = Math.max(0, 100 - zLow - zMid);
      lines.push(`  - Répartition FC estimée : ${zLow}% facile (<78%) / ${zMid}% tempo-seuil / ${zHigh}% intense (≥90%)`);
    }
  }

  if (!lines.length) return '';
  const durMin = timeArr && timeArr.length > 1 ? Math.round((Number(timeArr[timeArr.length - 1]) - Number(timeArr[0])) / 60) : Math.round((Number(act.moving_time) || 0) / 60);
  return `Analyse fine des courbes intra-séance (${durMin} min, ${n} points actifs) :\n${lines.join('\n')}`;
}

async function fetchDetailedStreamsForAct(act) {
  if (!act || !act.id || !state.profile.ivKey) return '';
  if (_ivStreamCache.has(act.id)) return _ivStreamCache.get(act.id);
  try {
    const auth = 'Basic ' + btoa('API_KEY:' + state.profile.ivKey);
    const url = `https://intervals.icu/api/v1/activity/${encodeURIComponent(act.id)}/streams?types=time,heartrate,watts,velocity_smooth,cadence,altitude`;
    const res = await fetch(url, { headers: { 'Authorization': auth } });
    if (!res.ok) return '';
    const data = await res.json();
    const formatted = summarizeActivityStreams(data, act);
    _ivStreamCache.set(act.id, formatted);
    return formatted;
  } catch (e) {
    return '';
  }
}

/* --- syncIntervals --- */
let _isSyncingIntervals = false;
async function syncIntervals(silent = false) {
  if (_isSyncingIntervals) return;
  if (!silent) saveProfile();
  if (!state.profile.ivAthlete || !state.profile.ivKey) {
    if (!silent) showToast("Saisis Athlete ID + Clé API");
    return;
  }
  _isSyncingIntervals = true;
  const auth = 'Basic ' + btoa('API_KEY:' + state.profile.ivKey);
  try {
    const today = getTodayIso();
    const d42 = addDaysIso(today, -42);
    const [wRes, aRes, w42Res] = await Promise.all([
      fetch(`https://intervals.icu/api/v1/athlete/${state.profile.ivAthlete}/wellness/${today}`, { headers: { 'Authorization': auth } }),
      fetch(`https://intervals.icu/api/v1/athlete/${state.profile.ivAthlete}/activities?oldest=${d42}&newest=${today}`, { headers: { 'Authorization': auth } }),
      fetch(`https://intervals.icu/api/v1/athlete/${state.profile.ivAthlete}/wellness?oldest=${d42}&newest=${today}`, { headers: { 'Authorization': auth } })
    ]);
    let anyOk = false;
    let w = {};
    if (wRes.ok) {
      anyOk = true;
      w = safeParseJson(await wRes.text(), {}) || {};
      if (w.ctl) state.metrics.ctl = Math.round(w.ctl);
      if (w.atl) state.metrics.atl = Math.round(w.atl);
      if (typeof state.metrics.ctl === 'number' && typeof state.metrics.atl === 'number') state.metrics.tsb = state.metrics.ctl - state.metrics.atl;
      if (w.hrv) { state.metrics.hrv = Math.round(w.hrv); state.metrics.hrvDate = today; }
      if (w.restingHR) state.metrics.rhr = w.restingHR;
      if (w.weight) state.metrics.weight = Number(w.weight).toFixed(1);
      if (w.sleepSecs) {
        const h = Math.floor(w.sleepSecs / 3600);
        const m = Math.round((w.sleepSecs % 3600) / 60);
        state.metrics.sleep = `${h}h${m.toString().padStart(2, '0')}`;
        state.metrics.sleepDate = today;
      }
      if (w.sleepScore) {
        state.metrics.sleepScore = Math.round(w.sleepScore);
        state.metrics.sleepScoreDate = today;
      }
    }
    if (aRes.ok) {
      anyOk = true;
      const acts = safeParseJson(await aRes.text(), []);
      if (Array.isArray(acts)) {
        state.activities28d = acts;
        const todayActs = acts.filter(a => (a.start_date_local || '').slice(0, 10) === today);
        let kcalSum = 0;
        todayActs.forEach(a => { kcalSum += computeActivityKcal(a); });
        state.metrics.sportKcal = Math.round(kcalSum);
      }
    }
    if (w42Res.ok) {
      anyOk = true;
      const w42 = safeParseJson(await w42Res.text(), null);
      if (Array.isArray(w42)) {
        state.wellness42d = w42;
        // Baseline 7j VFC calculée sur les jours précédents (hors aujourd'hui pour éviter le biais)
        const prevHrvVals = w42
          .filter(x => x.id && x.id < today && Number(x.hrv) > 0)
          .slice(-7)
          .map(x => Number(x.hrv));
        if (prevHrvVals.length) {
          state.metrics.hrvAvg = Math.round(prevHrvVals.reduce((a, b) => a + b, 0) / prevHrvVals.length);
        }
        // Repli sur les dernières valeurs connues avec date enregistrée
        if (!w.ctl && !w.atl) {
          const lastLoad = [...w42].reverse().find(x => Number(x.ctl) > 0 || Number(x.atl) > 0);
          if (lastLoad) {
            if (lastLoad.ctl) state.metrics.ctl = Math.round(lastLoad.ctl);
            if (lastLoad.atl) state.metrics.atl = Math.round(lastLoad.atl);
            if (typeof state.metrics.ctl === 'number' && typeof state.metrics.atl === 'number') state.metrics.tsb = state.metrics.ctl - state.metrics.atl;
          }
        }
        if (!w.hrv) {
          const lastHrv = [...w42].reverse().find(x => Number(x.hrv) > 0);
          if (lastHrv) {
            state.metrics.hrv = Math.round(lastHrv.hrv);
            state.metrics.hrvDate = lastHrv.id || '';
          }
        }
        if (!w.sleepSecs) {
          const lastSleep = [...w42].reverse().find(x => Number(x.sleepSecs) > 0);
          if (lastSleep) {
            const h = Math.floor(lastSleep.sleepSecs / 3600);
            const m = Math.round((lastSleep.sleepSecs % 3600) / 60);
            state.metrics.sleep = `${h}h${m.toString().padStart(2, '0')}`;
            state.metrics.sleepDate = lastSleep.id || '';
          }
        }
        if (!w.sleepScore) {
          const lastScore = [...w42].reverse().find(x => Number(x.sleepScore) > 0);
          if (lastScore) {
            state.metrics.sleepScore = Math.round(lastScore.sleepScore);
            state.metrics.sleepScoreDate = lastScore.id || '';
          }
        }
      }
    }
    if (!anyOk) throw new Error('API Error');
    detectAutoCalibration();
    const st = document.getElementById('connStatus');
    if (st) { st.textContent = "Connecté ✓"; st.classList.add('live'); }
    state.lastIvSync = Date.now();
    saveState(); renderAll();
    if (!silent) showToast("Synchronisé (Wellness + Charge 42j) !");
  } catch (e) {
    if (!silent) showToast("Erreur connexion (vérifie ID / Clé API)");
  } finally {
    _isSyncingIntervals = false;
  }
}

