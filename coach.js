/* TriCoach Pro - coach.js (Coach IA, Prompts, Super-Action Proxy, Appels API) */
/* Version stabilisée : génération JSON légère + construction déterministe ivDoc / ergSteps + budget Build corrigé */

/* --- buildWorkoutCatalogPrompt --- */
function buildWorkoutCatalogPrompt() {
  const lines = [];
  for (const [cat, arr] of Object.entries(WORKOUT_LIBRARY)) {
    const discLabel = cat.startsWith('swim') ? 'swim'
      : cat.startsWith('bike_brick') ? 'ride'
      : cat.startsWith('bike') ? 'ride'
      : cat.startsWith('run') ? 'run'
      : 'strength';
    arr.forEach(w => {
      lines.push(`${w.id}|${discLabel}|${cat}|${w.name}|${w.dur}'|TSS${w.tss}|Z1-2:${w.zLow}/Z3+:${w.zHigh}|${(w.tags || []).join(',')}`);
    });
  }
  return lines.join('\n');
}

/* --- Construction déterministe des exports Intervals.icu (ivDoc & ergSteps) --- */
function buildFallbackErgSteps(durMin, zLowMin = 0, zHighMin = 0, name = '') {
  const totalSec = Math.max(600, Math.round((Number(durMin) || 45) * 60));
  const lowName = String(name || '').toLowerCase();
  const wu = Math.min(600, Math.round(totalSec * 0.16));
  const cd = Math.min(480, Math.round(totalSec * 0.12));
  const midSec = Math.max(300, totalSec - wu - cd);

  if ((Number(zHighMin) || 0) >= 8 || /sweet|seuil|tempo|vo2|pma|seuil|interval|bloc/i.test(lowName)) {
    const isPma = /vo2|pma|30\/30|40\/20|intense/i.test(lowName);
    const isSweet = /sweet|tempo/i.test(lowName);
    const hiSec = Math.min(midSec * 0.68, Math.max(240, Math.round((Number(zHighMin) || 12) * 60)));
    const targetBlock = isPma ? 180 : (isSweet ? 480 : 300);
    const reps = Math.max(2, Math.min(isPma ? 8 : 6, Math.round(hiSec / targetBlock)));
    const onD = Math.max(60, Math.round(hiSec / reps));
    const offD = Math.max(60, Math.min(300, Math.round((midSec - reps * onD) / reps)));
    const onP = isPma ? 1.12 : (isSweet ? 0.89 : 0.96);
    const offP = isPma ? 0.52 : 0.56;
    return [
      { t: 'warmup', d: wu, pLow: 0.48, pHigh: 0.64 },
      { t: 'interval', r: reps, onD, offD, onP, offP },
      { t: 'cooldown', d: cd, pLow: 0.58, pHigh: 0.45 }
    ];
  }
  return [
    { t: 'warmup', d: wu, pLow: 0.46, pHigh: 0.60 },
    { t: 'steady', d: midSec, p: /r[ée]cup|z1/i.test(lowName) ? 0.52 : 0.64 },
    { t: 'cooldown', d: cd, pLow: 0.56, pHigh: 0.44 }
  ];
}

function buildBikeIvDocFromErg(ergSteps, fallbackDur = 45) {
  const fmtSec = (sec) => {
    const s = Math.max(15, Math.round(Number(sec) || 60));
    if (s % 60 === 0) return `${s / 60}m`;
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m > 0 ? `${m}m${r}s` : `${r}s`;
  };
  if (!Array.isArray(ergSteps) || !ergSteps.length) {
    return `Endurance Z2\n- ${Math.max(15, Math.round(Number(fallbackDur) || 45))}m 60-68% FTP`;
  }
  const lines = [];
  ergSteps.forEach(s => {
    if (!s) return;
    if (s.t === 'warmup') {
      lines.push(`Warmup\n- ${fmtSec(s.d)} ${Math.round((s.pLow || 0.48) * 100)}-${Math.round((s.pHigh || 0.62) * 100)}% FTP`);
    } else if (s.t === 'cooldown') {
      lines.push(`Cooldown\n- ${fmtSec(s.d)} ${Math.round((s.pLow || 0.58) * 100)}-${Math.round((s.pHigh || 0.45) * 100)}% FTP`);
    } else if (s.t === 'steady') {
      lines.push(`Main set\n- ${fmtSec(s.d)} ${Math.round((s.p || 0.64) * 100)}% FTP`);
    } else if (s.t === 'interval') {
      lines.push(`Main set\n${s.r || 3}x\n- ${fmtSec(s.onD)} ${Math.round((s.onP || 0.90) * 100)}% FTP\n- ${fmtSec(s.offD)} ${Math.round((s.offP || 0.55) * 100)}% FTP`);
    }
  });
  return lines.join('\n\n');
}

function buildRunIvDocFromWorkout(w) {
  const dur = Math.max(15, Math.round(Number(w.dur) || 40));
  const zHigh = Math.max(0, Math.round(Number(w.zHigh) || 0));
  const name = String(w.name || '').toLowerCase();
  const kHr = getKarvonenZ2HrPct();
  const vma = Number(state.profile?.vma) || DEFAULTS.vma;

  if (zHigh < 8 && !/tempo|seuil|vma|fractionn|fartlek|c[ôo]te|allure|bloc/i.test(name)) {
    const isRec = /r[ée]cup|z1/i.test(name);
    const hrRange = isRec ? `${kHr.coolLowPct}-${kHr.coolHighPct}% HR` : `${kHr.lowPct}-${kHr.highPct}% HR`;
    return `${isRec ? 'Récupération Z1' : 'Endurance Z2'}\n- ${dur}m ${hrRange}`;
  }

  const warmMin = Math.min(15, Math.max(8, Math.round(dur * 0.25)));
  const coolMin = Math.min(10, Math.max(5, Math.round(dur * 0.16)));
  const coreMin = Math.max(8, dur - warmMin - coolMin);
  const isVma = /vma|30\/30|40\/20|200|300|400|pma/i.test(name);
  const isThreshold = /seuil|10\s*k|allure|1000/i.test(name);

  if (isVma) {
    const reps = Math.max(6, Math.min(12, Math.round(coreMin / 2)));
    const pLow = kmhToIvPace(vma * 0.96);
    const pHigh = kmhToIvPace(vma * 1.02);
    return `Warmup\n- ${warmMin}m ${kHr.lowPct}-${kHr.highPct}% HR\n\nMain set\n${reps}x\n- 45s ${pLow}-${pHigh} Pace\n- 45s\n\nCooldown\n- ${coolMin}m ${kHr.coolLowPct}-${kHr.coolHighPct}% HR`;
  }
  if (isThreshold) {
    const reps = Math.max(2, Math.min(4, Math.round(Math.max(8, zHigh) / 5)));
    const onMin = Math.max(3, Math.min(8, Math.round(Math.max(8, zHigh) / reps)));
    const pLow = kmhToIvPace(vma * 0.85);
    const pHigh = kmhToIvPace(vma * 0.89);
    const remCool = Math.max(5, dur - warmMin - reps * onMin - (reps - 1) * 2);
    return `Warmup\n- ${warmMin}m ${kHr.lowPct}-${kHr.highPct}% HR\n\nMain set\n${reps}x\n- ${onMin}m ${pLow}-${pHigh} Pace\n- 2m\n\nCooldown\n- ${remCool}m ${kHr.coolLowPct}-${kHr.coolHighPct}% HR`;
  }
  // Tempo / Fartlek doux
  const reps = 2;
  const onMin = Math.max(4, Math.min(8, Math.round(Math.max(8, zHigh) / reps)));
  const pLow = kmhToIvPace(vma * 0.80);
  const pHigh = kmhToIvPace(vma * 0.84);
  const remCool = Math.max(5, dur - warmMin - reps * onMin - 2);
  return `Warmup\n- ${warmMin}m ${kHr.lowPct}-${kHr.highPct}% HR\n\nMain set\n${reps}x\n- ${onMin}m ${pLow}-${pHigh} Pace\n- 2m\n\nCooldown\n- ${remCool}m ${kHr.coolLowPct}-${kHr.coolHighPct}% HR`;
}

function buildStructuredIvDocFromWorkout(w) {
  if (!w || Number(w.dur) <= 0) return undefined;
  const disc = w.disc || inferDiscFromWorkout(w, null);
  if (disc === 'ride') {
    const steps = Array.isArray(w.ergSteps) && w.ergSteps.length
      ? w.ergSteps
      : buildFallbackErgSteps(w.dur, w.zLow, w.zHigh, w.name);
    return buildBikeIvDocFromErg(steps, w.dur);
  }
  if (disc === 'run') {
    return buildRunIvDocFromWorkout(w);
  }
  if (disc === 'swim') {
    return buildSwimIntervalsDoc({ name: w.name, dur: w.dur, zLow: w.zLow, zHigh: w.zHigh });
  }
  return undefined;
}

/* --- callGemini --- */
async function callGemini(promptText, imageData = null) {
  const parts = [{ text: promptText }];
  if (imageData && imageData.base64) {
    parts.push({ inline_data: { mime_type: imageData.mimeType || 'image/jpeg', data: imageData.base64 } });
  }
  const result = await fetchGeminiWithRetry(state.profile.geminiKey, { contents: [{ parts }] }, null, 30000, !imageData);
  if (!result.ok) {
    return { ok: false, error: result.res ? `Erreur IA (${result.res.status}) : ${result.data?.error?.message || 'Vérifie tes clés API.'}` : `Erreur réseau IA : ${result.error?.message || 'Indisponible'}` };
  }
  const text = result.data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim() || '';
  return { ok: true, text, model: result.model };
}

/* --- coach tips & expert prompt --- */
function getCoachTipForWorkout(w) {
  const hr = getHrZones();
  const isQuality = w.zHigh > 8;
  const isLong = w.dur >= 95;
  const isBike = w.disc === 'ride' || /Vélo|HT D100|MyWhoosh/.test(w.sport);
  const isRun = !isBike && (w.disc === 'run' || /CAP/.test(w.sport));
  const isSwim = !isBike && !isRun && (w.disc === 'swim' || /^Natation/i.test(w.sport));
  const isStrength = w.disc === 'strength' || /Renfo/.test(w.sport);
  const meso = getMesocycleWeekInfo(state.activeWeek);
  const activePains = getActivePains();

  if (activePains.length && /Prot\. Douleur|Prot\. Dos/.test(w.sport + ' ' + w.name)) {
    return "🛡️ Priorité santé : zéro recherche de performance aujourd'hui. Arrête immédiatement si la douleur dépasse 3/10 pendant ou 24h après.";
  }
  if (w.astreinte) {
    return "🚨 Mode astreinte : reste en aisance respiratoire stricte pour garder de la fraîcheur nerveuse si tu dois partir en intervention.";
  }
  if (w.isRaceDay) {
    return "🏁 Jour J : pars prudemment sur le premier tiers, applique ton plan de ravito sans improviser et profite de la course !";
  }
  if (w.isRecovery) {
    return "🧘 Récupération active stricte : effort très facile, zéro ego, l'objectif est d'assimiler la charge et de ressortir plus frais.";
  }
  if (meso.isDeload && !isStrength) {
    return "🪶 Semaine de décharge : la progression se fixe pendant l'assimilation. Résiste à l'envie d'allonger ou d'accélérer.";
  }
  if (w.coachTip && String(w.coachTip).trim()) {
    return String(w.coachTip).trim();
  }

  if (isSwim) {
    if (isQuality) return "🏊 Focalise-toi sur la glisse et le maintien des appuis coude haut en fin de bloc quand la fatigue monte. Récupération stricte au mur.";
    return "🏊 Travaille l'allongement, la respiration bilatérale et le gainage du bassin. Zéro tension dans les épaules.";
  }
  if (isBike) {
    if (isLong) return "🚴 Entraîne ton système digestif : vise 60 g de glucides/h dès les 20 premières minutes + 500–750 ml d'électrolytes/h. Cadence fluide 85–90 rpm.";
    if (isQuality) {
      return w.env === 'indoor'
        ? "🚴 En mode ERG sur le D100 : garde la cadence stable (85–92 rpm) sans chercher à anticiper les changements de watts. Ventile bien."
        : "🚴 Lisse ton effort sur les blocs sans à-coups. Si la dérive cardiaque explose au 2e bloc, réduis de 3–5 % la puissance cible.";
    }
    return `🚴 Séance de développement mitochondrial : reste strictement sous ${hr.z2High} bpm même dans les faux-plats.`;
  }
  if (isRun) {
    if (isQuality) return "🏃 Relâche les épaules et les mâchoires sur les portions rapides. Vise une exécution régulière (pas de départ trop rapide sur le 1er bloc).";
    return `🏃 Z2 stricte (≤ ${hr.z2High} bpm) : cadence souple (~175–180 spm) pour protéger les tendons et préparer tes jambes aux enchaînements vélo→CAP.`;
  }
  if (isStrength) {
    return "🏋️ Qualité de mouvement > charge. Privilégie le contrôle excentrique et termine par la mobilité GOWOD hanches/thorax.";
  }
  return "🎯 Reste à l'écoute de tes sensations internes et hydrate-toi bien avant et après la séance.";
}

function buildExpertTriathlonPrompt() {
  const upcoming = getGoalsWithCountdown().filter(g => g.daysTo >= 0);
  const primaryGoal = upcoming.find(g => g.prio === 'A') || upcoming[0];
  const focusDomain = primaryGoal ? `spécialiste triathlon & endurance préparant notamment "${primaryGoal.name}"` : 'spécialiste triathlon (S, M, L, XXL) & course à pied';
  return `Tu es un coach expert ${focusDomain}, maître de la physiologie d'endurance, de la polarisation 80/20, de la périodisation 3:1 et des adaptations individuelles.
Principes directeurs :
1. Polarisation stricte : ~80 % en Z1–Z2 contrôlé par la FC (Karvonen), ~20 % en Z3+ qualité ciblée.
2. Sécurité & longévité : protège toujours les zones douloureuses (substitution sans impact si bas du corps ≥ 4/10), intègre la charge cachée des sports annexes / gardes difficiles et les contraintes d'astreinte (indoor interruptible).
3. Spécificité & réalisme : adapte les séances à un athlète amateur (1 seule discipline par jour par défaut, au maximum 1 brique Vélo→CAP courte uniquement en Build/Pic, JAMAIS d'enchaînement des 3 sports hors jour de course). Veille à la cadence vélo (85–95 rpm), à l'économie de course, au travail CSS en natation et à la progressivité de reprise par discipline.
4. Matériel & contraintes personnelles de l'athlète : respecte strictement les disponibilités par jour, les volumes/fréquences max hebdo et les consignes personnelles de l'athlète.
5. Ton : direct, pragmatique, structuré et bienveillant. Pas de blabla générique ni de séances farfelues.
6. Langue : réponds STRICTEMENT en français dans TOUS les champs JSON (titres, weekBrief, focusGoal, sport, format, descriptions et conseils — zéro anglais).`;
}

