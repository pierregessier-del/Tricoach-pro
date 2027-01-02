/* TriCoach Pro - coach.js (Coach IA, Prompts, Super-Action Proxy, Appels API) */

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


/* --- callGemini --- */
async function callGemini(promptText, imageData = null) {
  // Relais Supabase ai-proxy actif si les clés perso sont vides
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
// ================= CONSEILS EXPERTS TRIATHLON PAR SÉANCE =================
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
4. Matériel & contraintes personnelles de l'athlète :
   - Respecte strictement les disponibilités par jour, les volumes/fréquences max hebdo et les consignes personnelles de l'athlète.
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

  // Détection factuelle : séance trop difficile, écourtée ou ratée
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

  // Jours à venir (jusqu'à 3 jours) pour proposer un ajustement ciblé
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
Cette séance semble ratée, écourtée ou anormalement exigeante. Évalue si 1 à 2 séances à venir ci-dessous doivent être ajustées (alléger durée/intensité, remplacer une qualité par Z2/récup, ou reporter sans accumuler de fatigue). Ne modifie RIEN si ce n'est pas nécessaire.
Si et seulement si une modification concrète est pertinente, ajoute tout à la fin (après "Consigne pour demain") un bloc JSON strict au format :
<PLAN_ADJUST>
{"reason":"Justification factuelle en 1 phrase","changes":[{"week":${upcomingCandidates[0]?.week ?? state.activeWeek},"dayIdx":${upcomingCandidates[0]?.dayIdx ?? 0},"sport":"Vélo","name":"Titre court","format":"Continu Z2","dur":45,"tss":35,"zLow":45,"zHigh":0,"desc":"Consigne chiffrée précise"}]}
</PLAN_ADJUST>
Utilise uniquement des couples (week, dayIdx) présents dans la liste "Jours à venir". Pour transformer en repos complet, mets dur:0, tss:0, zLow:0, zHigh:0, name:"Repos complet".`
    : '';

  const prompt = `Tu es un coach triathlon / endurance exigeant, direct et factuel. Zéro blabla, zéro formule d'encouragement creuse, zéro emoji, pas d'introduction ni de conclusion.

Analyse cette séance en croisant :
1. Les données prévues vs réalisées (circuits/intervalles et courbes intra-séance par tiers si fournis : dérive FC, baisse de puissance/allure, cadence, efficacité) pour juger la tenue réelle de l'effort.
2. Le ressenti subjectif (RPE et note) croisé avec la forme récente (TSB, VFC vs moyenne 7j, sommeil, FC repos, douleurs).
3. L'impact concret sur la séance prévue demain.

Si les circuits/intervalles ou courbes ne sont pas disponibles, indique-le factuellement en 1 phrase sans inventer de données.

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

FORMAT OBLIGATOIRE (réponds exactement avec ces 3 titres, 2 à 3 phrases courtes et chiffrées par bloc) :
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
      week: wk,
      dayIdx: dIdx,
      day: slot.day,
      iso: slot.iso,
      fromName: slot.name,
      fromDur: slot.dur,
      fromTss: slot.tss,
      sport: String(ch.sport || slot.sport).trim().slice(0, 40),
      name: String(ch.name || 'Séance ajustée').trim().slice(0, 80),
      format: String(ch.format || (dur === 0 ? 'Repos' : 'Adapté')).trim().slice(0, 40),
      dur,
      tss,
      zLow,
      zHigh,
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
  const kHr = getKarvonenZ2HrPct();
  adj.changes.forEach(c => {
    const ovKey = getWeekDayKey(c.week, c.dayIdx);
    const spLow = String(c.sport || '').toLowerCase();
    const disc = /nat|swim/.test(spLow) ? 'swim' : /v[ée]lo|ht|ride|bike/.test(spLow) ? 'ride' : /cap|course|run/.test(spLow) ? 'run' : 'strength';
    let nextErg = undefined;
    let nextIvDoc = undefined;
    if (c.dur > 0) {
      if (disc === 'ride') nextErg = buildFallbackErgSteps(c.dur, c.zLow, c.zHigh);
      else if (disc === 'run') {
        const isRec = /r[ée]cup|z1/i.test(c.name || '');
        const hrRange = isRec ? `${kHr.coolLowPct}-${kHr.coolHighPct}% HR` : `${kHr.lowPct}-${kHr.highPct}% HR`;
        nextIvDoc = `${isRec ? 'Récupération Z1' : 'Endurance Z2'}\n- ${c.dur}m ${hrRange}`;
      } else if (disc === 'swim') {
        nextIvDoc = buildSwimIntervalsDoc({ name: c.name, dur: c.dur, zLow: c.zLow, zHigh: c.zHigh });
      }
    }
    state.customOverrides[ovKey] = {
      ...(state.customOverrides[ovKey] || {}),
      disc,
      sport: c.sport,
      name: c.name,
      format: c.format,
      dur: c.dur,
      tss: c.tss,
      zLow: c.zLow,
      zHigh: c.zHigh,
      desc: c.desc,
      ergSteps: nextErg,
      ivDoc: nextIvDoc,
      customByCoach: true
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
// ================= PLANIFICATION IA (SAISON & SEMAINE) =================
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
    // Exclure les blocs de réflexion internes Gemini (thought: true)
    const nonThought = parts.filter(p => !p?.thought && typeof p?.text === 'string');
    const chosen = nonThought.length ? nonThought : parts.filter(p => typeof p?.text === 'string');
    return chosen
      .map(p => p.text || '')
      .join('')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .trim();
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
  let s = String(raw || '')
    .replace(/^\uFEFF/, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .trim();
  // Remplacer les sauts de ligne/tabulations bruts à l'intérieur des chaînes JSON
  let out = '';
  let inStr = false;
  let esc = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (esc) {
      out += ch;
      esc = false;
      continue;
    }
    if (ch === '\\' && inStr) {
      out += ch;
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      out += ch;
      continue;
    }
    if (inStr) {
      if (ch === '\n') { out += '\\n'; continue; }
      if (ch === '\r') { continue; }
      if (ch === '\t') { out += '\\t'; continue; }
      out += ch;
      continue;
    }
    // Commentaires // hors chaîne
    if (ch === '/' && s[i + 1] === '/') {
      while (i < s.length && s[i] !== '\n') i++;
      continue;
    }
    out += ch;
  }
  // Supprimer les virgules finales avant } ou ]
  out = out.replace(/,\s*([}\]])/g, '$1');
  return out.trim();
}

function extractBalancedJsonObject(str) {
  const s = String(str || '');
  const start = s.indexOf('{');
  if (start === -1) return null;
  let depth = 0;
  let inStr = false;
  let esc = false;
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
    // Gérer le cas où la balise fermante manque (réponse tronquée ou oubli du modèle)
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
  // Repli ultime si le JSON contient des guillemets français non échappés dans un champ texte
  const cleanTxt = String(rawText || '').replace(/<think>[\s\S]*?<\/think>/gi, '');
  const sumM = cleanTxt.match(/"(?:summary|resume|r[eé]sum[eé])"\s*:\s*"([\s\S]*?)"\s*,\s*"(?:phases|blocs|tests|keyNotes)/i);
  if (sumM) {
    const phases = [];
    const phRx = /"name"\s*:\s*"([^"]{2,80})"[\s\S]{0,40}?"period"\s*:\s*"([^"]{0,60})"[\s\S]{0,40}?"focus"\s*:\s*"([^"]{2,260})"/gi;
    let m;
    while ((m = phRx.exec(cleanTxt)) !== null && phases.length < 6) {
      phases.push({ name: m[1].trim(), period: m[2].trim(), focus: m[3].trim(), priority: '' });
    }
    const notesM = cleanTxt.match(/"keyNotes"\s*:\s*"([^"]{0,400})"/i);
    if (sumM[1].trim() || phases.length) {
      return { summary: sumM[1].trim().slice(0, 500), phases, tests: [], keyNotes: notesM ? notesM[1].trim() : '', generatedAt: getTodayIso() };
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
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  };
  const out = [];
  for (const s of rawSteps.slice(0, 16)) {
    if (!s || typeof s !== 'object') continue;
    const t = String(s.t || '').toLowerCase().trim();
    if (t === 'warmup' || t === 'cooldown') {
      const d = Math.round(clamp(s.d, 60, 3600, 300));
      const pLow = Number(clamp(s.pLow ?? s.p ?? 0.48, 0.35, 1.0, 0.48).toFixed(2));
      const pHigh = Number(clamp(s.pHigh ?? s.p ?? 0.62, 0.35, 1.0, 0.62).toFixed(2));
      out.push({ t, d, pLow, pHigh });
    } else if (t === 'steady') {
      const d = Math.round(clamp(s.d, 30, 10800, 600));
      const p = Number(clamp(s.p ?? s.pLow ?? 0.65, 0.35, 1.55, 0.65).toFixed(2));
      out.push({ t: 'steady', d, p });
    } else if (t === 'interval' || t === 'repeat') {
      const r = Math.round(clamp(s.r, 1, 25, 3));
      const onD = Math.round(clamp(s.onD ?? s.on, 15, 2400, 180));
      const offD = Math.round(clamp(s.offD ?? s.off, 15, 1800, 120));
      const onP = Number(clamp(s.onP ?? s.pOn, 0.50, 1.60, 0.90).toFixed(2));
      const offP = Number(clamp(s.offP ?? s.pOff, 0.35, 0.85, 0.55).toFixed(2));
      out.push({ t: 'interval', r, onD, offD, onP, offP });
    }
  }
  return out.length ? out : undefined;
}

function buildFallbackErgSteps(durMin, zLowMin = 0, zHighMin = 0) {
  const totalSec = Math.max(600, Math.round((Number(durMin) || 45) * 60));
  const wu = Math.min(600, Math.round(totalSec * 0.16));
  const cd = Math.min(480, Math.round(totalSec * 0.12));
  const midSec = Math.max(300, totalSec - wu - cd);
  if ((Number(zHighMin) || 0) >= 8) {
    const hiSec = Math.min(midSec * 0.65, Math.max(240, Math.round((Number(zHighMin) || 12) * 60)));
    const reps = Math.max(2, Math.min(6, Math.round(hiSec / 240)));
    const onD = Math.max(60, Math.round(hiSec / reps));
    const offD = Math.max(60, Math.min(300, Math.round((midSec - reps * onD) / reps)));
    return [
      { t: 'warmup', d: wu, pLow: 0.48, pHigh: 0.62 },
      { t: 'interval', r: reps, onD, offD, onP: 0.89, offP: 0.56 },
      { t: 'cooldown', d: cd, pLow: 0.58, pHigh: 0.45 }
    ];
  }
  return [
    { t: 'warmup', d: wu, pLow: 0.46, pHigh: 0.60 },
    { t: 'steady', d: midSec, p: 0.64 },
    { t: 'cooldown', d: cd, pLow: 0.56, pHigh: 0.44 }
  ];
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
    ? (sanitizeAiErgSteps(rawSec.ergSteps) || buildFallbackErgSteps(dur, zLow, zHigh))
    : undefined;
  const ivDoc = (disc === 'run' || disc === 'swim') && typeof rawSec.ivDoc === 'string' && rawSec.ivDoc.trim()
    ? rawSec.ivDoc.trim().slice(0, 1200)
    : undefined;
  return {
    disc,
    sport: String(rawSec.sport || (isBrick && disc === 'run' ? 'CAP Brique' : defaultSport)).trim().slice(0, 48),
    name: String(rawSec.name || (isBrick ? 'Transition CAP' : 'Séance 2')).trim().slice(0, 90),
    format: String(rawSec.format || (isBrick ? 'Brique' : 'Bi-quotidien')).trim().slice(0, 50),
    dur,
    tss,
    zLow,
    zHigh,
    desc: String(rawSec.desc || `${dur} min en ${zHigh > 5 ? 'qualité' : 'Z2'}.`).trim().slice(0, 500),
    coachTip: rawSec.coachTip ? String(rawSec.coachTip).trim().slice(0, 220) : undefined,
    isBrick,
    env: disc === 'swim' || disc === 'strength' ? 'indoor' : 'outdoor',
    ivDoc,
    ergSteps
  };
}

function formatRecentFeedbacksForAi() {
  const cutoff = addDaysIso(getTodayIso(), -10);
  const keys = new Set([
    ...Object.keys(state.feedbacks || {}),
    ...Object.keys(state.coachReviews || {})
  ]);
  const recent = Array.from(keys)
    .filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k) && k >= cutoff)
    .sort()
    .slice(-8);
  if (!recent.length) return 'Aucun ressenti (RPE) ni bilan post-séance enregistré sur les 10 derniers jours.';
  return recent.map(iso => {
    const fb = state.feedbacks && state.feedbacks[iso];
    const rev = state.coachReviews && state.coachReviews[iso];
    const parts = [];
    if (fb) parts.push(`RPE ${fb.rpe}/10${fb.note ? ` ("${String(fb.note).replace(/\s+/g, ' ').slice(0, 110)}")` : ''}`);
    if (rev && !/^⏳|^Erreur/.test(rev)) {
      const compactRev = String(rev).replace(/\s+/g, ' ').slice(0, 150);
      parts.push(`Analyse coach: ${compactRev}`);
    }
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

  if (prevMin < 30) {
    const prevPlan = state.aiPlans && state.aiPlans[prevStart];
    if (prevPlan && Array.isArray(prevPlan.days) && prevPlan.days.length === 7) {
      prevMin = prevPlan.days.reduce((s, d) => s + (Number(d.dur) || 0) + (Number(d.secondary?.dur) || 0), 0);
      prevTss = prevPlan.days.reduce((s, d) => s + (Number(d.tss) || 0) + (Number(d.secondary?.tss) || 0), 0);
      prevSource = 'planifié S-1';
    } else {
      const b = computeDisciplineBaseline();
      prevMin = Math.max(180, (b.swim.avgMinWeek || 0) + (b.ride.avgMinWeek || 0) + (b.run.avgMinWeek || 0));
      prevTss = Math.round(prevMin * 0.78);
      prevSource = 'moyenne 42j';
    }
  }

  const meso = getMesocycleWeekInfo(weekIdx);
  const m = state.metrics || {};
  const acwr = m.ctl > 0 ? (m.atl / m.ctl) : 1.0;
  const tsb = Number(m.tsb) || 0;
  let factor = 1.06;
  let rationale = 'progression contrôlée (+5–8 %)';
  if (meso.isPrePlan) {
    factor = Number(meso.loadFactor) || 0.85;
    rationale = meso.prePlanAllowIntervals
      ? 'transition active avant démarrage (base acquise)'
      : (meso.prePlanAllowQualityTouch
        ? 'base acquise avant démarrage (Z2 dominant + 1 qualité douce)'
        : 'entretien avant démarrage (frais)');
  }
  else if (meso.phase === 'taper') { factor = meso.loadFactor || 0.62; rationale = 'affûtage course (fraîcheur)'; }
  else if (meso.isDeload) { factor = 0.72; rationale = 'semaine de décharge (-25 à -30 %)'; }
  else if (acwr > 1.28 || tsb < -16) { factor = 0.88; rationale = 'fatigue élevée (consolidation / allègement)'; }
  else if (meso.weekInBlock === 1) { factor = 1.02; rationale = 'entrée de bloc S1 (stabilisation)'; }
  else if (meso.weekInBlock === 3) { factor = 1.09; rationale = 'pic de bloc S3 (+8–10 %)'; }

  let targetMin = Math.round((prevMin * factor) / 10) * 10;
  const p = state.profile || {};
  const prefMin = Number(p.targetHoursMin) > 0 ? Math.round(Number(p.targetHoursMin) * 60) : 0;
  const prefMax = Number(p.targetHoursMax) > 0 ? Math.round(Number(p.targetHoursMax) * 60) : 0;
  if (prefMin > 0 && !meso.isDeload && meso.phase !== 'taper' && targetMin < prefMin) targetMin = prefMin;
  if (prefMax > 0 && targetMin > prefMax) targetMin = prefMax;
  const targetTss = Math.max(80, Math.round(prevTss > 0 ? prevTss * (targetMin / Math.max(60, prevMin)) : targetMin * 0.78));
  const deltaPct = prevTss > 0 ? Math.round(((targetTss - prevTss) / prevTss) * 100) : 0;

  return {
    prevMin,
    prevTss,
    prevSource,
    targetMin,
    targetTss,
    deltaPct,
    rationale,
    promptLine: `Semaine précédente (${prevSource}) : ${formatDur(prevMin)} · ~${prevTss} TSS → Budget cible cette semaine : ${formatDur(Math.max(90, targetMin - 20))} à ${formatDur(targetMin + 20)} · ~${targetTss} TSS (${deltaPct >= 0 ? '+' : ''}${deltaPct}% · ${rationale}).`
  };
}

function getGoalsInWeek(weekIdx) {
  const startIso = getIsoForWeekDay(weekIdx, 0);
  const endIso = getIsoForWeekDay(weekIdx, 6);
  const prevSunIso = addDaysIso(startIso, -1);
  const nextMonIso = addDaysIso(endIso, 1);
  const goals = Array.isArray(state.goals) ? state.goals : [];
  const inWeek = [];
  let postRaceMon = null;
  let preRaceSun = null;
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
    lines.push(`- JOUR DE COURSE [${g.prio}] ${g.name} le ${g.dayName} (dayIdx=${g.dayIdx}, ${g.date})${g.targetTime ? ` · Objectif ${g.targetTime}` : ''} : place la course ce jour-là (isRaceDay:true), prévois un déblocage léger 20–30' la veille (J-1) et repos complet / Z1 le lendemain (J+1).`);
  });
  if (postRaceMon) lines.push(`- LENDEMAIN DE COURSE [${postRaceMon.prio}] ${postRaceMon.name} (dimanche précédent) : Lundi (dayIdx=0) = Repos complet ou récupération très douce Z1, Mardi léger.`);
  if (preRaceSun) lines.push(`- VEILLE DE COURSE [${preRaceSun.prio}] ${preRaceSun.name} (lundi suivant) : Dimanche (dayIdx=6) = Déblocage léger 20–30' max.`);
  return { inWeek, postRaceMon, preRaceSun, promptText: lines.length ? lines.join('\n') : 'Aucune course prévue directement sur cette semaine.' };
}