/* --- coach review HTML --- */
function parseCoachReviewBlocks(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const text = raw.replace(/\r/g, '').trim();
  if (!text || text.startsWith('⏳') || text.startsWith('Erreur')) return null;
  const re = /(?:^|\n)\s*(?:#{1,4}\s*|\*{1,2}|[1-3][.)\-]\s*)?(Bilan technique|Impact r[eé]cup[eé]ration\s*\/\s*fatigue|Consigne pour demain)(?:\*{1,2})?\s*[:\-–—]?\s*/gi;
  const matches = [...text.matchAll(re)];
  if (matches.length < 2) return null;
  const sections = [];
  for (let i = 0; i < matches.length; i++) {
    const label = matches[i][1].replace(/\s+/g, ' ').trim();
    const start = matches[i].index + matches[i][0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : text.length;
    const body = text.slice(start, end).replace(/^\s*[:\-–—]\s*/, '').replace(/\*\*/g, '').trim();
    if (!body) continue;
    const low = label.toLowerCase();
    const kind = low.startsWith('bilan') ? 'tech' : low.startsWith('impact') ? 'fatigue' : 'tomorrow';
    sections.push({
      kind,
      title: kind === 'tech' ? 'Bilan technique' : kind === 'fatigue' ? 'Impact récupération/fatigue' : 'Consigne pour demain',
      body
    });
  }
  return sections.length >= 2 ? sections : null;
}

function renderCoachReviewHtml(raw, isToday = false) {
  const blocks = parseCoachReviewBlocks(raw);
  if (blocks) {
    return blocks.map(b =>
      `<div class="review-block ${b.kind}"><div class="review-block-head">${escapeHtml(b.title)}</div><div class="review-block-body">${formatSafeMultiline(b.body)}</div></div>`
    ).join('');
  }
  const heading = isToday ? 'Analyse du Coach (séance du jour) :' : 'Analyse du Coach :';
  return `<strong>${heading}</strong><br>${formatSafeMultiline(raw)}`;
}

/* --- analyzeWorkout & pending plan adjust --- */
async function analyzeWorkout(dayIdx) {
  const key = fbKey(state.activeWeek, dayIdx);
  const week = buildWeekPlan(state.activeWeek);
  const w = week[dayIdx];
  const fb = state.feedbacks[key];
  const iso = getIsoForWeekDay(state.activeWeek, dayIdx);
  const actsSameDay = Array.isArray(state.activities28d)
    ? state.activities28d.filter(a => (a.start_date_local || '').slice(0, 10) === iso)
    : [];
  const mainAct = actsSameDay.length
    ? actsSameDay.reduce((best, cur) => (cur.moving_time || 0) > (best.moving_time || 0) ? cur : best, actsSameDay[0])
    : null;

  state.coachReviews[key] = "⏳ Récupération des circuits & analyse du coach...";
  renderPlan();
  if (document.getElementById('tab-dashboard')?.classList.contains('active')) renderDashboard();

  let lapsBlock = '';
  let streamsBlock = '';
  if (actsSameDay.length) {
    const lapTexts = [];
    const streamTexts = [];
    for (const a of actsSameDay) {
      const [txt, stxt] = await Promise.all([
        fetchDetailedIntervalsForAct(a),
        fetchDetailedStreamsForAct(a)
      ]);
      if (txt) lapTexts.push(actsSameDay.length > 1 ? `[${a.name || a.type}]\n${txt}` : txt);
      if (stxt) streamTexts.push(actsSameDay.length > 1 ? `[${a.name || a.type}]\n${stxt}` : stxt);
    }
    lapsBlock = lapTexts.join('\n');
    streamsBlock = streamTexts.join('\n');
  }

  const m = state.metrics || {};
  const todayIso = getTodayIso();
  const hrvDelta = (m.hrv && m.hrvAvg) ? `${m.hrv - m.hrvAvg >= 0 ? '+' : ''}${Math.round(m.hrv - m.hrvAvg)} ms` : 'n/d';
  const hrvDateTxt = (m.hrvDate && m.hrvDate < todayIso) ? ` (relevé ${m.hrvDate})` : '';
  const sleepDateTxt = (m.sleepDate && m.sleepDate < todayIso) ? ` (relevé ${m.sleepDate})` : '';
  const acwr = m.ctl > 0 ? (m.atl / m.ctl).toFixed(2) : 'n/d';
  const activePains = getActivePains();
  const painTxt = activePains.length
    ? activePains.map(p => `${p.zone} (${p.score}/10)`).join(', ')
    : 'aucune';

  const doneSummary = mainAct
    ? actsSameDay.map(a => {
        const durMin = Math.round((a.moving_time || 0) / 60);
        const tss = a.icu_training_load != null ? Math.round(a.icu_training_load) : '?';
        const hr = a.average_heartrate ? `${Math.round(a.average_heartrate)} bpm` : 'n/d';
        const watts = a.icu_average_watts || a.average_watts ? `${Math.round(a.icu_average_watts || a.average_watts)} W` : '';
        const intensity = a.icu_intensity ? `IF ${Math.round(a.icu_intensity)}%` : '';
        const decoup = a.decoupling != null ? `découplage ${Number(a.decoupling).toFixed(1)}%` : '';
        return `${a.name || a.type} : ${durMin} min, TSS ${tss}, FC moy ${hr}${watts ? `, ${watts}` : ''}${intensity ? `, ${intensity}` : ''}${decoup ? `, ${decoup}` : ''}`;
      }).join('\n  ')
    : "Aucune activité Intervals.icu synchronisée pour cette date.";

  const nextDayIdx = dayIdx + 1;
  const tomorrow = nextDayIdx < 7 ? week[nextDayIdx] : null;
  const tomorrowTxt = tomorrow
    ? `${tomorrow.day} : ${tomorrow.name} (${tomorrow.sport}, ${tomorrow.dur} min, TSS ~${tomorrow.tss}, ${tomorrow.format})`
    : "Premier jour de la semaine suivante (à consulter selon plan 3:1).";

  const cmpDay = comparePlannedVsActual(w, mainAct, iso);
  const noteLow = (fb?.note || '').toLowerCase();
  const noteSignalsIssue = /rat[eé]e?|manqu[eé]e?|annul[eé]e?|abandon|stopp[eé]|malade|bless|douleur|trop dur|explos|cuit|vid[eé]|ko\b|impossible/i.test(noteLow);
  const rpeVal = fb ? (Number(fb.rpe) || 0) : 0;
  const hrvDrop = (m.hrv && m.hrvAvg) ? (m.hrv - m.hrvAvg) : 0;
  const isMissed = cmpDay.status === 'missed' || (/rat[eé]e?|manqu[eé]e?|annul[eé]e?|abandon|malade/i.test(noteLow) && !mainAct);
  const isUnder = cmpDay.status === 'under';
  const isTooHard = rpeVal >= 8
    || (rpeVal >= 7 && (Number(w.zHigh) || 0) <= 5)
    || (rpeVal >= 7 && Number(m.tsb) <= -18)
    || (rpeVal >= 7 && hrvDrop <= -8)
    || noteSignalsIssue;
  const needsAdjustCheck = isMissed || isUnder || isTooHard;
  const issueReasonTag = isMissed ? 'SÉANCE RATÉE / NON RÉALISÉE'
    : isUnder ? 'SÉANCE ÉCOURTÉE (< 70 %)'
    : isTooHard ? 'SÉANCE TROP DIFFICILE / FATIGUE ÉLEVÉE'
    : 'SÉANCE CONFORME';

  const upcomingCandidates = [];
  for (let offset = 1; offset <= 3; offset++) {
    const absIdx = dayIdx + offset;
    const targetWk = absIdx < 7 ? state.activeWeek : state.activeWeek + 1;
    const targetDayIdx = absIdx % 7;
    const targetWeekArr = targetWk === state.activeWeek ? week : buildWeekPlan(targetWk);
    const tw = targetWeekArr[targetDayIdx];
    if (!tw) continue;
    upcomingCandidates.push({
      week: targetWk,
      dayIdx: targetDayIdx,
      iso: getIsoForWeekDay(targetWk, targetDayIdx),
      day: tw.day,
      sport: tw.sport,
      name: tw.name,
      dur: tw.dur,
      tss: tw.tss,
      zLow: tw.zLow,
      zHigh: tw.zHigh,
      format: tw.format
    });
  }
  const upcomingTxt = upcomingCandidates.length
    ? upcomingCandidates.map(u => `  - week=${u.week}, dayIdx=${u.dayIdx} (${u.day} ${u.iso}) : ${u.sport} · ${u.name} (${u.dur} min, TSS ~${u.tss}, Z1-2 ${u.zLow}' / Z3+ ${u.zHigh}')`).join('\n')
    : '  (aucun jour suivant disponible)';

  const fbSummary = fb
    ? `RPE ${fb.rpe}/10 (${getRpeDescriptor(fb.rpe)}) · Ressenti : "${fb.note || 'aucune note'}"`
    : "Aucun feedback athlète saisi (analyse basée uniquement sur les données objectives).";

  const adjustInstruction = needsAdjustCheck
    ? `\n\nAJUSTEMENT DU PLAN (${issueReasonTag}) :
Cette séance semble ratée, écourtée ou anormalement exigeante. Évalue si 1 à 2 séances à venir ci-dessous doivent être ajustées. Ne modifie RIEN si ce n'est pas nécessaire.
Si et seulement si une modification concrète est pertinente, ajoute tout à la fin (après "Consigne pour demain") un bloc JSON strict au format :
<PLAN_ADJUST>
{"reason":"Justification factuelle en 1 phrase","changes":[{"week":${upcomingCandidates[0]?.week ?? state.activeWeek},"dayIdx":${upcomingCandidates[0]?.dayIdx ?? 0},"sport":"Vélo","name":"Titre court","format":"Continu Z2","dur":45,"tss":35,"zLow":45,"zHigh":0,"desc":"Consigne chiffrée précise"}]}
</PLAN_ADJUST>`
    : '';

  const prompt = `Tu es un coach triathlon / endurance exigeant, direct et factuel. Zéro blabla, zéro formule d'encouragement creuse, zéro emoji, pas d'introduction ni de conclusion.

Analyse cette séance en croisant :
1. Les données prévues vs réalisées (circuits/intervalles et courbes intra-séance si fournis).
2. Le ressenti subjectif (RPE et note) croisé avec la forme récente (TSB, VFC, sommeil, FC repos, douleurs).
3. L'impact concret sur la séance prévue demain.

DONNÉES :
- Statut détecté : ${issueReasonTag}
- Séance prévue : ${w.day} (${iso}) · ${w.sport} · ${w.name} (${w.dur} min, TSS cible ${w.tss}, ${w.format}). Détail cible : ${w.desc}
- Réalisé (Intervals.icu) : ${doneSummary}
${lapsBlock ? lapsBlock : '- Circuits/Intervalles : non disponibles dans Intervals.icu.'}
${streamsBlock ? streamsBlock : ''}
- Feedback athlète : ${fbSummary}
- Forme récente : TSB ${m.tsb ?? '?'}, CTL ${m.ctl ?? '?'}, ATL ${m.atl ?? '?'}, ACWR ${acwr}, VFC ${m.hrv ?? '?'} ms (moy 7j ${m.hrvAvg ?? '?'} ms, écart ${hrvDelta}${hrvDateTxt}), Sommeil ${m.sleep ?? '?'} (score ${m.sleepScore ?? '?'}${sleepDateTxt}), FC repos ${m.rhr ?? '?'} bpm.
- Douleurs actives : ${painTxt}
- Séance prévue demain : ${tomorrowTxt}
- Jours à venir modifiables :
${upcomingTxt}

FORMAT OBLIGATOIRE (3 titres exacts, 2 à 3 phrases courtes et chiffrées par bloc) :
Bilan technique
...
Impact récupération/fatigue
...
Consigne pour demain
...${adjustInstruction}`;

  const result = await fetchGeminiWithRetry(
    state.profile.geminiKey,
    { contents: [{ parts: [{ text: prompt }] }] },
    (s) => { state.coachReviews[key] = s; renderPlan(); },
    30000,
    true
  );
  if (!state.pendingPlanAdjusts || typeof state.pendingPlanAdjusts !== 'object') state.pendingPlanAdjusts = {};
  delete state.pendingPlanAdjusts[key];

  if (!result.ok) {
    state.coachReviews[key] = result.res ? `Erreur IA (${result.res.status}) : ${result.data?.error?.message || 'Clé API ou quota invalide.'}` : `Erreur réseau lors de l'analyse : ${result.error?.message || 'Indisponible'}`;
  } else {
    const rawText = result.data?.candidates?.[0]?.content?.parts?.[0]?.text || "Erreur de réponse IA (réponse vide).";
    const { cleanText, adjust } = extractAndValidatePlanAdjust(rawText, upcomingCandidates);
    state.coachReviews[key] = cleanText;
    if (adjust) {
      state.pendingPlanAdjusts[key] = {
        ...adjust,
        sourceIssue: issueReasonTag,
        createdAt: Date.now()
      };
    }
  }
  saveState(); renderAll();
  showToast(state.pendingPlanAdjusts[key] ? "Analyse prête · Ajustement du plan proposé" : "Analyse du coach prête");
}

function extractAndValidatePlanAdjust(rawText, allowedUpcoming) {
  const m = rawText.match(/<PLAN_ADJUST>\s*([\s\S]*?)\s*<\/PLAN_ADJUST>/i);
  const cleanText = rawText.replace(/<PLAN_ADJUST>[\s\S]*?<\/PLAN_ADJUST>/gi, '').trim();
  if (!m) return { cleanText, adjust: null };
  const parsed = safeParseJson(m[1], null);
  if (!parsed || !Array.isArray(parsed.changes) || !parsed.changes.length) {
    return { cleanText, adjust: null };
  }
  const allowedMap = new Map(allowedUpcoming.map(u => [`${u.week}_${u.dayIdx}`, u]));
  const changes = [];
  parsed.changes.slice(0, 3).forEach(ch => {
    if (!ch || typeof ch !== 'object') return;
    const wk = parseInt(ch.week, 10);
    const dIdx = parseInt(ch.dayIdx, 10);
    const slot = allowedMap.get(`${wk}_${dIdx}`);
    if (!slot) return;
    const dur = Math.max(0, Math.min(240, Math.round(Number(ch.dur) || 0)));
    const tss = Math.max(0, Math.min(300, Math.round(Number(ch.tss) || 0)));
    let zLow = Math.max(0, Math.round(Number(ch.zLow) || 0));
    let zHigh = Math.max(0, Math.round(Number(ch.zHigh) || 0));
    if (dur === 0) { zLow = 0; zHigh = 0; }
    else if (zLow + zHigh === 0) { zLow = dur; }
    changes.push({
      week: wk, dayIdx: dIdx, day: slot.day, iso: slot.iso,
      fromName: slot.name, fromDur: slot.dur, fromTss: slot.tss,
      sport: String(ch.sport || slot.sport).trim().slice(0, 40),
      name: String(ch.name || 'Séance ajustée').trim().slice(0, 80),
      format: String(ch.format || (dur === 0 ? 'Repos' : 'Adapté')).trim().slice(0, 40),
      dur, tss, zLow, zHigh,
      desc: String(ch.desc || (dur === 0 ? 'Repos complet et récupération.' : `${dur} min adaptés.`)).trim().slice(0, 360)
    });
  });
  if (!changes.length) return { cleanText, adjust: null };
  return {
    cleanText,
    adjust: {
      reason: String(parsed.reason || 'Ajustement proposé suite à la charge / au ressenti de la séance.').trim().slice(0, 220),
      changes
    }
  };
}

function renderPendingPlanAdjustHtml(reviewKey) {
  const adj = state.pendingPlanAdjusts && state.pendingPlanAdjusts[reviewKey];
  if (!adj || !Array.isArray(adj.changes) || !adj.changes.length) return '';
  if (!/^[a-zA-Z0-9_-]+$/.test(reviewKey)) return '';
  const items = adj.changes.map(c =>
    `<div class="plan-adjust-item"><strong>${escapeHtml(c.day)}</strong> : ${escapeHtml(c.fromName)} (${Number(c.fromDur)}' · TSS ${Number(c.fromTss)}) → <strong>${escapeHtml(c.name)}</strong> (${Number(c.dur)}' · TSS ${Number(c.tss)})</div>`
  ).join('');
  return `<div class="plan-adjust-box">
    <div class="plan-adjust-title">Ajustement proposé pour la suite du plan</div>
    <div style="font-size:11.5px; color:var(--text-2); margin-bottom:6px;">${escapeHtml(adj.reason)}</div>
    ${items}
    <div class="flex-gap" style="margin-top:8px;">
      <button type="button" class="btn-primary btn-sm" onclick="applyPendingPlanAdjust('${reviewKey}')">Appliquer au plan</button>
      <button type="button" class="btn-sm" onclick="dismissPendingPlanAdjust('${reviewKey}')">Ignorer</button>
    </div>
  </div>`;
}

function applyPendingPlanAdjust(reviewKey) {
  const adj = state.pendingPlanAdjusts && state.pendingPlanAdjusts[reviewKey];
  if (!adj || !Array.isArray(adj.changes)) return;
  if (!state.customOverrides || typeof state.customOverrides !== 'object') state.customOverrides = {};
  const touched = [];
  adj.changes.forEach(c => {
    const ovKey = getWeekDayKey(c.week, c.dayIdx);
    const spLow = String(c.sport || '').toLowerCase();
    const disc = /nat|swim/.test(spLow) ? 'swim' : /v[ée]lo|ht|ride|bike/.test(spLow) ? 'ride' : /cap|course|run/.test(spLow) ? 'run' : 'strength';
    const nextErg = (disc === 'ride' && c.dur > 0) ? buildFallbackErgSteps(c.dur, c.zLow, c.zHigh, c.name) : undefined;
    const nextIvDoc = c.dur > 0 ? buildStructuredIvDocFromWorkout({ ...c, disc, ergSteps: nextErg }) : undefined;
    state.customOverrides[ovKey] = {
      ...(state.customOverrides[ovKey] || {}),
      disc, sport: c.sport, name: c.name, format: c.format,
      dur: c.dur, tss: c.tss, zLow: c.zLow, zHigh: c.zHigh, desc: c.desc,
      ergSteps: nextErg, ivDoc: nextIvDoc, customByCoach: true
    };
    touched.push(c.day);
  });
  delete state.pendingPlanAdjusts[reviewKey];
  saveState();
  renderAll();
  showToast(`Plan ajusté : ${touched.join(', ')}`);
}

function dismissPendingPlanAdjust(reviewKey) {
  if (state.pendingPlanAdjusts && state.pendingPlanAdjusts[reviewKey]) {
    delete state.pendingPlanAdjusts[reviewKey];
    saveState();
    renderAll();
  }
}

/* --- AI season & week planning + readapt --- */
let _isGeneratingPlan = false;

function setAiPlanStatus(msg, isError = false) {
  const el = document.getElementById('aiPlanStatus');
  if (!el) return;
  if (!msg) { el.style.display = 'none'; el.textContent = ''; return; }
  el.style.display = 'block';
  el.style.color = isError ? 'var(--red)' : 'var(--text-2)';
  el.style.borderColor = isError ? 'var(--red)' : 'var(--border-subtle)';
  el.textContent = msg;
}

function setAiPlanButtonsDisabled(disabled) {
  ['btnGenAiWeek', 'btnGenSeason'].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.disabled = disabled;
  });
}

function extractVisibleAiText(data) {
  if (typeof data === 'string') return data.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const parts = data?.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts) && parts.length) {
    const nonThought = parts.filter(p => !p?.thought && typeof p?.text === 'string');
    const chosen = nonThought.length ? nonThought : parts.filter(p => typeof p?.text === 'string');
    return chosen.map(p => p.text || '').join('').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  }
  const openaiTxt = data?.choices?.[0]?.message?.content;
  if (typeof openaiTxt === 'string') return openaiTxt.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  if (typeof data?.text === 'string') return data.text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  return '';
}

function getAiFinishReason(data) {
  return String(data?.candidates?.[0]?.finishReason || data?.choices?.[0]?.finish_reason || '').toUpperCase();
}

function stripJsonNoise(raw) {
  let s = String(raw || '').replace(/^\uFEFF/, '').replace(/\u00A0/g, ' ').replace(/[\u201C\u201D\u201E]/g, '"').trim();
  let out = '';
  let inStr = false;
  let esc = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (esc) { out += ch; esc = false; continue; }
    if (ch === '\\' && inStr) { out += ch; esc = true; continue; }
    if (ch === '"') { inStr = !inStr; out += ch; continue; }
    if (inStr) {
      if (ch === '\n') { out += '\\n'; continue; }
      if (ch === '\r') { continue; }
      if (ch === '\t') { out += '\\t'; continue; }
      out += ch;
      continue;
    }
    if (ch === '/' && s[i + 1] === '/') {
      while (i < s.length && s[i] !== '\n') i++;
      continue;
    }
    out += ch;
  }
  return out.replace(/,\s*([}\]])/g, '$1').trim();
}

function extractBalancedJsonObject(str) {
  const s = String(str || '');
  const start = s.indexOf('{');
  if (start === -1) return null;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (esc) { esc = false; continue; }
    if (ch === '\\' && inStr) { esc = true; continue; }
    if (ch === '"') { inStr = !inStr; continue; }
    if (inStr) continue;
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return s.slice(start, i + 1);
    }
  }
  return null;
}

function extractTaggedJson(rawText, tagName) {
  if (!rawText || typeof rawText !== 'string') return null;
  const noThink = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const rxClosed = new RegExp(`<${tagName}>\\s*([\\s\\S]*?)\\s*<\\/${tagName}>`, 'i');
  const mClosed = noThink.match(rxClosed);
  let candidate = mClosed ? mClosed[1] : null;
  if (!candidate) {
    const rxOpen = new RegExp(`<${tagName}>\\s*([\\s\\S]*)$`, 'i');
    const mOpen = noThink.match(rxOpen);
    if (mOpen) candidate = mOpen[1];
  }
  if (!candidate) {
    const fence = noThink.match(/```(?:json)?\s*([\s\S]*?)(?:```|$)/i);
    candidate = fence ? fence[1] : noThink;
  }
  const cleaned = String(candidate).replace(/```json|```/gi, '').trim();
  const attempts = [cleaned];
  const balanced = extractBalancedJsonObject(cleaned);
  if (balanced && balanced !== cleaned) attempts.push(balanced);
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const slice = cleaned.slice(firstBrace, lastBrace + 1);
    if (!attempts.includes(slice)) attempts.push(slice);
  }
  const firstBrk = cleaned.indexOf('[');
  const lastBrk = cleaned.lastIndexOf(']');
  if (firstBrk !== -1 && lastBrk > firstBrk && (firstBrace === -1 || firstBrk < firstBrace)) {
    attempts.push(cleaned.slice(firstBrk, lastBrk + 1));
  }
  for (const att of attempts) {
    const p1 = safeParseJson(att, null);
    if (p1 && typeof p1 === 'object') return p1;
    const repaired = stripJsonNoise(att);
    const p2 = safeParseJson(repaired, null);
    if (p2 && typeof p2 === 'object') return p2;
  }
  return null;
}

function normalizeSeasonPhaseObj(p) {
  if (!p || typeof p !== 'object') return null;
  const name = String(p.name || p.nom || p.title || p.titre || '').trim().slice(0, 80);
  const period = String(p.period || p.periode || p['période'] || p.dates || '').trim().slice(0, 60);
  const focus = String(p.focus || p.description || p.objectif || p.details || p['détails'] || '').trim().slice(0, 260);
  const priority = String(p.priority || p.priorite || p['priorité'] || p.target || '').trim().slice(0, 30);
  if (!name && !focus) return null;
  return { name: name || 'Phase', period, focus, priority };
}

function extractSeasonPlan(rawText) {
  let parsed = extractTaggedJson(rawText, 'SEASON_PLAN');
  if (Array.isArray(parsed)) {
    const phases = parsed.slice(0, 8).map(normalizeSeasonPhaseObj).filter(Boolean);
    if (phases.length) return { summary: '', phases, tests: [], keyNotes: '', generatedAt: getTodayIso() };
    return null;
  }
  if (parsed && typeof parsed === 'object') {
    if (parsed.seasonPlan && typeof parsed.seasonPlan === 'object') parsed = parsed.seasonPlan;
    if (parsed.SEASON_PLAN && typeof parsed.SEASON_PLAN === 'object') parsed = parsed.SEASON_PLAN;
    const rawPhases = Array.isArray(parsed.phases) ? parsed.phases
      : (Array.isArray(parsed.blocs) ? parsed.blocs
      : (Array.isArray(parsed.etapes) ? parsed.etapes
      : (Array.isArray(parsed['étapes']) ? parsed['étapes']
      : (Array.isArray(parsed.steps) ? parsed.steps
      : (Array.isArray(parsed.roadmap) ? parsed.roadmap : [])))));
    const phases = rawPhases.slice(0, 8).map(normalizeSeasonPhaseObj).filter(Boolean);
    const rawTests = Array.isArray(parsed.tests) ? parsed.tests
      : (Array.isArray(parsed.calibrations) ? parsed.calibrations : []);
    const tests = rawTests
      .slice(0, 6)
      .filter(t => t && typeof t === 'object' && (t.type || t.period || t.periode || t['période']))
      .map(t => ({
        type: String(t.type || 'FTP').trim().slice(0, 20),
        period: String(t.period || t.periode || t['période'] || '').trim().slice(0, 50),
        reason: String(t.reason || t.raison || t.why || '').trim().slice(0, 160)
      }));
    const summary = String(parsed.summary || parsed.resume || parsed['résumé'] || parsed.overview || parsed.vision || '').trim().slice(0, 500);
    const keyNotes = String(parsed.keyNotes || parsed.notes || parsed.vigilance || parsed.conseils || '').trim().slice(0, 400);
    if (summary || phases.length > 0) {
      return { summary, phases, tests, keyNotes, generatedAt: getTodayIso() };
    }
  }
  return null;
}

function inferDiscFromWorkout(d, tpl) {
  const raw = String(d.disc || '').toLowerCase().trim();
  if (['swim', 'ride', 'run', 'strength'].includes(raw)) return raw;
  const tid = String(d.templateId || (tpl && tpl.id) || '').toLowerCase();
  if (tid.startsWith('sw_')) return 'swim';
  if (tid.startsWith('bk_') || tid.startsWith('br_')) return 'ride';
  if (tid.startsWith('rn_')) return 'run';
  if (tid.startsWith('st_')) return 'strength';
  const sp = String(d.sport || '').toLowerCase();
  if (/nat|swim|piscine/.test(sp)) return 'swim';
  if (/v[eé]lo|bike|ht|brique|brick/.test(sp)) return 'ride';
  if (/cap|run|course|footing/.test(sp)) return 'run';
  return 'strength';
}

function sanitizeAiErgSteps(rawSteps) {
  if (!Array.isArray(rawSteps) || !rawSteps.length) return undefined;
  const clamp = (v, min, max, fallback) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
  };
  const out = [];
  for (const s of rawSteps.slice(0, 16)) {
    if (!s || typeof s !== 'object') continue;
    const t = String(s.t || '').toLowerCase().trim();
    if (t === 'warmup' || t === 'cooldown') {
      out.push({ t, d: Math.round(clamp(s.d, 60, 3600, 300)), pLow: Number(clamp(s.pLow ?? s.p ?? 0.48, 0.35, 1.0, 0.48).toFixed(2)), pHigh: Number(clamp(s.pHigh ?? s.p ?? 0.62, 0.35, 1.0, 0.62).toFixed(2)) });
    } else if (t === 'steady') {
      out.push({ t: 'steady', d: Math.round(clamp(s.d, 30, 10800, 600)), p: Number(clamp(s.p ?? s.pLow ?? 0.65, 0.35, 1.55, 0.65).toFixed(2)) });
    } else if (t === 'interval' || t === 'repeat') {
      out.push({ t: 'interval', r: Math.round(clamp(s.r, 1, 25, 3)), onD: Math.round(clamp(s.onD ?? s.on, 15, 2400, 180)), offD: Math.round(clamp(s.offD ?? s.off, 15, 1800, 120)), onP: Number(clamp(s.onP ?? s.pOn, 0.50, 1.60, 0.90).toFixed(2)), offP: Number(clamp(s.offP ?? s.pOff, 0.35, 0.85, 0.55).toFixed(2)) });
    }
  }
  return out.length ? out : undefined;
}

function sanitizeSecondarySession(rawSec, mainDisc) {
  if (!rawSec || typeof rawSec !== 'object') return null;
  const rawDur = Number(rawSec.dur);
  if (!Number.isFinite(rawDur) || rawDur < 5) return null;
  const dur = Math.max(5, Math.min(180, Math.round(rawDur)));
  const disc = inferDiscFromWorkout(rawSec, null);
  const defaultSport = disc === 'swim' ? 'Natation' : disc === 'ride' ? 'Vélo' : disc === 'run' ? 'CAP' : 'Renfo & Mobilité';
  const tss = Math.max(0, Math.min(220, Math.round(Number(rawSec.tss) || dur * 0.75)));
  let zLow = Math.max(0, Math.round(Number(rawSec.zLow !== undefined ? rawSec.zLow : dur) || 0));
  let zHigh = Math.max(0, Math.round(Number(rawSec.zHigh !== undefined ? rawSec.zHigh : 0) || 0));
  if (zLow + zHigh === 0) zLow = dur;
  if (zLow + zHigh !== dur) {
    const f = dur / (zLow + zHigh);
    zLow = Math.round(zLow * f);
    zHigh = Math.max(0, dur - zLow);
  }
  const isBrick = Boolean(rawSec.isBrick || (mainDisc === 'ride' && disc === 'run'));
  const ergSteps = disc === 'ride'
    ? (sanitizeAiErgSteps(rawSec.ergSteps) || buildFallbackErgSteps(dur, zLow, zHigh, rawSec.name))
    : undefined;
  const baseSec = {
    disc,
    sport: String(rawSec.sport || (isBrick && disc === 'run' ? 'CAP Brique' : defaultSport)).trim().slice(0, 48),
    name: String(rawSec.name || (isBrick ? 'Transition CAP' : 'Séance 2')).trim().slice(0, 90),
    format: String(rawSec.format || (isBrick ? 'Brique' : 'Bi-quotidien')).trim().slice(0, 50),
    dur, tss, zLow, zHigh,
    desc: String(rawSec.desc || `${dur} min en ${zHigh > 5 ? 'qualité' : 'Z2'}.`).trim().slice(0, 500),
    coachTip: rawSec.coachTip ? String(rawSec.coachTip).trim().slice(0, 220) : undefined,
    isBrick,
    env: disc === 'swim' || disc === 'strength' ? 'indoor' : 'outdoor',
    ergSteps
  };
  baseSec.ivDoc = (typeof rawSec.ivDoc === 'string' && rawSec.ivDoc.trim())
    ? rawSec.ivDoc.trim().slice(0, 1200)
    : buildStructuredIvDocFromWorkout(baseSec);
  return baseSec;
}

function formatRecentFeedbacksForAi() {
  const cutoff = addDaysIso(getTodayIso(), -10);
  const keys = new Set([
    ...Object.keys(state.feedbacks || {}),
    ...Object.keys(state.coachReviews || {})
  ]);
  const recent = Array.from(keys).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k) && k >= cutoff).sort().slice(-8);
  if (!recent.length) return 'Aucun ressenti (RPE) ni bilan post-séance enregistré sur les 10 derniers jours.';
  return recent.map(iso => {
    const fb = state.feedbacks && state.feedbacks[iso];
    const rev = state.coachReviews && state.coachReviews[iso];
    const parts = [];
    if (fb) parts.push(`RPE ${fb.rpe}/10${fb.note ? ` ("${String(fb.note).replace(/\s+/g, ' ').slice(0, 110)}")` : ''}`);
    if (rev && !/^⏳|^Erreur/.test(rev)) parts.push(`Analyse coach: ${String(rev).replace(/\s+/g, ' ').slice(0, 150)}`);
    return `- ${iso} : ${parts.join(' | ')}`;
  }).join('\n');
}