function validateAndEnforceAiWeekPlan(plan, weekIdx) {
  if (!plan || !Array.isArray(plan.days) || plan.days.length !== 7) return plan;
  const adjustments = [];
  const kHr = getKarvonenZ2HrPct();
  const makeSoftZ2 = (dayObj, reasonTag) => {
    const dur = Math.min(Number(dayObj.dur) || 45, 50);
    const disc = dayObj.disc || 'ride';
    return {
      ...dayObj,
      dur,
      zLow: dur,
      zHigh: 0,
      tss: Math.round(dur * 0.68),
      format: 'Endurance Z2 (Garde-fou)',
      name: `${dayObj.sport || 'Endurance'} Z2 Souple`,
      desc: `${dur} min strictement en endurance facile Z2 (${reasonTag}).`,
      ergSteps: disc === 'ride' ? buildFallbackErgSteps(dur, dur, 0) : undefined,
      ivDoc: disc === 'run' ? `Endurance Z2\n- ${dur}m ${kHr.lowPct}-${kHr.highPct}% HR` : (disc === 'swim' ? buildSwimIntervalsDoc({ name: 'Endurance Z2', dur, zLow: dur, zHigh: 0 }) : undefined)
    };
  };

  // 1. Verrouillage des jours de course A/B/C + protocole J-1 / J+1
  const gw = getGoalsInWeek(weekIdx);
  gw.inWeek.forEach(g => {
    const d = plan.days[g.dayIdx];
    if (!d) return;
    const gLow = String(g.name || '').toLowerCase();
    const isTri = /tri|70\.3|ironman|half|aquathlon|duathlon/.test(gLow);
    const raceDisc = isTri ? 'run' : (/nat|swim/.test(gLow) ? 'swim' : (/cyclo|v[ée]lo|gran fondo/.test(gLow) ? 'ride' : 'run'));
    const estDur = parseTargetTimeSec(g.targetTime) ? Math.max(20, Math.min(300, Math.round(parseTargetTimeSec(g.targetTime) / 60))) : (Number(d.dur) > 0 ? Number(d.dur) : 60);
    plan.days[g.dayIdx] = {
      ...d,
      disc: raceDisc,
      sport: `Course [${g.prio}]`,
      name: `🏆 ${g.name}`,
      format: `Objectif ${g.prio}`,
      dur: estDur,
      tss: Math.max(Number(d.tss) || 0, Math.round(estDur * 1.15)),
      zLow: Math.round(estDur * 0.25),
      zHigh: Math.round(estDur * 0.75),
      desc: d.desc && /course|objectif|d[ée]part|allure/i.test(d.desc)
        ? d.desc
        : `Jour J — ${g.name}${g.targetTime ? ` (objectif ${g.targetTime})` : ''}. Échauffement progressif, gestion de départ maîtrisée et hydratation/glucides planifiés.`,
      isRaceDay: true,
      racePrio: g.prio,
      secondary: null
    };
    if ((g.prio === 'A' || g.prio === 'B') && g.dayIdx > 0) {
      const prev = plan.days[g.dayIdx - 1];
      if (prev && !prev.isRaceDay && (Number(prev.dur) > 40 || Number(prev.zHigh) > 8)) {
        plan.days[g.dayIdx - 1] = {
          ...prev,
          dur: 25,
          tss: 20,
          zLow: 22,
          zHigh: 3,
          name: 'Déblocage veille de course',
          format: 'Activation J-1',
          desc: "25 min très souples Z1–Z2 avec 3–4 accélérations courtes de 15–20 sec (récup complète) pour réveiller les jambes sans fatigue.",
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
          dur: 0, tss: 0, zLow: 0, zHigh: 0,
          desc: `Récupération complète après ${g.name} (hydratation, sommeil, mobilité douce si envie).`,
          secondary: null
        };
        adjustments.push('récup J+1');
      }
    }
  });
  if (gw.postRaceMon && plan.days[0] && !plan.days[0].isRaceDay && Number(plan.days[0].dur) > 25) {
    plan.days[0] = {
      dayIdx: 0, templateId: null, customByAi: true,
      sport: 'Repos', disc: 'strength', name: 'Repos post-course', format: 'Récupération J+1',
      dur: 0, tss: 0, zLow: 0, zHigh: 0,
      desc: `Récupération complète au lendemain de ${gw.postRaceMon.name}.`,
      secondary: null
    };
    adjustments.push('récup lundi post-course');
  }

  // 1b. Respect strict des disponibilités jour par jour du Profil (weeklyAvail)
  const availArr = Array.isArray(state.profile?.weeklyAvail) && state.profile.weeklyAvail.length === 7
    ? state.profile.weeklyAvail
    : null;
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
    return {
      ...sess,
      dur: newDur,
      tss: Math.round((Number(sess.tss) || 0) * ratio),
      zLow: newLow,
      zHigh: newHigh,
      ergSteps: disc === 'ride' && Array.isArray(sess.ergSteps) ? scaleErgStepsByReps(sess.ergSteps, newDur) : sess.ergSteps,
      ivDoc: disc === 'run' && typeof sess.ivDoc === 'string'
        ? scaleIvDocByReps(sess.ivDoc, newDur)
        : (disc === 'swim' ? buildSwimIntervalsDoc({ ...sess, dur: newDur, zLow: newLow, zHigh: newHigh }) : sess.ivDoc)
    };
  };
  const makeAvailRest = (dayIdx, msg) => ({
    dayIdx, templateId: null, customByAi: true,
    sport: 'Repos', disc: 'strength', name: 'Repos / Mobilité',
    format: 'Dispo Profil respectée', dur: 0, tss: 0, zLow: 0, zHigh: 0,
    desc: msg, secondary: null
  });

  if (availArr) {
    // Séances secondaires d'abord (retrait si indispo, plafonnement si max min)
    for (let i = 0; i < 7; i++) {
      const sec = plan.days[i]?.secondary;
      if (!sec || !(Number(sec.dur) > 0)) continue;
      const sDisc = inferDiscFromWorkout(sec, null);
      const lim = getDayLimit(i, sDisc);
      if (lim.blocked || (lim.maxMin > 0 && lim.maxMin < 15)) {
        plan.days[i].secondary = null;
        adjustments.push(`${discLabelFr[sDisc] || sDisc} secondaire retirée (${DAY_NAMES[i]} indispo)`);
      } else if (lim.maxMin > 0 && Number(sec.dur) > lim.maxMin) {
        plan.days[i].secondary = capSessionToMin({ ...sec, disc: sDisc }, lim.maxMin);
        adjustments.push(`${discLabelFr[sDisc] || sDisc} secondaire plafonnée ≤${lim.maxMin}' (${DAY_NAMES[i]})`);
      }
    }

    // Séances principales sur un jour interdit : déplacement / échange vers un jour autorisé
    for (let i = 0; i < 7; i++) {
      const d = plan.days[i];
      if (!d || d.isRaceDay || !(Number(d.dur) > 0)) continue;
      const disc = inferDiscFromWorkout(d, null);
      const lim = getDayLimit(i, disc);
      if (!lim.blocked) continue;

      // 1) Chercher un jour vide (repos/mobilité) autorisé pour `disc`
      let targetIdx = -1;
      for (let j = 0; j < 7; j++) {
        if (j === i || plan.days[j].isRaceDay) continue;
        const dj = plan.days[j];
        if (getDayLimit(j, disc).blocked) continue;
        if (!(Number(dj.dur) > 0) || inferDiscFromWorkout(dj, null) === 'strength') {
          targetIdx = j;
          break;
        }
      }
      if (targetIdx !== -1) {
        const keepSecI = d.secondary || null;
        const moved = capSessionToMin({ ...d, disc, dayIdx: targetIdx, secondary: plan.days[targetIdx].secondary || null }, getDayLimit(targetIdx, disc).maxMin);
        plan.days[targetIdx] = moved;
        plan.days[i] = { ...makeAvailRest(i, `Séance ${discLabelFr[disc]} déplacée vers ${DAY_NAMES[targetIdx]} (indisponible dans ton Profil).`), secondary: keepSecI };
        adjustments.push(`${discLabelFr[disc]} déplacée ${DAY_NAMES[i].slice(0, 3)}→${DAY_NAMES[targetIdx].slice(0, 3)}`);
        continue;
      }

      // 2) Sinon chercher un échange croisé valide (les 2 disciplines sont autorisées sur leur nouveau jour)
      for (let j = 0; j < 7; j++) {
        if (j === i || plan.days[j].isRaceDay) continue;
        const dj = plan.days[j];
        const discJ = inferDiscFromWorkout(dj, null);
        if (getDayLimit(j, disc).blocked || getDayLimit(i, discJ).blocked) continue;
        const keepSecI = d.secondary || null;
        const keepSecJ = dj.secondary || null;
        plan.days[j] = capSessionToMin({ ...d, disc, dayIdx: j, secondary: keepSecJ }, getDayLimit(j, disc).maxMin);
        plan.days[i] = capSessionToMin({ ...dj, disc: discJ, dayIdx: i, secondary: keepSecI }, getDayLimit(i, discJ).maxMin);
        targetIdx = j;
        adjustments.push(`échange ${DAY_NAMES[i].slice(0, 3)}⇄${DAY_NAMES[j].slice(0, 3)} (dispo Profil)`);
        break;
      }
      if (targetIdx === -1) {
        const keepSecI = d.secondary || null;
        plan.days[i] = {
          ...makeAvailRest(i, `Séance ${discLabelFr[disc]} retirée : aucun créneau disponible pour cette discipline dans ton Profil.`),
          secondary: keepSecI
        };
        adjustments.push(`${discLabelFr[disc]} retirée (${DAY_NAMES[i]} indispo)`);
      }
    }

    // Plafonnement final des durées journalières max (après éventuels déplacements/échanges)
    for (let i = 0; i < 7; i++) {
      const d = plan.days[i];
      if (!d || d.isRaceDay || !(Number(d.dur) > 0)) continue;
      const disc = inferDiscFromWorkout(d, null);
      const lim = getDayLimit(i, disc);
      if (lim.maxMin > 0 && Number(d.dur) > lim.maxMin) {
        plan.days[i] = capSessionToMin({ ...d, disc }, lim.maxMin);
        adjustments.push(`${discLabelFr[disc]} plafonnée ≤${lim.maxMin}' (${DAY_NAMES[i]})`);
      }
      plan.days[i].dayIdx = i;
    }
  }

  // 1c. Réalisme & pragmatisme : 1 sport/jour par défaut, jamais de 3 sports hors course, max 1 brique Vélo→CAP courte (≤20' Z2) uniquement en Build/Pic
  const mesoBrick = getMesocycleWeekInfo(weekIdx);
  const startBrick = mesoBrick.startProfile || computePlanStartProfile();
  const allowSingleBrick = !mesoBrick.isPrePlan && !mesoBrick.isDeload && mesoBrick.phase !== 'taper' && (mesoBrick.phase === 'build' || mesoBrick.phase === 'peak') && Boolean(startBrick.allowIntervals);
  const hasLowerPainBrick = getActivePains().some(pn => isLowerBodyPain(pn) && Number(pn.score) >= 4);
  const runBlockedByComeback = (startBrick.comebackDiscs || []).includes('run');
  let brickKept = false;
  let removedSecCount = 0;

  for (let i = 0; i < 7; i++) {
    const d = plan.days[i];
    if (!d || d.isRaceDay) continue;

    // Nettoyer une séance non-course qui prétend enchaîner les 3 sports dans la même journée
    const blob = `${d.sport || ''} ${d.name || ''} ${d.format || ''} ${d.desc || ''}`;
    const mentionsSwim = /\b(natation|nat|swim|piscine|crawl)\b/i.test(blob);
    const mentionsRide = /\b(v[ée]lo|cycl|bike|home[- ]?trainer|ht|ftp)\b/i.test(blob);
    const mentionsRun = /\b(cap|course [àa] pied|run|running|trot|foul[ée]e)\b/i.test(blob);
    const mentionsTriSim = /\b(encha[iî]nement des?\s*3|simulation\s*tri|triathlon\s*(complet|simulation)|multi[- ]?encha[iî]nement)\b/i.test(blob);
    if ((mentionsSwim && mentionsRide && mentionsRun) || mentionsTriSim) {
      const cleanDisc = ['swim', 'ride', 'run'].includes(d.disc) ? d.disc : 'ride';
      const cleanDur = Math.max(30, Math.min(90, Math.round(Number(d.dur) || 50)));
      const cleanSport = discLabelFr[cleanDisc] || 'Vélo';
      plan.days[i] = {
        ...d,
        disc: cleanDisc,
        sport: cleanSport,
        name: `${cleanSport} · Endurance Z2`,
        format: 'Endurance fondamentale',
        dur: cleanDur,
        zLow: cleanDur,
        zHigh: 0,
        tss: Math.round(cleanDur * 0.68),
        desc: `${cleanDur} min simples et réalistes en endurance facile Z2 (1 seule discipline sur la journée).`,
        coachTip: 'Reste régulier et détendu, sans chercher à cumuler plusieurs disciplines.',
        ergSteps: cleanDisc === 'ride' ? buildFallbackErgSteps(cleanDur, cleanDur, 0) : undefined,
        ivDoc: cleanDisc === 'run' ? `Endurance Z2\n- ${cleanDur}m ${kHr.lowPct}-${kHr.highPct}% HR` : (cleanDisc === 'swim' ? buildSwimIntervalsDoc({ name: 'Endurance Z2', dur: cleanDur, zLow: cleanDur, zHigh: 0 }) : undefined),
        secondary: null
      };
      removedSecCount++;
      continue;
    }

    const sec = d.secondary;
    if (!sec || !(Number(sec.dur) > 0)) continue;
    const mainDisc = d.disc || inferDiscFromWorkout(d, null);
    const secDisc = sec.disc || inferDiscFromWorkout(sec, null);
    const validBrickPair = allowSingleBrick && !brickKept && mainDisc === 'ride' && secDisc === 'run' && Number(d.dur) >= 40 && !hasLowerPainBrick && !runBlockedByComeback;
    if (!validBrickPair) {
      plan.days[i].secondary = null;
      removedSecCount++;
    } else {
      const bDur = Math.max(10, Math.min(20, Math.round(Number(sec.dur) || 15)));
      plan.days[i].secondary = {
        ...sec,
        disc: 'run',
        sport: 'CAP Brique',
        name: 'Transition CAP souple',
        format: `Brique ${bDur}' Z2`,
        dur: bDur,
        zLow: bDur,
        zHigh: 0,
        tss: Math.round(bDur * 0.72),
        isBrick: true,
        desc: `${bDur} min très souples en Z2 juste après le vélo pour habituer les jambes à la transition.`,
        coachTip: 'Foulée légère et cadence fluide dès les premiers mètres, sans forcer l’allure.',
        ivDoc: `Transition Z2\n- ${bDur}m ${kHr.lowPct}-${kHr.highPct}% HR`
      };
      brickKept = true;
    }
  }
  if (removedSecCount > 0) {
    adjustments.push(`${removedSecCount} enchaînement(s) superflu(s) retiré(s)`);
  }

  // 2. Respect strict des plafonds max/sem par sport (maxSwim / maxRide / maxRun)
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
      slots.sort((a, b) => a.prio - b.prio); // Coupe d'abord les séances secondaires / les plus légères
      const toCut = slots.slice(0, slots.length - cap);
      toCut.forEach(item => {
        if (item.isSec) {
          plan.days[item.idx].secondary = null;
        } else {
          plan.days[item.idx] = {
            dayIdx: item.idx, templateId: null, customByAi: true,
            sport: 'Repos', disc: 'strength', name: 'Repos / Mobilité', format: 'Plafond sport respecté',
            dur: 0, tss: 0, zLow: 0, zHigh: 0,
            desc: `Séance retirée automatiquement pour respecter ton plafond (${cap} séance(s) ${disc === 'swim' ? 'Natation' : disc === 'ride' ? 'Vélo' : 'CAP'}/sem).`,
            secondary: plan.days[item.idx].secondary || null
          };
        }
      });
      adjustments.push(`plafond ${disc} (${cap}/sem)`);
    }
  });

  // 3. Anti-back-to-back intensité (pas de 2 jours durs consécutifs hors jour de course)
  let prevWasHard = false;
  for (let i = 0; i < 7; i++) {
    const d = plan.days[i];
    const isHard = !d.isRaceDay && ((Number(d.zHigh) || 0) >= 12 || (Number(d.secondary?.zHigh) || 0) >= 12);
    if (isHard && prevWasHard) {
      plan.days[i] = makeSoftZ2(d, 'alternance dur/facile respectée — évite 2 séances intenses d\'affilée');
      if (plan.days[i].secondary && Number(plan.days[i].secondary.zHigh) >= 10) {
        plan.days[i].secondary.zLow = plan.days[i].secondary.dur;
        plan.days[i].secondary.zHigh = 0;
      }
      prevWasHard = false;
      adjustments.push(`lissage ${DAY_NAMES[i]}`);
    } else {
      prevWasHard = isHard || Boolean(d.isRaceDay);
    }
  }

  // 4. Respect strict du volume horaire max (targetHoursMax)
  const maxMin = Number(p.targetHoursMax) > 0 ? Math.round(Number(p.targetHoursMax) * 60) : 0;
  if (maxMin > 0) {
    const calcTotal = () => plan.days.reduce((s, d) => s + (Number(d.dur) || 0) + (Number(d.secondary?.dur) || 0), 0);
    let total = calcTotal();
    if (total > maxMin + 15) {
      const scale = maxMin / total;
      plan.days = plan.days.map(d => {
        if (d.isRaceDay || d.dur <= 20) return d;
        const newDur = Math.max(20, Math.round((d.dur * scale) / 5) * 5);
        const r = newDur / d.dur;
        const updated = {
          ...d,
          dur: newDur,
          tss: Math.round((d.tss || 0) * r),
          zLow: Math.round((d.zLow || 0) * r),
          zHigh: Math.round((d.zHigh || 0) * r),
          ergSteps: d.disc === 'ride' && Array.isArray(d.ergSteps) ? scaleErgStepsByReps(d.ergSteps, newDur) : d.ergSteps,
          ivDoc: d.disc === 'run' && typeof d.ivDoc === 'string' ? scaleIvDocByReps(d.ivDoc, newDur) : d.ivDoc
        };
        if (updated.secondary && updated.secondary.dur > 15) {
          const sDur = Math.max(15, Math.round((updated.secondary.dur * scale) / 5) * 5);
          const sr = sDur / updated.secondary.dur;
          updated.secondary = { ...updated.secondary, dur: sDur, tss: Math.round((updated.secondary.tss || 0) * sr), zLow: Math.round((updated.secondary.zLow || 0) * sr), zHigh: Math.round((updated.secondary.zHigh || 0) * sr) };
        }
        return updated;
      });
      adjustments.push(`volume plafonné ≤ ${p.targetHoursMax}h`);
    }
  }

  // 5. Garantie déterministe d'une séance qualité douce si "Base acquise" / "Transition active" / "Build forcé"
  const mesoQ = getMesocycleWeekInfo(weekIdx);
  const startProfileQ = mesoQ.startProfile || computePlanStartProfile();
  const wantsQuality = !mesoQ.isDeload && mesoQ.phase !== 'taper' && (startProfileQ.allowQualityTouch || startProfileQ.allowIntervals);
  const existingQualityCount = plan.days.filter(d => d && !d.isRaceDay && ((Number(d.zHigh) || 0) > 8 || (Number(d.secondary?.zHigh) || 0) > 8)).length;
  if (wantsQuality && existingQualityCount === 0) {
    const activePainsQ = getActivePains();
    const hasLowerPainQ = activePainsQ.some(pn => isLowerBodyPain(pn) && Number(pn.score) >= 4);
    const readySet = new Set(startProfileQ.readyDiscs || []);
    const baseSet = new Set(startProfileQ.baseDiscs || []);
    const comebackSet = new Set(startProfileQ.comebackDiscs || []);
    const isNearRace = (idx) => Boolean(plan.days[idx]?.isRaceDay || plan.days[idx - 1]?.isRaceDay || plan.days[idx + 1]?.isRaceDay);
    const discOrder = { ride: 1, swim: 2, run: 3 };
    const candidates = plan.days
      .map((d, idx) => ({ d, idx }))
      .filter(({ d, idx }) => {
        if (!d || d.isRaceDay || isNearRace(idx)) return false;
        const dur = Number(d.dur) || 0;
        if (dur < 35) return false;
        const disc = d.disc || inferDiscFromWorkout(d, null);
        if (!['ride', 'swim', 'run'].includes(disc)) return false;
        if (comebackSet.has(disc)) return false;
        if (disc === 'run' && hasLowerPainQ) return false;
        return true;
      });
    candidates.sort((a, b) => {
      const da = a.d.disc || inferDiscFromWorkout(a.d, null);
      const db = b.d.disc || inferDiscFromWorkout(b.d, null);
      const scoreA = (readySet.has(da) ? 0 : (baseSet.has(da) ? 10 : 20)) + (discOrder[da] || 9);
      const scoreB = (readySet.has(db) ? 0 : (baseSet.has(db) ? 10 : 20)) + (discOrder[db] || 9);
      if (scoreA !== scoreB) return scoreA - scoreB;
      // Préférer le milieu de semaine (Mar–Jeu) pour laisser de la récup autour
      const dayDistA = Math.abs(a.idx - 2.5);
      const dayDistB = Math.abs(b.idx - 2.5);
      return dayDistA - dayDistB;
    });
    if (candidates.length > 0) {
      const { d, idx } = candidates[0];
      const disc = d.disc || inferDiscFromWorkout(d, null);
      const dur = Math.max(35, Math.round(Number(d.dur) || 45));
      const zHigh = startProfileQ.allowIntervals ? Math.min(20, Math.max(12, Math.round(dur * 0.28))) : Math.min(16, Math.max(12, Math.round(dur * 0.24)));
      const zLow = Math.max(0, dur - zHigh);
      const tss = Math.max(Number(d.tss) || 0, Math.round(dur * 0.80));
      const isBuild = Boolean(startProfileQ.allowIntervals);
      if (disc === 'ride') {
        const reps = dur >= 55 ? 2 : 2;
        const onMin = dur >= 55 ? 8 : 6;
        const onSec = onMin * 60;
        const warmSec = 600;
        const recSec = 180;
        const coolSec = Math.max(300, dur * 60 - warmSec - (reps * onSec + (reps - 1) * recSec));
        plan.days[idx] = {
          ...d,
          disc: 'ride',
          name: isBuild ? 'Vélo · Sweet Spot contrôlé' : 'Vélo · Rappel Tempo / Sweet Spot',
          format: isBuild ? `${reps}×${onMin}' Sweet Spot` : `${reps}×${onMin}' Tempo doux`,
          dur, zLow, zHigh, tss,
          desc: `Échauffement 10' progressif, puis ${reps}×${onMin}' à ${isBuild ? '88–92' : '84–88'} % FTP (récup 3' souple), puis retour au calme Z1–Z2.`,
          coachTip: 'Reste fluide en cadence (85–95 rpm) sans forcer dans le rouge.',
          ergSteps: [
            { t: 'warmup', d: warmSec, pLow: 0.48, pHigh: 0.65 },
            { t: 'interval', r: reps, onD: onSec, offD: recSec, onP: isBuild ? 0.90 : 0.86, offP: 0.55 },
            { t: 'cooldown', d: coolSec, pLow: 0.60, pHigh: 0.45 }
          ]
        };
      } else if (disc === 'swim') {
        const cssSecQ = parseCssToSec(state.profile?.css);
        const qReps = dur >= 45 ? 6 : 4;
        const qPace = formatSwimPaceUnit(isBuild ? cssSecQ : cssSecQ + 4);
        const easyPace = formatSwimPaceUnit(cssSecQ + 12);
        plan.days[idx] = {
          ...d,
          disc: 'swim',
          name: isBuild ? 'Natation · Blocs CSS' : 'Natation · Rappel allure CSS',
          format: `${qReps}×100m CSS`,
          dur, zLow, zHigh, tss,
          desc: `Échauffement souple + éducatifs, puis ${qReps}×100m à ${qPace}/100m (récup 20s), puis retour au calme relâché.`,
          coachTip: 'Soigne les appuis et la glisse sur chaque 100m sans perdre la technique.',
          ivDoc: `Warmup\n- 300mtr ${easyPace} Pace\n\nMain set\n${qReps}x\n- 100mtr ${qPace} Pace\n- 20s\n\nCooldown\n- 200mtr ${easyPace} Pace`
        };
      } else {
        const vmaQ = Number(state.profile?.vma) || DEFAULTS.vma;
        const pLow = kmhToIvPace(vmaQ * (isBuild ? 0.83 : 0.80));
        const pHigh = kmhToIvPace(vmaQ * (isBuild ? 0.87 : 0.83));
        const reps = dur >= 45 ? 2 : 2;
        const onMin = dur >= 45 ? 6 : 5;
        const coolMin = Math.max(5, dur - 12 - reps * onMin - 2);
        plan.days[idx] = {
          ...d,
          disc: 'run',
          name: isBuild ? 'CAP · Tempo contrôlé' : 'CAP · Rappel Tempo doux',
          format: `${reps}×${onMin}' Tempo`,
          dur, zLow, zHigh, tss,
          desc: `Échauffement 12' facile Z2, puis ${reps}×${onMin}' en allure tempo contrôlée (${pLow}–${pHigh}/km, récup 2' trot), puis retour au calme.`,
          coachTip: 'Maintiens une foulée relâchée et régulière, sans finir épuisé.',
          ivDoc: `Warmup\n- 12m ${kHr.lowPct}-${kHr.highPct}% HR\n\n${reps}x\n- ${onMin}m ${pLow}-${pHigh} Pace\n- 2m\n\nCooldown\n- ${coolMin}m ${kHr.coolLowPct}-${kHr.coolHighPct}% HR`
        };
      }
      adjustments.push(`séance qualité douce ajoutée (${discLabelFr[disc] || disc} ${DAY_NAMES[idx].slice(0, 3)})`);
    }
  }

  // 6. Garantie absolue d'un résumé et d'un objectif de semaine en français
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
  const enHits = (s.match(/\b(this week|focuses on|recovery|maintenance|aerobic base|active transition|easy ride|long ride|tempo run|strength training|rest day|threshold|intervals?|cooldown|warmup|progressive|low intensity|high intensity|without|before the|starting|scheduled|balanced|volume|build phase|keep it easy|consistent|overall|designed to|prioritizes|targets?|week of|plan for|workouts?|sessions?|cycling|swimming|running|endurance build)\b/gi) || []).length;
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
      ? (sanitizeAiErgSteps(d.ergSteps) || (tpl && Array.isArray(tpl.ergSteps) ? (dur !== tpl.dur ? scaleErgStepsByReps(tpl.ergSteps, dur) : tpl.ergSteps) : buildFallbackErgSteps(dur, zLow, zHigh)))
      : undefined;
    const secondary = dur > 0 ? sanitizeSecondarySession(d.secondary, resolvedDisc) : null;
    byIdx.set(dIdx, {
      dayIdx: dIdx,
      templateId: tpl ? tpl.id : null,
      customByAi: Boolean(!tpl && dur > 0),
      sport: String(d.sport || (dur === 0 ? 'Repos' : defaultSport)).trim().slice(0, 48),
      disc: resolvedDisc,
      name: String(d.name || (tpl ? tpl.name : (dur === 0 ? 'Repos complet' : 'Séance'))).trim().slice(0, 90),
      format: String(d.format || (tpl ? tpl.format : 'Sur mesure IA')).trim().slice(0, 50),
      dur,
      tss,
      zLow,
      zHigh,
      desc: String(d.desc || (tpl ? tpl.desc : (dur === 0 ? 'Journée de récupération complète.' : ''))).trim().slice(0, 600),
      coachTip: d.coachTip ? String(d.coachTip).trim().slice(0, 240) : undefined,
      ivDoc: (resolvedDisc === 'run' || resolvedDisc === 'swim') && dur > 0 && typeof d.ivDoc === 'string' && d.ivDoc.trim() ? d.ivDoc.trim().slice(0, 1200) : undefined,
      ergSteps,
      secondary,
      isRaceDay: Boolean(d.isRaceDay),
      racePrio: d.racePrio || null
    });
  });

  if (byIdx.size === 0) return null;
  let filledCount = 0;
  const days = [];
  for (let i = 0; i < 7; i++) {
    if (byIdx.has(i)) {
      days.push(byIdx.get(i));
    } else {
      filledCount++;
      const fb = fallbackDays[i];
      if (fb) {
        days.push({
          dayIdx: i,
          templateId: fb.templateId || null,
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
    filledCount,
    days
  };
}

function formatWeeklyAvailForAi() {
  const avail = Array.isArray(state.profile.weeklyAvail) && state.profile.weeklyAvail.length === 7
    ? state.profile.weeklyAvail
    : [];
  if (!avail.length) return 'Aucune contrainte particulière.';
  const allowedList = (disc, label) => {
    const ok = [];
    const no = [];
    DAY_NAMES.forEach((name, i) => {
      const n = Number(avail[i]?.[disc]) || 0;
      if (n === -1) no.push(name.slice(0, 3));
      else ok.push(n > 0 ? `${name} (max ${n}')` : name);
    });
    if (!no.length) return `- ${label} : tous les jours autorisés`;
    if (!ok.length) return `- ${label} : INTERDITE TOUTE LA SEMAINE`;
    return `- ${label} autorisée UNIQUEMENT : ${ok.join(', ')} (INTERDITE : ${no.join(', ')})`;
  };
  const grid = DAY_NAMES.map((name, i) => {
    const d = avail[i] || {};
    const fmt = (val, label) => {
      const n = Number(val) || 0;
      if (n === -1) return `${label}: INDISPO`;
      if (n > 0) return `${label}: max ${n} min`;
      return `${label}: OK`;
    };
    return `- ${name} (dayIdx=${i}) : ${fmt(d.swim, 'Nat')} | ${fmt(d.ride, 'Vélo')} | ${fmt(d.run, 'CAP')}`;
  }).join('\n');
  return `RÈGLE STRICTE PAR DISCIPLINE (AUCUNE EXCEPTION) :\n${allowedList('swim', 'Natation')}\n${allowedList('ride', 'Vélo')}\n${allowedList('run', 'CAP')}\nDétail par jour :\n${grid}`;
}

function formatRecentActivitiesForAi() {
  const cutoff = addDaysIso(getTodayIso(), -14);
  const acts = (Array.isArray(state.activities28d) ? state.activities28d : [])
    .filter(a => (a.start_date_local || '').slice(0, 10) >= cutoff)
    .sort((a, b) => String(b.start_date_local || '').localeCompare(String(a.start_date_local || '')))
    .slice(0, 18);
  if (!acts.length) return 'Aucune activité récente synchronisée (14 derniers jours).';
  return acts.map(a => {
    const d = String(a.start_date_local || '').slice(0, 10);
    const min = Math.round((Number(a.moving_time) || 0) / 60);
    const tss = Math.round(Number(a.icu_training_load) || 0);
    return `- ${d} · ${a.type || '?'} · ${a.name || 'Séance'} · ${min}' · TSS ${tss}`;
  }).join('\n');
}

function formatRecentAiTitlesForAi() {
  const titles = new Set();
  Object.values(state.aiPlans || {}).forEach(p => {
    if (p && Array.isArray(p.days)) {
      p.days.forEach(d => { if (d && d.name && d.dur > 0) titles.add(d.name); });
    }
  });
  const arr = Array.from(titles).slice(-14);
  return arr.length ? arr.join(' | ') : 'Aucun';
}

function parseTargetTimeSec(raw) {
  const s = String(raw || '').trim().toLowerCase().replace(',', '.');
  if (!s) return null;
  // Format 5h15, 5h15:20, 1h25'30
  let m = s.match(/^(\d+)\s*h\s*(\d{1,2})?(?:\s*[:'m]\s*(\d{1,2}))?/);
  if (m) return (parseInt(m[1], 10) * 3600) + ((parseInt(m[2] || '0', 10)) * 60) + (parseInt(m[3] || '0', 10));
  // Format 38:30 or 1:25:00
  m = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (m) {
    if (m[3] !== undefined) return parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10);
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }
  // Format 38' or 38'30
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

  let runKm = null;
  let triLabel = null;
  let bikePctFtp = null;
  let runShare = 1.0;

  if (/xxl|ironman|140\.6|full\b/.test(name)) { runKm = 42.195; runShare = 0.36; triLabel = 'XXL'; bikePctFtp = '68–73% FTP'; }
  else if (/70\.3|half|\btri\w*\s*l\b|\bl\b.*tri/.test(name)) { runKm = 21.1; runShare = 0.34; triLabel = 'L / 70.3'; bikePctFtp = '76–82% FTP'; }
  else if (/\btri\w*\s*m\b|olympique|distance\s*m\b/.test(name)) { runKm = 10; runShare = 0.31; triLabel = 'M'; bikePctFtp = '85–90% FTP'; }
  else if (/\btri\w*\s*s\b|sprint/.test(name)) { runKm = 5; runShare = 0.30; triLabel = 'S'; bikePctFtp = '92–98% FTP'; }
  else if (/marathon|\b42\b/.test(name)) runKm = 42.195;
  else if (/semi|\b21\b/.test(name)) runKm = 21.1;
  else if (/10\s*k|\b10\s*km\b/.test(name)) runKm = 10;
  else if (/5\s*k|\b5\s*km\b/.test(name)) runKm = 5;

  if (!runKm) return null;
  const runSec = triLabel ? (totalSec * runShare) : totalSec;
  const runPaceSec = runSec / runKm;
  const runPaceStr = fmtPace(runPaceSec);
  const paceKmh = 3600 / runPaceSec;
  const pctVma = vma > 0 ? Math.round((paceKmh / vma) * 100) : null;
  const summary = triLabel
    ? `Est. ${triLabel} · Vélo ${bikePctFtp} · CAP ~${runPaceStr}${pctVma ? ` (${pctVma}% VMA)` : ''}`
    : `Allure cible : ${runPaceStr}${pctVma ? ` (${pctVma}% VMA)` : ''}`;
  return { runKm, triLabel, bikePctFtp, runPaceSec, runPaceStr, pctVma, summary };
}

function formatVolumePrefsForAi() {
  const p = state.profile || {};
  const parts = [];
  if (p.targetHoursMin || p.targetHoursMax) {
    parts.push(`Volume hebdo visé : ${p.targetHoursMin || '?'}h–${p.targetHoursMax || '?'}h`);
  }
  const caps = [];
  if (p.maxSwim !== '' && p.maxSwim !== undefined) caps.push(`Nat max ${p.maxSwim}/sem`);
  if (p.maxRide !== '' && p.maxRide !== undefined) caps.push(`Vélo max ${p.maxRide}/sem`);
  if (p.maxRun !== '' && p.maxRun !== undefined) caps.push(`CAP max ${p.maxRun}/sem`);
  if (caps.length) parts.push(caps.join(' · '));
  return parts.length ? parts.join(' | ') : 'Aucune limite hebdo spécifique (auto selon objectifs/dispos).';
}

function formatSideSportsForAi() {
  const todayIso = getTodayIso();
  const cutoff10 = addDaysIso(todayIso, -10);
  const cutoff42 = addDaysIso(todayIso, -41);
  const all = Array.isArray(state.tennisLogs) ? state.tennisLogs : [];
  const logs10 = all.filter(t => t && t.date >= cutoff10);
  const logs42 = all.filter(t => t && t.date >= cutoff42 && t.sportKey !== 'shift_hard' && t.impact !== 'shift');
  const seen = new Set(logs42.map(t => `${t.date}|${Math.round(Number(t.dur) || 0)}`));
  let total42Count = logs42.length;
  let total42Min = logs42.reduce((s, t) => s + (Number(t.dur) || 0), 0);
  (Array.isArray(state.activities28d) ? state.activities28d : []).forEach(a => {
    const dStr = (a.start_date_local || '').slice(0, 10);
    if (!dStr || dStr < cutoff42 || !/tennis/i.test(a.type || '')) return;
    const min = Math.round((Number(a.moving_time) || 0) / 60);
    const key = `${dStr}|${min}`;
    if (!seen.has(key)) { seen.add(key); total42Count++; total42Min += min; }
  });
  const lines = [];
  if (logs10.length) {
    logs10.forEach(t => lines.push(`- ${t.date} · ${t.label || t.sportName || 'Activité'}${t.dur ? ` (${t.dur}', TSS ${t.tss})` : ''} · impact: ${t.impact === 'shift' ? 'garde difficile / récup réduite' : t.impact === 'high' ? 'fort impact musculaire' : 'léger'}`));
  } else {
    lines.push('Aucun sport annexe ni garde difficile sur les 10 derniers jours.');
  }
  if (total42Count > 0) {
    lines.push(`Contexte 42j sports annexes (hors base nat/vélo/CAP) : ${total42Count} séance(s) (~${(total42Min / 60).toFixed(1)} h) — charge cardio/musculaire globale prise en compte.`);
  }
  return lines.join('\n');
}

function formatGoalsForAi() {
  const goals = getGoalsWithCountdown().slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
  if (!goals.length) return 'Aucun objectif défini.';
  return goals.map(g => {
    const cd = g.daysTo >= 0 ? `J-${g.daysTo}` : 'Passé';
    const tgt = computeGoalTargetMetrics(g);
    const tgtTxt = tgt ? ` | Repère cible: ${tgt.summary}` : '';
    const specs = g.specs ? ` | Parcours: ${String(g.specs).replace(/\s+/g, ' ').slice(0, 220)}` : '';
    return `- [${g.prio}] ${g.name} · ${g.date} (${cd})${g.targetTime ? ` · Objectif: ${g.targetTime}` : ''}${tgtTxt}${specs}`;
  }).join('\n');
}

function simpleHashStr(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function computeSeasonContextHash() {
  const goalsPart = (Array.isArray(state.goals) ? state.goals : [])
    .slice()
    .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')))
    .map(g => `${g.id}|${g.prio}|${g.name}|${g.date}|${g.targetTime || ''}`)
    .join(';');
  const astPart = (Array.isArray(state.astreintes) ? state.astreintes : [])
    .map(a => `${a.start}-${a.end}`)
    .sort()
    .join(';');
  const p = state.profile || {};
  const volPart = `${p.targetHoursMin || ''}-${p.targetHoursMax || ''}|${p.maxSwim ?? ''}|${p.maxRide ?? ''}|${p.maxRun ?? ''}`;
  const availPart = JSON.stringify(p.weeklyAvail || []);
  const startPart = getEffectivePlanStartDate();
  return simpleHashStr(`ftpOnly||${startPart}||${volPart}||${goalsPart}||${astPart}||${availPart}`);
}

function computeWeekContextHash(weekIdx) {
  const wkKey = getWeekOrderKey(weekIdx);
  const seasonHash = computeSeasonContextHash();
  const painsPart = getActivePains()
    .map(p => `${p.zone}:${p.score}`)
    .sort()
    .join(';');
  return simpleHashStr(`${wkKey}||${seasonHash}||${painsPart}`);
}

const _autoAiRetryAfter = {};
const AUTO_AI_COOLDOWN_MS = 3 * 60 * 1000;
let _autoAiRunning = false;

function canRunAutoAi(key) {
  const until = _autoAiRetryAfter[key] || 0;
  return Date.now() >= until;
}

function markAutoAiCooldown(key, ms = AUTO_AI_COOLDOWN_MS) {
  _autoAiRetryAfter[key] = Date.now() + ms;
}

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
  (Array.isArray(state.activities28d) ? state.activities28d : []).forEach(a => {
    consider(String(a.start_date_local || '').slice(0, 10), a.name || '', null);
  });
  Object.entries(state.aiPlans || {}).forEach(([wkKey, plan]) => {
    if (!plan || !Array.isArray(plan.days)) return;
    const mon = new Date(wkKey + 'T12:00:00');
    plan.days.forEach(d => {
      if (!d) return;
      const dt = new Date(mon);
      dt.setDate(dt.getDate() + (Number(d.dayIdx) || 0));
      consider(toLocalIso(dt), d.name || '', d.templateId || null);
    });
  });

  const daysBetween = (dIso) => {
    if (!dIso) return null;
    const ms = Date.parse(today + 'T12:00:00') - Date.parse(dIso + 'T12:00:00');
    return Math.max(0, Math.round(ms / (24 * 3600 * 1000)));
  };
  const daysSinceFtp = daysBetween(lastFtpDate);

  const b = computeDisciplineBaseline();
  const m = state.metrics || {};
  const acwr = m.ctl > 0 ? (m.atl / m.ctl) : 1.0;
  const tsb = Number(m.tsb) || 0;
  const activePains = getActivePains();
  const hasLowerPain = activePains.some(p => isLowerBodyPain(p) && p.score >= 4);
  const meso = getMesocycleWeekInfo(weekIdx);
  const nextAB = getGoalsWithCountdown().find(g => g.daysTo >= 0 && (g.prio === 'A' || g.prio === 'B'));
  const tooCloseToRace = Boolean(nextAB && nextAB.daysTo <= 14);
  const tooFatigued = acwr > 1.25 || tsb < -15;
  const isTaper = /aff[uû]tage|taper/i.test(meso.label || '');

  const wkStart = getIsoForWeekDay(weekIdx, 0);
  const prevStart = getIsoForWeekDay(weekIdx - 1, 0);
  const prevPlan = state.aiPlans && state.aiPlans[prevStart];
  const hadTestLastWeek = Boolean(prevPlan && Array.isArray(prevPlan.days) && prevPlan.days.some(d =>
    ['bk_test1', 'bk_test2'].includes(d.templateId) || ftpRx.test(d.name || '')
  ));

  const canTestFtp = !meso.isPrePlan && !tooCloseToRace && !isTaper && !tooFatigued && !hasLowerPain && !b.ride.isComeback && !hadTestLastWeek;
  const ftpDue = daysSinceFtp === null || daysSinceFtp >= 42;

  let recommendation = 'Aucun test FTP nécessaire cette semaine.';
  if (meso.isPrePlan) recommendation = 'DIFFÉRER : semaine de transition avant démarrage du plan.';
  else if (tooCloseToRace) recommendation = `INTERDIT cette semaine : objectif [${nextAB.prio}] ${nextAB.name} à J-${nextAB.daysTo}.`;
  else if (isTaper) recommendation = 'INTERDIT cette semaine : phase d\'affûtage.';
  else if (tooFatigued) recommendation = `DIFFÉRER : fatigue trop marquée (ACWR ${acwr.toFixed(2)}, TSB ${tsb}).`;
  else if (hasLowerPain) recommendation = 'DIFFÉRER : douleur bas du corps ≥ 4/10 active.';
  else if (hadTestLastWeek) recommendation = 'Aucun test cette semaine : un test FTP a déjà été prévu la semaine précédente.';
  else if (canTestFtp && ftpDue) {
    recommendation = 'FENÊTRE IDÉALE : programmer UN test FTP (bk_test1 20 min ou bk_test2 Ramp Test) en remplacement de la séance vélo intense.';
  }

  return {
    lastFtpDate,
    daysSinceFtp,
    ftpDue,
    canTestFtp,
    canTestVma: false,
    promptSummary: `Test VMA : DÉSACTIVÉ (ne JAMAIS planifier de test VMA) | Dernier test FTP : ${lastFtpDate ? `${lastFtpDate} (il y a ${daysSinceFtp} j)` : 'non détecté'} | Semaine ${wkStart} : ${recommendation}`
  };
}

async function ensureAutoAiPlanning(weekIdx = state.activeWeek) {
  if (_autoAiRunning || _isGeneratingPlan) return;
  if (!Array.isArray(state.goals) || state.goals.length === 0) return;

  _autoAiRunning = true;
  try {
    // 1. Architecture saison automatique si absente ou si objectifs/contraintes modifiés
    const seasonHash = computeSeasonContextHash();
    const needsSeason = !state.seasonPlan
      || !state.seasonPlan.phases
      || !Array.isArray(state.seasonPlan.tests)
      || state.seasonPlan.contextHash !== seasonHash;
    if (needsSeason && canRunAutoAi('season')) {
      const ok = await generateAiSeasonRoadmap({ silent: true });
      if (!ok) markAutoAiCooldown('season');
    }

    // 2. Planification automatique de la semaine active (S+1 uniquement le DIMANCHE pour intégrer tout le week-end réel de S)
    const weeksToCheck = [weekIdx];
    if (weekIdx === state.activeWeek && getTodayJsIndex() === 6) weeksToCheck.push(weekIdx + 1);

    for (const wIdx of weeksToCheck) {
      const wkKey = getWeekOrderKey(wIdx);
      const existing = state.aiPlans && state.aiPlans[wkKey];
      // Ne jamais écraser silencieusement une semaine S+1 déjà validée via le bilan du dimanche
      if (wIdx > state.activeWeek && existing && existing.validatedByCheckin) continue;
      const wkHash = computeWeekContextHash(wIdx);
      const needsWeek = !existing
        || !Array.isArray(existing.days)
        || existing.days.length !== 7
        || existing.contextHash !== wkHash;
      if (needsWeek && canRunAutoAi(`week_${wkKey}`)) {
        const ok = await generateAiWeekPlan(wIdx, { silent: true });
        if (!ok) {
          markAutoAiCooldown(`week_${wkKey}`);
          break; // Evite d'enchaîner si quota/réseau indispo
        }
      }
    }
  } finally {
    _autoAiRunning = false;
  }
}

function computeWeeklyCheckinSummary(weekIdx = state.activeWeek) {
  const wk = buildWeekPlan(weekIdx);
  const wkStartIso = getIsoForWeekDay(weekIdx, 0);
  const wkEndIso = getIsoForWeekDay(weekIdx, 6);
  const allPrePlan = [0,1,2,3,4,5,6].every(i => isIsoBeforePlanStart(getIsoForWeekDay(weekIdx, i)));
  const acts = (Array.isArray(state.activities28d) ? state.activities28d : []).filter(a => {
    const d = String(a.start_date_local || '').slice(0, 10);
    return d >= wkStartIso && d <= wkEndIso && (allPrePlan || !isIsoBeforePlanStart(d));
  });

  let plannedCount = 0, plannedMin = 0, plannedTss = 0;
  let doneCount = acts.length, doneMin = 0, doneTss = 0;
  const byDisc = {
    swim: { pCount: 0, pMin: 0, dCount: 0, dMin: 0 },
    ride: { pCount: 0, pMin: 0, dCount: 0, dMin: 0 },
    run:  { pCount: 0, pMin: 0, dCount: 0, dMin: 0 }
  };

  acts.forEach(a => {
    const min = Math.round((Number(a.moving_time) || 0) / 60);
    doneMin += min;
    doneTss += Math.round(Number(a.icu_training_load) || 0);
    if (/swim/i.test(a.type)) { byDisc.swim.dCount++; byDisc.swim.dMin += min; }
    else if (/ride|bike|virtualride/i.test(a.type)) { byDisc.ride.dCount++; byDisc.ride.dMin += min; }
    else if (/run/i.test(a.type)) { byDisc.run.dCount++; byDisc.run.dMin += min; }
  });

  wk.forEach((x, idx) => {
    const iso = getIsoForWeekDay(weekIdx, idx);
    if (!allPrePlan && isIsoBeforePlanStart(iso)) return;
    if (x && Number(x.dur) > 0) {
      plannedCount++;
      plannedMin += Number(x.dur) || 0;
      plannedTss += Number(x.tss) || 0;
      if (byDisc[x.disc]) { byDisc[x.disc].pCount++; byDisc[x.disc].pMin += Number(x.dur) || 0; }
    }
    if (x?.secondary && Number(x.secondary.dur) > 0) {
      plannedCount++;
      plannedMin += Number(x.secondary.dur) || 0;
      plannedTss += Number(x.secondary.tss) || 0;
      if (byDisc[x.secondary.disc]) { byDisc[x.secondary.disc].pCount++; byDisc[x.secondary.disc].pMin += Number(x.secondary.dur) || 0; }
    }
  });

  // Moyenne RPE de la semaine
  const rpes = [];
  for (let i = 0; i < 7; i++) {
    const iso = getIsoForWeekDay(weekIdx, i);
    const fb = state.feedbacks && state.feedbacks[iso];
    if (fb && Number(fb.rpe) > 0) rpes.push(Number(fb.rpe));
  }
  const avgRpe = rpes.length ? Number((rpes.reduce((s, v) => s + v, 0) / rpes.length).toFixed(1)) : null;

  const m = state.metrics || {};
  const acwr = m.ctl > 0 ? Number((m.atl / m.ctl).toFixed(2)) : null;
  const pains = getActivePains();
  const completionPct = plannedCount > 0 ? Math.min(100, Math.round((doneCount / plannedCount) * 100)) : 0;
  const wkKey = getWeekOrderKey(weekIdx);
  const nextWkKey = getWeekOrderKey(weekIdx + 1);
  const saved = state.weeklyCheckins && state.weeklyCheckins[wkKey] ? state.weeklyCheckins[wkKey] : null;

  return {
    weekIdx, wkKey, nextWkKey, wkStartIso, wkEndIso,
    rangeLabel: formatWeekRangeLabel(weekIdx),
    nextRangeLabel: formatWeekRangeLabel(weekIdx + 1),
    plannedCount, doneCount, completionPct,
    plannedMin, doneMin, plannedTss, doneTss,
    avgRpe, fbCount: rpes.length,
    byDisc,
    ctl: m.ctl ?? null, atl: m.atl ?? null, tsb: m.tsb ?? null, acwr,
    pains: pains.map(p => `${p.zone} (${p.score}/10)`),
    savedNote: saved?.note || '',
    nextValidated: Boolean(state.aiPlans?.[nextWkKey]?.validatedByCheckin)
  };
}

function formatWeeklyCheckinForAi(summary, note = '') {
  if (!summary) return '';
  const rpeTxt = summary.avgRpe !== null ? `RPE moy ${summary.avgRpe}/10 (${summary.fbCount} retour(s))` : 'RPE non renseigné';
  const formTxt = `CTL ${summary.ctl ?? '?'} | TSB ${summary.tsb ?? '?'} | ACWR ${summary.acwr ?? '?'}`;
  const discTxt = `Nat ${summary.byDisc.swim.dCount}/${summary.byDisc.swim.pCount} (${formatDur(summary.byDisc.swim.dMin)}), Vélo ${summary.byDisc.ride.dCount}/${summary.byDisc.ride.pCount} (${formatDur(summary.byDisc.ride.dMin)}), CAP ${summary.byDisc.run.dCount}/${summary.byDisc.run.pCount} (${formatDur(summary.byDisc.run.dMin)})`;
  const noteTxt = String(note || summary.savedNote || '').trim();
  return `BILAN VALIDÉ SEMAINE S (${summary.rangeLabel}) : ${summary.doneCount}/${summary.plannedCount} séances (${summary.completionPct}%), Volume ${formatDur(summary.doneMin)} / ${formatDur(summary.plannedMin)}, TSS ${summary.doneTss} / ~${summary.plannedTss} | ${discTxt} | ${rpeTxt} | ${formTxt}${summary.pains.length ? ' | Douleurs : ' + summary.pains.join(', ') : ''}${noteTxt ? ' | Ressenti athlète pour S+1 : ' + noteTxt : ''}`;
}

function openWeeklyCheckinModal() {
  const modal = document.getElementById('weeklyCheckinModal');
  if (!modal) return;
  const s = computeWeeklyCheckinSummary(state.activeWeek);
  const sub = document.getElementById('weeklyCheckinSubtitle');
  if (sub) {
    sub.textContent = `Semaine S (${s.rangeLabel}) → génération définitive de S+1 (${s.nextRangeLabel}).`;
  }
  const statsEl = document.getElementById('weeklyCheckinStats');
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="checkin-kpi">
        <div class="lbl">Séances</div>
        <div class="val">${s.doneCount} / ${s.plannedCount}</div>
        <div class="sub">${s.completionPct}% réalisées</div>
      </div>
      <div class="checkin-kpi">
        <div class="lbl">Volume</div>
        <div class="val">${formatDur(s.doneMin)}</div>
        <div class="sub">prévu ${formatDur(s.plannedMin)}</div>
      </div>
      <div class="checkin-kpi">
        <div class="lbl">Charge TSS</div>
        <div class="val">${s.doneTss}</div>
        <div class="sub">prévu ~${s.plannedTss}</div>
      </div>
      <div class="checkin-kpi">
        <div class="lbl">RPE &amp; Forme</div>
        <div class="val">${s.avgRpe !== null ? `${s.avgRpe}/10` : '—'}</div>
        <div class="sub">TSB ${s.tsb ?? '—'} · ACWR ${s.acwr ?? '—'}</div>
      </div>`;
  }
  const discsEl = document.getElementById('weeklyCheckinDiscs');
  if (discsEl) {
    const row = (icon, lbl, d) => `<div class="checkin-disc-chip"><strong>${icon} ${lbl}</strong><div class="muted" style="margin-top:2px;">${d.dCount}/${d.pCount} · ${formatDur(d.dMin)}</div></div>`;
    discsEl.innerHTML = row('🏊', 'Nat', s.byDisc.swim) + row('🚴', 'Vélo', s.byDisc.ride) + row('🏃', 'CAP', s.byDisc.run);
  }
  const alertEl = document.getElementById('weeklyCheckinAlert');
  if (alertEl) {
    const warns = [];
    if (s.acwr && s.acwr > 1.28) warns.push(`Charge aiguë élevée (ACWR ${s.acwr}) : S+1 sera consolidée.`);
    if (s.avgRpe !== null && s.avgRpe >= 7.5) warns.push(`RPE moyen élevé (${s.avgRpe}/10) : récupération priorisée.`);
    if (s.pains.length) warns.push(`Douleur(s) active(s) : ${s.pains.join(', ')}.`);
    if (s.nextValidated) warns.push(`S+1 a déjà été validée — valider à nouveau la régénérera avec ce bilan.`);
    if (warns.length) {
      alertEl.style.display = 'block';
      alertEl.innerHTML = `<strong>Points pris en compte :</strong> ${escapeHtml(warns.join(' · '))}`;
    } else {
      alertEl.style.display = 'none';
    }
  }
  const noteEl = document.getElementById('weeklyCheckinNote');
  if (noteEl) noteEl.value = s.savedNote || '';
  const stEl = document.getElementById('weeklyCheckinStatus');
  if (stEl) stEl.textContent = '';
  const btn = document.getElementById('btnSubmitWeeklyCheckin');
  if (btn) btn.disabled = false;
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
  const stEl = document.getElementById('weeklyCheckinStatus');
  const note = (document.getElementById('weeklyCheckinNote')?.value || '').trim().slice(0, 320);
  const summary = computeWeeklyCheckinSummary(state.activeWeek);
  const nextWeekIdx = state.activeWeek + 1;
  if (btn) btn.disabled = true;
  if (stEl) stEl.textContent = `⏳ Génération définitive de S+1 (${summary.nextRangeLabel}) à partir du bilan…`;

  if (!state.weeklyCheckins) state.weeklyCheckins = {};
  state.weeklyCheckins[summary.wkKey] = {
    note,
    summary: {
      doneCount: summary.doneCount,
      plannedCount: summary.plannedCount,
      doneMin: summary.doneMin,
      plannedMin: summary.plannedMin,
      doneTss: summary.doneTss,
      plannedTss: summary.plannedTss,
      avgRpe: summary.avgRpe,
      tsb: summary.tsb,
      acwr: summary.acwr
    },
    validatedAt: getTodayIso()
  };
  saveState();

  const checkinContext = formatWeeklyCheckinForAi(summary, note);
  const ok = await generateAiWeekPlan(nextWeekIdx, { silent: false, checkinContext, validatedByCheckin: true });
  if (btn) btn.disabled = false;
  if (ok) {
    closeWeeklyCheckinModal();
    state.activeWeek = nextWeekIdx;
    saveState();
    renderAll();
    showToast('✅ Bilan validé & semaine S+1 définitive générée !');
  } else if (stEl) {
    stEl.textContent = "La génération de S+1 n'a pas abouti. Ton bilan reste enregistré, réessaie dans un instant.";
  }
}

async function generateAiSeasonRoadmap(opts = {}) {
  const silent = Boolean(opts && opts.silent);
  if (_isGeneratingPlan) return false;
  if (!Array.isArray(state.goals) || state.goals.length === 0) {
    if (!silent) showToast("Ajoute d'abord au moins un objectif A, B ou C.");
    return false;
  }
  _isGeneratingPlan = true;
  setAiPlanButtonsDisabled(true);
  setAiPlanStatus(silent ? '⏳ Mise à jour automatique de la saison...' : '⏳ Architecture de ta saison en cours avec le Coach IA...');
  try {
    const contextHash = computeSeasonContextHash();
    const b = computeDisciplineBaseline();
    const m = state.metrics || {};
    const hr = getHrZones();
    const acwr = m.ctl > 0 ? (m.atl / m.ctl).toFixed(2) : 'n/d';
    const pains = getActivePains();
    const painsTxt = pains.length ? pains.map(p => `${p.zone} (${p.score}/10)`).join(', ') : 'Aucune';
    const astTxt = state.astreintes.length ? state.astreintes.map(a => `${a.start} → ${a.end}`).join(', ') : 'Aucune';

    const prompt = `${buildExpertTriathlonPrompt()}

MISSION : Agis comme un entraîneur principal de triathlon expérimenté. Analyse l'enchaînement complet de la saison de l'athlète ci-dessous (objectifs A, B, C, délais, spécificités parcours, forme actuelle et disponibilités) et produis une architecture de saison claire et intelligente (comment les objectifs intermédiaires B/C s'articulent vers l'objectif principal A, quand placer les blocs généraux, spécifiques, affûtages et récupérations).

Date du jour : ${getTodayIso()}
Date de démarrage du plan : ${getEffectivePlanStartDate() || 'Non fixée (à partir de la semaine en cours)'}
Règle : si une date de démarrage est fixée, structure les blocs uniquement à partir de cette date sans évaluer ni pénaliser les semaines antérieures.

OBJECTIFS DE LA SAISON (triés par date) :
${formatGoalsForAi()}

PROFIL & FORME ACTUELLE :
- VMA ${state.profile.vma || DEFAULTS.vma} km/h | FTP ${state.profile.ftp || DEFAULTS.ftp} W (eFTP effectif ${getEffectiveFtp()} W) | CSS ${formatSwimPaceUnit(parseCssToSec(state.profile?.css))}
- FC Karvonen : ${hr.rhr}/${hr.mhr} bpm (Z2 : ${hr.z2Low}-${hr.z2High} bpm)
- Charge : CTL ${m.ctl ?? '?'} | ATL ${m.atl ?? '?'} | TSB ${m.tsb ?? '?'} | ACWR ${acwr}
- Santé : VFC ${m.hrv ?? '?'} ms (moy ${m.hrvAvg ?? '?'} ms) | Sommeil ${m.sleep ?? '?'} (score ${m.sleepScore ?? '?'}) | FC repos ${m.rhr ?? '?'} bpm
- Base 42j : Nat ${b.swim.avgMinWeek}'/sem (${b.swim.sessions42} séan./42j, ${b.swim.sessions14}/14j${b.swim.hasZoneEstimate ? `, ${b.swim.highPct}% Z3+` : ''} · ${b.swim.readinessLabel}), Vélo ${b.ride.avgMinWeek}'/sem (${b.ride.sessions42} séan./42j, ${b.ride.sessions14}/14j${b.ride.hasZoneEstimate ? `, ${b.ride.highPct}% Z3+` : ''} · ${b.ride.readinessLabel}), CAP ${b.run.avgMinWeek}'/sem (${b.run.sessions42} séan./42j, ${b.run.sessions14}/14j${b.run.hasZoneEstimate ? `, ${b.run.highPct}% Z3+` : ''} · ${b.run.readinessLabel})
- Phase de démarrage retenue : ${computePlanStartProfile(b).label} (${computePlanStartProfile(b).reason})
- Douleurs actives : ${painsTxt}
- Astreintes planifiées : ${astTxt}
- Consigne personnelle de l'athlète : ${state.profile.coachNote || 'Aucune'}

DISPONIBILITÉS & HABITUDES HEBDOMADAIRES :
${formatVolumePrefsForAi()}
${formatWeeklyAvailForAi()}

CALIBRATION & TESTS FTP UNIQUEMENT (PAS DE TEST VMA) :
${computeTestCalibrationStatus(state.activeWeek).promptSummary}
Ne prévois JAMAIS de test VMA (demi-cooper, Vameval, 2000m, etc.). Planifie uniquement des fenêtres opportunes de test FTP vélo (toutes les 6–10 semaines : entrée de bloc, fin de décharge, transition entre 2 objectifs — JAMAIS en affûtage ni à moins de 14 j d'une course A/B).

Réponds UNIQUEMENT avec un bloc JSON strict encapsulé dans <SEASON_PLAN>...</SEASON_PLAN> (aucun texte hors balises), en français, concis et actionnable :
<SEASON_PLAN>
{
  "summary": "Vision globale en 2-3 phrases : logique d'enchaînement des objectifs B/C vers A et fil conducteur physiologique.",
  "phases": [
    {
      "name": "Nom court de la phase (ex: Bloc Spé 10 km / Base Triathlon)",
      "period": "Période approximative (ex: Janv – Févr · S1–S6)",
      "focus": "Priorité concrète nat/vélo/CAP, intensités dominantes et articulation avec l'objectif visé.",
      "priority": "Objectif visé (ex: [B] 10 km / [A] Tri L)"
    }
  ],
  "tests": [
    {
      "type": "FTP",
      "period": "Fenêtre prévue (ex: Fin S3 / Début Mars)",
      "reason": "Pourquoi à ce moment (ex: recalibrer les watts avant le bloc Sweet Spot / Seuil)."
    }
  ],
  "keyNotes": "Points de vigilance saison (reprise discipline, transitions/briques, nutrition, affûtage, gestion astreintes/douleurs)."
}
</SEASON_PLAN>
Limite à 3–6 phases maximum couvrant jusqu'au dernier objectif et 2–4 tests FTP pertinents.`;

    let result = await fetchGeminiWithRetry(state.profile.geminiKey, {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 3200 }
    }, null, 45000, true);
    let needLeanRetry = !result.ok && (result.status === 413 || result.res?.status === 413);
    if (!result.ok && !needLeanRetry) {
      const msg = result.res
        ? `Erreur IA (${result.res.status}) : ${result.data?.error?.message || 'Vérifie tes clés API.'}`
        : `Erreur réseau : ${result.error?.message || 'Indisponible'}`;
      setAiPlanStatus(silent ? `Mise à jour saison IA différée : ${msg}` : msg, !silent);
      if (!silent) showToast('Erreur architecture saison');
      return false;
    }
    let text = result.ok ? extractVisibleAiText(result.data) : '';
    let finishReason = result.ok ? getAiFinishReason(result.data) : '';
    let plan = text ? extractSeasonPlan(text) : null;
    // 1 retry ultra-compact JSON pur (sans balises XML) si erreur 413, réponse coupée ou JSON invalide
    if (!plan) {
      const leanPrompt = `Tu es coach de triathlon. LANGUE : RÉPONDS STRICTEMENT EN FRANÇAIS pour tous les champs (zéro anglais). Retourne UNIQUEMENT un objet JSON valide (aucun texte avant ou après, aucune balise XML, aucune virgule finale, aucune citation avec guillemets doubles dans les phrases).
Date : ${getTodayIso()} | Démarrage : ${getEffectivePlanStartDate() || 'maintenant'} | Mode : ${computePlanStartProfile(b).label}.
Objectifs : ${formatGoalsForAi()}
Profil : VMA ${state.profile.vma || DEFAULTS.vma} km/h, FTP ${state.profile.ftp || DEFAULTS.ftp} W, CSS ${formatSwimPaceUnit(parseCssToSec(state.profile?.css))}.
Format exact (max 4 phases, phrases courtes en français < 120 car., 2 tests FTP max, zéro test VMA) :
{"summary":"Résumé en français","phases":[{"name":"Nom","period":"Période","focus":"Objectif en français","priority":"Priorité"}],"tests":[{"type":"FTP","period":"Période","reason":"Raison en français"}],"keyNotes":"Points de vigilance en français"}`;
      const retryRes = await fetchGeminiWithRetry(state.profile.geminiKey, {
        contents: [{ parts: [{ text: leanPrompt }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 3000 }
      }, null, 45000, true);
      if (retryRes.ok) {
        result = retryRes;
        text = extractVisibleAiText(retryRes.data);
        finishReason = getAiFinishReason(retryRes.data);
        plan = extractSeasonPlan(text);
      } else if (needLeanRetry) {
        const msg = retryRes.res
          ? `Erreur IA (${retryRes.res.status}) : ${retryRes.data?.error?.message || 'Limite de tokens atteinte.'}`
          : `Erreur réseau : ${retryRes.error?.message || 'Indisponible'}`;
        setAiPlanStatus(silent ? `Mise à jour saison IA différée : ${msg}` : msg, !silent);
        return false;
      }
    }
    if (!plan) {
      const modelTag = result.model ? ` · ${result.model}` : '';
      const why = !text
        ? `réponse IA vide${modelTag}`
        : (finishReason === 'MAX_TOKENS' || finishReason === 'LENGTH' ? `réponse coupée${modelTag}` : `format JSON saison non reconnu${modelTag}`);
      const preview = text ? ` — Aperçu : « ${text.replace(/\s+/g, ' ').slice(0, 90)} »` : '';
      if (typeof console !== 'undefined' && console.warn) console.warn('[SeasonPlan parse fail]', { model: result.model, finishReason, len: text.length, text: text.slice(0, 400) });
      setAiPlanStatus(silent ? "Réponse saison IA incomplète, nouvel essai plus tard." : `Réponse IA invalide (${why}).${preview}`, !silent);
      return false;
    }
    plan.contextHash = contextHash;
    state.seasonPlan = plan;
    saveState();
    renderPlan();
    setAiPlanStatus(silent ? '' : `✅ Architecture saison enregistrée (${plan.phases.length} phases).`);
    if (!silent) showToast('🗺 Saison architecturée par l\'IA !');
    return true;
  } catch (e) {
    setAiPlanStatus(silent ? '' : ('Erreur inattendue : ' + (e.message || e)), !silent);
    return false;
  } finally {
    _isGeneratingPlan = false;
    setAiPlanButtonsDisabled(false);
  }
}

async function generateAiWeekPlan(weekIdx = state.activeWeek, opts = {}) {
  const silent = Boolean(opts && opts.silent);
  if (_isGeneratingPlan) return false;
  _isGeneratingPlan = true;
  setAiPlanButtonsDisabled(true);
  const wkOrderKey = getWeekOrderKey(weekIdx);
  if (state.aiPlanOptOut && state.aiPlanOptOut[wkOrderKey]) {
    delete state.aiPlanOptOut[wkOrderKey];
  }
  const showStatus = !silent || weekIdx === state.activeWeek;
  if (showStatus) {
    setAiPlanStatus(silent
      ? `⏳ Planification IA en cours (${formatWeekRangeLabel(weekIdx)})...`
      : `⏳ Génération IA de la semaine (${formatWeekRangeLabel(weekIdx)})...`);
  }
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
    const prevWkKey = getWeekOrderKey(weekIdx - 1);
    const savedPrevCheckin = state.weeklyCheckins && state.weeklyCheckins[prevWkKey];
    const checkinTxt = (opts && opts.checkinContext)
      ? opts.checkinContext
      : (savedPrevCheckin ? `Bilan validé semaine précédente (${savedPrevCheckin.validatedAt || ''}) : ${savedPrevCheckin.summary?.doneCount ?? '?'}/${savedPrevCheckin.summary?.plannedCount ?? '?'} séan., ${formatDur(savedPrevCheckin.summary?.doneMin || 0)}, TSS ${savedPrevCheckin.summary?.doneTss ?? '?'}${savedPrevCheckin.summary?.avgRpe ? `, RPE ${savedPrevCheckin.summary.avgRpe}/10` : ''}${savedPrevCheckin.note ? ' | Ressenti : ' + savedPrevCheckin.note : ''}` : '');
    const weekNote = silent ? '' : (document.getElementById('aiWeekNote')?.value || '').trim();
    const astDays = DAY_NAMES.filter((_, i) => isDayInAstreinte(i, weekIdx));
    const seasonTxt = state.seasonPlan
      ? `Résumé : ${state.seasonPlan.summary}\nPhases :\n${(state.seasonPlan.phases || []).map(p => `- ${p.name} (${p.period}) [${p.priority}] : ${p.focus}`).join('\n')}\nVigilance : ${state.seasonPlan.keyNotes || ''}`
      : 'Pas encore de feuille de route saison (déduis la priorité directement des objectifs ci-dessous).';

    const startProfile = meso.startProfile || computePlanStartProfile(b);
    const discNamesShort = { swim: 'Nat', ride: 'Vélo', run: 'CAP' };
    const readyListTxt = (startProfile.readyDiscs && startProfile.readyDiscs.length ? startProfile.readyDiscs : (startProfile.baseDiscs || [])).map(d => discNamesShort[d]).join(', ') || 'disciplines prêtes';
    const baseListTxt = (startProfile.baseDiscs || []).map(d => discNamesShort[d]).join(', ') || 'disciplines avec base';
    const qualityRule = startProfile.allowIntervals
      ? `TRANSITION ACTIVE / BUILD : programme majorité Z2 + 1 séance d'intervalles/qualité maîtrisée sur les disciplines prêtes (${readyListTxt}) ; garde les disciplines en Reprise strictement en Z2 facile${meso.isPrePlan ? ', zéro test FTP' : ''}.`
      : (startProfile.allowQualityTouch
        ? `BASE ACQUISE : programme majorité Z2 + EXACTEMENT 1 séance qualité douce (tempo, sweet spot, fartlek léger ou blocs CSS, 10 à 18 min en zHigh soit ~10–15 % Z3+) sur une discipline avec Base acquise (${baseListTxt}, hors Reprise)${meso.isPrePlan ? ', zéro test FTP' : ''}.`
        : `CONSOLIDATION / BASE : endurance facile Z1–Z2 strict, mobilité, technique natation, lignes droites légères (SANS bloc dur ni test FTP).`);

    const prompt = `${buildExpertTriathlonPrompt()}

MISSION : Construis un plan d'entraînement hebdomadaire complet sur 7 jours (dayIdx 0=Lundi à 6=Dimanche) comme un vrai coach triathlon expérimenté.
Tu DOIS :
1. CONCEVOIR TES PROPRES SÉANCES 100 % SUR MESURE et RÉALISTES pour un athlète amateur ("templateId": null) : séances simples, claires, efficaces et faisables au quotidien. Varie les formats d'une semaine à l'autre (endurance Z2, éducatifs natation/CSS, sweet spot, tempo, seuil, fartlek, côtes, gainage/mobilité).
2. Exception : pour un test officiel de calibration FTP, utilise les templateId bk_test1 (Test FTP 20') ou bk_test2 (Ramp Test). NE PLANIFIE JAMAIS de test VMA (demi-cooper, Vameval, 2000m, etc.).
3. Tenir compte de l'enchaînement des objectifs A/B/C, des courses présentes dans cette semaine (verrouille le jour de course + déblocage J-1 + récup J+1), et de la feuille de route saison.
4. Respecter STRICTEMENT : le budget volume/TSS cible ci-dessous, la polarisation ~80/20 (sauf décharge/affûtage), les plafonds max de séances par discipline, AUCUN enchaînement de 2 jours intenses (Z3+ ≥ 12') d'affilée, les disponibilités par jour, les astreintes (indoor interruptible), la reprise progressive et les douleurs actives.
5. Tirer les leçons des RESSENTIS (RPE) et ANALYSES POST-SÉANCE récents (ex : si fatigue/RPE élevé, consolider ou alléger plutôt que forcer).
6. Si un jour est en repos complet, mets dur: 0, tss: 0, zLow: 0, zHigh: 0, disc: "strength", sport: "Repos", templateId: null.
7. Intensité / phase de démarrage : ${qualityRule}
8. Pour chaque séance vélo (disc: "ride", dur > 0), fournis un tableau "ergSteps" JSON exploitable sur Home-Trainer ERG / Intervals.icu avec des ratios FTP décimaux (ex: 0.65 pour 65% FTP) : {"t":"warmup","d":600,"pLow":0.48,"pHigh":0.62}, {"t":"steady","d":600,"p":0.88}, {"t":"interval","r":4,"onD":240,"offD":120,"onP":0.95,"offP":0.55}, {"t":"cooldown","d":300,"pLow":0.60,"pHigh":0.45}.
9. Pour chaque séance CAP (disc: "run", dur > 0), fournis un champ "ivDoc" (texte structuré Intervals.icu / Garmin) respectant STRICTEMENT :
   - Échauffement et retour au calme en % FCmax équivalent à la Z2 Karvonen : "${getKarvonenZ2HrPct().lowPct}-${getKarvonenZ2HrPct().highPct}% HR" et "${getKarvonenZ2HrPct().coolLowPct}-${getKarvonenZ2HrPct().coolHighPct}% HR".
   - Blocs de travail en allures ABSOLUES mm:ss/km Pace calculées depuis sa VMA (${Number(state.profile.vma) || DEFAULTS.vma} km/h — repères : 80%=${kmhToIvPace((Number(state.profile.vma) || DEFAULTS.vma)*0.80)}, 85%=${kmhToIvPace((Number(state.profile.vma) || DEFAULTS.vma)*0.85)}, 90%=${kmhToIvPace((Number(state.profile.vma) || DEFAULTS.vma)*0.90)}, 100%=${kmhToIvPace(Number(state.profile.vma) || DEFAULTS.vma)}). N'utilise JAMAIS "% Pace" pour la CAP.
   - Récups entre séries/blocs SANS aucun objectif (juste la durée, ex: "- 1m30s" ou "- 30s").
10. Pour chaque séance NATATION (disc: "swim", dur > 0), fournis un champ "ivDoc" structuré Intervals.icu calibré sur sa CSS (${formatSwimPaceUnit(cssSec)}, souple ~${formatSwimPaceUnit(cssSec + 12)}, rapide ~${formatSwimPaceUnit(cssSec - 4)}), avec distances en mtr et récups en secondes (ex: "Warmup\\n- 300mtr ${formatSwimPaceUnit(cssSec + 12)} Pace\\n\\nMain set\\n6x\\n- 100mtr ${formatSwimPaceUnit(cssSec)} Pace\\n- 15s\\n\\nCooldown\\n- 200mtr ${formatSwimPaceUnit(cssSec + 12)} Pace").
11. SIMPLICITÉ ABSOLUE (1 SPORT / JOUR) : mets "secondary": null sur TOUS les jours par défaut. JAMAIS d'enchaînement des 3 sports ni de multi-enchaînement dans la même journée (hors jour de course). ${(!meso.isPrePlan && !meso.isDeload && (meso.phase === 'build' || meso.phase === 'peak') && startProfile.allowIntervals) ? 'Tu peux éventuellement ajouter 1 SEULE brique Vélo→CAP très courte (15 min Z2 facile, "isBrick": true) maximum sur la semaine, de préférence le week-end.' : 'AUCUNE brique ni bi-quotidien cette semaine ("secondary": null sur les 7 jours).' }

SEMAINE À PLANIFIER :
- Plage : ${formatWeekRangeLabel(weekIdx)} (clé ${wkOrderKey})
- Date de démarrage du plan : ${getEffectivePlanStartDate() || 'Non fixée (semaine en cours)'}
- Cycle détecté : ${meso.label} (${meso.isPrePlan ? (meso.prePlanAllowIntervals ? 'Transition active avant démarrage — base acquise, intensité maîtrisée autorisée, zéro test FTP' : (meso.prePlanAllowQualityTouch ? 'Base acquise avant démarrage — Z2 dominant + 1 qualité douce (10–15 % Z3+), zéro test FTP' : 'Transition / Entretien avant démarrage — rester léger et frais, zéro test FTP')) : `S${meso.weekInBlock}`}, ${meso.isDeload ? 'Semaine allégée / récup' : (meso.isPrePlan ? (meso.prePlanAllowIntervals || meso.prePlanAllowQualityTouch ? 'Entretien actif' : 'Activation légère') : 'Semaine de charge')})
- Mode de démarrage choisi : ${startProfile.label} — ${startProfile.reason}
- BUDGET DE PROGRESSION : ${loadBudget.promptLine}${checkinTxt ? `\n- ${checkinTxt}` : ''}
- Jours sous astreinte : ${astDays.length ? astDays.join(', ') : 'Aucun'}
- Consigne spécifique pour cette semaine : ${weekNote || 'Aucune'}

COURSES / PROTOCOLE JOUR J SUR CETTE SEMAINE :
${weekGoals.promptText}

FEUILLE DE ROUTE SAISON :
${seasonTxt}

TESTS DE CALIBRATION FTP (AUCUN TEST VMA) :
${computeTestCalibrationStatus(weekIdx).promptSummary}
Règle : maximum 1 seul test FTP par semaine, uniquement si la fenêtre est favorable, avec bk_test1 ou bk_test2. Ne prévois JAMAIS de test VMA. Rappelle dans la description de mettre à jour la FTP dans Profil après le test.

OBJECTIFS A/B/C :
${formatGoalsForAi()}

PROFIL, FORME & SÉCURITÉ :
- VMA ${state.profile.vma || DEFAULTS.vma} km/h | FTP ${state.profile.ftp || DEFAULTS.ftp} W (eFTP effectif ${getEffectiveFtp()} W) | CSS ${formatSwimPaceUnit(cssSec)}
- FC Karvonen : ${hr.rhr}/${hr.mhr} bpm (Z2 : ${hr.z2Low}-${hr.z2High} bpm)
- Charge : CTL ${m.ctl ?? '?'} | ATL ${m.atl ?? '?'} | TSB ${m.tsb ?? '?'} | ACWR ${acwr}
- Santé : VFC ${m.hrv ?? '?'} ms (moy ${m.hrvAvg ?? '?'} ms) | Sommeil ${m.sleep ?? '?'} (score ${m.sleepScore ?? '?'}) | FC repos ${m.rhr ?? '?'} bpm
- Base 42j : Nat ${b.swim.avgMinWeek}'/sem (${b.swim.sessions42} séan./42j, ${b.swim.sessions14}/14j${b.swim.hasZoneEstimate ? `, ${b.swim.highPct}% Z3+` : ''} · ${b.swim.isComeback ? 'REPRISE, doser progressivement' : b.swim.readinessLabel}), Vélo ${b.ride.avgMinWeek}'/sem (${b.ride.sessions42} séan./42j, ${b.ride.sessions14}/14j${b.ride.hasZoneEstimate ? `, ${b.ride.highPct}% Z3+` : ''} · ${b.ride.isComeback ? 'REPRISE, doser progressivement (max ~75 min Z2)' : b.ride.readinessLabel}), CAP ${b.run.avgMinWeek}'/sem (${b.run.sessions42} séan./42j, ${b.run.sessions14}/14j${b.run.hasZoneEstimate ? `, ${b.run.highPct}% Z3+` : ''} · ${b.run.isComeback ? 'REPRISE, doser progressivement (max ~45 min Z2)' : b.run.readinessLabel})
- Douleurs actives : ${painsTxt}
- Consigne perso athlète : ${state.profile.coachNote || 'Aucune'}

MÉMOIRE RESSENTIS (RPE) & ANALYSES COACH (10 DERNIERS JOURS) :
${recentFbTxt}

DISPONIBILITÉS & HABITUDES HEBDOMADAIRES :
${formatVolumePrefsForAi()}
${formatWeeklyAvailForAi()}

SPORTS ANNEXES & GARDES (10 DERNIERS JOURS) :
${formatSideSportsForAi()}

ACTIVITÉS DES 14 DERNIERS JOURS :
${formatRecentActivitiesForAi()}

TITRES RÉCEMMENT UTILISÉS (ne pas répéter) :
${formatRecentAiTitlesForAi()}

Réponds UNIQUEMENT avec un JSON strict encapsulé dans <AI_WEEK_PLAN>...</AI_WEEK_PLAN> (aucun texte hors balises), en français, avec EXACTEMENT 7 jours (dayIdx 0 à 6) :
<AI_WEEK_PLAN>
{
  "weekBrief": "Explication directe en 2-3 phrases de la construction de cette semaine : choix des séances clés (nat/vélo/CAP), lien avec la semaine écoulée et les ressentis, alternance dur/facile et charge visée.",
  "focusGoal": "Objectif et priorité travaillés cette semaine (ex: Base acquise · Endurance & 1 qualité douce, ou 10 km [B] · Seuil)",
  "targetPol": "Ex: 82/18",
  "days": [
    {
      "dayIdx": 0,
      "templateId": null,
      "sport": "Vélo HT",
      "disc": "ride",
      "name": "Titre original et motivant",
      "format": "Format court",
      "dur": 60,
      "tss": 62,
      "zLow": 44,
      "zHigh": 16,
      "desc": "Description concise (2-3 phrases : échauffement, corps, récup, repères FC/allure/watts/cadence).",
      "coachTip": "1 phrase courte (intention/technique/hydratation, SANS répéter les zones chiffrées).",
      "ivDoc": "Pour disc='run' ou disc='swim' (texte structuré Intervals.icu concis)",
      "ergSteps": [{"t":"warmup","d":600,"pLow":0.48,"pHigh":0.62},{"t":"interval","r":4,"onD":240,"offD":120,"onP":0.92,"offP":0.55},{"t":"cooldown","d":300,"pLow":0.58,"pHigh":0.45}],
      "secondary": null
    }
  ]
}
</AI_WEEK_PLAN>
Sois concis pour garantir un JSON complet sans coupure.`;

    // Budget calibré pour respecter aussi le plafond TPM 8 000 de Groq (prompt + maxOutputTokens <= 8000)
    const estWeekPromptTokens = Math.ceil(prompt.length / 3.2);
    const safeWeekMaxTokens = Math.max(2400, Math.min(5000, 7000 - estWeekPromptTokens));
    let result = await fetchGeminiWithRetry(state.profile.geminiKey, {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.25, maxOutputTokens: safeWeekMaxTokens }
    }, null, 60000, true);
    const isTooLarge = !result.ok && (result.status === 413 || result.res?.status === 413);
    if (!result.ok && !isTooLarge) {
      const msg = result.res
        ? `Erreur IA (${result.res.status}) : ${result.data?.error?.message || 'Vérifie tes clés API.'}`
        : `Erreur réseau : ${result.error?.message || 'Indisponible'}`;
      if (showStatus) setAiPlanStatus(silent ? `Génération IA différée : ${msg}` : msg, !silent);
      if (!silent) showToast('Erreur génération semaine IA');
      return false;
    }
    let text = result.ok ? extractVisibleAiText(result.data) : '';
    let finishReason = result.ok ? getAiFinishReason(result.data) : '';
    let rawPlan = text ? extractAiWeekPlan(text, []) : null;
    // 1 retry ultra-compact JSON pur si erreur 413, réponse coupée ou mal formatée
    if (!rawPlan) {
      const exZLow = (startProfile.allowQualityTouch || startProfile.allowIntervals) ? 35 : 45;
      const exZHigh = (startProfile.allowQualityTouch || startProfile.allowIntervals) ? 15 : 0;
      const exDur = exZLow + exZHigh;
      const leanWeekPrompt = `LANGUE : RÉPONDS STRICTEMENT EN FRANÇAIS pour TOUS les champs (weekBrief, focusGoal, sport, name, format, desc, coachTip). Zéro anglais.
Retourne UNIQUEMENT un objet JSON valide (aucun texte avant/après, aucune balise XML, aucune virgule finale).
Semaine : ${formatWeekRangeLabel(weekIdx)} | Démarrage : ${getEffectivePlanStartDate() || 'maintenant'} | Cycle : ${meso.label}.
Consigne intensité : ${qualityRule}
Réalisme : 1 SEULE discipline simple par jour ("secondary": null sur les 7 jours). JAMAIS de brique ni d'enchaînement 2 ou 3 sports dans la même journée.
Budget : ${loadBudget.promptLine}${checkinTxt ? `\n${checkinTxt}` : ''}
${formatVolumePrefsForAi()}
${formatWeeklyAvailForAi()}
Profil : VMA ${state.profile.vma || DEFAULTS.vma} km/h, FTP ${state.profile.ftp || DEFAULTS.ftp} W, CSS ${formatSwimPaceUnit(cssSec)}, Z2 FC ${hr.z2Low}-${hr.z2High} bpm.
Douleurs : ${painsTxt} | Objectifs : ${formatGoalsForAi()}.
Format EXACT (7 jours dayIdx 0..6, TOUT EN FRANÇAIS, desc ≤ 140 car., coachTip ≤ 80 car., secondary: null) :
{"weekBrief":"Résumé en français (2 phrases)","focusGoal":"Objectif en français","targetPol":"80/20","days":[{"dayIdx":0,"templateId":null,"sport":"Vélo|CAP|Natation|Repos","disc":"swim|ride|run|strength","name":"Titre FR","format":"Format FR","dur":${exDur},"tss":45,"zLow":${exZLow},"zHigh":${exZHigh},"desc":"Description FR","coachTip":"Conseil FR","secondary":null}]}
RAPPEL FINAL : réponds EXCLUSIVEMENT en français.`;
      const retryRes = await fetchGeminiWithRetry(state.profile.geminiKey, {
        contents: [{ parts: [{ text: leanWeekPrompt }] }],
        generationConfig: { temperature: 0.15, maxOutputTokens: 4200 }
      }, null, 60000, true);
      if (retryRes.ok) {
        result = retryRes;
        text = extractVisibleAiText(retryRes.data);
        finishReason = getAiFinishReason(retryRes.data);
        rawPlan = extractAiWeekPlan(text, []);
      } else if (isTooLarge) {
        const msg = retryRes.res
          ? `Erreur IA (${retryRes.res.status}) : ${retryRes.data?.error?.message || 'Limite de tokens dépassée.'}`
          : `Erreur réseau : ${retryRes.error?.message || 'Indisponible'}`;
        if (showStatus) setAiPlanStatus(silent ? `Génération IA différée : ${msg}` : msg, !silent);
        if (!silent) showToast('Erreur génération semaine IA');
        return false;
      }
    }
    if (!rawPlan) {
      const modelTag = result.model ? ` · ${result.model}` : '';
      const why = !text
        ? `réponse IA vide${modelTag}`
        : (finishReason === 'MAX_TOKENS' || finishReason === 'LENGTH' ? `réponse coupée${modelTag}` : `format JSON semaine non reconnu${modelTag}`);
      const preview = text ? ` — Aperçu : « ${text.replace(/\s+/g, ' ').slice(0, 90)} »` : '';
      if (typeof console !== 'undefined' && console.warn) console.warn('[WeekPlan parse fail]', { model: result.model, finishReason, len: text.length, text: text.slice(0, 400) });
      if (showStatus) setAiPlanStatus(silent ? "Réponse IA incomplète, nouvel essai plus tard." : `Réponse IA invalide (${why}).${preview}`, !silent);
      return false;
    }
    const plan = validateAndEnforceAiWeekPlan(rawPlan, weekIdx);
    plan.contextHash = contextHash;
    // Si réadaptation intra-semaine : conserve intacts les jours déjà passés / verrouillés
    if (opts && opts.preservePastDays && state.aiPlans[wkOrderKey] && Array.isArray(state.aiPlans[wkOrderKey].days)) {
      const todayIsoKeep = getTodayIso();
      const prevDays = state.aiPlans[wkOrderKey].days;
      plan.days = plan.days.map((d, idx) => {
        const dIso = getIsoForWeekDay(weekIdx, idx);
        if (dIso < todayIsoKeep) {
          const prev = prevDays.find(pd => Number(pd.dayIdx) === idx) || prevDays[idx];
          if (prev) return { ...prev, dayIdx: idx };
        }
        return d;
      });
    }
    if (opts && opts.previewOnly) {
      if (showStatus) setAiPlanStatus('Aperçu prêt — valide ou annule les modifications dans la fenêtre ouverte.');
      return { wkOrderKey, weekIdx, plan, prevDays: (state.aiPlans[wkOrderKey]?.days || []).map(x => ({ ...x })) };
    }
    if (opts && opts.validatedByCheckin) {
      plan.validatedByCheckin = true;
      plan.validatedAt = getTodayIso();
    }
    state.aiPlans[wkOrderKey] = plan;
    // Réinitialise l'ordre manuel pour respecter l'alternance dur/facile décidée par l'IA
    if (state.weekOrder && state.weekOrder[wkOrderKey]) delete state.weekOrder[wkOrderKey];
    saveState();
    renderAll();
    const fillNote = plan.filledCount > 0 ? ` (${plan.filledCount} jour(s) complété(s) en secours)` : '';
    const guardNote = Array.isArray(plan.guardrailNotes) && plan.guardrailNotes.length ? ` · Garde-fous : ${plan.guardrailNotes.join(', ')}` : '';
    if (showStatus) setAiPlanStatus(silent ? '' : `✅ Semaine générée par l'IA${fillNote}${guardNote}.`);
    if (!silent) showToast(opts && opts.preservePastDays ? '🔄 Fin de semaine réadaptée (jours passés figés) !' : '✨ Semaine générée par le Coach IA !');
    else if (weekIdx === state.activeWeek) showToast('✨ Plan de semaine mis à jour automatiquement par l\'IA');
    return true;
  } catch (e) {
    if (showStatus) setAiPlanStatus(silent ? '' : ('Erreur inattendue : ' + (e.message || e)), !silent);
    return false;
  } finally {
    _isGeneratingPlan = false;
    setAiPlanButtonsDisabled(false);
  }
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
    const oldTxt = oldD ? `${oldD.name} · ${oldD.dur || 0}' · TSS ${oldD.tss || 0}` : '—';
    const newTxt = `${newD.name} · ${newD.dur || 0}' · TSS ${newD.tss || 0}`;
    const changed = !oldD || oldD.name !== newD.name || Number(oldD.dur) !== Number(newD.dur) || Number(oldD.tss) !== Number(newD.tss);
    items.push(`<div class="env-box ${changed ? 'outdoor' : ''}" style="margin-top:0;">
      <div class="flex-between" style="margin-bottom:3px;">
        <strong>${dayNames[i]} · ${escapeHtml(newD.sport || '')}</strong>
        <span class="badge ${changed ? 'purple' : ''}">${changed ? 'Modifiée' : 'Inchangée'}</span>
      </div>
      <div class="muted" style="font-size:11.5px; text-decoration:${changed ? 'line-through' : 'none'};">${escapeHtml(oldTxt)}</div>
      ${changed ? `<div style="font-size:12px; font-weight:600; margin-top:2px;">→ ${escapeHtml(newTxt)}</div>` : ''}
    </div>`);
  }
  listEl.innerHTML = items.join('') || '<div class="muted">Aucun jour restant à modifier cette semaine.</div>';
  const bd = document.getElementById('readaptPreviewModal');
  if (bd) { bd.classList.add('open'); document.body.classList.add('modal-open'); }
}
function cancelReadaptPreview() {
  _pendingReadaptPreview = null;
  const bd = document.getElementById('readaptPreviewModal');
  if (bd) bd.classList.remove('open');
  document.body.classList.remove('modal-open');
}
function applyReadaptPreview() {
  const p = _pendingReadaptPreview;
  if (!p || !p.plan) { cancelReadaptPreview(); return; }
  state.aiPlans[p.wkOrderKey] = p.plan;
  if (state.weekOrder && state.weekOrder[p.wkOrderKey]) delete state.weekOrder[p.wkOrderKey];
  saveState();
  cancelReadaptPreview();
  renderAll();
  showToast('✅ Fin de semaine réadaptée (jours passés figés) !');
}

async function readaptRemainingWeek() {
  if (_isGeneratingPlan) return;
  const wkOrderKey = getWeekOrderKey(state.activeWeek);
  if (!state.aiPlans || !state.aiPlans[wkOrderKey]) {
    generateAiWeekPlan(state.activeWeek);
    return;
  }
  const todayIdx = getTodayJsIndex();
  const noteInput = document.getElementById('aiWeekNote');
  const prevNote = noteInput ? noteInput.value : '';
  const extra = `RÉADAPTATION INTRA-SEMAINE : les jours 0 à ${Math.max(0, todayIdx - 1)} sont déjà passés et FIGÉS (ne les réécris pas dans ton analyse). Adapte UNIQUEMENT les jours ${todayIdx} à 6 à la forme actuelle, aux sports annexes / gardes et aux douleurs actives.`;
  if (noteInput) noteInput.value = prevNote ? `${prevNote} | ${extra}` : extra;
  try {
    const preview = await generateAiWeekPlan(state.activeWeek, { preservePastDays: true, previewOnly: true });
    if (preview && typeof preview === 'object' && preview.plan) {
      openReadaptPreviewModal(preview);
    }
  } finally {
    if (noteInput) noteInput.value = prevNote;
  }
}


/* --- AI goal specs & feasibility --- */
function detectGoalDiscipline(goal) {
  const name = String(goal?.name || '').toLowerCase();
  if (/xxl|ironman|140\.6|70\.3|half|\btri(?:athlon)?\b|aquathlon|duathlon|swimrun/.test(name)) {
    return { key: 'tri', label: 'Triathlon / multi-enchaînements', role: 'coach expert triathlon (S, M, L, XXL)' };
  }
  if (/trail|ultra|kv\b|kilom[èe]tre vertical|montagne/.test(name)) {
    return { key: 'trail', label: 'Trail / course nature', role: 'coach expert trail et course en montagne' };
  }
  if (/cyclo|gran\s*fondo|crit[ée]rium|contre[- ]la[- ]montre|clm\b|v[ée]lo|etape du tour|étape du tour/.test(name)) {
    return { key: 'bike', label: 'Cyclisme', role: 'coach expert cyclisme sur route' };
  }
  if (/natation|eau libre|open water|travers[ée]e|\bswim\b/.test(name)) {
    return { key: 'swim', label: 'Natation / eau libre', role: 'coach expert natation et eau libre' };
  }
  if (/10\s*k|\b10\s*km\b|5\s*k|\b5\s*km\b|semi|marathon|corrida|foul[ée]e|course\s+[àa]\s+pied|\bcap\b|\b42\b|\b21\b/.test(name)) {
    return { key: 'run', label: 'Course à pied sur route', role: 'coach expert course à pied sur route (5 km à marathon)' };
  }
  return { key: 'other', label: 'Épreuve d\'endurance', role: 'coach expert sports d\'endurance' };
}

function computeObjectiveFeasibilityEstimate(goal, discInfo) {
  const metrics = computeGoalTargetMetrics(goal);
  const vma = parseFloat(state.profile?.vma) || 0;
  const lines = [];
  const fmtTime = (sec) => {
    const s = Math.max(0, Math.round(sec));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h > 0 ? `${h}h${String(m).padStart(2, '0')}'${String(r).padStart(2, '0')}"` : `${m}'${String(r).padStart(2, '0')}"`;
  };
  const fmtPace = (secPerKm) => `${Math.floor(secPerKm / 60)}'${String(Math.round(secPerKm % 60)).padStart(2, '0')}"/km`;

  if (discInfo.key === 'run' && metrics && metrics.runKm) {
    // Repères physiologiques réalistes (% VMA soutenable sur route plate)
    let lowPct = 0.82, highPct = 0.86, ambitMax = 0.90;
    if (metrics.runKm <= 5.5) { lowPct = 0.88; highPct = 0.92; ambitMax = 0.95; }
    else if (metrics.runKm <= 10.5) { lowPct = 0.82; highPct = 0.86; ambitMax = 0.90; }
    else if (metrics.runKm <= 22) { lowPct = 0.77; highPct = 0.81; ambitMax = 0.85; }
    else { lowPct = 0.71; highPct = 0.75; ambitMax = 0.79; }

    lines.push(`- Distance détectée : ${metrics.runKm} km`);
    lines.push(`- Allure cible exacte pour ${goal.targetTime} : ${metrics.runPaceStr} (${(3600 / metrics.runPaceSec).toFixed(2)} km/h)${metrics.pctVma !== null ? ` = ${metrics.pctVma}% VMA` : ''}`);
    if (vma > 0) {
      const fastSec = (metrics.runKm / (vma * highPct)) * 3600;
      const slowSec = (metrics.runKm / (vma * lowPct)) * 3600;
      lines.push(`- Fourchette réaliste à VMA ${vma} km/h (${Math.round(lowPct * 100)}–${Math.round(highPct * 100)}% VMA sur parcours plat) : ${fmtTime(fastSec)} à ${fmtTime(slowSec)} (${fmtPace(fastSec / metrics.runKm)}–${fmtPace(slowSec / metrics.runKm)})`);
      if (metrics.pctVma !== null) {
        const hint = metrics.pctVma <= Math.round(highPct * 100)
          ? 'Réaliste'
          : (metrics.pctVma <= Math.round(ambitMax * 100) ? 'Ambitieux mais jouable' : 'À ajuster (au-dessus de la plage physiologique habituelle)');
        lines.push(`- Repère mathématique indicatif : ${hint}`);
      }
    }
  } else if (metrics) {
    lines.push(`- Repères calculés : ${metrics.summary}`);
  }
  return lines.join('\n');
}

async function analyzeGoalSpecs(goalId) {
  const g = state.goals.find(x => x.id === goalId);
  if (!g) return;
  const discInfo = detectGoalDiscipline(g);
  g.specs = "⏳ Analyse des spécificités du parcours...";
  saveState(); renderPlan();
  const prompt = `Tu es un ${discInfo.role}. Analyse l'épreuve suivante : "${g.name}" (discipline détectée : ${discInfo.label}, date prévue : ${g.date}${g.targetTime ? `, objectif : ${g.targetTime}` : ''}).

RÈGLES STRICTES ANTI-HALLUCINATION :
1. N'INVENTE JAMAIS un dénivelé positif exact (D+), un nombre de cols/bosses, un type de revêtement ou un lieu précis si tu n'es pas certain à 100 % qu'il s'agit de cette édition exacte. Si la course est locale ou peu connue, ou s'il existe plusieurs villes du même nom, écris explicitement : "Parcours exact / D+ : non confirmé — à vérifier sur le site officiel ou la trace GPX."
2. Reste STRICTEMENT dans la discipline "${discInfo.label}". N'évoque JAMAIS la natation, la CSS, le vélo, la FTP, les briques ou GOWOD si ce n'est pas un triathlon.
3. Pas de blabla ni de termes techniques inventés. Français naturel, sobre et concret.

Format exact (4 lignes max) :
- Format & profil : ce qui est certain sur la distance/discipline (sans inventer de D+ si non confirmé)
- Points de vigilance : vigilance réaliste pour ce format (ex. gestion de départ, vent/relances ou vérification du dénivelé réel)
- Axe d'entraînement prioritaire : 1–2 axes vraiment utiles pour cette discipline précise`;
  const result = await fetchGeminiWithRetry(
    state.profile.geminiKey,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.15, maxOutputTokens: 500 }
    },
    null,
    30000,
    true
  );
  const errCode = result.status || result.res?.status;
  if (!result.ok) {
    g.specs = errCode ? `Erreur IA (${errCode}) : ${result.data?.error?.message || 'Vérifie tes clés API.'}` : `Erreur réseau lors de l'analyse : ${result.error?.message || 'Indisponible'}`;
  } else {
    g.specs = result.data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim() || "Aucune précision trouvée.";
  }
  saveState(); renderPlan();
  showToast(`🔎 Parcours "${g.name}" analysé !`);
}

async function evaluateGoalFeasibility(goalId) {
  const g = state.goals.find(x => x.id === goalId);
  if (!g) return;
  const discInfo = detectGoalDiscipline(g);
  g.feasibility = "⏳ Évaluation de la faisabilité en cours...";
  saveState(); renderPlan();
  const hr = getHrZones();
  const b = computeDisciplineBaseline();
  const todayIso = getTodayIso();
  const daysTo = Math.round((parseLocalDate(g.date) - parseLocalDate(todayIso)) / (24 * 3600 * 1000));
  const cleanSpecs = (g.specs && !/^(⏳|Erreur)/i.test(g.specs)) ? g.specs.replace(/\n+/g, ' ').trim() : '';
  const mathEstimate = computeObjectiveFeasibilityEstimate(g, discInfo);

  const vma = parseFloat(state.profile?.vma) || 0;
  const effFtp = getEffectiveFtp();
  let profileLines = [];
  if (discInfo.key === 'run' || discInfo.key === 'trail') {
    profileLines.push(`- VMA actuelle : ${vma > 0 ? vma + ' km/h' : 'non renseignée'}`);
    profileLines.push(`- FC Karvonen : ${hr.rhr}/${hr.mhr} bpm (Z2 : ${hr.z2Low}-${hr.z2High} bpm)`);
    profileLines.push(`- Volume CAP 42j : ${b.run.avgMinWeek} min/sem (${b.run.sessions42} séances/42j · ${b.run.isComeback ? 'reprise progressive' : 'régulier'})`);
  } else if (discInfo.key === 'bike') {
    profileLines.push(`- eFTP vélo : ${effFtp} W (base ${state.profile.ftp || '—'} W)`);
    profileLines.push(`- FC Karvonen : ${hr.rhr}/${hr.mhr} bpm (Z2 : ${hr.z2Low}-${hr.z2High} bpm)`);
    profileLines.push(`- Volume Vélo 42j : ${b.ride.avgMinWeek} min/sem (${b.ride.sessions42} séances/42j · ${b.ride.isComeback ? 'reprise progressive' : 'régulier'})`);
  } else if (discInfo.key === 'swim') {
    profileLines.push(`- CSS natation : ${state.profile.css || 'non renseignée'}/100m`);
    profileLines.push(`- Volume Natation 42j : ${b.swim.avgMinWeek} min/sem (${b.swim.sessions42} séances/42j · ${b.swim.isComeback ? 'reprise progressive' : 'régulier'})`);
  } else {
    profileLines.push(`- VMA : ${vma > 0 ? vma + ' km/h' : '—'} | eFTP vélo : ${effFtp} W | CSS : ${state.profile.css || '—'}/100m`);
    profileLines.push(`- FC Karvonen : ${hr.rhr}/${hr.mhr} bpm (Z2 : ${hr.z2Low}-${hr.z2High} bpm)`);
    profileLines.push(`- Volumes 42j : Nat ${b.swim.avgMinWeek}'/sem (${b.swim.isComeback?'Reprise':'Actif'}), Vélo ${b.ride.avgMinWeek}'/sem (${b.ride.isComeback?'Reprise':'Actif'}), CAP ${b.run.avgMinWeek}'/sem (${b.run.isComeback?'Reprise':'Actif'})`);
  }
  profileLines.push(`- Charge globale : CTL ${state.metrics.ctl ?? '—'} | ATL ${state.metrics.atl ?? '—'} | TSB ${state.metrics.tsb ?? '—'}`);

  const prompt = `Tu es un ${discInfo.role}, pragmatique, honnête et précis.

Évalue la faisabilité de cet objectif avec un ton direct et réaliste :
Objectif : "${g.name}" (${g.date}, ${daysTo >= 0 ? 'J-' + daysTo : 'passé'}, priorité ${g.prio}${g.targetTime ? `, objectif de temps : ${g.targetTime}` : ', aucun objectif de temps saisi'}).
${cleanSpecs ? `Infos parcours enregistrées (si non confirmé, n'invente rien de plus) : ${cleanSpecs}` : ''}

${mathEstimate ? `CALCULS EXACTS (ne les contredis PAS, appuie-toi dessus) :\n${mathEstimate}\n` : ''}
DONNÉES ATHLÈTE (uniquement les métriques utiles pour ${discInfo.label}) :
${profileLines.join('\n')}

RÈGLES STRICTES :
1. Reste 100 % dans la discipline "${discInfo.label}". N'emploie AUCUN terme hors-sujet (ni CSS/natation, ni FTP/vélo, ni briques, ni GOWOD si ce n'est pas pertinent).
2. Ne recalcule pas de travers et n'invente aucun chiffre ou dénivelé non fourni ci-dessus.
3. Si l'échéance est très proche ou le volume 42j très faible, dis-le franchement.

Format exact (3 points courts, 4–5 lignes max) :
- **Verdict** : Réaliste / Ambitieux mais jouable / À ajuster (cohérent avec le calcul exact ci-dessus)
- **Allure / cible** : reprends précisément la cible et la fourchette réaliste en ${discInfo.label}
- **Priorité d'ici J-0** : le levier concret n°1 pour optimiser le résultat (ou l'ajustement recommandé)`;

  const result = await fetchGeminiWithRetry(
    state.profile.geminiKey,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 600 }
    },
    null,
    30000,
    true
  );
  const errCode = result.status || result.res?.status;
  if (!result.ok) {
    g.feasibility = errCode ? `Erreur IA (${errCode}) : ${result.data?.error?.message || 'Vérifie tes clés API.'}` : `Erreur réseau lors de l'évaluation : ${result.error?.message || 'Indisponible'}`;
  } else {
    g.feasibility = result.data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim() || "Aucune évaluation retournée.";
  }
  saveState(); renderPlan();
  showToast(`🎯 Faisabilité de "${g.name}" évaluée !`);
}

/* --- Coach IA chat, proxy & fetchGeminiWithRetry --- */
// ================= COACH IA =================
function buildTodayNutritionContext() {
  const iso = getTodayIso();
  const meals = getMealsForDate(iso);
  let kcal = 0, p = 0, c = 0, f = 0;
  meals.forEach(m => { kcal += Number(m.kcal)||0; p += Number(m.p)||0; c += Number(m.c)||0; f += Number(m.f)||0; });
  const t = computeNutritionTargets(iso);
  const bal = kcal - t.out;
  const listTxt = meals.length
    ? meals.map(m => `${m.type}: ${m.text} (${Math.round(m.kcal||0)}kcal, P${Math.round(m.p||0)}/G${Math.round(m.c||0)}/L${Math.round(m.f||0)})`).join(' ; ')
    : 'aucun repas saisi';
  return `Nutrition du jour (${iso}, mode ${t.modeLabel}) : ${Math.round(kcal)}/${t.targetKcal} kcal cible (dépense ${t.out}, balance ${bal>=0?'+':''}${Math.round(bal)}, sport ${t.sportK}) | Macros : P ${Math.round(p)}/${t.protT}g (reste ${Math.max(0,t.protT-Math.round(p))}g), G ${Math.round(c)}/${t.carbT}g (reste ${Math.max(0,t.carbT-Math.round(c))}g), L ${Math.round(f)}/${t.fatT}g (reste ${Math.max(0,t.fatT-Math.round(f))}g) | Repas : [${listTxt}]`;
}

function buildCoachContext() {
  const week = buildWeekPlan(state.activeWeek); const pol = calcPolarization(week); const meso = getMesocycleWeekInfo(state.activeWeek); const b = computeDisciplineBaseline();
  const goalsTxt = getGoalsWithCountdown()
    .map(g => `[${g.prio}] ${g.name}${g.targetTime ? ' (objectif ' + g.targetTime + ')' : ''} (${g.date}, ${g.daysTo >= 0 ? 'J-' + g.daysTo : 'passé'})${g.specs ? ' | Spécificités: ' + g.specs.replace(/\n+/g, ' ') : ''}`)
    .join(' ; ');
  const hr = getHrZones();
  const noteTxt = state.profile.coachNote ? ` | Consignes permanentes athlète : ${state.profile.coachNote}` : '';
  const todayIso = getTodayIso();
  const todaySlot = getWeekDayLabelFromIso(todayIso);
  const recentTxt = buildRecentActivitiesSummary(7);
  const active10kCtx = getActive10kGoal(state.activeWeek);
  const tenKTxt = active10kCtx ? ` | Bloc Spé ${active10kCtx.label} ACTIF : ${active10kCtx.goal.name} dans ${active10kCtx.relDays}j (S-${active10kCtx.weeksOut}), ${active10kCtx.paceTag} cible ${active10kCtx.paceStr}` : '';
  const availTxt = (Array.isArray(state.profile.weeklyAvail) && state.profile.weeklyAvail.length === 7)
    ? state.profile.weeklyAvail.map((d, i) => {
        const parts = [];
        if (Number(d.run) === -1) parts.push(`CAP=INDISPO`);
        else if (d.run > 0) parts.push(`CAP≤${d.run}'`);
        if (Number(d.ride) === -1) parts.push(`Vélo=INDISPO`);
        else if (d.ride > 0) parts.push(`Vélo≤${d.ride}'`);
        if (Number(d.swim) === -1) parts.push(`Nat=INDISPO`);
        else if (d.swim > 0) parts.push(`Nat≤${d.swim}'`);
        return parts.length ? `${DAY_NAMES[i].slice(0,3)}:${parts.join('/')}` : null;
      }).filter(Boolean).join(', ')
    : '';
  const availLine = availTxt ? ` | Dispos max Profil : [${availTxt}]` : '';
  return `Date du jour : ${todaySlot} (${todayIso}) | Début du plan (S1 Lundi) : ${state.planStartMonday || getMondayIso(new Date())} | Bloc:${meso.label} | Cible Z2/Échauff/Récup:FC ${hr.z2Low}-${hr.z2High}bpm (Karvonen ${hr.rhr}/${hr.mhr}, priorité FC hors blocs d'intensité) | Objectifs:[${goalsTxt || 'aucun'}] | Reprise:[Swim:${b.swim.isComeback},Ride:${b.ride.isComeback}(FTP eff ${getEffectiveFtp()}W),Run:${b.run.isComeback}] | CTL:${state.metrics.ctl ?? '—'} | ATL:${state.metrics.atl ?? '—'} | TSB:${state.metrics.tsb ?? '—'} | 80/20:${pol.lowPct}%/${pol.highPct}% (${formatDur(pol.totalMin)}) | Dernières activités Intervals : [${recentTxt}]${tenKTxt}${noteTxt}${availLine}`;
}
function runWeeklyCheckin() { quickAsk(`Fais le bilan hebdomadaire (Semaine ${state.activeWeek}) en respectant la progressivité par discipline et le bloc 3:1.`); }
function copyCoachContext() {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(buildCoachContext()).then(() => showToast("Bilan copié !")).catch(() => showToast("Impossible de copier automatiquement"));
  } else {
    showToast("Presse-papiers indisponible");
  }
}
function quickAsk(q) { document.getElementById('chatInput').value = q; sendChat(); }
const pendingCoachActions = [];
let chatHistory = [];

function clearCoachChat() {
  chatHistory = [];
  const box = document.getElementById('chatBox');
  if (box) {
    box.innerHTML = `<div class="msg ai">Fil réinitialisé ! Pose ta nouvelle question au coach.</div>`;
  }
  showToast("🗑️ Conversation effacée");
}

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
    const override = {};
    if (act.name) override.name = act.name;
    if (act.sport) override.sport = act.sport;
    if (act.desc) override.desc = act.desc;
    if (typeof act.dur === 'number' && act.dur > 0) override.dur = Math.round(act.dur);
    if (typeof act.tss === 'number' && act.tss >= 0) override.tss = Math.round(act.tss);
    if (typeof act.zLow === 'number' && act.zLow >= 0) override.zLow = Math.round(act.zLow);
    if (typeof act.zHigh === 'number' && act.zHigh >= 0) override.zHigh = Math.round(act.zHigh);
    if (act.disc) override.disc = act.disc;
    state.customOverrides[ovKey] = { ...(state.customOverrides[ovKey] || {}), ...override };
    touched.push(`S${wk} ${DAY_NAMES[dayIdx]}`);
  });
  saveState();
  renderAll();
  const btn = document.getElementById(`apply-act-${actionId}`);
  if (btn) { btn.textContent = `✅ ${touched.length} modification(s) appliquée(s)`; btn.disabled = true; }
  showToast(`✅ Plan ajusté : ${touched.join(', ')}`);
}