function computeWeeklyLoadBudget(weekIdx) {
  const prevStart = getIsoForWeekDay(weekIdx - 1, 0);
  const prevEnd = getIsoForWeekDay(weekIdx - 1, 6);
  const acts = Array.isArray(state.activities28d) ? state.activities28d : [];
  const prevActs = acts.filter(a => {
    const d = String(a.start_date_local || '').slice(0, 10);
    return d >= prevStart && d <= prevEnd;
  });
  let prevMin = Math.round(prevActs.reduce((s, a) => s + (Number(a.moving_time) || 0) / 60, 0));
  let prevTss = Math.round(prevActs.reduce((s, a) => s + (Number(a.icu_training_load) || 0), 0));
  let prevSource = 'réalisé Intervals.icu';

  const b = computeDisciplineBaseline();
  const baseMin = Math.max(180, (b.swim.avgMinWeek || 0) + (b.ride.avgMinWeek || 0) + (b.run.avgMinWeek || 0));
  const baseTss = Math.round(baseMin * 0.78);

  if (prevMin < 30) {
    const prevPlan = state.aiPlans && state.aiPlans[prevStart];
    if (prevPlan && Array.isArray(prevPlan.days) && prevPlan.days.length === 7) {
      prevMin = prevPlan.days.reduce((s, d) => s + (Number(d.dur) || 0) + (Number(d.secondary?.dur) || 0), 0);
      prevTss = prevPlan.days.reduce((s, d) => s + (Number(d.tss) || 0) + (Number(d.secondary?.tss) || 0), 0);
      prevSource = 'planifié S-1';
    } else {
      prevMin = baseMin;
      prevTss = baseTss;
      prevSource = 'moyenne 42j';
    }
  }

  const meso = getMesocycleWeekInfo(weekIdx);
  const m = state.metrics || {};
  const acwr = m.ctl > 0 ? (m.atl / m.ctl) : 1.0;
  const tsb = Number(m.tsb) || 0;
  const isBuildOrPeak = meso.phase === 'build' || meso.phase === 'peak';

  // CORRECTIF : si S-1 est anormalement bas par rapport à ta moyenne 42j en phase Build, on s'appuie sur la moyenne 42j
  if (isBuildOrPeak && !meso.isDeload && prevMin < baseMin * 0.85) {
    prevMin = baseMin;
    prevTss = Math.max(prevTss, baseTss);
    prevSource = 'moyenne 42j (plancher Build)';
  }

  let factor = 1.06;
  let rationale = 'progression contrôlée (+5–8 %)';
  if (meso.isPrePlan) {
    factor = Number(meso.loadFactor) || 0.90;
    rationale = meso.prePlanAllowIntervals
      ? 'transition active avant démarrage (base acquise)'
      : (meso.prePlanAllowQualityTouch ? 'base acquise avant démarrage (Z2 dominant + 1 qualité douce)' : 'entretien avant démarrage (frais)');
  }
  else if (meso.phase === 'taper') { factor = meso.loadFactor || 0.65; rationale = 'affûtage course (fraîcheur)'; }
  else if (meso.isDeload && !isBuildOrPeak) { factor = 0.80; rationale = 'semaine de décharge (-20 %)'; }
  else if (acwr > 1.38 || tsb < -22) { factor = 0.92; rationale = 'fatigue élevée (allègement léger -8 %)'; }
  else if (meso.weekInBlock === 1) { factor = 1.03; rationale = 'entrée de bloc S1 (stabilisation)'; }
  else if (meso.weekInBlock === 3) { factor = 1.09; rationale = 'pic de bloc S3 (+8–10 %)'; }

  let targetMin = Math.round((prevMin * factor) / 10) * 10;
  const p = state.profile || {};
  const prefMin = Number(p.targetHoursMin) > 0 ? Math.round(Number(p.targetHoursMin) * 60) : 0;
  const prefMax = Number(p.targetHoursMax) > 0 ? Math.round(Number(p.targetHoursMax) * 60) : 0;
  if (prefMin > 0 && !meso.isDeload && meso.phase !== 'taper' && targetMin < prefMin) targetMin = prefMin;
  if (prefMax > 0 && targetMin > prefMax) targetMin = prefMax;

  const baseRatio = prevMin > 0 ? (prevTss / prevMin) : 0.78;
  const targetTss = Math.max(80, Math.round(prevTss > 0 ? targetMin * baseRatio : targetMin * 0.78));
  const deltaPct = prevTss > 0 ? Math.round(((targetTss - prevTss) / prevTss) * 100) : 0;

  return {
    prevMin, prevTss, prevSource, targetMin, targetTss, deltaPct, rationale,
    promptLine: `Semaine précédente (${prevSource}) : ${formatDur(prevMin)} · ~${prevTss} TSS → Budget cible : ${formatDur(Math.max(90, targetMin - 20))} à ${formatDur(targetMin + 20)} · ~${targetTss} TSS (${deltaPct >= 0 ? '+' : ''}${deltaPct}% · ${rationale}).`
  };
}
  const meso = getMesocycleWeekInfo(weekIdx);
  const m = state.metrics || {};
  const acwr = m.ctl > 0 ? (m.atl / m.ctl) : 1.0;
  const tsb = Number(m.tsb) || 0;
  const isBuildOrPeak = meso.phase === 'build' || meso.phase === 'peak';

  let factor = 1.06;
  let rationale = 'progression contrôlée (+5–8 %)';
  if (meso.isPrePlan) {
    factor = Number(meso.loadFactor) || 0.90;
    rationale = meso.prePlanAllowIntervals
      ? 'transition active avant démarrage (base acquise)'
      : (meso.prePlanAllowQualityTouch ? 'base acquise avant démarrage (Z2 dominant + 1 qualité douce)' : 'entretien avant démarrage (frais)');
  }
  else if (meso.phase === 'taper') { factor = meso.loadFactor || 0.65; rationale = 'affûtage course (fraîcheur)'; }
  else if (meso.isDeload && !isBuildOrPeak) { factor = 0.80; rationale = 'semaine de décharge (-20 %)'; }
  else if (acwr > 1.38 || tsb < -22) { factor = 0.92; rationale = 'fatigue élevée (allègement léger -8 %)'; }
  else if (meso.weekInBlock === 1) { factor = 1.03; rationale = 'entrée de bloc S1 (stabilisation)'; }
  else if (meso.weekInBlock === 3) { factor = 1.09; rationale = 'pic de bloc S3 (+8–10 %)'; }

  let targetMin = Math.round((prevMin * factor) / 10) * 10;
  const p = state.profile || {};
  const prefMin = Number(p.targetHoursMin) > 0 ? Math.round(Number(p.targetHoursMin) * 60) : 0;
  const prefMax = Number(p.targetHoursMax) > 0 ? Math.round(Number(p.targetHoursMax) * 60) : 0;
  if (prefMin > 0 && !meso.isDeload && meso.phase !== 'taper' && targetMin < prefMin) targetMin = prefMin;
  if (prefMax > 0 && targetMin > prefMax) targetMin = prefMax;

  const baseRatio = prevMin > 0 ? (prevTss / prevMin) : 0.78;
  const targetTss = Math.max(80, Math.round(prevTss > 0 ? targetMin * baseRatio : targetMin * 0.78));
  const deltaPct = prevTss > 0 ? Math.round(((targetTss - prevTss) / prevTss) * 100) : 0;

  return {
    prevMin, prevTss, prevSource, targetMin, targetTss, deltaPct, rationale,
    promptLine: `Semaine précédente (${prevSource}) : ${formatDur(prevMin)} · ~${prevTss} TSS → Budget cible : ${formatDur(Math.max(90, targetMin - 20))} à ${formatDur(targetMin + 20)} · ~${targetTss} TSS (${deltaPct >= 0 ? '+' : ''}${deltaPct}% · ${rationale}).`
  };
}

function getGoalsInWeek(weekIdx) {
  const startIso = getIsoForWeekDay(weekIdx, 0);
  const endIso = getIsoForWeekDay(weekIdx, 6);
  const prevSunIso = addDaysIso(startIso, -1);
  const nextMonIso = addDaysIso(endIso, 1);
  const goals = Array.isArray(state.goals) ? state.goals : [];
  const inWeek = [];
  let postRaceMon = null, preRaceSun = null;
  goals.forEach(g => {
    if (!g || !g.date) return;
    if (g.date >= startIso && g.date <= endIso) {
      const dIdx = Math.round((parseLocalDate(g.date) - parseLocalDate(startIso)) / (24 * 3600 * 1000));
      if (dIdx >= 0 && dIdx <= 6) inWeek.push({ ...g, dayIdx: dIdx, dayName: DAY_NAMES[dIdx] });
    } else if (g.date === prevSunIso && (g.prio === 'A' || g.prio === 'B')) {
      postRaceMon = g;
    } else if (g.date === nextMonIso && (g.prio === 'A' || g.prio === 'B')) {
      preRaceSun = g;
    }
  });
  const lines = [];
  inWeek.forEach(g => {
    lines.push(`- JOUR DE COURSE [${g.prio}] ${g.name} le ${g.dayName} (dayIdx=${g.dayIdx}, ${g.date})${g.targetTime ? ` · Objectif ${g.targetTime}` : ''} : place la course ce jour-là (isRaceDay:true), déblocage léger 20–30' la veille (J-1), repos complet / Z1 le lendemain (J+1).`);
  });
  if (postRaceMon) lines.push(`- LENDEMAIN DE COURSE [${postRaceMon.prio}] ${postRaceMon.name} : Lundi (dayIdx=0) = Repos complet ou récup très douce Z1.`);
  if (preRaceSun) lines.push(`- VEILLE DE COURSE [${preRaceSun.prio}] ${preRaceSun.name} : Dimanche (dayIdx=6) = Déblocage léger 20–30' max.`);
  return { inWeek, postRaceMon, preRaceSun, promptText: lines.length ? lines.join('\n') : 'Aucune course prévue directement sur cette semaine.' };
}

function validateAndEnforceAiWeekPlan(plan, weekIdx) {
  if (!plan || !Array.isArray(plan.days) || plan.days.length !== 7) return plan;
  const adjustments = [];
  const kHr = getKarvonenZ2HrPct();
  const makeSoftZ2 = (dayObj, reasonTag) => {
    const dur = Math.min(Number(dayObj.dur) || 45, 50);
    const disc = dayObj.disc || 'ride';
    const next = {
      ...dayObj,
      dur, zLow: dur, zHigh: 0, tss: Math.round(dur * 0.68),
      format: 'Endurance Z2 (Garde-fou)',
      name: `${dayObj.sport || 'Endurance'} Z2 Souple`,
      desc: `${dur} min strictement en endurance facile Z2 (${reasonTag}).`,
      ergSteps: disc === 'ride' ? buildFallbackErgSteps(dur, dur, 0) : undefined
    };
    next.ivDoc = buildStructuredIvDocFromWorkout(next);
    return next;
  };

  // 1. Verrouillage jours de course + J-1 / J+1
  const gw = getGoalsInWeek(weekIdx);
  gw.inWeek.forEach(g => {
    const d = plan.days[g.dayIdx];
    if (!d) return;
    const gLow = String(g.name || '').toLowerCase();
    const isTri = /tri|70\.3|ironman|half|aquathlon|duathlon/.test(gLow);
    const raceDisc = isTri ? 'run' : (/nat|swim/.test(gLow) ? 'swim' : (/cyclo|v[ée]lo|gran fondo/.test(gLow) ? 'ride' : 'run'));
    const estDur = parseTargetTimeSec(g.targetTime) ? Math.max(20, Math.min(300, Math.round(parseTargetTimeSec(g.targetTime) / 60))) : (Number(d.dur) > 0 ? Number(d.dur) : 60);
    plan.days[g.dayIdx] = {
      ...d, disc: raceDisc, sport: `Course [${g.prio}]`, name: `🏆 ${g.name}`, format: `Objectif ${g.prio}`,
      dur: estDur, tss: Math.max(Number(d.tss) || 0, Math.round(estDur * 1.15)),
      zLow: Math.round(estDur * 0.25), zHigh: Math.round(estDur * 0.75),
      desc: d.desc && /course|objectif|d[ée]part|allure/i.test(d.desc) ? d.desc : `Jour J — ${g.name}${g.targetTime ? ` (objectif ${g.targetTime})` : ''}.`,
      isRaceDay: true, racePrio: g.prio, secondary: null
    };
    if ((g.prio === 'A' || g.prio === 'B') && g.dayIdx > 0) {
      const prev = plan.days[g.dayIdx - 1];
      if (prev && !prev.isRaceDay && (Number(prev.dur) > 40 || Number(prev.zHigh) > 8)) {
        plan.days[g.dayIdx - 1] = {
          ...prev, dur: 25, tss: 20, zLow: 22, zHigh: 3,
          name: 'Déblocage veille de course', format: 'Activation J-1',
          desc: "25 min très souples Z1–Z2 avec 3–4 accélérations courtes de 15–20 sec (récup complète).",
          secondary: null,
          ergSteps: prev.disc === 'ride' ? buildFallbackErgSteps(25, 22, 3) : undefined,
          ivDoc: prev.disc === 'run' ? `Warmup\n- 18m ${kHr.lowPct}-${kHr.highPct}% HR\n\n4x\n- 15s ${vmaRangeToIvPace(0.92, 0.96)} Pace\n- 1m\n\nCooldown\n- 3m ${kHr.coolLowPct}-${kHr.coolHighPct}% HR` : undefined
        };
        adjustments.push('déblocage J-1');
      }
    }
    if ((g.prio === 'A' || g.prio === 'B') && g.dayIdx < 6) {
      const next = plan.days[g.dayIdx + 1];
      if (next && !next.isRaceDay && Number(next.dur) > 25) {
        plan.days[g.dayIdx + 1] = {
          dayIdx: g.dayIdx + 1, templateId: null, customByAi: true,
          sport: 'Repos', disc: 'strength', name: 'Repos post-course', format: 'Récupération J+1',
          dur: 0, tss: 0, zLow: 0, zHigh: 0, desc: `Récupération complète après ${g.name}.`, secondary: null
        };
        adjustments.push('récup J+1');
      }
    }
  });
  if (gw.postRaceMon && plan.days[0] && !plan.days[0].isRaceDay && Number(plan.days[0].dur) > 25) {
    plan.days[0] = {
      dayIdx: 0, templateId: null, customByAi: true,
      sport: 'Repos', disc: 'strength', name: 'Repos post-course', format: 'Récupération J+1',
      dur: 0, tss: 0, zLow: 0, zHigh: 0, desc: `Récupération complète au lendemain de ${gw.postRaceMon.name}.`, secondary: null
    };
    adjustments.push('récup lundi post-course');
  }

  // 1b. Disponibilités jour par jour du Profil (weeklyAvail)
  const availArr = Array.isArray(state.profile?.weeklyAvail) && state.profile.weeklyAvail.length === 7
    ? state.profile.weeklyAvail : null;
  const discLabelFr = { swim: 'Natation', ride: 'Vélo', run: 'CAP', strength: 'Renfo' };
  const getDayLimit = (dayIdx, disc) => {
    if (!availArr || !['swim', 'ride', 'run'].includes(disc)) return { blocked: false, maxMin: 0 };
    const v = Number(availArr[dayIdx]?.[disc]) || 0;
    return { blocked: v === -1, maxMin: v > 0 ? v : 0 };
  };
  const capSessionToMin = (sess, maxMin) => {
    if (!sess || !maxMin || (Number(sess.dur) || 0) <= maxMin) return sess;
    const origDur = Number(sess.dur) || 1;
    const newDur = Math.max(15, Math.floor(maxMin / 5) * 5);
    const ratio = newDur / origDur;
    const newLow = Math.round((Number(sess.zLow) || origDur) * ratio);
    const newHigh = Math.max(0, newDur - newLow);
    const disc = sess.disc || inferDiscFromWorkout(sess, null);
    const out = { ...sess, dur: newDur, tss: Math.round((Number(sess.tss) || 0) * ratio), zLow: newLow, zHigh: newHigh };
    if (disc === 'ride') out.ergSteps = buildFallbackErgSteps(newDur, newLow, newHigh, sess.name);
    out.ivDoc = buildStructuredIvDocFromWorkout(out);
    return out;
  };
  const makeAvailRest = (dayIdx, msg) => ({
    dayIdx, templateId: null, customByAi: true,
    sport: 'Repos', disc: 'strength', name: 'Repos / Mobilité',
    format: 'Dispo Profil respectée', dur: 0, tss: 0, zLow: 0, zHigh: 0, desc: msg, secondary: null
  });

  if (availArr) {
    for (let i = 0; i < 7; i++) {
      const sec = plan.days[i]?.secondary;
      if (!sec || !(Number(sec.dur) > 0)) continue;
      const sDisc = inferDiscFromWorkout(sec, null);
      const lim = getDayLimit(i, sDisc);
      if (lim.blocked || (lim.maxMin > 0 && lim.maxMin < 15)) {
        plan.days[i].secondary = null;
        adjustments.push(`${discLabelFr[sDisc] || sDisc} secondaire retirée (${DAY_NAMES[i]})`);
      } else if (lim.maxMin > 0 && Number(sec.dur) > lim.maxMin) {
        plan.days[i].secondary = capSessionToMin({ ...sec, disc: sDisc }, lim.maxMin);
      }
    }
    for (let i = 0; i < 7; i++) {
      const d = plan.days[i];
      if (!d || d.isRaceDay || !(Number(d.dur) > 0)) continue;
      const disc = inferDiscFromWorkout(d, null);
      const lim = getDayLimit(i, disc);
      if (!lim.blocked) continue;
      let targetIdx = -1;
      for (let j = 0; j < 7; j++) {
        if (j === i || plan.days[j].isRaceDay) continue;
        const dj = plan.days[j];
        if (getDayLimit(j, disc).blocked) continue;
        if (!(Number(dj.dur) > 0) || inferDiscFromWorkout(dj, null) === 'strength') { targetIdx = j; break; }
      }
      if (targetIdx !== -1) {
        const keepSecI = d.secondary || null;
        plan.days[targetIdx] = capSessionToMin({ ...d, disc, dayIdx: targetIdx, secondary: plan.days[targetIdx].secondary || null }, getDayLimit(targetIdx, disc).maxMin);
        plan.days[i] = { ...makeAvailRest(i, `Séance ${discLabelFr[disc]} déplacée vers ${DAY_NAMES[targetIdx]} (indispo Profil).`), secondary: keepSecI };
        adjustments.push(`${discLabelFr[disc]} déplacée ${DAY_NAMES[i].slice(0, 3)}→${DAY_NAMES[targetIdx].slice(0, 3)}`);
        continue;
      }
      for (let j = 0; j < 7; j++) {
        if (j === i || plan.days[j].isRaceDay) continue;
        const dj = plan.days[j];
        const discJ = inferDiscFromWorkout(dj, null);
        if (getDayLimit(j, disc).blocked || getDayLimit(i, discJ).blocked) continue;
        const keepSecI = d.secondary || null, keepSecJ = dj.secondary || null;
        plan.days[j] = capSessionToMin({ ...d, disc, dayIdx: j, secondary: keepSecJ }, getDayLimit(j, disc).maxMin);
        plan.days[i] = capSessionToMin({ ...dj, disc: discJ, dayIdx: i, secondary: keepSecI }, getDayLimit(i, discJ).maxMin);
        targetIdx = j;
        break;
      }
      if (targetIdx === -1) {
        plan.days[i] = { ...makeAvailRest(i, `Séance ${discLabelFr[disc]} retirée : aucun créneau dispo.`), secondary: d.secondary || null };
      }
    }
    for (let i = 0; i < 7; i++) {
      const d = plan.days[i];
      if (!d || d.isRaceDay || !(Number(d.dur) > 0)) continue;
      const disc = inferDiscFromWorkout(d, null);
      const lim = getDayLimit(i, disc);
      if (lim.maxMin > 0 && Number(d.dur) > lim.maxMin) {
        plan.days[i] = capSessionToMin({ ...d, disc }, lim.maxMin);
      }
      plan.days[i].dayIdx = i;
    }
  }

  // 1c. 1 sport / jour par défaut (pas de 3 sports hors course)
  const mesoBrick = getMesocycleWeekInfo(weekIdx);
  const startBrick = mesoBrick.startProfile || computePlanStartProfile();
  const allowSingleBrick = !mesoBrick.isPrePlan && !mesoBrick.isDeload && mesoBrick.phase !== 'taper' && (mesoBrick.phase === 'build' || mesoBrick.phase === 'peak') && Boolean(startBrick.allowIntervals);
  const hasLowerPainBrick = getActivePains().some(pn => isLowerBodyPain(pn) && Number(pn.score) >= 4);
  const runBlockedByComeback = (startBrick.comebackDiscs || []).includes('run');
  let brickKept = false;
  for (let i = 0; i < 7; i++) {
    const d = plan.days[i];
    if (!d || d.isRaceDay || !d.secondary || !(Number(d.secondary.dur) > 0)) continue;
    const mainDisc = d.disc || inferDiscFromWorkout(d, null);
    const secDisc = d.secondary.disc || inferDiscFromWorkout(d.secondary, null);
    const validBrick = allowSingleBrick && !brickKept && mainDisc === 'ride' && secDisc === 'run' && Number(d.dur) >= 40 && !hasLowerPainBrick && !runBlockedByComeback;
    if (!validBrick) {
      plan.days[i].secondary = null;
    } else {
      const bDur = Math.max(10, Math.min(20, Math.round(Number(d.secondary.dur) || 15)));
      plan.days[i].secondary = {
        ...d.secondary, disc: 'run', sport: 'CAP Brique', name: 'Transition CAP souple',
        format: `Brique ${bDur}' Z2`, dur: bDur, zLow: bDur, zHigh: 0, tss: Math.round(bDur * 0.72), isBrick: true,
        desc: `${bDur} min très souples en Z2 juste après le vélo.`,
        ivDoc: `Transition Z2\n- ${bDur}m ${kHr.lowPct}-${kHr.highPct}% HR`
      };
      brickKept = true;
    }
  }

  // 2. Plafonds max/sem par sport
  const p = state.profile || {};
  const caps = {
    swim: p.maxSwim !== '' && p.maxSwim !== undefined ? parseInt(p.maxSwim, 10) : null,
    ride: p.maxRide !== '' && p.maxRide !== undefined ? parseInt(p.maxRide, 10) : null,
    run: p.maxRun !== '' && p.maxRun !== undefined ? parseInt(p.maxRun, 10) : null
  };
  ['swim', 'ride', 'run'].forEach(disc => {
    const cap = caps[disc];
    if (cap === null || Number.isNaN(cap)) return;
    const slots = [];
    plan.days.forEach((d, i) => {
      if (d.dur > 0 && d.disc === disc && !d.isRaceDay) slots.push({ idx: i, isSec: false, prio: (d.zHigh || 0) * 10 + (d.dur || 0) });
      if (d.secondary && d.secondary.dur > 0 && d.secondary.disc === disc) slots.push({ idx: i, isSec: true, prio: (d.secondary.zHigh || 0) * 10 + (d.secondary.dur || 0) - 50 });
    });
    if (slots.length > cap) {
      slots.sort((a, b) => a.prio - b.prio);
      slots.slice(0, slots.length - cap).forEach(item => {
        if (item.isSec) plan.days[item.idx].secondary = null;
        else {
          plan.days[item.idx] = {
            dayIdx: item.idx, templateId: null, customByAi: true,
            sport: 'Repos', disc: 'strength', name: 'Repos / Mobilité', format: 'Plafond sport respecté',
            dur: 0, tss: 0, zLow: 0, zHigh: 0, desc: `Séance retirée pour respecter ton plafond (${cap}/sem).`,
            secondary: plan.days[item.idx].secondary || null
          };
        }
      });
      adjustments.push(`plafond ${disc} (${cap}/sem)`);
    }
  });

  // 3. Anti-back-to-back intensité
  let prevWasHard = false;
  for (let i = 0; i < 7; i++) {
    const d = plan.days[i];
    const isHard = !d.isRaceDay && ((Number(d.zHigh) || 0) >= 12 || (Number(d.secondary?.zHigh) || 0) >= 12);
    if (isHard && prevWasHard) {
      plan.days[i] = makeSoftZ2(d, 'alternance dur/facile respectée');
      prevWasHard = false;
      adjustments.push(`lissage ${DAY_NAMES[i]}`);
    } else {
      prevWasHard = isHard || Boolean(d.isRaceDay);
    }
  }

  // 4. Plafond horaire max
  const maxMin = Number(p.targetHoursMax) > 0 ? Math.round(Number(p.targetHoursMax) * 60) : 0;
  if (maxMin > 0) {
    const total = plan.days.reduce((s, d) => s + (Number(d.dur) || 0) + (Number(d.secondary?.dur) || 0), 0);
    if (total > maxMin + 15) {
      const scale = maxMin / total;
      plan.days = plan.days.map(d => {
        if (d.isRaceDay || d.dur <= 20) return d;
        const newDur = Math.max(20, Math.round((d.dur * scale) / 5) * 5);
        const r = newDur / d.dur;
        const upd = { ...d, dur: newDur, tss: Math.round((d.tss || 0) * r), zLow: Math.round((d.zLow || 0) * r), zHigh: Math.round((d.zHigh || 0) * r) };
        if (upd.disc === 'ride') upd.ergSteps = buildFallbackErgSteps(newDur, upd.zLow, upd.zHigh, upd.name);
        upd.ivDoc = buildStructuredIvDocFromWorkout(upd);
        return upd;
      });
      adjustments.push(`volume plafonné ≤ ${p.targetHoursMax}h`);
    }
  }

  // 5. GARANTIE FINALE : chaque séance active a toujours ergSteps (vélo) et ivDoc (Intervals.icu) propres
  plan.days = plan.days.map((d, idx) => {
    if (!d) return d;
    const disc = d.dur > 0 ? (d.disc || inferDiscFromWorkout(d, null)) : 'strength';
    const out = { ...d, dayIdx: idx, disc };
    if (out.dur > 0 && !out.isRaceDay) {
      if (disc === 'ride' && (!Array.isArray(out.ergSteps) || !out.ergSteps.length)) {
        out.ergSteps = buildFallbackErgSteps(out.dur, out.zLow, out.zHigh, out.name);
      }
      if (!out.ivDoc || !String(out.ivDoc).trim()) {
        out.ivDoc = buildStructuredIvDocFromWorkout(out);
      }
    }
    return out;
  });

  // 6. Résumé & objectif garantis en français
  const mesoQ = getMesocycleWeekInfo(weekIdx);
  const startProfileQ = mesoQ.startProfile || computePlanStartProfile();
  if (!plan.weekBrief || looksEnglishText(plan.weekBrief)) {
    plan.weekBrief = buildFrenchWeekBrief(plan, weekIdx, mesoQ, startProfileQ);
  }
  if (!plan.focusGoal || looksEnglishText(plan.focusGoal)) {
    plan.focusGoal = buildFrenchFocusGoal(mesoQ, startProfileQ);
  }

  plan.guardrailNotes = adjustments;
  return plan;
}

function looksEnglishText(str) {
  const s = String(str || '').trim();
  if (!s) return false;
  const enHits = (s.match(/\b(this week|focuses on|recovery|maintenance|aerobic base|active transition|easy ride|long ride|tempo run|strength training|rest day|threshold|intervals?|cooldown|warmup|progressive|low intensity|high intensity|without|before the|starting|scheduled|balanced|volume|build phase)\b/gi) || []).length;
  const frHits = (s.match(/\b(semaine|séance|séances|vélo|natation|endurance|récupération|qualité|douce|rappel|repos|objectif|charge|allure|maîtrisée|progressif|facile|avec|pour|dans|sans|avant|démarrage|sur|les|des|une|aux|très)\b|[éèêëàâîïôùûç]/gi) || []).length;
  return enHits >= 2 && enHits > frHits / 2;
}

function buildFrenchWeekBrief(plan, weekIdx, meso, startProfile) {
  const days = Array.isArray(plan?.days) ? plan.days : [];
  const totalMin = days.reduce((s, d) => s + (Number(d?.dur) || 0) + (Number(d?.secondary?.dur) || 0), 0);
  const lowMin = days.reduce((s, d) => s + (Number(d?.zLow) || 0) + (Number(d?.secondary?.zLow) || 0), 0);
  const highMin = days.reduce((s, d) => s + (Number(d?.zHigh) || 0) + (Number(d?.secondary?.zHigh) || 0), 0);
  const totZ = lowMin + highMin || 1;
  const lowPct = Math.round((lowMin / totZ) * 100);
  const highPct = Math.max(0, 100 - lowPct);
  const qDay = days.find(d => d && !d.isRaceDay && ((Number(d.zHigh) || 0) > 8));
  const phaseTxt = (startProfile && startProfile.label) ? startProfile.label : (meso?.label || 'Semaine en cours');
  const qTxt = qDay
    ? ` Une séance qualité ciblée est placée ${DAY_NAMES[Number(qDay.dayIdx) || 0].toLowerCase()} (« ${qDay.name} »).`
    : ` Semaine axée sur l'endurance fondamentale facile et la récupération.`;
  return `${phaseTxt} : volume prévu d'environ ${formatDur(totalMin)} (${lowPct}% endurance / ${highPct}% qualité).${qTxt}`;
}

function buildFrenchFocusGoal(meso, startProfile) {
  if (meso?.isPrePlan) {
    if (startProfile?.allowIntervals) return 'Transition active · 1 séance qualité maîtrisée';
    if (startProfile?.allowQualityTouch) return 'Base acquise · Z2 dominant + 1 qualité douce';
    return 'Entretien Z1–Z2 avant démarrage';
  }
  if (meso?.isDeload) return 'Décharge & assimilation';
  if (meso?.phase === 'taper') return 'Affûtage & fraîcheur';
  if (startProfile?.allowIntervals || meso?.phase === 'build') return 'Build · Endurance & qualité ciblée';
  if (startProfile?.allowQualityTouch) return 'Base acquise · Z2 + rappel qualité';
  return 'Base aérobie Z1–Z2';
}

function extractAiWeekPlan(rawText, fallbackDays = []) {
  const parsed = extractTaggedJson(rawText, 'AI_WEEK_PLAN');
  if (!parsed || !Array.isArray(parsed.days) || parsed.days.length === 0) return null;
  const byIdx = new Map();
  parsed.days.forEach((d, pos) => {
    if (!d || typeof d !== 'object') return;
    let dIdx = Number.isFinite(Number(d.dayIdx)) ? parseInt(d.dayIdx, 10) : pos;
    if (dIdx < 0 || dIdx > 6 || byIdx.has(dIdx)) {
      if (pos >= 0 && pos <= 6 && !byIdx.has(pos)) dIdx = pos;
      else return;
    }
    const tpl = d.templateId ? getWorkoutById(String(d.templateId).trim()) : null;
    const disc = inferDiscFromWorkout(d, tpl);
    const defaultSport = disc === 'swim' ? 'Natation' : disc === 'ride' ? 'Vélo' : disc === 'run' ? 'CAP' : 'Renfo & Mobilité';
    const rawDur = d.dur !== undefined ? Number(d.dur) : (tpl ? tpl.dur : 0);
    const dur = Math.max(0, Math.min(300, Math.round(Number.isFinite(rawDur) ? rawDur : 0)));
    const rawTss = d.tss !== undefined ? Number(d.tss) : (tpl ? tpl.tss : Math.round(dur * 0.7));
    const tss = dur === 0 ? 0 : Math.max(0, Math.min(350, Math.round(Number.isFinite(rawTss) ? rawTss : 0)));
    let zLow = dur === 0 ? 0 : Math.max(0, Math.round(Number(d.zLow !== undefined ? d.zLow : (tpl ? tpl.zLow : dur)) || 0));
    let zHigh = dur === 0 ? 0 : Math.max(0, Math.round(Number(d.zHigh !== undefined ? d.zHigh : (tpl ? tpl.zHigh : 0)) || 0));
    if (dur > 0 && zLow + zHigh === 0) zLow = dur;
    if (dur > 0 && zLow + zHigh !== dur) {
      const f = dur / (zLow + zHigh);
      zLow = Math.round(zLow * f);
      zHigh = Math.max(0, dur - zLow);
    }
    const resolvedDisc = dur === 0 ? 'strength' : disc;
    const ergSteps = resolvedDisc === 'ride' && dur > 0
      ? (sanitizeAiErgSteps(d.ergSteps) || buildFallbackErgSteps(dur, zLow, zHigh, d.name))
      : undefined;
    const secondary = dur > 0 ? sanitizeSecondarySession(d.secondary, resolvedDisc) : null;
    const dayObj = {
      dayIdx: dIdx, templateId: tpl ? tpl.id : null, customByAi: Boolean(!tpl && dur > 0),
      sport: String(d.sport || (dur === 0 ? 'Repos' : defaultSport)).trim().slice(0, 48),
      disc: resolvedDisc,
      name: String(d.name || (tpl ? tpl.name : (dur === 0 ? 'Repos complet' : 'Séance'))).trim().slice(0, 90),
      format: String(d.format || (tpl ? tpl.format : 'Sur mesure IA')).trim().slice(0, 50),
      dur, tss, zLow, zHigh,
      desc: String(d.desc || (tpl ? tpl.desc : (dur === 0 ? 'Journée de récupération complète.' : ''))).trim().slice(0, 600),
      coachTip: d.coachTip ? String(d.coachTip).trim().slice(0, 240) : undefined,
      ergSteps, secondary,
      isRaceDay: Boolean(d.isRaceDay), racePrio: d.racePrio || null
    };
    dayObj.ivDoc = (typeof d.ivDoc === 'string' && d.ivDoc.trim())
      ? d.ivDoc.trim().slice(0, 1200)
      : buildStructuredIvDocFromWorkout(dayObj);
    byIdx.set(dIdx, dayObj);
  });

  if (byIdx.size === 0) return null;
  let filledCount = 0;
  const days = [];
  for (let i = 0; i < 7; i++) {
    if (byIdx.has(i)) days.push(byIdx.get(i));
    else {
      filledCount++;
      const fb = fallbackDays[i];
      if (fb) {
        days.push({
          dayIdx: i, templateId: fb.templateId || null,
          sport: String(fb.sport || 'Repos').slice(0, 48),
          disc: ['swim', 'ride', 'run', 'strength'].includes(fb.disc) ? fb.disc : 'strength',
          name: String(fb.name || 'Repos').slice(0, 90),
          format: String(fb.format || 'Auto').slice(0, 50),
          dur: Math.max(0, Math.round(Number(fb.dur) || 0)),
          tss: Math.max(0, Math.round(Number(fb.tss) || 0)),
          zLow: Math.max(0, Math.round(Number(fb.zLow) || 0)),
          zHigh: Math.max(0, Math.round(Number(fb.zHigh) || 0)),
          desc: String(fb.desc || '').slice(0, 450),
          secondary: null
        });
      } else {
        days.push({ dayIdx: i, templateId: null, sport: 'Repos', disc: 'strength', name: 'Repos complet', format: 'Récupération', dur: 0, tss: 0, zLow: 0, zHigh: 0, desc: 'Journée de récupération complète.', secondary: null });
      }
    }
  }
  return {
    weekBrief: String(parsed.weekBrief || '').trim().slice(0, 500),
    focusGoal: String(parsed.focusGoal || '').trim().slice(0, 120),
    targetPol: String(parsed.targetPol || '').trim().slice(0, 40),
    generatedAt: getTodayIso(),
    filledCount, days
  };
}