const AI_PROXY_URL = `${DEFAULT_SB_URL}/functions/v1/super-action`;

async function fetchGeminiWithRetry(apiKey, bodyObj, onStatus, timeoutMs = 30000, allowGroq = true) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  // Si l'utilisateur n'a pas saisi sa propre clé API, on passe par le relais Supabase ai-proxy
  if (!apiKey) {
    try {
      const res = await fetch(AI_PROXY_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': DEFAULT_SB_KEY
        },
        signal: controller.signal,
        body: JSON.stringify({ bodyObj, allowGroq })
      });
      const rawText = await res.text();
      const out = safeParseJson(rawText, null);
      if (!out) return { ok: false, res, error: new Error(`Réponse IA invalide (HTTP ${res.status})`) };
      if (out.ok) return { ok: true, res, data: out.data, model: out.model };
      if (out?.data?.error?.message && /llama-3\.3-70b-versatile/i.test(out.data.error.message)) {
        out.data.error.message += " — Le relais Supabase 'super-action' utilise encore un ancien modèle Groq retiré. Mets-y à jour le modèle vers 'openai/gpt-oss-120b'.";
      }
      return { ok: false, res, status: out.status || res.status, data: out.data, error: out.error };
    } catch (e) {
      return { ok: false, aborted: e.name === 'AbortError', error: e };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // Sinon, appel direct avec la clé perso de l'utilisateur
  const models = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash-lite'];
  let lastErr = null, lastRes = null, lastData = null;

  for (let mIdx = 0; mIdx < models.length; mIdx++) {
    const model = models[mIdx];
    const maxAttempts = (mIdx === 0) ? 2 : 1;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      if (attempt > 1) {
        await new Promise(r => setTimeout(r, 1500));
      }
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify(bodyObj)
        });
        const data = safeParseJson(await res.text(), {});
        lastRes = res;
        lastData = data;
        if (res.ok && !data.error) {
          clearTimeout(timeoutId);
          return { ok: true, res, data, model };
        }
        if (res.status !== 503 && res.status !== 429) {
          break;
        }
      } catch (e) {
        lastErr = e;
        if (e.name === 'AbortError' && !allowGroq) {
          clearTimeout(timeoutId);
          return { ok: false, aborted: true, error: e, model };
        }
      }
    }
  }

  // Fallback Groq direct si l'utilisateur a saisi sa propre clé Groq
  const hasImage = (bodyObj?.contents?.[0]?.parts || []).some(p => p.inline_data);
  const groqKey = state?.profile?.groqKey || '';
  if (allowGroq && groqKey && !hasImage) {
    const promptText = (bodyObj?.contents?.[0]?.parts || []).map(p => p.text || '').join('\n').trim();
    const groqModels = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'];
    for (const groqModel of groqModels) {
      try {
        const estPromptTokens = Math.ceil(promptText.length / 3.2);
        const reqMaxTokens = Number(bodyObj?.generationConfig?.maxOutputTokens) || 2500;
        const safeGroqTokens = Math.max(1000, Math.min(reqMaxTokens, 7200 - estPromptTokens));
        const gRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${groqKey}`,
            'Content-Type': 'application/json'
          },
          signal: controller.signal,
          body: JSON.stringify({
            model: groqModel,
            messages: [
              { role: 'system', content: 'Tu es un coach expert triathlon francophone. Tu réponds EXCLUSIVEMENT en français dans tous les champs JSON, sans aucun mot anglais.' },
              { role: 'user', content: promptText }
            ],
            temperature: bodyObj?.generationConfig?.temperature ?? 0.3,
            max_tokens: safeGroqTokens
          })
        });
        const gData = safeParseJson(await gRes.text(), {});
        if (gRes.ok && !gData.error) {
          const text = String(gData?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
          const gReason = gData?.choices?.[0]?.finish_reason === 'length' ? 'MAX_TOKENS' : 'STOP';
          const fakeGeminiData = { candidates: [{ content: { parts: [{ text }] }, finishReason: gReason }] };
          clearTimeout(timeoutId);
          return { ok: true, res: gRes, data: fakeGeminiData, model: `groq/${groqModel}` };
        }
        lastRes = gRes;
        lastData = gData;
        if (gRes.status !== 404 && gRes.status !== 400 && gRes.status !== 429 && gRes.status !== 503) {
          break;
        }
      } catch (e) {
        lastErr = e;
        if (e.name === 'AbortError') {
          clearTimeout(timeoutId);
          return { ok: false, aborted: true, error: e, model: `groq/${groqModel}` };
        }
      }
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

  const userMsg = document.createElement('div');
  userMsg.className = 'msg user';
  userMsg.textContent = q;
  box.appendChild(userMsg);
  inp.value = '';
  box.scrollTop = box.scrollHeight;

  const aiMsg = document.createElement('div');
  aiMsg.className = 'msg ai';
  aiMsg.textContent = '⏳ Réflexion du coach...';
  box.appendChild(aiMsg);
  box.scrollTop = box.scrollHeight;

  if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = '...'; }
  inp.disabled = true;

  try {
    const weekSummary = buildWeekPlan(state.activeWeek).map((w, i) => `${i}:${w.day.slice(0,3)}=${w.name} (${w.dur}', TSS ${w.tss})`).join(' | ');
    const needsNextWeek = /semaine prochaine|sem\.\s*proch|suivante|déplacer|modifier|adapter|remplacer|inverser/i.test(q);
    const nextWkLine = needsNextWeek
      ? `\nS${state.activeWeek + 1} : ` + buildWeekPlan(state.activeWeek + 1).map((w, i) => `${i}:${w.day.slice(0,3)}=${w.name} (${w.dur}')`).join(' | ')
      : '';
    const needsNutri = /macro|nutrition|repas|d[îi]ner|déjeuner|petit[- ]déj|collation|kcal|calorie|prot[ée]|glucide|lipide|manger/i.test(q);
    const nutriLine = needsNutri ? `\n${buildTodayNutritionContext()}` : '';
    const sys = `Coach triathlon L/XXL concis et pragmatique (80/20, bloc 3:1, priorité FC en Z2).
${buildCoachContext()}${nutriLine}
S${state.activeWeek} : ${weekSummary}.${nextWkLine}
Si l'athlète demande de modifier une ou plusieurs séances, termine par :
<ACTION>[{"week":${state.activeWeek},"dayIdx":0,"sport":"CAP","disc":"run","name":"Titre","desc":"Détail","dur":30,"tss":28,"zLow":30,"zHigh":0}]</ACTION>
(dayIdx: 0=Lun..6=Dim; disc: swim|ride|run|strength). Sinon, pas de balise <ACTION>.`;

    const result = await fetchGeminiWithRetry(
      state.profile.geminiKey,
      {
        contents: [{ parts: [{ text: sys + (chatHistory.length ? "\n\nHistorique récent de la conversation :\n" + chatHistory.slice(-8).map(m => (m.role === 'user' ? 'Athlète : ' : 'Coach : ') + m.text).join('\n') : '') + "\n\nNouvelle question de l'athlète : " + q }] }],
        generationConfig: { maxOutputTokens: 2048 }
      },
      (statusMsg) => { aiMsg.textContent = statusMsg; box.scrollTop = box.scrollHeight; },
      30000
    );

    if (result.aborted) {
      aiMsg.textContent = '⚠️ Délai dépassé (30s) : la connexion avec Gemini a expiré. Réessaie.';
    } else if (!result.ok) {
      const errDetail = result.data?.error?.message || result.error?.message || result.error || JSON.stringify(result.data) || 'inconnu';
      aiMsg.textContent = `Debug IA → HTTP ${result.res?.status || 'réseau'} | ${errDetail}`;
    } else {
      const candidate = result.data?.candidates?.[0];
      let rawText = candidate?.content?.parts?.map(p => p.text || '').join('').trim() || '';
      if (!rawText) {
        aiMsg.textContent = 'Erreur Gemini (réponse vide).';
      } else {
        let actionHtml = '';
        const actMatch = rawText.match(/<ACTION>([\s\S]*?)<\/ACTION>/);
        if (actMatch) {
          rawText = rawText.replace(actMatch[0], '').trim();
          const parsed = safeParseJson(actMatch[1].trim(), null);
          if (parsed) {
            const actionId = pendingCoachActions.length;
            pendingCoachActions.push(parsed);
            const count = Array.isArray(parsed) ? parsed.length : 1;
            const label = Array.isArray(parsed)
              ? `✅ Appliquer les ${count} ajustements au plan`
              : `✅ Appliquer cette modification (${DAY_NAMES[Math.max(0, Math.min(6, Number(parsed.dayIdx) || 0))]})`;
            actionHtml = `<div style="margin-top:8px;"><button id="apply-act-${actionId}" class="btn-sm btn-green" onclick="applyCoachAction(${actionId})">${escapeHtml(label)}</button></div>`;
          }
        }
        const warnHtml = candidate?.finishReason === 'MAX_TOKENS'
          ? '<div class="muted" style="margin-top:6px;">⚠️ Réponse tronquée (limite de longueur atteinte).</div>'
          : '';
        aiMsg.innerHTML = `${formatSafeMultiline(rawText)}${warnHtml}${actionHtml}`;
        chatHistory.push({ role: 'user', text: q });
        chatHistory.push({ role: 'model', text: rawText.slice(0, 600) });
        if (chatHistory.length > 16) chatHistory = chatHistory.slice(-16);
      }
    }
  } catch (e) {
    aiMsg.textContent = 'Erreur interne lors de l’envoi au coach.';
  } finally {
    _isSendingChat = false;
    if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = 'Envoyer'; }
    inp.disabled = false;
    box.scrollTop = box.scrollHeight;
  }
}