function formatWeeklyAvailForAi() {
  const avail = Array.isArray(state.profile.weeklyAvail) && state.profile.weeklyAvail.length === 7
    ? state.profile.weeklyAvail : [];
  if (!avail.length) return 'Aucune contrainte particulière.';
  const allowedList = (disc, label) => {
    const ok = [], no = [];
    DAY_NAMES.forEach((name, i) => {
      const n = Number(avail[i]?.[disc]) || 0;
      if (n === -1) no.push(name.slice(0, 3));
      else ok.push(n > 0 ? `${name} (max ${n}')` : name);
    });
    if (!no.length) return `- ${label} : tous les jours autorisés`;
    if (!ok.length) return `- ${label} : INTERDITE TOUTE LA SEMAINE`;
    return `- ${label} autorisée UNIQUEMENT : ${ok.join(', ')} (INTERDITE : ${no.join(', ')})`;
  };
  return `RÈGLE STRICTE PAR DISCIPLINE :\n${allowedList('swim', 'Natation')}\n${allowedList('ride', 'Vélo')}\n${allowedList('run', 'CAP')}`;
}

function formatRecentActivitiesForAi() {
  const cutoff = addDaysIso(getTodayIso(), -14);
  const acts = (Array.isArray(state.activities28d) ? state.activities28d : [])
    .filter(a => (a.start_date_local || '').slice(0, 10) >= cutoff)
    .sort((a, b) => String(b.start_date_local || '').localeCompare(String(a.start_date_local || '')))
    .slice(0, 18);
  if (!acts.length) return 'Aucune activité récente synchronisée (14 derniers jours).';
  return acts.map(a => `- ${String(a.start_date_local || '').slice(0, 10)} · ${a.type || '?'} · ${a.name || 'Séance'} · ${Math.round((Number(a.moving_time) || 0) / 60)}' · TSS ${Math.round(Number(a.icu_training_load) || 0)}`).join('\n');
}

function formatRecentAiTitlesForAi() {
  const titles = new Set();
  Object.values(state.aiPlans || {}).forEach(p => {
    if (p && Array.isArray(p.days)) p.days.forEach(d => { if (d && d.name && d.dur > 0) titles.add(d.name); });
  });
  const arr = Array.from(titles).slice(-14);
  return arr.length ? arr.join(' | ') : 'Aucun';
}

function parseTargetTimeSec(raw) {
  const s = String(raw || '').trim().toLowerCase().replace(',', '.');
  if (!s) return null;
  let m = s.match(/^(\d+)\s*h\s*(\d{1,2})?(?:\s*[:'m]\s*(\d{1,2}))?/);
  if (m) return (parseInt(m[1], 10) * 3600) + ((parseInt(m[2] || '0', 10)) * 60) + (parseInt(m[3] || '0', 10));
  m = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (m) return m[3] !== undefined ? parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10) : parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  m = s.match(/^(\d{1,3})\s*(?:'|min|mn)\s*(\d{1,2})?/);
  if (m) return parseInt(m[1], 10) * 60 + parseInt(m[2] || '0', 10);
  return null;
}

function computeGoalTargetMetrics(goal) {
  if (!goal || !goal.targetTime) return null;
  const totalSec = parseTargetTimeSec(goal.targetTime);
  if (!totalSec || totalSec < 600) return null;
  const name = String(goal.name || '').toLowerCase();
  const fmtPace = (secPerKm) => `${Math.floor(secPerKm / 60)}'${String(Math.round(secPerKm % 60)).padStart(2, '0')}"/km`;
  const vma = parseFloat(state.profile?.vma) || 0;
  let runKm = null, triLabel = null, bikePctFtp = null, runShare = 1.0;
  if (/xxl|ironman|140\.6|full\b/.test(name)) { runKm = 42.195; runShare = 0.36; triLabel = 'XXL'; bikePctFtp = '68–73% FTP'; }
  else if (/70\.3|half|\btri\w*\s*l\b|\bl\b.*tri/.test(name)) { runKm = 21.1; runShare = 0.34; triLabel = 'L / 70.3'; bikePctFtp = '76–82% FTP'; }
  else if (/\btri\w*\s*m\b|olympique|distance\s*m\b/.test(name)) { runKm = 10; runShare = 0.31; triLabel = 'M'; bikePctFtp = '85–90% FTP'; }
  else if (/\btri\w*\s*s\b|sprint/.test(name)) { runKm = 5; runShare = 0.30; triLabel = 'S'; bikePctFtp = '92–98% FTP'; }
  else if (/marathon|\b42\b/.test(name)) runKm = 42.195;
  else if (/semi|\b21\b/.test(name)) runKm = 21.1;
  else if (/10\s*k|\b10\s*km\b/.test(name)) runKm = 10;
  else if (/5\s*k|\b5\s*km\b/.test(name)) runKm = 5;
  if (!runKm) return null;
  const runPaceSec = (triLabel ? (totalSec * runShare) : totalSec) / runKm;
  const pctVma = vma > 0 ? Math.round(((3600 / runPaceSec) / vma) * 100) : null;
  const summary = triLabel
    ? `Est. ${triLabel} · Vélo ${bikePctFtp} · CAP ~${fmtPace(runPaceSec)}${pctVma ? ` (${pctVma}% VMA)` : ''}`
    : `Allure cible : ${fmtPace(runPaceSec)}${pctVma ? ` (${pctVma}% VMA)` : ''}`;
  return { runKm, triLabel, bikePctFtp, runPaceSec, runPaceStr: fmtPace(runPaceSec), pctVma, summary };
}

function formatVolumePrefsForAi() {
  const p = state.profile || {};
  const parts = [];
  if (p.targetHoursMin || p.targetHoursMax) parts.push(`Volume hebdo visé : ${p.targetHoursMin || '?'}h–${p.targetHoursMax || '?'}h`);
  const caps = [];
  if (p.maxSwim !== '' && p.maxSwim !== undefined) caps.push(`Nat max ${p.maxSwim}/sem`);
  if (p.maxRide !== '' && p.maxRide !== undefined) caps.push(`Vélo max ${p.maxRide}/sem`);
  if (p.maxRun !== '' && p.maxRun !== undefined) caps.push(`CAP max ${p.maxRun}/sem`);
  if (caps.length) parts.push(caps.join(' · '));
  return parts.length ? parts.join(' | ') : 'Aucune limite hebdo spécifique (auto).';
}

function formatSideSportsForAi() {
  const todayIso = getTodayIso();
  const cutoff10 = addDaysIso(todayIso, -10);
  const all = Array.isArray(state.tennisLogs) ? state.tennisLogs : [];
  const logs10 = all.filter(t => t && t.date >= cutoff10);
  if (!logs10.length) return 'Aucun sport annexe ni garde difficile sur les 10 derniers jours.';
  return logs10.map(t => `- ${t.date} · ${t.label || t.sportName || 'Activité'}${t.dur ? ` (${t.dur}', TSS ${t.tss})` : ''} · impact: ${t.impact === 'shift' ? 'garde difficile' : t.impact === 'high' ? 'fort impact' : 'léger'}`).join('\n');
}

function formatGoalsForAi() {
  const goals = getGoalsWithCountdown().slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
  if (!goals.length) return 'Aucun objectif défini.';
  return goals.map(g => {
    const cd = g.daysTo >= 0 ? `J-${g.daysTo}` : 'Passé';
    const tgt = computeGoalTargetMetrics(g);
    return `- [${g.prio}] ${g.name} · ${g.date} (${cd})${g.targetTime ? ` · Objectif: ${g.targetTime}` : ''}${tgt ? ` | ${tgt.summary}` : ''}`;
  }).join('\n');
}

function simpleHashStr(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

function computeSeasonContextHash() {
  const goalsPart = (Array.isArray(state.goals) ? state.goals : []).slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).map(g => `${g.id}|${g.prio}|${g.name}|${g.date}|${g.targetTime || ''}`).join(';');
  const astPart = (Array.isArray(state.astreintes) ? state.astreintes : []).map(a => `${a.start}-${a.end}`).sort().join(';');
  const p = state.profile || {};
  const volPart = `${p.targetHoursMin || ''}-${p.targetHoursMax || ''}|${p.maxSwim ?? ''}|${p.maxRide ?? ''}|${p.maxRun ?? ''}`;
  return simpleHashStr(`ftpOnly||${getEffectivePlanStartDate()}||${volPart}||${goalsPart}||${astPart}||${JSON.stringify(p.weeklyAvail || [])}`);
}

function computeWeekContextHash(weekIdx) {
  const painsPart = getActivePains().map(p => `${p.zone}:${p.score}`).sort().join(';');
  return simpleHashStr(`${getWeekOrderKey(weekIdx)}||${computeSeasonContextHash()}||${painsPart}`);
}

const _autoAiRetryAfter = {};
const AUTO_AI_COOLDOWN_MS = 3 * 60 * 1000;
let _autoAiRunning = false;
function canRunAutoAi(key) { return Date.now() >= (_autoAiRetryAfter[key] || 0); }
function markAutoAiCooldown(key, ms = AUTO_AI_COOLDOWN_MS) { _autoAiRetryAfter[key] = Date.now() + ms; }

function computeTestCalibrationStatus(weekIdx = state.activeWeek) {
  const today = getTodayIso();
  const ftpRx = /test\s*ftp|ftp\s*test|ramp\s*test|20\s*min\s*(all[- ]?out|ftp|test)|coggan/i;
  let lastFtpDate = null;
  const consider = (dateStr, label, tplId) => {
    if (!dateStr || dateStr > today) return;
    if (tplId === 'bk_test1' || tplId === 'bk_test2' || ftpRx.test(label || '')) {
      if (!lastFtpDate || dateStr > lastFtpDate) lastFtpDate = dateStr;
    }
  };
  (Array.isArray(state.activities28d) ? state.activities28d : []).forEach(a => consider(String(a.start_date_local || '').slice(0, 10), a.name || '', null));
  const daysSinceFtp = lastFtpDate ? Math.max(0, Math.round((Date.parse(today + 'T12:00:00') - Date.parse(lastFtpDate + 'T12:00:00')) / 86400000)) : null;
  const meso = getMesocycleWeekInfo(weekIdx);
  const canTestFtp = !meso.isPrePlan && !meso.isDeload && meso.phase !== 'taper';
  return {
    lastFtpDate, daysSinceFtp, canTestFtp, canTestVma: false,
    promptSummary: `Test VMA : DÉSACTIVÉ | Dernier test FTP : ${lastFtpDate ? `${lastFtpDate} (il y a ${daysSinceFtp} j)` : 'non détecté'}.`
  };
}

async function ensureAutoAiPlanning(weekIdx = state.activeWeek) {
  if (_autoAiRunning || _isGeneratingPlan || !Array.isArray(state.goals) || !state.goals.length) return;
  _autoAiRunning = true;
  try {
    const seasonHash = computeSeasonContextHash();
    if ((!state.seasonPlan || !state.seasonPlan.phases || state.seasonPlan.contextHash !== seasonHash) && canRunAutoAi('season')) {
      const ok = await generateAiSeasonRoadmap({ silent: true });
      if (!ok) markAutoAiCooldown('season');
    }
    const weeksToCheck = [weekIdx];
    if (weekIdx === state.activeWeek && getTodayJsIndex() === 6) weeksToCheck.push(weekIdx + 1);
    for (const wIdx of weeksToCheck) {
      const wkKey = getWeekOrderKey(wIdx);
      const existing = state.aiPlans && state.aiPlans[wkKey];
      if (wIdx > state.activeWeek && existing && existing.validatedByCheckin) continue;
      if ((!existing || !Array.isArray(existing.days) || existing.days.length !== 7 || existing.contextHash !== computeWeekContextHash(wIdx)) && canRunAutoAi(`week_${wkKey}`)) {
        const ok = await generateAiWeekPlan(wIdx, { silent: true });
        if (!ok) { markAutoAiCooldown(`week_${wkKey}`); break; }
      }
    }
  } finally { _autoAiRunning = false; }
}

function computeWeeklyCheckinSummary(weekIdx = state.activeWeek) {
  const wk = buildWeekPlan(weekIdx);
  const wkStartIso = getIsoForWeekDay(weekIdx, 0);
  const wkEndIso = getIsoForWeekDay(weekIdx, 6);
  const acts = (Array.isArray(state.activities28d) ? state.activities28d : []).filter(a => {
    const d = String(a.start_date_local || '').slice(0, 10);
    return d >= wkStartIso && d <= wkEndIso;
  });
  let plannedCount = 0, plannedMin = 0, plannedTss = 0, doneCount = acts.length, doneMin = 0, doneTss = 0;
  const byDisc = { swim: { pCount: 0, pMin: 0, dCount: 0, dMin: 0 }, ride: { pCount: 0, pMin: 0, dCount: 0, dMin: 0 }, run: { pCount: 0, pMin: 0, dCount: 0, dMin: 0 } };
  acts.forEach(a => {
    const min = Math.round((Number(a.moving_time) || 0) / 60);
    doneMin += min; doneTss += Math.round(Number(a.icu_training_load) || 0);
    if (/swim/i.test(a.type)) { byDisc.swim.dCount++; byDisc.swim.dMin += min; }
    else if (/ride|bike|virtualride/i.test(a.type)) { byDisc.ride.dCount++; byDisc.ride.dMin += min; }
    else if (/run/i.test(a.type)) { byDisc.run.dCount++; byDisc.run.dMin += min; }
  });
  wk.forEach(x => {
    if (x && Number(x.dur) > 0) {
      plannedCount++; plannedMin += Number(x.dur) || 0; plannedTss += Number(x.tss) || 0;
      if (byDisc[x.disc]) { byDisc[x.disc].pCount++; byDisc[x.disc].pMin += Number(x.dur) || 0; }
    }
  });
  const rpes = [];
  for (let i = 0; i < 7; i++) {
    const fb = state.feedbacks && state.feedbacks[getIsoForWeekDay(weekIdx, i)];
    if (fb && Number(fb.rpe) > 0) rpes.push(Number(fb.rpe));
  }
  const avgRpe = rpes.length ? Number((rpes.reduce((s, v) => s + v, 0) / rpes.length).toFixed(1)) : null;
  const m = state.metrics || {};
  const wkKey = getWeekOrderKey(weekIdx);
  const nextWkKey = getWeekOrderKey(weekIdx + 1);
  return {
    weekIdx, wkKey, nextWkKey, wkStartIso, wkEndIso,
    rangeLabel: formatWeekRangeLabel(weekIdx), nextRangeLabel: formatWeekRangeLabel(weekIdx + 1),
    plannedCount, doneCount, completionPct: plannedCount > 0 ? Math.min(100, Math.round((doneCount / plannedCount) * 100)) : 0,
    plannedMin, doneMin, plannedTss, doneTss, avgRpe, fbCount: rpes.length, byDisc,
    ctl: m.ctl ?? null, atl: m.atl ?? null, tsb: m.tsb ?? null, acwr: m.ctl > 0 ? Number((m.atl / m.ctl).toFixed(2)) : null,
    pains: getActivePains().map(p => `${p.zone} (${p.score}/10)`),
    savedNote: state.weeklyCheckins?.[wkKey]?.note || '',
    nextValidated: Boolean(state.aiPlans?.[nextWkKey]?.validatedByCheckin)
  };
}

function formatWeeklyCheckinForAi(summary, note = '') {
  if (!summary) return '';
  return `BILAN VALIDÉ S (${summary.rangeLabel}) : ${summary.doneCount}/${summary.plannedCount} séances, ${formatDur(summary.doneMin)} / ${formatDur(summary.plannedMin)}, TSS ${summary.doneTss} | TSB ${summary.tsb ?? '?'} | ACWR ${summary.acwr ?? '?'}${note ? ' | Note : ' + note : ''}`;
}

function openWeeklyCheckinModal() {
  const modal = document.getElementById('weeklyCheckinModal');
  if (!modal) return;
  const s = computeWeeklyCheckinSummary(state.activeWeek);
  const sub = document.getElementById('weeklyCheckinSubtitle');
  if (sub) sub.textContent = `Semaine S (${s.rangeLabel}) → génération définitive de S+1 (${s.nextRangeLabel}).`;
  const statsEl = document.getElementById('weeklyCheckinStats');
  if (statsEl) {
    statsEl.innerHTML = `<div class="checkin-kpi"><div class="lbl">Séances</div><div class="val">${s.doneCount}/${s.plannedCount}</div><div class="sub">${s.completionPct}%</div></div>
      <div class="checkin-kpi"><div class="lbl">Volume</div><div class="val">${formatDur(s.doneMin)}</div><div class="sub">prévu ${formatDur(s.plannedMin)}</div></div>
      <div class="checkin-kpi"><div class="lbl">TSS</div><div class="val">${s.doneTss}</div><div class="sub">prévu ~${s.plannedTss}</div></div>
      <div class="checkin-kpi"><div class="lbl">Forme</div><div class="val">${s.avgRpe !== null ? s.avgRpe + '/10' : '—'}</div><div class="sub">TSB ${s.tsb ?? '—'}</div></div>`;
  }
  const noteEl = document.getElementById('weeklyCheckinNote');
  if (noteEl) noteEl.value = s.savedNote || '';
  modal.classList.add('open');
  document.body.classList.add('modal-open');
}

function closeWeeklyCheckinModal() {
  const modal = document.getElementById('weeklyCheckinModal');
  if (modal) modal.classList.remove('open');
  document.body.classList.remove('modal-open');
}

async function submitWeeklyCheckinAndGenerateNext() {
  const btn = document.getElementById('btnSubmitWeeklyCheckin');
  const note = (document.getElementById('weeklyCheckinNote')?.value || '').trim().slice(0, 320);
  const summary = computeWeeklyCheckinSummary(state.activeWeek);
  const nextWeekIdx = state.activeWeek + 1;
  if (btn) btn.disabled = true;
  if (!state.weeklyCheckins) state.weeklyCheckins = {};
  state.weeklyCheckins[summary.wkKey] = { note, summary: { doneCount: summary.doneCount, plannedCount: summary.plannedCount, doneMin: summary.doneMin, doneTss: summary.doneTss, avgRpe: summary.avgRpe, tsb: summary.tsb, acwr: summary.acwr }, validatedAt: getTodayIso() };
  saveState();
  const ok = await generateAiWeekPlan(nextWeekIdx, { silent: false, checkinContext: formatWeeklyCheckinForAi(summary, note), validatedByCheckin: true });
  if (btn) btn.disabled = false;
  if (ok) { closeWeeklyCheckinModal(); state.activeWeek = nextWeekIdx; saveState(); renderAll(); showToast('✅ Bilan validé & S+1 générée !'); }
}

async function generateAiSeasonRoadmap(opts = {}) {
  const silent = Boolean(opts && opts.silent);
  if (_isGeneratingPlan) return false;
  if (!Array.isArray(state.goals) || !state.goals.length) {
    if (!silent) showToast("Ajoute d'abord au moins un objectif A, B ou C.");
    return false;
  }
  _isGeneratingPlan = true;
  setAiPlanButtonsDisabled(true);
  setAiPlanStatus(silent ? '⏳ Mise à jour automatique de la saison...' : '⏳ Architecture de ta saison en cours...');
  try {
    const contextHash = computeSeasonContextHash();
    const b = computeDisciplineBaseline();
    const prompt = `${buildExpertTriathlonPrompt()}
Date : ${getTodayIso()} | Démarrage : ${getEffectivePlanStartDate() || 'Semaine en cours'} | Mode : ${computePlanStartProfile(b).label}.
OBJECTIFS :
${formatGoalsForAi()}
${formatVolumePrefsForAi()}
${formatWeeklyAvailForAi()}
Réponds UNIQUEMENT en JSON strict encapsulé dans <SEASON_PLAN>...</SEASON_PLAN> :
<SEASON_PLAN>{"summary":"Résumé 2 phrases FR","phases":[{"name":"Nom","period":"Période","focus":"Focus FR","priority":"Objectif"}],"tests":[{"type":"FTP","period":"Fenêtre","reason":"Raison FR"}],"keyNotes":"Vigilance FR"}</SEASON_PLAN>`;
    const result = await fetchGeminiWithRetry(state.profile.geminiKey, { contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 2500 } }, null, 45000, true);
    if (!result.ok) {
      setAiPlanStatus(silent ? '' : `Erreur IA (${result.res?.status || 'réseau'}).`, !silent);
      return false;
    }
    const plan = extractSeasonPlan(extractVisibleAiText(result.data));
    if (!plan) { setAiPlanStatus(silent ? '' : 'Réponse IA invalide pour la saison.', !silent); return false; }
    plan.contextHash = contextHash;
    state.seasonPlan = plan;
    saveState(); renderPlan();
    setAiPlanStatus(silent ? '' : `✅ Architecture saison enregistrée (${plan.phases.length} phases).`);
    return true;
  } finally { _isGeneratingPlan = false; setAiPlanButtonsDisabled(false); }
}

async function generateAiWeekPlan(weekIdx = state.activeWeek, opts = {}) {
  const silent = Boolean(opts && opts.silent);
  if (_isGeneratingPlan) return false;
  _isGeneratingPlan = true;
  setAiPlanButtonsDisabled(true);
  const wkOrderKey = getWeekOrderKey(weekIdx);
  if (state.aiPlanOptOut && state.aiPlanOptOut[wkOrderKey]) delete state.aiPlanOptOut[wkOrderKey];
  const showStatus = !silent || weekIdx === state.activeWeek;
  if (showStatus) setAiPlanStatus(silent ? `⏳ Planification IA (${formatWeekRangeLabel(weekIdx)})...` : `⏳ Génération IA de la semaine (${formatWeekRangeLabel(weekIdx)})...`);
  try {
    const contextHash = computeWeekContextHash(weekIdx);
    const b = computeDisciplineBaseline();
    const meso = getMesocycleWeekInfo(weekIdx);
    const m = state.metrics || {};
    const hr = getHrZones();
    const acwr = m.ctl > 0 ? (m.atl / m.ctl).toFixed(2) : 'n/d';
    const pains = getActivePains();
    const painsTxt = pains.length ? pains.map(p => `${p.zone} (${p.score}/10)`).join(', ') : 'Aucune';
    const cssSec = parseCssToSec(state.profile?.css);
    const loadBudget = computeWeeklyLoadBudget(weekIdx);
    const weekGoals = getGoalsInWeek(weekIdx);
    const recentFbTxt = formatRecentFeedbacksForAi();
    const weekNote = silent ? '' : (document.getElementById('aiWeekNote')?.value || '').trim();
    const astDays = DAY_NAMES.filter((_, i) => isDayInAstreinte(i, weekIdx));
    const startProfile = meso.startProfile || computePlanStartProfile(b);

const qualityRule = (startProfile.allowIntervals || meso.phase === 'build' || meso.phase === 'peak')
  ? `BUILD / INTERVALLES OBLIGATOIRE : place EXACTEMENT 1 séance qualité structurée (12 à 20 min en Z3/Z4, ex: Tempo, Sweet Spot ou Seuil/VMA) et garde les autres séances en Z2 facile.`
  : (startProfile.allowQualityTouch
    ? `BASE ACQUISE : majorité Z2 + EXACTEMENT 1 séance qualité douce (10–18 min Z3+).`
    : `CONSOLIDATION / BASE : endurance facile Z1–Z2 stricte.`);

    // IMPORTANT : On ne demande PLUS ergSteps ni ivDoc à l'IA (construits proprement en JS ensuite).
    const prompt = `${buildExpertTriathlonPrompt()}

MISSION : Construis un plan hebdomadaire sur 7 jours (dayIdx 0=Lun à 6=Dim) 100 % cohérent et réaliste.
RÈGLES IMPÉRATIVES :
1. CONSIGNES PERMANENTES ATHLÈTE : ${state.profile.coachNote || 'Aucune'}
2. CONSIGNE DE LA SEMAINE : ${weekNote || 'Aucune'}
3. ASTREINTES (INDOOR UNIQUEMENT) : ${astDays.length ? astDays.join(', ') : 'Aucun'}
4. Intensité : ${qualityRule}
5. 1 SEULE discipline par jour ("secondary": null sur les 7 jours). Repos : dur:0, tss:0, zLow:0, zHigh:0, disc:"strength", sport:"Repos".
6. Respecte STRICTEMENT le budget, la polarisation ~80/20, les dispos jour par jour et AUCUN enchaînement de 2 jours intenses (Z3+ ≥ 12').

SEMAINE : ${formatWeekRangeLabel(weekIdx)} (${wkOrderKey}) | Cycle : ${meso.label}
BUDGET : ${loadBudget.promptLine}
${opts?.checkinContext ? opts.checkinContext : ''}
COURSES : ${weekGoals.promptText}
OBJECTIFS : ${formatGoalsForAi()}
PROFIL : VMA ${state.profile.vma || DEFAULTS.vma} km/h | FTP ${getEffectiveFtp()} W | CSS ${formatSwimPaceUnit(cssSec)} | Z2 FC ${hr.z2Low}-${hr.z2High} bpm
FORME : CTL ${m.ctl ?? '?'} | ATL ${m.atl ?? '?'} | TSB ${m.tsb ?? '?'} | ACWR ${acwr} | Douleurs : ${painsTxt}
DISPOS :
${formatVolumePrefsForAi()}
${formatWeeklyAvailForAi()}
SPORTS ANNEXES (10j) : ${formatSideSportsForAi()}
RESSENTIS RÉCENTS : ${recentFbTxt}

NE GÉNÈRE PAS de champs "ivDoc" ni "ergSteps" (mon application les calcule exactement avec les zones de l'athlète).
Réponds UNIQUEMENT avec un JSON strict dans <AI_WEEK_PLAN>...</AI_WEEK_PLAN> :
<AI_WEEK_PLAN>
{"weekBrief":"Résumé FR (2 phrases)","focusGoal":"Objectif FR","targetPol":"82/18","days":[{"dayIdx":0,"templateId":null,"sport":"Vélo|CAP|Natation|Repos","disc":"ride|run|swim|strength","name":"Titre FR","format":"Format court FR","dur":50,"tss":42,"zLow":38,"zHigh":12,"desc":"Détail concis (échauffement, corps, récup).","coachTip":"1 conseil court FR.","secondary":null}]}
</AI_WEEK_PLAN>`;

    let result = await fetchGeminiWithRetry(state.profile.geminiKey, {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 3200 }
    }, null, 60000, true);

    let text = result.ok ? extractVisibleAiText(result.data) : '';
    let rawPlan = text ? extractAiWeekPlan(text, []) : null;

    if (!rawPlan) {
      // Fallback compact qui CONSERVE toutes les consignes critiques
      const leanWeekPrompt = `LANGUE : FRANÇAIS STRICT. Retourne UNIQUEMENT un JSON valide (aucun texte avant/après, aucune balise XML).
Semaine : ${formatWeekRangeLabel(weekIdx)} | Cycle : ${meso.label}.
Consigne intensité : ${qualityRule}
CONSIGNES PERMANENTES (OBLIGATOIRES) : ${state.profile.coachNote || 'Aucune'}
CONSIGNE SEMAINE (OBLIGATOIRE) : ${weekNote || 'Aucune'}
ASTREINTES (INDOOR) : ${astDays.length ? astDays.join(', ') : 'Aucun'}
Budget : ${loadBudget.promptLine}
${formatVolumePrefsForAi()}
${formatWeeklyAvailForAi()}
Douleurs : ${painsTxt} | Objectifs : ${formatGoalsForAi()}.
7 jours (dayIdx 0..6), 1 sport/jour (secondary:null), pas d'ivDoc ni d'ergSteps :
{"weekBrief":"Résumé FR","focusGoal":"Objectif FR","targetPol":"80/20","days":[{"dayIdx":0,"templateId":null,"sport":"Vélo|CAP|Natation|Repos","disc":"ride|run|swim|strength","name":"Titre FR","format":"Format FR","dur":45,"tss":38,"zLow":45,"zHigh":0,"desc":"Description FR","coachTip":"Conseil FR","secondary":null}]}`;
      const retryRes = await fetchGeminiWithRetry(state.profile.geminiKey, {
        contents: [{ parts: [{ text: leanWeekPrompt }] }],
        generationConfig: { temperature: 0.15, maxOutputTokens: 3200 }
      }, null, 60000, true);
      if (retryRes.ok) {
        result = retryRes;
        rawPlan = extractAiWeekPlan(extractVisibleAiText(retryRes.data), []);
      }
    }

    if (!rawPlan) {
      if (showStatus) setAiPlanStatus(silent ? "Réponse IA incomplète." : "Réponse IA invalide. Réessaie dans un instant.", !silent);
      return false;
    }

    const plan = validateAndEnforceAiWeekPlan(rawPlan, weekIdx);
    plan.contextHash = contextHash;
    if (opts && opts.preservePastDays && state.aiPlans[wkOrderKey] && Array.isArray(state.aiPlans[wkOrderKey].days)) {
      const todayIsoKeep = getTodayIso();
      const prevDays = state.aiPlans[wkOrderKey].days;
      plan.days = plan.days.map((d, idx) => {
        if (getIsoForWeekDay(weekIdx, idx) < todayIsoKeep) {
          const prev = prevDays.find(pd => Number(pd.dayIdx) === idx) || prevDays[idx];
          if (prev) return { ...prev, dayIdx: idx };
        }
        return d;
      });
    }
    if (opts && opts.previewOnly) {
      return { wkOrderKey, weekIdx, plan, prevDays: (state.aiPlans[wkOrderKey]?.days || []).map(x => ({ ...x })) };
    }
    if (opts && opts.validatedByCheckin) {
      plan.validatedByCheckin = true;
      plan.validatedAt = getTodayIso();
    }
    state.aiPlans[wkOrderKey] = plan;
    if (state.weekOrder && state.weekOrder[wkOrderKey]) delete state.weekOrder[wkOrderKey];
    saveState(); renderAll();
    const guardNote = Array.isArray(plan.guardrailNotes) && plan.guardrailNotes.length ? ` · Garde-fous : ${plan.guardrailNotes.join(', ')}` : '';
    if (showStatus) setAiPlanStatus(silent ? '' : `✅ Semaine générée proprement (export Intervals prêt)${guardNote}.`);
    if (!silent) showToast('✨ Semaine générée avec exports Intervals.icu !');
    return true;
  } catch (e) {
    if (showStatus) setAiPlanStatus(silent ? '' : ('Erreur : ' + (e.message || e)), !silent);
    return false;
  } finally { _isGeneratingPlan = false; setAiPlanButtonsDisabled(false); }
}

let _pendingReadaptPreview = null;
function openReadaptPreviewModal(preview) {
  _pendingReadaptPreview = preview;
  const briefEl = document.getElementById('readaptPreviewBrief');
  const listEl = document.getElementById('readaptPreviewList');
  if (!briefEl || !listEl || !preview?.plan) return;
  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const todayIdx = getTodayJsIndex();
  briefEl.textContent = preview.plan.weekBrief || "Compare les séances proposées avec ton planning actuel avant d'appliquer.";
  const items = [];
  for (let i = todayIdx; i < 7; i++) {
    const oldD = (preview.prevDays || []).find(d => Number(d.dayIdx) === i) || (preview.prevDays || [])[i];
    const newD = (preview.plan.days || []).find(d => Number(d.dayIdx) === i) || (preview.plan.days || [])[i];
    if (!newD) continue;
    const changed = !oldD || oldD.name !== newD.name || Number(oldD.dur) !== Number(newD.dur) || Number(oldD.tss) !== Number(newD.tss);
    items.push(`<div class="env-box ${changed ? 'outdoor' : ''}" style="margin-top:0;">
      <div class="flex-between" style="margin-bottom:3px;"><strong>${dayNames[i]} · ${escapeHtml(newD.sport || '')}</strong><span class="badge ${changed ? 'purple' : ''}">${changed ? 'Modifiée' : 'Inchangée'}</span></div>
      <div class="muted" style="font-size:11.5px; text-decoration:${changed ? 'line-through' : 'none'};">${escapeHtml(oldD ? `${oldD.name} · ${oldD.dur || 0}' · TSS ${oldD.tss || 0}` : '—')}</div>
      ${changed ? `<div style="font-size:12px; font-weight:600; margin-top:2px;">→ ${escapeHtml(`${newD.name} · ${newD.dur || 0}' · TSS ${newD.tss || 0}`)}</div>` : ''}
    </div>`);
  }
  listEl.innerHTML = items.join('') || '<div class="muted">Aucun jour restant à modifier.</div>';
  document.getElementById('readaptPreviewModal')?.classList.add('open');
  document.body.classList.add('modal-open');
}
function cancelReadaptPreview() { _pendingReadaptPreview = null; document.getElementById('readaptPreviewModal')?.classList.remove('open'); document.body.classList.remove('modal-open'); }
function applyReadaptPreview() {
  const p = _pendingReadaptPreview;
  if (!p || !p.plan) { cancelReadaptPreview(); return; }
  state.aiPlans[p.wkOrderKey] = p.plan;
  if (state.weekOrder && state.weekOrder[p.wkOrderKey]) delete state.weekOrder[p.wkOrderKey];
  saveState(); cancelReadaptPreview(); renderAll();
  showToast('✅ Fin de semaine réadaptée !');
}
async function readaptRemainingWeek() {
  if (_isGeneratingPlan) return;
  const wkOrderKey = getWeekOrderKey(state.activeWeek);
  if (!state.aiPlans || !state.aiPlans[wkOrderKey]) { generateAiWeekPlan(state.activeWeek); return; }
  const todayIdx = getTodayJsIndex();
  const noteInput = document.getElementById('aiWeekNote');
  const prevNote = noteInput ? noteInput.value : '';
  if (noteInput) noteInput.value = `${prevNote ? prevNote + ' | ' : ''}RÉADAPTATION : adapte uniquement les jours ${todayIdx} à 6.`;
  try {
    const preview = await generateAiWeekPlan(state.activeWeek, { preservePastDays: true, previewOnly: true });
    if (preview && typeof preview === 'object' && preview.plan) openReadaptPreviewModal(preview);
  } finally { if (noteInput) noteInput.value = prevNote; }
}

/* --- AI goal specs & feasibility --- */
function detectGoalDiscipline(goal) {
  const name = String(goal?.name || '').toLowerCase();
  if (/xxl|ironman|140\.6|70\.3|half|\btri(?:athlon)?\b|aquathlon|duathlon|swimrun/.test(name)) return { key: 'tri', label: 'Triathlon', role: 'coach expert triathlon' };
  if (/trail|ultra|kv\b|montagne/.test(name)) return { key: 'trail', label: 'Trail', role: 'coach expert trail' };
  if (/cyclo|gran\s*fondo|v[ée]lo/.test(name)) return { key: 'bike', label: 'Cyclisme', role: 'coach expert cyclisme' };
  if (/natation|eau libre|open water|\bswim\b/.test(name)) return { key: 'swim', label: 'Natation', role: 'coach expert natation' };
  if (/10\s*k|\b10\s*km\b|5\s*k|\b5\s*km\b|semi|marathon|\bcap\b/.test(name)) return { key: 'run', label: 'Course à pied', role: 'coach expert course à pied' };
  return { key: 'other', label: 'Endurance', role: 'coach expert endurance' };
}

function computeObjectiveFeasibilityEstimate(goal, discInfo) {
  const metrics = computeGoalTargetMetrics(goal);
  return metrics ? `- Repères calculés : ${metrics.summary}` : '';
}

async function analyzeGoalSpecs(goalId) {
  const g = state.goals.find(x => x.id === goalId);
  if (!g) return;
  const discInfo = detectGoalDiscipline(g);
  g.specs = "⏳ Analyse du parcours...";
  saveState(); renderPlan();
  const res = await fetchGeminiWithRetry(state.profile.geminiKey, { contents: [{ parts: [{ text: `Tu es ${discInfo.role}. Analyse "${g.name}" (${g.date}) en 3 points courts sans inventer de D+ si non confirmé.` }] }], generationConfig: { temperature: 0.15, maxOutputTokens: 450 } }, null, 30000, true);
  g.specs = res.ok ? (extractVisibleAiText(res.data) || "Aucune précision.") : `Erreur IA (${res.res?.status || 'réseau'}).`;
  saveState(); renderPlan();
}

async function evaluateGoalFeasibility(goalId) {
  const g = state.goals.find(x => x.id === goalId);
  if (!g) return;
  const discInfo = detectGoalDiscipline(g);
  g.feasibility = "⏳ Évaluation en cours...";
  saveState(); renderPlan();
  const mathEstimate = computeObjectiveFeasibilityEstimate(g, discInfo);
  const res = await fetchGeminiWithRetry(state.profile.geminiKey, { contents: [{ parts: [{ text: `Tu es ${discInfo.role}. Évalue "${g.name}" (${g.date}, objectif ${g.targetTime || 'non précisé'}). ${mathEstimate}. Verdict direct en 3 lignes.` }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 450 } }, null, 30000, true);
  g.feasibility = res.ok ? (extractVisibleAiText(res.data) || "Aucune évaluation.") : `Erreur IA (${res.res?.status || 'réseau'}).`;
  saveState(); renderPlan();
}

/* --- Coach IA chat, proxy & fetchGeminiWithRetry --- */
function buildTodayNutritionContext() {
  const iso = getTodayIso();
  const meals = getMealsForDate(iso);
  let kcal = 0, p = 0, c = 0, f = 0;
  meals.forEach(m => { kcal += Number(m.kcal)||0; p += Number(m.p)||0; c += Number(m.c)||0; f += Number(m.f)||0; });
  const t = computeNutritionTargets(iso);
  return `Nutrition (${iso}) : ${Math.round(kcal)}/${t.targetKcal} kcal | P ${Math.round(p)}/${t.protT}g, G ${Math.round(c)}/${t.carbT}g, L ${Math.round(f)}/${t.fatT}g`;
}

function buildCoachContext() {
  const week = buildWeekPlan(state.activeWeek);
  const pol = calcPolarization(week);
  const meso = getMesocycleWeekInfo(state.activeWeek);
  const hr = getHrZones();
  const todayIso = getTodayIso();
  return `Date : ${todayIso} | Bloc : ${meso.label} | Z2 FC ${hr.z2Low}-${hr.z2High}bpm | CTL:${state.metrics.ctl ?? '—'} ATL:${state.metrics.atl ?? '—'} TSB:${state.metrics.tsb ?? '—'} | 80/20:${pol.lowPct}%/${pol.highPct}% (${formatDur(pol.totalMin)})${state.profile.coachNote ? ' | Consigne : ' + state.profile.coachNote : ''}`;
}

function runWeeklyCheckin() { quickAsk(`Fais le bilan hebdomadaire (Semaine ${state.activeWeek}).`); }
function copyCoachContext() { if (navigator.clipboard?.writeText) navigator.clipboard.writeText(buildCoachContext()).then(() => showToast("Bilan copié !")); }
function quickAsk(q) { document.getElementById('chatInput').value = q; sendChat(); }

const pendingCoachActions = [];
let chatHistory = [];
function clearCoachChat() { chatHistory = []; const box = document.getElementById('chatBox'); if (box) box.innerHTML = `<div class="msg ai">Fil réinitialisé ! Pose ta nouvelle question au coach.</div>`; }

function applyCoachAction(actionId) {
  const rawAct = pendingCoachActions[actionId];
  if (!rawAct) return;
  const actions = Array.isArray(rawAct) ? rawAct : [rawAct];
  if (!state.customOverrides) state.customOverrides = {};
  const touched = [];
  actions.forEach(act => {
    if (!act || typeof act !== 'object') return;
    const wk = act.week || state.activeWeek;
    const dayIdx = Math.max(0, Math.min(6, Number(act.dayIdx)));
    const ovKey = getWeekDayKey(wk, dayIdx);
    const dur = typeof act.dur === 'number' && act.dur >= 0 ? Math.round(act.dur) : 45;
    const disc = act.disc || inferDiscFromWorkout(act, null);
    const ergSteps = (disc === 'ride' && dur > 0) ? buildFallbackErgSteps(dur, act.zLow ?? dur, act.zHigh ?? 0, act.name) : undefined;
    const ivDoc = dur > 0 ? buildStructuredIvDocFromWorkout({ ...act, disc, dur, ergSteps }) : undefined;
    state.customOverrides[ovKey] = {
      ...(state.customOverrides[ovKey] || {}),
      ...act, disc, dur, ergSteps, ivDoc
    };
    touched.push(`S${wk} ${DAY_NAMES[dayIdx]}`);
  });
  saveState(); renderAll();
  const btn = document.getElementById(`apply-act-${actionId}`);
  if (btn) { btn.textContent = `✅ Appliqué (${touched.length})`; btn.disabled = true; }
  showToast(`✅ Plan ajusté : ${touched.join(', ')}`);
}

const AI_PROXY_URL = `${DEFAULT_SB_URL}/functions/v1/super-action`;

async function fetchGeminiWithRetry(apiKey, bodyObj, onStatus, timeoutMs = 30000, allowGroq = true) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  if (!apiKey) {
    try {
      const res = await fetch(AI_PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'apikey': DEFAULT_SB_KEY },
        signal: controller.signal,
        body: JSON.stringify({ bodyObj, allowGroq })
      });
      const out = safeParseJson(await res.text(), null);
      if (!out) return { ok: false, res, error: new Error(`Réponse IA invalide (HTTP ${res.status})`) };
      if (out.ok) return { ok: true, res, data: out.data, model: out.model };
      return { ok: false, res, status: out.status || res.status, data: out.data, error: out.error };
    } catch (e) {
      return { ok: false, aborted: e.name === 'AbortError', error: e };
    } finally { clearTimeout(timeoutId); }
  }

  const models = ['gemini-3.5-flash-lite', 'gemini-3.5-flash'];
  let lastErr = null, lastRes = null, lastData = null;
  for (let mIdx = 0; mIdx < models.length; mIdx++) {
    const model = models[mIdx];
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(bodyObj)
      });
      const data = safeParseJson(await res.text(), {});
      lastRes = res; lastData = data;
      if (res.ok && !data.error) { clearTimeout(timeoutId); return { ok: true, res, data, model }; }
    } catch (e) { lastErr = e; }
  }

  const hasImage = (bodyObj?.contents?.[0]?.parts || []).some(p => p.inline_data);
  const groqKey = state?.profile?.groqKey || '';
  if (allowGroq && groqKey && !hasImage) {
    const promptText = (bodyObj?.contents?.[0]?.parts || []).map(p => p.text || '').join('\n').trim();
    for (const groqModel of ['openai/gpt-oss-120b', 'openai/gpt-oss-20b']) {
      try {
        const gRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ model: groqModel, messages: [{ role: 'user', content: promptText }], temperature: 0.25, max_tokens: 3200 })
        });
        const gData = safeParseJson(await gRes.text(), {});
        if (gRes.ok && !gData.error) {
          const text = String(gData?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
          clearTimeout(timeoutId);
          return { ok: true, res: gRes, data: { candidates: [{ content: { parts: [{ text }] }, finishReason: 'STOP' }] }, model: `groq/${groqModel}` };
        }
        lastRes = gRes; lastData = gData;
      } catch (e) { lastErr = e; }
    }
  }
  clearTimeout(timeoutId);
  return { ok: false, res: lastRes, data: lastData, error: lastErr, model: models[models.length - 1] };
}

let _isSendingChat = false;
async function sendChat() {
  if (_isSendingChat) return;
  const inp = document.getElementById('chatInput');
  const sendBtn = document.getElementById('sendChatBtn');
  const q = inp.value.trim();
  if (!q) return;
  _isSendingChat = true;
  const box = document.getElementById('chatBox');
  const userMsg = document.createElement('div'); userMsg.className = 'msg user'; userMsg.textContent = q; box.appendChild(userMsg);
  inp.value = '';
  const aiMsg = document.createElement('div'); aiMsg.className = 'msg ai'; aiMsg.textContent = '⏳ Réflexion du coach...'; box.appendChild(aiMsg);
  box.scrollTop = box.scrollHeight;
  if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = '...'; }
  inp.disabled = true;
  try {
    const weekSummary = buildWeekPlan(state.activeWeek).map((w, i) => `${i}:${w.day.slice(0,3)}=${w.name} (${w.dur}', TSS ${w.tss})`).join(' | ');
    const sys = `Coach triathlon concis (80/20, bloc 3:1). ${buildCoachContext()}\nS${state.activeWeek} : ${weekSummary}.\nSi l'athlète demande de modifier une séance, termine par <ACTION>[{"week":${state.activeWeek},"dayIdx":0,"sport":"CAP","disc":"run","name":"Titre","desc":"Détail","dur":30,"tss":28,"zLow":30,"zHigh":0}]</ACTION>.`;
    const result = await fetchGeminiWithRetry(state.profile.geminiKey, { contents: [{ parts: [{ text: sys + "\n\nQuestion : " + q }] }], generationConfig: { maxOutputTokens: 2048 } }, null, 30000);
    if (!result.ok) {
      aiMsg.textContent = `Erreur IA → HTTP ${result.res?.status || 'réseau'}`;
    } else {
      let rawText = extractVisibleAiText(result.data);
      let actionHtml = '';
      const actMatch = rawText.match(/<ACTION>([\s\S]*?)<\/ACTION>/);
      if (actMatch) {
        rawText = rawText.replace(actMatch[0], '').trim();
        const parsed = safeParseJson(actMatch[1].trim(), null);
        if (parsed) {
          const actionId = pendingCoachActions.length;
          pendingCoachActions.push(parsed);
          actionHtml = `<div style="margin-top:8px;"><button id="apply-act-${actionId}" class="btn-sm btn-green" onclick="applyCoachAction(${actionId})">✅ Appliquer au plan</button></div>`;
        }
      }
      aiMsg.innerHTML = `${formatSafeMultiline(rawText)}${actionHtml}`;
      chatHistory.push({ role: 'user', text: q }, { role: 'model', text: rawText.slice(0, 600) });
      if (chatHistory.length > 16) chatHistory = chatHistory.slice(-16);
    }
  } finally {
    _isSendingChat = false;
    if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = 'Envoyer'; }
    inp.disabled = false;
    box.scrollTop = box.scrollHeight;
  }
}
