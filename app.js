/* TriCoach Pro - app.js (Bibliothèque, État, Calculs, UI & Initialisation) */

const WORKOUT_LIBRARY = {
  swim_easy: [
    { id: 'sw_e1', name: "Natation Technique & Aérobie Z2", format: "Éducatifs + Pull", dur: 45, zLow: 40, zHigh: 5, tss: 42, tags: ['technique','base','pull'], desc: "400m échauff., 6×50m éducatifs (rattrapé/poings fermés), 4×300m Z2 pull-buoy + resp. 3/5 temps, 200m retour au calme." },
    { id: 'sw_e2', name: "Natation Endurance Pull/Plaquettes", format: "Blocs continus Z2", dur: 50, zLow: 45, zHigh: 5, tss: 48, tags: ['endurance','force','base'], desc: "300m souple, 3×500m Z2 (1er pull, 2e pull+plaquettes, 3e nage complète souple), 200m dos/brasse." },
    { id: 'sw_e3', name: "Natation Amplitude & Glisse Z2", format: "Séries courtes", dur: 45, zLow: 40, zHigh: 5, tss: 40, tags: ['glisse','technique','ludique'], desc: "400m variés, 12×100m Z2 allure relâchée (compter les coups de bras et viser -1 coup/longueur), 300m souple." },
    { id: 'sw_e4', name: "Natation Eau Libre & Orientation", format: "Simulation tri", dur: 45, zLow: 41, zHigh: 4, tss: 43, tags: ['eau-libre','triathlon','ludique'], desc: "300m souple, 6×200m Z2 avec 4 relevés de tête par 50m (sighting) + 10 coups rapides au départ, 300m récup." },
    { id: 'sw_e5', name: "Natation 4 Nages & Relâchement", format: "Varié aérobie", dur: 45, zLow: 45, zHigh: 0, tss: 38, tags: ['4-nages','ludique','récup'], desc: "300m crawl, 4×200m (50 dos / 50 brasse / 50 crawl / 50 éducatif), 6×100m crawl respiration bilatérale, 200m souple." },
    { id: 'sw_e6', name: "Natation Hypoxique Douce Z2", format: "Contrôle respiratoire", dur: 45, zLow: 42, zHigh: 3, tss: 41, tags: ['respiration','base','technique'], desc: "400m échauff., 8×150m Z2 en alternant respiration 3 / 5 / 7 temps tous les 50m (r=20s), 200m calme." },
    { id: 'sw_e7', name: "Natation Negative Split Facile", format: "Progressif doux", dur: 50, zLow: 44, zHigh: 6, tss: 47, tags: ['pacing','ludique','build'], desc: "400m échauff., 3×600m (400m très souple Z1-Z2 + 200m allure L fluide), 200m dos/crawl." },
    { id: 'sw_e8', name: "Natation Récup Active & Mobilité", format: "Régénération", dur: 35, zLow: 35, zHigh: 0, tss: 28, tags: ['récup','deload','facile'], desc: "200m souple, 8×50m palmes jambes souples + éducatifs glisse, 4×100m crawl très fluide, 100m dos." }
  ],
  swim_quality: [
    { id: 'sw_q1', name: "Natation Seuil CSS (Pyramide)", format: "Pyramide Z4", dur: 50, zLow: 36, zHigh: 14, tss: 62, tags: ['seuil','css','ludique'], desc: "400m échauff., pyramide CSS : 100 / 200 / 300 / 400 / 300 / 200 / 100m (r=20s), 200m souple." },
    { id: 'sw_q2', name: "Natation Seuil Dégressif", format: "Séries dégressives Z4", dur: 50, zLow: 35, zHigh: 15, tss: 65, tags: ['seuil','css','build'], desc: "400m échauff., 400m / 300m / 200m / 100m (×2) à 100–103 % CSS (r=25s), 200m souple." },
    { id: 'sw_q3', name: "Natation Broken 400m (CSS)", format: "Fractionné court", dur: 50, zLow: 34, zHigh: 16, tss: 64, tags: ['css','pacing','ludique'], desc: "400m échauff., 3×(4×100m à 100 % CSS avec 10s récup, r=1'30 entre séries), noter temps cumulé, 200m souple." },
    { id: 'sw_q4', name: "Natation 100m Départ Fixe", format: "Rythme régulier", dur: 50, zLow: 35, zHigh: 15, tss: 63, tags: ['css','régularité','build'], desc: "400m échauff., 12×100m départ fixe (CSS + 15s), écart max 2s entre le 1er et le 12e, 200m calme." },
    { id: 'sw_q5', name: "Natation Départ Mass-Start & Vitesse", format: "Triathlon spécifique", dur: 45, zLow: 35, zHigh: 10, tss: 56, tags: ['triathlon','vitesse','ludique'], desc: "400m échauff., 6×(50m départ rapide 15m + 150m allure course), r=30s, 4×25m sprint, 200m souple." },
    { id: 'sw_q6', name: "Natation Alternance Allure IM / CSS", format: "Seuil mixte", dur: 55, zLow: 37, zHigh: 18, tss: 68, tags: ['longue-distance','peak','build'], desc: "400m échauff., 3×(300m allure L/XXL + 100m à 102 % CSS sans pause, r=40s), 200m souple." },
    { id: 'sw_q7', name: "Natation Ladder Progressif", format: "Montant Z3→Z5", dur: 50, zLow: 34, zHigh: 16, tss: 64, tags: ['progressif','ludique','peak'], desc: "400m échauff., 50 / 100 / 150 / 200 / 250 / 300m chaque bloc fini plus vite que le précédent (r=20s), 200m calme." },
    { id: 'sw_q8', name: "Natation Test CSS 400m / 200m", format: "Calibration CSS", dur: 45, zLow: 35, zHigh: 10, tss: 58, tags: ['test','calibration','css'], desc: "400m échauff. + 4×50m éducatifs, 400m chrono max contrôlé, 5' souple, 200m chrono max, 200m calme." }
  ],
  bike_easy: [
    { id: 'bk_e1', name: "Vélo Endurance Cadence Libre", format: "Continu Z2", dur: 60, zLow: 60, zHigh: 0, tss: 48, tags: ['base','endurance'], desc: "60 min strictement en Z2 (58–70 % FTP). Cadence souple 85–95 rpm.", ergSteps: [{t:'warmup', d:600, pLow:0.45, pHigh:0.58}, {t:'steady', d:2400, p:0.65}, {t:'cooldown', d:600, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_e2', name: "Vélo Force Douce Z2", format: "Cadence basse Z2", dur: 60, zLow: 60, zHigh: 0, tss: 50, tags: ['force','base','vallonné'], desc: "15' Z1/Z2, 4×6' à 65–70 rpm (toujours en Z2, 68–72 % FTP) r=4' vélocité, retour au calme.", ergSteps: [{t:'warmup', d:900, pLow:0.48, pHigh:0.62}, {t:'interval', r:4, onD:360, onP:0.70, offD:240, offP:0.55}, {t:'cooldown', d:300, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_e3', name: "Vélo Vélocité Z2", format: "Cadence haute Z2", dur: 55, zLow: 55, zHigh: 0, tss: 45, tags: ['cadence','ludique','base'], desc: "12' échauff., 5×4' à 95–102 rpm en Z2 facile r=3' cadence libre, retour au calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.62}, {t:'interval', r:5, onD:240, onP:0.65, offD:180, offP:0.55}, {t:'cooldown', d:480, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_e4', name: "Vélo Endurance + Micro-Éclairs", format: "Z2 + Neuromusculaire", dur: 60, zLow: 58, zHigh: 2, tss: 50, tags: ['ludique','cadence','build'], desc: "45' Z2 entrecoupés de 6×10s haute cadence (110 rpm) sans forcer (r=3' Z2), 15' calme.", ergSteps: [{t:'warmup', d:600, pLow:0.45, pHigh:0.58}, {t:'interval', r:6, onD:10, onP:1.05, offD:170, offP:0.63}, {t:'steady', d:1320, p:0.64}, {t:'cooldown', d:600, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_e5', name: "Vélo Position Aéro / TT Z2", format: "Spécifique prolongateurs", dur: 60, zLow: 60, zHigh: 0, tss: 49, tags: ['aéro','triathlon','build'], desc: "12' échauff., 4×8' sur prolongateurs en Z2 stable (64–68 % FTP, r=3' relevé), retour au calme.", ergSteps: [{t:'warmup', d:720, pLow:0.46, pHigh:0.60}, {t:'interval', r:4, onD:480, onP:0.66, offD:180, offP:0.58}, {t:'cooldown', d:240, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_e6', name: "Vélo Unijambiste & Fluidité", format: "Éducatifs pédalage", dur: 50, zLow: 50, zHigh: 0, tss: 38, tags: ['technique','ludique','récup'], desc: "10' échauff., 4×(30s jambe G / 30s jambe D / 2' normal souple en Z2), 20' Z2 fluide, 8' calme.", ergSteps: [{t:'warmup', d:600, pLow:0.45, pHigh:0.56}, {t:'steady', d:1920, p:0.60}, {t:'cooldown', d:480, pLow:0.55, pHigh:0.44}] },
    { id: 'bk_e7', name: "Vélo Récup Active Spin", format: "Régénération Z1", dur: 40, zLow: 40, zHigh: 0, tss: 24, tags: ['récup','deload','facile'], desc: "40 min très souple Z1 (48–56 % FTP), cadence légère 90 rpm pour relancer la circulation.", ergSteps: [{t:'steady', d:2400, p:0.52}] }
  ],
  bike_quality: [
    { id: 'bk_q1', name: "Vélo Seuil (Blocs)", format: "Blocs Z4", dur: 65, zLow: 35, zHigh: 30, tss: 82, tags: ['seuil','build','peak'], desc: "15' échauff., 2×15' à 88–93 % FTP (r=6' Z1), 14' retour au calme.", ergSteps: [{t:'warmup', d:900, pLow:0.50, pHigh:0.70}, {t:'interval', r:2, onD:900, onP:0.90, offD:360, offP:0.52}, {t:'cooldown', d:480, pLow:0.60, pHigh:0.45}] },
    { id: 'bk_q2', name: "Vélo Over/Under", format: "Over/Under Z4-Z5", dur: 60, zLow: 36, zHigh: 24, tss: 84, tags: ['seuil','vo2','ludique'], desc: "15' échauff., 3×8' (2' à 92 % FTP / 1' à 105 % FTP) r=5' Z1, 10' retour au calme.", ergSteps: [{t:'warmup', d:900, pLow:0.50, pHigh:0.70}, {t:'steady', d:120, p:0.92}, {t:'steady', d:60, p:1.05}, {t:'steady', d:120, p:0.92}, {t:'steady', d:60, p:1.05}, {t:'steady', d:300, p:0.52}, {t:'steady', d:120, p:0.92}, {t:'steady', d:60, p:1.05}, {t:'steady', d:120, p:0.92}, {t:'steady', d:60, p:1.05}, {t:'cooldown', d:600, pLow:0.60, pHigh:0.45}] },
    { id: 'bk_q3', name: "Vélo Pyramide VO2", format: "Pyramide Z5", dur: 55, zLow: 39, zHigh: 16, tss: 78, tags: ['vo2','ludique','build'], desc: "15' échauff., pyramide 1'-2'-3'-4'-3'-2'-1' à 105–112 % FTP (récup = temps effort), 10' calme.", ergSteps: [{t:'warmup', d:900, pLow:0.50, pHigh:0.70}, {t:'steady', d:60, p:1.08}, {t:'steady', d:60, p:0.52}, {t:'steady', d:120, p:1.08}, {t:'steady', d:120, p:0.52}, {t:'steady', d:180, p:1.06}, {t:'steady', d:180, p:0.52}, {t:'steady', d:240, p:1.05}, {t:'steady', d:240, p:0.52}, {t:'steady', d:180, p:1.06}, {t:'steady', d:180, p:0.52}, {t:'steady', d:120, p:1.08}, {t:'steady', d:120, p:0.52}, {t:'steady', d:60, p:1.10}, {t:'cooldown', d:480, pLow:0.60, pHigh:0.45}] },
    { id: 'bk_q4', name: "Vélo Sweet Spot Progressif", format: "Sweet Spot Z3-Z4", dur: 65, zLow: 30, zHigh: 35, tss: 79, tags: ['sweet-spot','base','build'], desc: "12' échauff., 3×12' (88 / 90 / 92 % FTP, r=4' Z1), 9' retour au calme.", ergSteps: [{t:'warmup', d:720, pLow:0.50, pHigh:0.68}, {t:'steady', d:720, p:0.88}, {t:'steady', d:240, p:0.54}, {t:'steady', d:720, p:0.90}, {t:'steady', d:240, p:0.54}, {t:'steady', d:720, p:0.92}, {t:'cooldown', d:540, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_q5', name: "Vélo 30/30 VO2 Max", format: "Intermittent Z5", dur: 50, zLow: 36, zHigh: 14, tss: 74, tags: ['vo2','ludique','short'], desc: "12' échauff., 2×(10' de 30s à 115 % FTP / 30s à 50 % FTP), r=6' Z1, 12' retour au calme.", ergSteps: [{t:'warmup', d:720, pLow:0.50, pHigh:0.68}, {t:'interval', r:10, onD:30, onP:1.15, offD:30, offP:0.50}, {t:'steady', d:360, p:0.52}, {t:'interval', r:10, onD:30, onP:1.15, offD:30, offP:0.50}, {t:'cooldown', d:720, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_q6', name: "Vélo Escalier Tempo → Seuil", format: "Progressif Z3-Z4", dur: 60, zLow: 28, zHigh: 32, tss: 76, tags: ['ludique','pacing','build'], desc: "12' échauff., 2×(6' à 80 % / 6' à 88 % / 4' à 96 % FTP, r=5' Z1), 11' retour au calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.66}, {t:'steady', d:360, p:0.80}, {t:'steady', d:360, p:0.88}, {t:'steady', d:240, p:0.96}, {t:'steady', d:300, p:0.52}, {t:'steady', d:360, p:0.80}, {t:'steady', d:360, p:0.88}, {t:'steady', d:240, p:0.96}, {t:'cooldown', d:660, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_q7', name: "Vélo Force en Côte (60 rpm)", format: "Torque Z3-Z4", dur: 60, zLow: 36, zHigh: 24, tss: 77, tags: ['force','vallonné','build'], desc: "15' échauff., 4×6' à 86 % FTP en basse cadence (60–68 rpm, r=4' vélocité 95 rpm), 9' calme.", ergSteps: [{t:'warmup', d:900, pLow:0.48, pHigh:0.66}, {t:'interval', r:4, onD:360, onP:0.86, offD:240, offP:0.54}, {t:'cooldown', d:540, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_q8', name: "Vélo Micro-Bursts Critérium", format: "Ludique Z3/Z6", dur: 55, zLow: 35, zHigh: 20, tss: 78, tags: ['ludique','fun','relance'], desc: "12' échauff., 3×(9' en Z3 82 % avec 15s à 125 % FTP toutes les 90s), r=4' Z1, 4' calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.66}, {t:'interval', r:6, onD:15, onP:1.25, offD:75, offP:0.80}, {t:'steady', d:240, p:0.52}, {t:'interval', r:6, onD:15, onP:1.25, offD:75, offP:0.80}, {t:'steady', d:240, p:0.52}, {t:'interval', r:6, onD:15, onP:1.25, offD:75, offP:0.80}, {t:'cooldown', d:240, pLow:0.58, pHigh:0.45}] }
  ],
  bike_force: [
    { id: 'bk_f1', name: "HT Force Pure · 5×5' (55 rpm)", format: "Torque Z3-Z4", dur: 58, zLow: 33, zHigh: 25, tss: 72, tags: ['force','ht','base','vallonné'], desc: "12' échauff., 5×5' à 80–85 % FTP en basse cadence 50–58 rpm (bassin stable, r=3' vélocité 95 rpm), 9' calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.65}, {t:'interval', r:5, onD:300, onP:0.83, offD:180, offP:0.55}, {t:'cooldown', d:540, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_f2', name: "HT Force-Seuil · 3×8' (60 rpm)", format: "Puissance côte Z4", dur: 60, zLow: 36, zHigh: 24, tss: 78, tags: ['force','seuil','ht','build'], desc: "14' échauff., 3×8' à 88–92 % FTP à 58–62 rpm (tirer/pousser rond, r=4' souple 95 rpm), 10' calme.", ergSteps: [{t:'warmup', d:840, pLow:0.48, pHigh:0.66}, {t:'interval', r:3, onD:480, onP:0.90, offD:240, offP:0.54}, {t:'cooldown', d:600, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_f3', name: "HT Big Gear Tempo · 2×15'", format: "Force endurance Z3", dur: 60, zLow: 30, zHigh: 30, tss: 71, tags: ['force','tempo','ht','base'], desc: "12' échauff., 2×15' à 78–82 % FTP à 60–65 rpm (r=5' cadence libre 90–95 rpm), 13' calme.", ergSteps: [{t:'warmup', d:720, pLow:0.46, pHigh:0.62}, {t:'interval', r:2, onD:900, onP:0.80, offD:300, offP:0.55}, {t:'cooldown', d:780, pLow:0.56, pHigh:0.44}] },
    { id: 'bk_f4', name: "HT Contraste Force / Vélocité", format: "Alternance rpm", dur: 55, zLow: 35, zHigh: 20, tss: 68, tags: ['force','cadence','ludique','ht'], desc: "12' échauff., 4×(3' force 85 % @55 rpm + 2' vélocité 82 % @102 rpm, r=3' Z1), 11' calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.64}, {t:'steady', d:180, p:0.85}, {t:'steady', d:120, p:0.82}, {t:'steady', d:180, p:0.52}, {t:'steady', d:180, p:0.85}, {t:'steady', d:120, p:0.82}, {t:'steady', d:180, p:0.52}, {t:'steady', d:180, p:0.85}, {t:'steady', d:120, p:0.82}, {t:'steady', d:180, p:0.52}, {t:'steady', d:180, p:0.85}, {t:'steady', d:120, p:0.82}, {t:'cooldown', d:660, pLow:0.56, pHigh:0.44}] },
    { id: 'bk_f5', name: "HT Escalade Col Simulé", format: "Force progressive", dur: 62, zLow: 34, zHigh: 28, tss: 79, tags: ['force','vallonné','ht','build'], desc: "12' échauff., 2×14' simulation col (6' @82 % / 5' @88 % / 3' @94 % à 58–65 rpm, r=5' descente Z1), 17' calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.64}, {t:'steady', d:360, p:0.82}, {t:'steady', d:300, p:0.88}, {t:'steady', d:180, p:0.94}, {t:'steady', d:300, p:0.52}, {t:'steady', d:360, p:0.82}, {t:'steady', d:300, p:0.88}, {t:'steady', d:180, p:0.94}, {t:'cooldown', d:1020, pLow:0.58, pHigh:0.44}] },
    { id: 'bk_f6', name: "Vélo Force Aéro Prolongateurs", format: "Torque position TT", dur: 56, zLow: 38, zHigh: 18, tss: 68, tags: ['force','aéro','triathlon','build'], desc: "12' échauff., 3×6' sur prolongateurs à 82–85 % FTP et 62–68 rpm (r=4' relevé Z2 bas), 14' calme.", ergSteps: [{t:'warmup', d:720, pLow:0.46, pHigh:0.62}, {t:'interval', r:3, onD:360, onP:0.84, offD:240, offP:0.58}, {t:'cooldown', d:840, pLow:0.56, pHigh:0.44}] }
  ],
  bike_cadence: [
    { id: 'bk_c1', name: "HT Spins Rapides (105–115 rpm)", format: "Vélocité Z2", dur: 48, zLow: 46, zHigh: 2, tss: 44, tags: ['cadence','ht','base','ludique'], desc: "10' échauff., 8×1' à 105–115 rpm sans rebondir sur la selle (65–72 % FTP, r=2' @88 rpm), 14' Z2 fluide.", ergSteps: [{t:'warmup', d:600, pLow:0.46, pHigh:0.60}, {t:'interval', r:8, onD:60, onP:0.70, offD:120, offP:0.58}, {t:'cooldown', d:840, pLow:0.56, pHigh:0.44}] },
    { id: 'bk_c2', name: "HT Pyramide Cadence 70→110 rpm", format: "Coordination", dur: 52, zLow: 52, zHigh: 0, tss: 45, tags: ['cadence','ht','ludique','technique'], desc: "10' échauff., 2×14' en Z2 stable (65 % FTP) : 2' @70 / 2' @80 / 2' @90 / 2' @100 / 2' @110 / 4' @90 rpm, r=4' Z1.", ergSteps: [{t:'warmup', d:600, pLow:0.45, pHigh:0.58}, {t:'steady', d:840, p:0.65}, {t:'steady', d:240, p:0.52}, {t:'steady', d:840, p:0.65}, {t:'cooldown', d:600, pLow:0.55, pHigh:0.44}] },
    { id: 'bk_c3', name: "HT Pédalage Unijambiste & Spin", format: "Efficacité HT", dur: 46, zLow: 46, zHigh: 0, tss: 36, tags: ['cadence','technique','ht','récup'], desc: "10' échauff., 4×(45s jambe G / 45s jambe D / 2' @100 rpm souple), 12' Z2 rond @92 rpm, 6' calme.", ergSteps: [{t:'warmup', d:600, pLow:0.44, pHigh:0.56}, {t:'steady', d:1800, p:0.60}, {t:'cooldown', d:360, pLow:0.54, pHigh:0.42}] },
    { id: 'bk_c4', name: "HT Haute Cadence Tempo (100 rpm)", format: "Cardio + vélocité", dur: 55, zLow: 35, zHigh: 20, tss: 66, tags: ['cadence','tempo','ht','build'], desc: "12' échauff., 4×5' à 78–82 % FTP et 98–104 rpm (r=3' Z1 @85 rpm), 11' retour au calme.", ergSteps: [{t:'warmup', d:720, pLow:0.46, pHigh:0.62}, {t:'interval', r:4, onD:300, onP:0.80, offD:180, offP:0.55}, {t:'cooldown', d:660, pLow:0.56, pHigh:0.44}] },
    { id: 'bk_c5', name: "HT Micro-Spin-Ups Neuromusculaires", format: "Éveil de cadence", dur: 50, zLow: 47, zHigh: 3, tss: 46, tags: ['cadence','ludique','ht','base'], desc: "12' Z2, 10×15s montée progressive jusqu'à 115–120 rpm fluide (r=1'45 Z2), 18' Z2 souple.", ergSteps: [{t:'warmup', d:720, pLow:0.45, pHigh:0.58}, {t:'interval', r:10, onD:15, onP:0.95, offD:105, offP:0.62}, {t:'cooldown', d:1080, pLow:0.56, pHigh:0.44}] }
  ],
  bike_sweetspot: [
    { id: 'bk_ss1', name: "HT Sweet Spot Classique · 3×15'", format: "Sweet Spot 88–92 %", dur: 70, zLow: 25, zHigh: 45, tss: 88, tags: ['sweet-spot','ht','build','base'], desc: "10' échauff., 3×15' à 89–92 % FTP (cadence 85–92 rpm, r=4' Z1), 7' calme.", ergSteps: [{t:'warmup', d:600, pLow:0.48, pHigh:0.66}, {t:'interval', r:3, onD:900, onP:0.90, offD:240, offP:0.52}, {t:'cooldown', d:420, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_ss2', name: "HT Sweet Spot Long · 2×20'", format: "Endurance de puissance", dur: 65, zLow: 25, zHigh: 40, tss: 84, tags: ['sweet-spot','ht','build','longue-distance'], desc: "12' échauff., 2×20' à 88–90 % FTP régulier (r=5' Z1), 8' retour au calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.66}, {t:'interval', r:2, onD:1200, onP:0.89, offD:300, offP:0.52}, {t:'cooldown', d:480, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_ss3', name: "HT Sweet Spot + Bursts · 4×10'", format: "Sweet Spot ludique", dur: 62, zLow: 22, zHigh: 40, tss: 83, tags: ['sweet-spot','ludique','ht','build'], desc: "10' échauff., 4×10' à 88 % FTP avec 15s à 115 % FTP toutes les 2'30 (r=3' Z1), 10' calme.", ergSteps: [{t:'warmup', d:600, pLow:0.48, pHigh:0.66}, {t:'interval', r:4, onD:15, onP:1.15, offD:135, offP:0.88}, {t:'steady', d:180, p:0.52}, {t:'interval', r:4, onD:15, onP:1.15, offD:135, offP:0.88}, {t:'steady', d:180, p:0.52}, {t:'interval', r:4, onD:15, onP:1.15, offD:135, offP:0.88}, {t:'steady', d:180, p:0.52}, {t:'interval', r:4, onD:15, onP:1.15, offD:135, offP:0.88}, {t:'cooldown', d:600, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_ss4', name: "HT Sweet Spot Aéro TT · 3×12'", format: "Spécifique triathlon", dur: 60, zLow: 24, zHigh: 36, tss: 78, tags: ['sweet-spot','aéro','triathlon','peak'], desc: "10' échauff., 3×12' sur prolongateurs à 88–90 % FTP (hydratation sans bouger le buste, r=4' relevé), 6' calme.", ergSteps: [{t:'warmup', d:600, pLow:0.48, pHigh:0.66}, {t:'interval', r:3, onD:720, onP:0.89, offD:240, offP:0.54}, {t:'cooldown', d:360, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_ss5', name: "HT Sweet Spot Dégressif 20'-15'-10'", format: "Progressif en intensité", dur: 65, zLow: 20, zHigh: 45, tss: 88, tags: ['sweet-spot','ludique','pacing','build'], desc: "10' échauff., 20' @87 % (r=3' Z1), 15' @90 % (r=3' Z1), 10' @93 % FTP, 4' calme.", ergSteps: [{t:'warmup', d:600, pLow:0.48, pHigh:0.66}, {t:'steady', d:1200, p:0.87}, {t:'steady', d:180, p:0.52}, {t:'steady', d:900, p:0.90}, {t:'steady', d:180, p:0.52}, {t:'steady', d:600, p:0.93}, {t:'cooldown', d:240, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_ss6', name: "HT Sweet Spot Express · 4×8'", format: "Efficace 55 min", dur: 55, zLow: 23, zHigh: 32, tss: 72, tags: ['sweet-spot','ht','short','base'], desc: "10' échauff., 4×8' à 90 % FTP (r=2'30 Z1), 5'30 retour au calme.", ergSteps: [{t:'warmup', d:600, pLow:0.48, pHigh:0.66}, {t:'interval', r:4, onD:480, onP:0.90, offD:150, offP:0.52}, {t:'cooldown', d:330, pLow:0.58, pHigh:0.45}] }
  ],
  bike_threshold: [
    { id: 'bk_s1', name: "HT Seuil FTP · 3×10'", format: "Seuil 96–100 % FTP", dur: 62, zLow: 32, zHigh: 30, tss: 84, tags: ['seuil','ht','build','peak'], desc: "14' échauff., 3×10' à 96–100 % FTP (r=4'30 Z1, respiration rythmée), 9' calme.", ergSteps: [{t:'warmup', d:840, pLow:0.50, pHigh:0.70}, {t:'interval', r:3, onD:600, onP:0.98, offD:270, offP:0.50}, {t:'cooldown', d:540, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_s2', name: "HT Seuil Bas · 2×16'", format: "Solidité FTP", dur: 60, zLow: 28, zHigh: 32, tss: 82, tags: ['seuil','ht','build','longue-distance'], desc: "12' échauff., 2×16' à 94–97 % FTP (r=5' Z1), 11' retour au calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.68}, {t:'interval', r:2, onD:960, onP:0.95, offD:300, offP:0.52}, {t:'cooldown', d:660, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_s3', name: "HT Seuil Continu · 1×20'", format: "Test / Consolidation FTP", dur: 50, zLow: 30, zHigh: 20, tss: 70, tags: ['seuil','test','ht','peak'], desc: "15' échauff. + 2×1' à 105 % FTP, 20 min régulières à 96–100 % FTP (cadence 88–92 rpm), 11' calme.", ergSteps: [{t:'warmup', d:900, pLow:0.48, pHigh:0.68}, {t:'steady', d:1200, p:0.98}, {t:'cooldown', d:660, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_s4', name: "HT Over/Under Seuil (3'/1')", format: "Clairance lactique", dur: 60, zLow: 28, zHigh: 32, tss: 85, tags: ['seuil','vo2','ht','ludique'], desc: "12' échauff., 2×16' (4 cycles de 3' @91 % / 1' @105 % FTP), r=5' Z1, 11' calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.68}, {t:'interval', r:4, onD:60, onP:1.05, offD:180, offP:0.91}, {t:'steady', d:300, p:0.50}, {t:'interval', r:4, onD:60, onP:1.05, offD:180, offP:0.91}, {t:'cooldown', d:660, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_s5', name: "HT Escalier Seuil 4'-6'-8'-4'", format: "Pyramide FTP", dur: 58, zLow: 36, zHigh: 22, tss: 77, tags: ['seuil','ludique','ht','build'], desc: "14' échauff., 4' @100 % - 6' @97 % - 8' @95 % - 4' @102 % FTP (r=3' Z1), 13' calme.", ergSteps: [{t:'warmup', d:840, pLow:0.48, pHigh:0.68}, {t:'steady', d:240, p:1.00}, {t:'steady', d:180, p:0.50}, {t:'steady', d:360, p:0.97}, {t:'steady', d:180, p:0.50}, {t:'steady', d:480, p:0.95}, {t:'steady', d:180, p:0.50}, {t:'steady', d:240, p:1.02}, {t:'cooldown', d:780, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_s6', name: "HT Double Bloc Seuil 12' + 8'", format: "Spécifique chrono", dur: 52, zLow: 32, zHigh: 20, tss: 71, tags: ['seuil','ht','peak','short'], desc: "14' échauff., 12' @95 % FTP (r=4' Z1) puis 8' @101 % FTP, 14' calme.", ergSteps: [{t:'warmup', d:840, pLow:0.48, pHigh:0.68}, {t:'steady', d:720, p:0.95}, {t:'steady', d:240, p:0.50}, {t:'steady', d:480, p:1.01}, {t:'cooldown', d:840, pLow:0.58, pHigh:0.45}] }
  ],
  bike_vo2: [
    { id: 'bk_v1', name: "HT VO2max · 5×3' (112 % FTP)", format: "Puissance aérobie", dur: 54, zLow: 39, zHigh: 15, tss: 79, tags: ['vo2','ht','build','peak'], desc: "12' échauff., 5×3' à 110–114 % FTP (r=3' Z1, cadence 95–100 rpm), 15' calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.70}, {t:'interval', r:5, onD:180, onP:1.12, offD:180, offP:0.50}, {t:'cooldown', d:900, pLow:0.58, pHigh:0.44}] },
    { id: 'bk_v2', name: "HT Norvégien · 4×4' (108 % FTP)", format: "Soutien VO2max", dur: 56, zLow: 40, zHigh: 16, tss: 81, tags: ['vo2','ht','peak'], desc: "12' échauff., 4×4' à 106–110 % FTP régulier (r=3'30 Z1), 14' calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.70}, {t:'interval', r:4, onD:240, onP:1.08, offD:210, offP:0.50}, {t:'cooldown', d:840, pLow:0.58, pHigh:0.44}] },
    { id: 'bk_v3', name: "HT 40/20 Punch · 2×8'", format: "Intermittent Z5", dur: 48, zLow: 37, zHigh: 11, tss: 70, tags: ['vo2','ht','ludique','short'], desc: "12' échauff., 2×(8' de 40s @118 % / 20s @50 % FTP, r=5' Z1), 15' calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.68}, {t:'interval', r:8, onD:40, onP:1.18, offD:20, offP:0.50}, {t:'steady', d:300, p:0.50}, {t:'interval', r:8, onD:40, onP:1.18, offD:20, offP:0.50}, {t:'cooldown', d:900, pLow:0.56, pHigh:0.44}] },
    { id: 'bk_v4', name: "HT Rønnestad · 3×13×(30/15)", format: "VO2max avancé", dur: 58, zLow: 38, zHigh: 20, tss: 88, tags: ['vo2','ht','peak','ludique'], desc: "12' échauff., 3 séries de 13×(30s @118 % / 15s @50 % FTP), r=3'30 Z1 entre séries, 10' calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.68}, {t:'interval', r:13, onD:30, onP:1.18, offD:15, offP:0.50}, {t:'steady', d:210, p:0.50}, {t:'interval', r:13, onD:30, onP:1.18, offD:15, offP:0.50}, {t:'steady', d:210, p:0.50}, {t:'interval', r:13, onD:30, onP:1.18, offD:15, offP:0.50}, {t:'cooldown', d:600, pLow:0.56, pHigh:0.44}] },
    { id: 'bk_v5', name: "HT Anaérobie · 2×(8×20/40)", format: "Relance explosive", dur: 46, zLow: 40, zHigh: 6, tss: 65, tags: ['vo2','relance','ht','ludique'], desc: "12' échauff., 2×(8' de 20s @130 % / 40s @52 % FTP, r=5' Z1), 13' calme.", ergSteps: [{t:'warmup', d:720, pLow:0.48, pHigh:0.68}, {t:'interval', r:8, onD:20, onP:1.30, offD:40, offP:0.52}, {t:'steady', d:300, p:0.50}, {t:'interval', r:8, onD:20, onP:1.30, offD:40, offP:0.52}, {t:'cooldown', d:780, pLow:0.56, pHigh:0.44}] }
  ],
  bike_tests: [
    { id: 'bk_test1', name: "HT Test FTP 20 min (Protocole Coggan)", format: "Calibration FTP", dur: 55, zLow: 30, zHigh: 25, tss: 78, tags: ['test','ftp','calibration','ht'], desc: "Échauff. 15' progressif + 3×1' vélocité 100 rpm + 5' à 105 % FTP + 10' Z1 souple, puis 20 min all-out régulier (FTP = 95 % de la Pmoy 20'), 5' calme. Pense à mettre à jour ta FTP dans Profil.", ergSteps: [{t:'warmup', d:900, pLow:0.45, pHigh:0.65}, {t:'steady', d:300, p:1.05}, {t:'steady', d:600, p:0.50}, {t:'steady', d:1200, p:1.00}, {t:'cooldown', d:300, pLow:0.55, pHigh:0.42}] },
    { id: 'bk_test2', name: "HT Ramp Test FTP (+20 W / min)", format: "Calibration FTP rapide", dur: 40, zLow: 28, zHigh: 12, tss: 58, tags: ['test','ftp','calibration','ht'], desc: "10' échauff. Z1/Z2, paliers progressifs de 1 min (+20 W ou +6 % FTP par palier) jusqu'à l'échec (FTP ≈ 75 % de la meilleure minute), 10' calme. Idéal en reprise ou fin de bloc de décharge.", ergSteps: [{t:'warmup', d:600, pLow:0.45, pHigh:0.62}, {t:'steady', d:60, p:0.70}, {t:'steady', d:60, p:0.76}, {t:'steady', d:60, p:0.82}, {t:'steady', d:60, p:0.88}, {t:'steady', d:60, p:0.94}, {t:'steady', d:60, p:1.00}, {t:'steady', d:60, p:1.06}, {t:'steady', d:60, p:1.12}, {t:'steady', d:60, p:1.18}, {t:'steady', d:60, p:1.24}, {t:'steady', d:60, p:1.30}, {t:'steady', d:60, p:1.36}, {t:'cooldown', d:600, pLow:0.55, pHigh:0.42}] }
  ],
  bike_long: [
    { id: 'bk_l1', name: "Sortie Longue Vélo Endurance Z2", format: "Fond continu Z2", dur: 120, zLow: 120, zHigh: 0, tss: 92, tags: ['fond','base','nutrition'], desc: "Endurance stricte en Z2 (60–72 % FTP). Travail nutrition : 60g glucides/h + électrolytes.", ergSteps: [{t:'warmup', d:900, pLow:0.48, pHigh:0.62}, {t:'steady', d:5400, p:0.65}, {t:'cooldown', d:900, pLow:0.60, pHigh:0.45}] },
    { id: 'bk_l2', name: "Sortie Longue Vélo Vallonnée Z2", format: "Relief contrôlé Z2", dur: 135, zLow: 125, zHigh: 10, tss: 105, tags: ['vallonné','build','force'], desc: "Endurance progressive, bosses en force maîtrisée sans dépasser Z3 bas (75 % FTP).", ergSteps: [{t:'warmup', d:900, pLow:0.48, pHigh:0.62}, {t:'interval', r:3, onD:1500, onP:0.66, offD:600, offP:0.75}, {t:'cooldown', d:600, pLow:0.60, pHigh:0.45}] },
    { id: 'bk_l3', name: "Sortie Longue Race-Pace L/XXL", format: "Blocs allure cible", dur: 150, zLow: 114, zHigh: 36, tss: 126, tags: ['peak','longue-distance','race-pace'], desc: "Endurance Z2 avec 3×12' à allure cible triathlon (76–81 % FTP sur prolongateurs, r=10' Z2). 70g glucides/h.", ergSteps: [{t:'warmup', d:900, pLow:0.48, pHigh:0.62}, {t:'interval', r:3, onD:720, onP:0.79, offD:600, offP:0.64}, {t:'steady', d:3540, p:0.64}, {t:'cooldown', d:600, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_l4', name: "Sortie Longue Progressive Z2→Z3", format: "Fin active", dur: 120, zLow: 95, zHigh: 25, tss: 100, tags: ['progressif','build','ludique'], desc: "85' en Z2 régulier, puis 25' en Z3 bas (76–80 % FTP) en gardant la cadence fluide, 10' calme.", ergSteps: [{t:'warmup', d:900, pLow:0.48, pHigh:0.62}, {t:'steady', d:4200, p:0.65}, {t:'steady', d:1500, p:0.78}, {t:'cooldown', d:600, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_l5', name: "Sortie Longue Alternance Cadences", format: "Force / Vélocité", dur: 110, zLow: 110, zHigh: 0, tss: 84, tags: ['cadence','ludique','base'], desc: "Blocs de 10' en alternant 65 rpm et 95 rpm strictement en Z2 pour varier les appuis musculaires.", ergSteps: [{t:'warmup', d:600, pLow:0.48, pHigh:0.62}, {t:'interval', r:4, onD:600, onP:0.68, offD:600, offP:0.64}, {t:'steady', d:600, p:0.64}, {t:'cooldown', d:600, pLow:0.56, pHigh:0.44}] },
    { id: 'bk_l6', name: "Sortie Longue Test Nutrition Course", format: "Protocole ravitaillement", dur: 140, zLow: 120, zHigh: 20, tss: 112, tags: ['nutrition','peak','aéro'], desc: "Protocole complet : boisson + gel toutes les 20' (75–85g glucides/h). 2×10' tempo aéro Z3 au milieu.", ergSteps: [{t:'warmup', d:900, pLow:0.48, pHigh:0.62}, {t:'interval', r:2, onD:600, onP:0.78, offD:1200, offP:0.65}, {t:'steady', d:3300, p:0.65}, {t:'cooldown', d:600, pLow:0.58, pHigh:0.45}] },
    { id: 'bk_l7', name: "Sortie Moyenne Plaisir / Café", format: "Endurance libre", dur: 90, zLow: 90, zHigh: 0, tss: 68, tags: ['plaisir','base','deload'], desc: "90 min détendues en Z2 au feeling (pas de bloc imposé, profitez du parcours sans dépasser Z2).", ergSteps: [{t:'warmup', d:600, pLow:0.46, pHigh:0.60}, {t:'steady', d:4200, p:0.63}, {t:'cooldown', d:600, pLow:0.56, pHigh:0.44}] }
  ],
  run_easy: [
    { id: 'rn_e1', name: "CAP Endurance Fondamentale Z2", format: "Continu Z2", dur: 45, zLow: 45, zHigh: 0, tss: 40, tags: ['base','endurance'], desc: "45 min strictement en Z2 (FC < 75 % FCmax, aisance respiratoire totale). Relâchement épaules et bassin." },
    { id: 'rn_e2', name: "CAP Endurance + Lignes Droites", format: "Z2 + Technique", dur: 45, zLow: 42, zHigh: 3, tss: 42, tags: ['technique','ludique','base'], desc: "38 min Z2 facile + 5×15s lignes droites fluides à 90 % (r=45s marche/trot)." },
    { id: 'rn_e3', name: "CAP Côtes Souples Z2", format: "Dénivelé doux Z2", dur: 45, zLow: 45, zHigh: 0, tss: 42, tags: ['vallonné','base'], desc: "45 min en Z2 strict avec alternance plat / côtes souples (marche active si la FC monte)." },
    { id: 'rn_e4', name: "CAP Trail / Nature Relâché", format: "Souplesse Z2", dur: 50, zLow: 50, zHigh: 0, tss: 46, tags: ['plaisir','nature','ludique'], desc: "50 min sur chemins/forêt au ressenti (aisance respiratoire totale), appuis courts et réactifs." },
    { id: 'rn_e5', name: "CAP Économie & Cadence 180", format: "Focus foulée", dur: 40, zLow: 40, zHigh: 0, tss: 36, tags: ['technique','cadence','build'], desc: "10' échauff., 5×(2' cadence vive 180 spm légère / 3' libre), 5' calme." },
    { id: 'rn_e6', name: "CAP Progressive Douce Z1→Z2+", format: "Finition fluide", dur: 50, zLow: 46, zHigh: 4, tss: 46, tags: ['ludique','progressif','build'], desc: "30' Z1/Z2 bas, 15' Z2 haut contrôlé, 5' très souple." },
    { id: 'rn_e7', name: "CAP Récupération Active", format: "Régénération Z1", dur: 30, zLow: 30, zHigh: 0, tss: 24, tags: ['récup','deload','facile'], desc: "30 min très léger, sans chrono ni montre, objectif : oxygéner et repartir frais." },
    { id: 'rn_e8', name: "CAP Gammes Athlé & Pied Actif", format: "Éducatifs + Z2", dur: 42, zLow: 40, zHigh: 2, tss: 37, tags: ['technique','vitesse','base'], desc: "20' footing Z2, 12' éducatifs (montées de genoux, talons-fesses, griffé, bondissements légers + 4×50m déroulés), 10' calme." }
  ],
  run_quality: [
    { id: 'rn_q1', name: "CAP Seuil (Blocs)", format: "Blocs Z4", dur: 55, zLow: 31, zHigh: 24, tss: 68, tags: ['seuil','build','10k'], desc: "15' échauff., 3×8' à 85–88 % VMA (r=2'30 trot), 10' retour au calme." },
    { id: 'rn_q2', name: "CAP Fartlek 30/30", format: "Intermittent Z5", dur: 48, zLow: 36, zHigh: 12, tss: 64, tags: ['vo2','ludique','10k'], desc: "15' échauff., 2×10' de 30/30 à 100–105 % VMA (r=4' entre blocs), 9' calme." },
    { id: 'rn_q3', name: "CAP Pyramide", format: "Pyramide Z4-Z5", dur: 52, zLow: 36, zHigh: 16, tss: 66, tags: ['ludique','vo2','build'], desc: "15' échauff., 1'-2'-3'-4'-3'-2'-1' (effort soutenu Z4/Z5, récup=moitié), 10' calme." },
    { id: 'rn_q4', name: "CAP Fartlek Suédois Ludique", format: "Variations nature", dur: 50, zLow: 34, zHigh: 16, tss: 63, tags: ['ludique','fun','nature'], desc: "12' échauff., enchaînement 3' tempo / 2' seuil / 1' vif / 30s rapide (×2 avec récup libre = moitié), 10' calme." },
    { id: 'rn_q5', name: "CAP 10×400m VMA", format: "Piste / Plat Z5", dur: 50, zLow: 36, zHigh: 14, tss: 66, tags: ['vma','10k','piste'], desc: "15' échauff. + gammes, 10×400m à 100–102 % VMA (r=1'15 trot), 10' retour au calme." },
    { id: 'rn_q6', name: "CAP 5×1000m Seuil / AS10", format: "Spécifique 10 km", dur: 55, zLow: 33, zHigh: 22, tss: 70, tags: ['10k','seuil','semi'], desc: "15' échauff. Z2, 5×1000m à allure AS10 / seuil (r=1'45 trot souple), 10' calme." },
    { id: 'rn_q7', name: "CAP Côtes Courtes Explosives", format: "Puissance + foulée", dur: 45, zLow: 35, zHigh: 10, tss: 58, tags: ['force','vallonné','ludique'], desc: "15' échauff., 8×30s côte 6–8 % dynamique (descente marchée), puis 10' Z2 fluide sur le plat." },
    { id: 'rn_q8', name: "CAP Negative Split Progressif", format: "Simulation course", dur: 52, zLow: 34, zHigh: 18, tss: 65, tags: ['pacing','ludique','semi'], desc: "15' Z2, puis 4×6' chaque bloc 5–8s/km plus vite (Z2+ → Z3 → Z4), r=2' trot, 5' calme." }
  ],
  run_vma: [
    { id: 'rn_v1', name: "CAP VMA Courte · 12×200m", format: "Piste / Vitesse Z5", dur: 46, zLow: 34, zHigh: 12, tss: 62, tags: ['vma','vitesse','piste','10k'], desc: "15' échauff. + gammes + 3 accélérations, 12×200m à 103–105 % VMA (r=1' trot très lent), 10' calme." },
    { id: 'rn_v2', name: "CAP VMA · 10×300m", format: "Intermittent Z5", dur: 48, zLow: 34, zHigh: 14, tss: 65, tags: ['vma','vo2','piste','10k'], desc: "15' échauff. + gammes, 10×300m à 100–103 % VMA (r=1'05 trot souple), 10' retour au calme." },
    { id: 'rn_v3', name: "CAP VMA Moyenne · 8×500m", format: "Puissance aérobie", dur: 52, zLow: 36, zHigh: 16, tss: 68, tags: ['vma','vo2','10k','build'], desc: "15' échauff. Z2 + gammes, 8×500m à 96–98 % VMA (r=1'20 trot souple), 10' calme." },
    { id: 'rn_v4', name: "CAP VMA Longue · 6×600m", format: "Soutien VO2max", dur: 55, zLow: 37, zHigh: 18, tss: 71, tags: ['vma','vo2','10k','peak'], desc: "15' échauff. Z2, 6×600m à 94–96 % VMA (r=1'30 trot lent), relâché en fin de bloc, 10' calme." },
    { id: 'rn_v5', name: "CAP Billat 45/15", format: "VO2max intense", dur: 46, zLow: 33, zHigh: 13, tss: 66, tags: ['vma','vo2','ludique','build'], desc: "15' échauff., 2×7' de 45s à 100 % VMA / 15s trot lent (r=3'30 marche/trot entre blocs), 10' calme." },
    { id: 'rn_v6', name: "CAP VMA Explosive · 15/15", format: "Intermittent court", dur: 44, zLow: 33, zHigh: 11, tss: 60, tags: ['vma','vitesse','ludique','base'], desc: "15' échauff. + gammes, 2×8' de 15s rapide (105 % VMA) / 15s trot souple (r=3'30 Z1), 9' calme." }
  ],
  run_threshold: [
    { id: 'rn_s1', name: "CAP Seuil · 3×2000m AS21", format: "Spécifique Semi", dur: 60, zLow: 34, zHigh: 26, tss: 74, tags: ['seuil','semi','build','peak'], desc: "15' échauff. Z2, 3×2000m à allure semi / seuil bas (82–85 % VMA, r=2'30 trot), 10' calme." },
    { id: 'rn_s2', name: "CAP Seuil Continu · 2×12'", format: "Endurance de vitesse", dur: 58, zLow: 34, zHigh: 24, tss: 71, tags: ['seuil','10k','semi','build'], desc: "15' échauff. Z2, 2×12' au seuil (85–87 % VMA, r=3' trot très souple), 10' calme." },
    { id: 'rn_s3', name: "CAP Seuil Progressif · 4×6'", format: "Contrôle lactique", dur: 56, zLow: 32, zHigh: 24, tss: 70, tags: ['seuil','pacing','build'], desc: "15' échauff., 4×6' progressif : bloc 1 à 82 %, bloc 2 à 85 %, bloc 3 à 87 %, bloc 4 à 89 % VMA (r=2' trot), 9' calme." },
    { id: 'rn_s4', name: "CAP Seuil Tempo · 20' Continu", format: "Solidité mentale", dur: 50, zLow: 30, zHigh: 20, tss: 65, tags: ['seuil','tempo','semi','10k'], desc: "15' échauff. Z2, 20 min en continu au seuil contrôlé (83–86 % VMA, respiration rythmée), 15' calme Z2." },
    { id: 'rn_s5', name: "CAP Double Bloc Seuil 10' + 8'", format: "Cible 10 km / Semi", dur: 52, zLow: 34, zHigh: 18, tss: 66, tags: ['seuil','10k','semi','peak'], desc: "15' échauff. + 2 accélérations, 10' à 85 % VMA, r=3' trot, 8' à 88 % VMA, 10' retour au calme." },
    { id: 'rn_s6', name: "CAP Escalier Seuil 4'-6'-8'-4'", format: "Pyramide seuil", dur: 56, zLow: 34, zHigh: 22, tss: 69, tags: ['seuil','ludique','build'], desc: "15' échauff., 4' (88 %) - 6' (86 %) - 8' (84 %) - 4' (89 %) VMA (r=2' trot entre chaque), 11' calme." }
  ],
  run_tempo: [
    { id: 'rn_t1', name: "CAP Tempo Allure Course L/XXL", format: "Blocs Z3", dur: 60, zLow: 36, zHigh: 24, tss: 72, tags: ['peak','longue-distance','tempo'], desc: "15' échauff. Z2, 2×12' allure spécifique L/XXL (Z3, ~78–83 % VMA, r=4' trot Z2), 13' retour au calme." },
    { id: 'rn_t2', name: "CAP Progressive Longue Z2→Z3", format: "Progressif", dur: 70, zLow: 50, zHigh: 20, tss: 76, tags: ['fond','marathon','semi'], desc: "50' Z2 stricte relâché puis 20' en légère progression Z3 bas (sans dépasser le seuil)." },
    { id: 'rn_t3', name: "CAP Cruise Intervals Seuil Bas", format: "Tempo continu", dur: 60, zLow: 33, zHigh: 27, tss: 73, tags: ['semi','seuil','build'], desc: "15' échauff., 3×9' à 81–84 % VMA (allure semi, r=2' trot lent), 12' calme." },
    { id: 'rn_t4', name: "CAP Fatigue Fin de Course", format: "Mental & allure", dur: 75, zLow: 55, zHigh: 20, tss: 82, tags: ['marathon','peak','nutrition'], desc: "50' Z2 régulier (prise gel à 35'), puis 20' allure cible Marathon/L, 5' retour au calme." },
    { id: 'rn_t5', name: "CAP Alternance Marathon / Tempo", format: "Spécifique Z3", dur: 65, zLow: 40, zHigh: 25, tss: 75, tags: ['marathon','semi','ludique'], desc: "15' Z2, 3×(5' allure marathon + 3' allure semi, r=3' Z2), 11' retour au calme." },
    { id: 'rn_t6', name: "CAP Vallonnée Tempo", format: "Spécifique dénivelé", dur: 60, zLow: 42, zHigh: 18, tss: 70, tags: ['vallonné','build','force'], desc: "15' Z2, parcours vallonné 35' avec relances maîtrisées Z3 dans les côtes, 10' souple." },
    { id: 'rn_t7', name: "CAP Over/Under Tempo Z3/Z3+", format: "Clairance lactique", dur: 60, zLow: 36, zHigh: 24, tss: 74, tags: ['tempo','seuil','build','ludique'], desc: "15' échauff. Z2, 3×(4' Z3 bas à 78 % VMA + 4' Z3+/seuil bas à 85 % VMA, sans arrêt, r=3' Z2 entre blocs), 10' calme." }
  ],
  run_hills: [
    { id: 'rn_h1', name: "CAP Côtes Longues · 5×2'", format: "Force aérobie", dur: 52, zLow: 36, zHigh: 16, tss: 66, tags: ['côtes','force','vallonné','build'], desc: "15' échauff. plat, 5×2' en côte 4–6 % (effort Z4 contrôlé, cadence active, descente trot/marche 2'), 10' calme plat." },
    { id: 'rn_h2', name: "CAP Pyramide en Côte", format: "Puissance ludique", dur: 48, zLow: 36, zHigh: 12, tss: 62, tags: ['côtes','ludique','force','vallonné'], desc: "15' échauff., en côte 5–7 % : 20s-40s-60s-40s-20s ×2 (descente marchée, r=3' plat entre séries), 10' souple." },
    { id: 'rn_h3', name: "CAP Mix Côte + Plat Dynamique", format: "Relance & économie", dur: 50, zLow: 35, zHigh: 15, tss: 65, tags: ['côtes','ludique','vitesse','build'], desc: "15' échauff., 4×(45s côte dynamique + transition directe 2' plat à allure AS10, r=2'30 trot), 10' calme." },
    { id: 'rn_h4', name: "CAP Côtes Progressives Z3→Z4", format: "Spécifique trail/vallonné", dur: 52, zLow: 36, zHigh: 16, tss: 64, tags: ['côtes','vallonné','progressif','build'], desc: "15' Z2, 6×90s côte moyenne en augmentant l'intensité de la 1re (Z3) à la 6e (Z4+), descente libre Z1, 10' calme." },
    { id: 'rn_h5', name: "CAP Trail Relances & Descentes", format: "Agilité & quadri", dur: 55, zLow: 43, zHigh: 12, tss: 63, tags: ['côtes','nature','technique','vallonné'], desc: "15' Z2, 30' parcours vallonné technique (bosses actives Z3-Z4 courtes, descentes relâchées cadence haute), 10' Z1." }
  ],
  run_fartlek: [
    { id: 'rn_f1', name: "CAP Mona Fartlek (20' Classique)", format: "Alternances Z3-Z5", dur: 48, zLow: 34, zHigh: 14, tss: 64, tags: ['fartlek','ludique','vo2','10k'], desc: "15' échauff., 2×90s / 4×60s / 4×30s / 4×15s rapides avec récup = temps d'effort en Z2 (20' total), 13' calme." },
    { id: 'rn_f2', name: "CAP Fartlek Nature aux Sensations", format: "Sans chrono · fun", dur: 48, zLow: 36, zHigh: 12, tss: 58, tags: ['fartlek','ludique','nature','fun'], desc: "12' Z2, 26' de jeu libre (accélère d'un arbre/virage à l'autre de 20s à 3' puis récupère en Z2), 10' calme." },
    { id: 'rn_f3', name: "CAP Pyramide Fartlek 1'-2'-3'-2'-1'", format: "Variations rythmées", dur: 50, zLow: 36, zHigh: 14, tss: 62, tags: ['fartlek','ludique','build'], desc: "15' échauff., 1' vif - 2' soutenu - 3' tempo - 2' soutenu - 1' vif (récup Z2 = 1'30 entre chaque), puis 5' facile ×2 si forme." },
    { id: 'rn_f4', name: "CAP Fartlek Relances 2'/1'/30s", format: "Rythme & plaisir", dur: 52, zLow: 36, zHigh: 16, tss: 65, tags: ['fartlek','ludique','10k','build'], desc: "15' échauff., 3 tours de : 2' Z3-Z4 (r=1' Z2) + 1' Z4+ (r=1' Z2) + 30s rapide (r=1'30 Z2), 8' retour au calme." }
  ],
  run_long: [
    { id: 'rn_l1', name: "CAP Sortie Longue Endurance Z2", format: "Fondamental long", dur: 80, zLow: 80, zHigh: 0, tss: 74, tags: ['longue','endurance','base','marathon'], desc: "80 min strictement en Z2 (FC < 75 % FCmax). Hydratation dès 20', foulée économique et régulière." },
    { id: 'rn_l2', name: "CAP Sortie Longue · 3×10' Allure L/M", format: "Spécifique longue dist.", dur: 90, zLow: 60, zHigh: 30, tss: 92, tags: ['longue','longue-distance','marathon','peak'], desc: "25' Z2, 3×10' allure Marathon / Triathlon L (r=5' Z2 + prise ravito), 20' Z2 fluide." },
    { id: 'rn_l3', name: "CAP Sortie Longue Trail / Vallonnée", format: "Nature & dénivelé", dur: 95, zLow: 87, zHigh: 8, tss: 88, tags: ['longue','nature','vallonné','build'], desc: "95 min en endurance sur terrain varié/chemins (marche active dans les côtes raides, prise de glucides 40–50g/h)." },
    { id: 'rn_l4', name: "CAP Sortie Longue Progressive", format: "Z2 → Semi/L", dur: 85, zLow: 65, zHigh: 20, tss: 88, tags: ['longue','progressif','semi','marathon'], desc: "55' Z2 bas relâché, 20' progression douce Z3/allure cible semi-marathon, 10' retour au calme Z1." },
    { id: 'rn_l5', name: "CAP Sortie Longue Test Nutrition", format: "Protocole course", dur: 90, zLow: 74, zHigh: 16, tss: 86, tags: ['longue','nutrition','peak','longue-distance'], desc: "Tester tenue, chaussures et protocole digestif (gel/boisson toutes les 25–30', 60g glucides/h). Inclure 2×8' Z3." }
  ],
  run_tests: [
    { id: 'rn_test1', name: "CAP Test Demi-Cooper (6 min) · VMA", format: "Calibration VMA", dur: 40, zLow: 34, zHigh: 6, tss: 52, tags: ['test','vma','calibration','piste'], desc: "15' échauff. Z2 + gammes + 3×80m progressifs + 4' marche/trot, puis 6 min à fond régulier sur plat/piste (VMA ≈ distance en m ÷ 100), 10' retour au calme. Mets à jour ta VMA dans Profil." },
    { id: 'rn_test2', name: "CAP Test VMA 2000m (ou Vameval)", format: "Calibration VMA / AS10", dur: 45, zLow: 35, zHigh: 10, tss: 58, tags: ['test','vma','calibration','10k'], desc: "15' échauff. Z2 + gammes + 3 accélérations, puis 2000m chrono régulier max contrôlé sur piste/plat (ou Vameval club) pour recalibrer VMA et allures AS10/AS21, 12' calme." }
  ],
  bike_brick: [
    { id: 'br_1', name: "Brique Vélo → CAP (Transition L/XXL)", format: "Enchaînement Z2/Z3", dur: 110, zLow: 95, zHigh: 15, tss: 98, tags: ['build','triathlon','brique'], desc: "90 min vélo (Z2 avec 2×10' tempo Z3 bas / allure L) puis enchaînement immédiat 20 min CAP relâché (cadence 180 spm, Z2 stricte).", ergSteps: [{t:'warmup', d:900, pLow:0.48, pHigh:0.62}, {t:'interval', r:2, onD:600, onP:0.78, offD:900, offP:0.64}, {t:'cooldown', d:300, pLow:0.60, pHigh:0.48}] },
    { id: 'br_2', name: "Brique Longue Spécifique Race-Pace", format: "Enchaînement Allure Course", dur: 140, zLow: 115, zHigh: 25, tss: 122, tags: ['peak','longue-distance','race-pace'], desc: "110 min vélo (3×12' allure cible L/XXL en Z3) puis 30 min CAP progressif (Z2→allure marathon/L sur les 10 dernières min).", ergSteps: [{t:'warmup', d:900, pLow:0.48, pHigh:0.62}, {t:'interval', r:3, onD:720, onP:0.80, offD:900, offP:0.64}, {t:'cooldown', d:480, pLow:0.60, pHigh:0.48}] },
    { id: 'br_3', name: "Multi-Brique Ludique ×2 (S/M)", format: "Double transition", dur: 75, zLow: 55, zHigh: 20, tss: 76, tags: ['ludique','triathlon','transition'], desc: "2 tours de : 25' vélo (dont 8' tempo Z3-Z4) + transition express + 10' CAP dynamique allure course.", ergSteps: [{t:'warmup', d:480, pLow:0.48, pHigh:0.64}, {t:'steady', d:480, p:0.84}, {t:'steady', d:540, p:0.62}] },
    { id: 'br_4', name: "Brique Courte Technique T2", format: "Vitesse de transition", dur: 65, zLow: 55, zHigh: 10, tss: 58, tags: ['transition','ludique','base'], desc: "45' vélo Z2 (finir à 95 rpm les 5' finales) + transition chronométrée + 15' CAP cadence haute Z2.", ergSteps: [{t:'warmup', d:600, pLow:0.46, pHigh:0.60}, {t:'steady', d:1800, p:0.66}, {t:'steady', d:300, p:0.72}] },
    { id: 'br_5', name: "Brique Vallonnée + Negative Split", format: "Force + allure", dur: 115, zLow: 92, zHigh: 23, tss: 104, tags: ['vallonné','build','pacing'], desc: "90' vélo vallonné (bosses en Z3 bas) puis 25' CAP en accélération douce (Z2 → Z3 sur les 8 dernières min).", ergSteps: [{t:'warmup', d:900, pLow:0.48, pHigh:0.62}, {t:'interval', r:3, onD:480, onP:0.79, offD:900, offP:0.64}, {t:'cooldown', d:360, pLow:0.60, pHigh:0.48}] },
    { id: 'br_6', name: "Brique Tempo Dégressif", format: "Race-pace + fatigue", dur: 100, zLow: 76, zHigh: 24, tss: 92, tags: ['peak','tempo','ludique'], desc: "75' vélo (15' + 10' + 5' tempo 80 % FTP, r=5' Z2) + 25' CAP allure L/M stable.", ergSteps: [{t:'warmup', d:600, pLow:0.48, pHigh:0.62}, {t:'steady', d:900, p:0.80}, {t:'steady', d:300, p:0.58}, {t:'steady', d:600, p:0.81}, {t:'steady', d:300, p:0.58}, {t:'steady', d:300, p:0.83}, {t:'cooldown', d:300, pLow:0.60, pHigh:0.48}] },
    { id: 'br_7', name: "Brique Test Ravito / Aéro", format: "Répétition générale", dur: 120, zLow: 98, zHigh: 22, tss: 106, tags: ['nutrition','aéro','peak'], desc: "95' vélo sur prolongateurs avec ravito course + 25' CAP à l'allure objectif (tester tenue/chaussures).", ergSteps: [{t:'warmup', d:900, pLow:0.48, pHigh:0.62}, {t:'interval', r:2, onD:900, onP:0.76, offD:1200, offP:0.65}, {t:'cooldown', d:600, pLow:0.58, pHigh:0.45}] }
  ],
  strength: [
    { id: 'st_1', name: "Renfo PPL + Mobilité GOWOD", format: "Hypertrophie / Core", dur: 40, zLow: 40, zHigh: 0, tss: 22, tags: ['force','base','mobilité'], desc: "Séance maison (tractions, kettlebells 20kg, élastiques) + 12 min mobilité hanches/épaules." },
    { id: 'st_2', name: "Core & Anti-Rotation Natation", format: "Gainage fonctionnel", dur: 30, zLow: 30, zHigh: 0, tss: 18, tags: ['gainage','natation','build'], desc: "3 tours : planche 1', Pallof press élastique 12/côté, pull-over/épaules élastique, hollow hold 40s, deadbug 12/côté." },
    { id: 'st_3', name: "Puissance Hanches & Fessiers", format: "Spécifique Vélo/CAP", dur: 35, zLow: 35, zHigh: 0, tss: 22, tags: ['force','vélo','cap'], desc: "3 tours : fentes bulgares 8/jambe, soulevé de terre roumain KB 10, hip thrust 12, monster walk élastique, mollets excentriques." },
    { id: 'st_4', name: "Proprioception & Prévention Blessure", format: "Stabilité cheville/genou", dur: 30, zLow: 30, zHigh: 0, tss: 15, tags: ['prévention','cap','deload'], desc: "Équilibre unipodal yeux fermés, fentes latérales, renfo mollets/soléaire, gainage latéral + mobilité chevilles." },
    { id: 'st_5', name: "Circuit Kettlebell Métabolique", format: "Ludique full-body", dur: 30, zLow: 24, zHigh: 6, tss: 26, tags: ['ludique','fun','force'], desc: "EMOM 20' : swings KB, goblet squat, pompes, rowing KB (alterner chaque minute) + 10' étirements." },
    { id: 'st_6', name: "Mobilité Active & Récupération", format: "Flow articulaire", dur: 25, zLow: 25, zHigh: 0, tss: 8, tags: ['récup','deload','mobilité'], desc: "Flow 25' hanches, psoas, thorax, épaules et ischios + respiration nasale profonde (idéal veille de course ou fatigue)." }
  ]
};

function getWorkoutById(id) {
  if (!id) return null;
  for (const arr of Object.values(WORKOUT_LIBRARY)) {
    const found = arr.find(w => w.id === id);
    if (found) return found;
  }
  return null;
}

function getTotalWorkoutCount() {
  return Object.values(WORKOUT_LIBRARY).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
}


// ================= HELPERS SÉCURISÉS & CONSTANTES =================
const DEFAULTS = {
  vma: 18.5,
  ftp: 310,
  css: '1:50',
  rhr: 42,
  mhr: 186,
  weight: 75.8,
  neat: 2100,
  protPerKg: 2.0
};

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatSafeMultiline(val) {
  return escapeHtml(val).replace(/\n/g, '<br>');
}

function safeParseJson(raw, fallback = null) {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}


function toLocalIsoSafe(dateObj) {
  const d = dateObj || new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseLocalDate(isoStr) {
  const s = String(isoStr || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(NaN);
  return new Date(s + 'T12:00:00');
}

function addDaysIso(baseIso, deltaDays) {
  const d = parseLocalDate(baseIso || toLocalIsoSafe(new Date()));
  if (isNaN(d.getTime())) return toLocalIsoSafe(new Date());
  d.setDate(d.getDate() + deltaDays);
  return toLocalIsoSafe(d);
}

function computeActivityKcal(a) {
  if (!a) return 0;
  const cal = Number(a.calories || a.icu_calories || 0);
  if (cal > 0) return Math.round(cal);
  const joules = Number(a.icu_joules || 0);
  if (joules > 0) {
    // Protège contre les valeurs en joules < 50 000 (ex: 48 000 J ≠ 11 472 kcal)
    const divisor = joules > 5000 ? 4184 : 4.184;
    return Math.round(joules / divisor);
  }
  const load = Number(a.icu_training_load || 0);
  if (load > 0) return Math.round(load * 9);
  const mins = (Number(a.moving_time) || 0) / 60;
  if (mins > 0) return Math.round(mins * 9);
  return 0;
}

function getDefaultState() {
  return {
    profile: { vma: "", ftp: "", css: "", hr: "", prot: 140, protPerKg: DEFAULTS.protPerKg, neat: DEFAULTS.neat, nutriGoal: "maintain", ivAthlete: "", ivKey: "", geminiKey: "", groqKey: "", coachNote: "", overrideSwim: "auto", overrideRide: "auto", overrideRun: "auto", targetHoursMin: "", targetHoursMax: "", maxSwim: "", maxRide: "", maxRun: "", enableAstreintes: true, weeklyAvail: defaultWeeklyAvail() },
    metrics: { ctl: null, atl: null, tsb: null, hrv: null, hrvAvg: null, sleep: "—", sleepScore: null, rhr: null, weight: null, sportKcal: 0 },
    activities28d: null,
    readinessMode: 'auto',
    wellness42d: null,
    mealsByDate: {},
    favoriteMeals: [],
    availTime: 0,
    activeWeek: 1,
    varietySeed: 0,
    weekOrder: {},
    swimStatus: { 0: 'pending', 3: 'pending' },
    envPrefs: {},
    customOverrides: {},
    goals: [{ id: 1, name: "Triathlon L / XXL", date: "2027-08-15", prio: "A" }],
    planStartDate: "",
    planStartPhaseMode: "auto",
    astreintes: [],
    meals: [],
    feedbacks: {},
    coachReviews: {},
    pendingPlanAdjusts: {},
    seasonPlan: null,
    aiPlans: {},
    weeklyCheckins: {},
    aiPlanOptOut: {},
    lockedDays: {},
    tennisLogs: [],
    painLogs: [],
    onboardingDone: false,
    lastIvSync: 0,
    lastModified: 0
  };
}

function migrateLegacyMeals(st) {
  if (!st.mealsByDate || typeof st.mealsByDate !== 'object') st.mealsByDate = {};
  if (Array.isArray(st.meals) && st.meals.length) {
    const todayIso = toLocalIsoSafe(new Date());
    if (!st.mealsByDate[todayIso] || !st.mealsByDate[todayIso].length) {
      st.mealsByDate[todayIso] = st.meals;
    }
    st.meals = [];
  }
}

function ensureStateShape(st) {
  const def = getDefaultState();
  const base = (st && typeof st === 'object') ? st : {};
  const merged = {
    ...def,
    ...base,
    profile: { ...def.profile, ...(base.profile && typeof base.profile === 'object' ? base.profile : {}) },
    metrics: { ...def.metrics, ...(base.metrics && typeof base.metrics === 'object' ? base.metrics : {}) }
  };
  if (!merged.weekOrder || typeof merged.weekOrder !== 'object') merged.weekOrder = {};
  if (!merged.coachReviews || typeof merged.coachReviews !== 'object') merged.coachReviews = {};
  if (!merged.pendingPlanAdjusts || typeof merged.pendingPlanAdjusts !== 'object') merged.pendingPlanAdjusts = {};
  if (!merged.aiPlans || typeof merged.aiPlans !== 'object') merged.aiPlans = {};
  if (!merged.weeklyCheckins || typeof merged.weeklyCheckins !== 'object') merged.weeklyCheckins = {};
  if (!merged.aiPlanOptOut || typeof merged.aiPlanOptOut !== 'object') merged.aiPlanOptOut = {};
  if (!merged.lockedDays || typeof merged.lockedDays !== 'object') merged.lockedDays = {};
  if (merged.seasonPlan !== null && typeof merged.seasonPlan !== 'object') merged.seasonPlan = null;
  if (!merged.feedbacks || typeof merged.feedbacks !== 'object') merged.feedbacks = {};
  if (!Array.isArray(merged.tennisLogs)) merged.tennisLogs = [];
  if (!Array.isArray(merged.painLogs)) merged.painLogs = [];
  if (!Array.isArray(merged.goals)) merged.goals = def.goals;
  if (typeof merged.planStartDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(merged.planStartDate)) merged.planStartDate = '';
  if (!['auto', 'base', 'build'].includes(merged.planStartPhaseMode)) merged.planStartPhaseMode = 'auto';
  if (!Array.isArray(merged.astreintes)) merged.astreintes = [];
  if (!merged.envPrefs || typeof merged.envPrefs !== 'object') merged.envPrefs = {};
  if (!merged.customOverrides || typeof merged.customOverrides !== 'object') merged.customOverrides = {};
  if (!merged.swimStatus || typeof merged.swimStatus !== 'object') merged.swimStatus = { 0: 'pending', 3: 'pending' };
  if (!Array.isArray(merged.favoriteMeals)) merged.favoriteMeals = [];
  if (!Array.isArray(merged.profile.weeklyAvail) || merged.profile.weeklyAvail.length !== 7) {
    merged.profile.weeklyAvail = defaultWeeklyAvail();
  }
  if (!merged.profile.overrideSwim) merged.profile.overrideSwim = 'auto';
  if (!merged.profile.overrideRide) merged.profile.overrideRide = 'auto';
  if (!merged.profile.overrideRun) merged.profile.overrideRun = 'auto';
  if (typeof merged.profile.enableAstreintes !== 'boolean') merged.profile.enableAstreintes = true;
  if (typeof merged.onboardingDone !== 'boolean') merged.onboardingDone = false;
  migrateLegacyMeals(merged);
  return merged;
}

// ================= STATE =================
let state = ensureStateShape(
  safeParseJson(
    safeStorageGet('tricoach_v13') ||
    safeStorageGet('tricoach_v12') ||
    safeStorageGet('tricoach_v11') ||
    safeStorageGet('tricoach_v10'),
    null
  )
);

// Migration automatique & nettoyage des feedbacks orphelins / futurs
function migrateFeedbackKeysToIso() {
  let migrated = false;
  const todayIso = toLocalIsoSafe(new Date());
  for (const [k, fb] of Object.entries(state.feedbacks)) {
    if (/^w\d+_d\d+$/.test(k) && fb && fb.date) {
      if (!state.feedbacks[fb.date]) state.feedbacks[fb.date] = fb;
      if (state.coachReviews[k] && !state.coachReviews[fb.date]) {
        state.coachReviews[fb.date] = state.coachReviews[k];
      }
      delete state.feedbacks[k];
      delete state.coachReviews[k];
      migrated = true;
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(k) && k > todayIso) {
      delete state.feedbacks[k];
      delete state.coachReviews[k];
      migrated = true;
    }
  }
  for (const k of Object.keys(state.coachReviews)) {
    if (/^w\d+_d\d+$/.test(k) || (/^\d{4}-\d{2}-\d{2}$/.test(k) && k > todayIso)) {
      delete state.coachReviews[k];
      migrated = true;
    }
  }
  if (migrated) safeStorageSet('tricoach_v13', JSON.stringify(state));
}
migrateFeedbackKeysToIso();

function defaultWeeklyAvail() {
  return [
    { run: 0, ride: 0, swim: 0 }, // Lundi
    { run: 0, ride: 0, swim: 0 }, // Mardi
    { run: 0, ride: 0, swim: 0 }, // Mercredi
    { run: 0, ride: 0, swim: 0 }, // Jeudi
    { run: 0, ride: 0, swim: 0 }, // Vendredi
    { run: 0, ride: 0, swim: 0 }, // Samedi
    { run: 0, ride: 0, swim: 0 }  // Dimanche
  ];
}

function renderWeeklyAvail() {
  const tbody = document.getElementById('weeklyAvailBody');
  if (!tbody) return;
  const avail = Array.isArray(state.profile.weeklyAvail) && state.profile.weeklyAvail.length === 7
    ? state.profile.weeklyAvail
    : defaultWeeklyAvail();
  const cell = (idx, disc, val) => {
    const isOff = Number(val) === -1;
    const numVal = isOff ? 0 : (Number(val) || 0);
    return `<td>
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:nowrap;">
        <input type="number" min="0" step="5" value="${numVal}" ${isOff ? 'disabled style="height:34px; padding:4px 8px; opacity:0.4; width:64px;"' : 'style="height:34px; padding:4px 8px; width:64px;"'} onchange="updateWeeklyAvail(${idx}, '${disc}', this.value)">
        <label style="display:inline-flex; align-items:center; gap:3px; margin:0; font-size:11px; color:${isOff ? 'var(--red)' : 'var(--muted)'}; white-space:nowrap; cursor:pointer;">
          <input type="checkbox" ${isOff ? 'checked' : ''} style="width:auto; height:auto; margin:0;" onchange="toggleWeeklyUnavail(${idx}, '${disc}', this.checked)"> Indispo
        </label>
      </div>
    </td>`;
  };
  tbody.innerHTML = DAY_NAMES.map((day, idx) => {
    const row = avail[idx] || { run: 0, ride: 0, swim: 0 };
    return `<tr>
      <td><strong>${day}</strong></td>
      ${cell(idx, 'run', row.run)}
      ${cell(idx, 'ride', row.ride)}
      ${cell(idx, 'swim', row.swim)}
    </tr>`;
  }).join('');
}

function updateWeeklyAvail(dayIdx, disc, val) {
  if (!Array.isArray(state.profile.weeklyAvail) || state.profile.weeklyAvail.length !== 7) {
    state.profile.weeklyAvail = defaultWeeklyAvail();
  }
  const clean = Math.max(0, Math.round(Number(val) || 0));
  state.profile.weeklyAvail[dayIdx][disc] = clean;
  saveState();
  renderAll();
}

function toggleWeeklyUnavail(dayIdx, disc, isOff) {
  if (!Array.isArray(state.profile.weeklyAvail) || state.profile.weeklyAvail.length !== 7) {
    state.profile.weeklyAvail = defaultWeeklyAvail();
  }
  state.profile.weeklyAvail[dayIdx][disc] = isOff ? -1 : 0;
  saveState();
  renderAll();
}

let activeFbKey = null;
let selectedFeel = 'green';
let selectedMealType = 'Petit-déjeuner';
let mealPhotoData = null;
let swapSourceIdx = null;


// ================= GRAPHIQUES DE TENDANCES =================
function prepareHiDpiCanvas(canvas, cssHeight = 185) {
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  const parentW = canvas.parentElement ? canvas.parentElement.clientWidth : 0;
  const W = Math.round(rect.width || parentW || canvas.clientWidth || 0);
  if (W <= 0) return null;
  const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  const H = cssHeight;
  const targetW = Math.round(W * dpr);
  const targetH = Math.round(H * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
    canvas.style.height = H + 'px';
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  return { ctx, W, H };
}

function getChartPalette() {
  const s = getComputedStyle(document.documentElement);
  const v = (name, fb) => (s.getPropertyValue(name).trim() || fb);
  return {
    grid: v('--chart-grid', 'rgba(60,60,67,0.12)'),
    text: v('--chart-text', '#6e6e73'),
    strong: v('--chart-label-strong', '#1c1c1e'),
    swim: v('--c-swim', '#007aff'),
    bike: v('--c-bike', '#16a34a'),
    run: v('--c-run', '#ea580c'),
    tennis: v('--c-tennis', '#7c3aed'),
    other: v('--c-other', '#8e8e93'),
    red: v('--red', '#e11d48'),
    purple: v('--purple', '#7c3aed'),
    green: v('--green', '#16a34a'),
    hWeight: v('--h-weight', '#0284c7'),
    hRhr: v('--h-rhr', '#dc2626'),
    hHrv: v('--h-hrv', '#059669')
  };
}
function fillRoundedTopRect(ctx, x, y, w, h, r = 5) {
  if (h <= 0) return;
  const rr = Math.min(r, w / 2, h);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
}

function drawVolumeChart() {
  const canvas = document.getElementById('volCanvas');
  const prep = prepareHiDpiCanvas(canvas, 185);
  if (!prep) return;
  const { ctx, W, H } = prep;
  const acts = Array.isArray(state.activities28d) ? state.activities28d : [];
  const weeks = [];
  const curMon = new Date(getMondayIso(new Date()) + 'T12:00:00');
  for (let i = 5; i >= 0; i--) {
    const start = new Date(curMon); start.setDate(start.getDate() - i * 7);
    const end = new Date(start); end.setDate(end.getDate() + 6);
    weeks.push({ startIso: toLocalIso(start), endIso: toLocalIso(end), label: `S-${i}` === 'S-0' ? 'Act.' : `S-${i}`, swim: 0, ride: 0, run: 0, tennis: 0, other: 0 });
  }
  acts.forEach(a => {
    const d = (a.start_date_local || '').slice(0, 10);
    const hrs = (Number(a.moving_time) || 0) / 3600;
    const wk = weeks.find(w => d >= w.startIso && d <= w.endIso);
    if (!wk || hrs <= 0) return;
    const t = String(a.type || '');
    if (/swim/i.test(t)) wk.swim += hrs;
    else if (/ride|bike|virtualride/i.test(t)) wk.ride += hrs;
    else if (/run/i.test(t)) wk.run += hrs;
    else if (/tennis/i.test(t)) wk.tennis += hrs;
    else wk.other += hrs;
  });
  const pal = getChartPalette();
  const maxHrs = Math.max(4, ...weeks.map(w => w.swim + w.ride + w.run + w.tennis + w.other));
  const padL = 32, padB = 26, padT = 16, padR = 14;
  const chartH = H - padT - padB;
  const chartW = W - padL - padR;
  ctx.strokeStyle = pal.grid; ctx.lineWidth = 1; ctx.fillStyle = pal.text; ctx.font = '11px -apple-system, BlinkMacSystemFont, sans-serif';
  for (let i = 0; i <= 2; i++) {
    const v = (maxHrs / 2) * i;
    const y = padT + chartH - (v / maxHrs) * chartH;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    ctx.fillText(v.toFixed(0) + 'h', 4, y + 4);
  }
  const barW = Math.min(44, (chartW / weeks.length) * 0.56);
  const colors = { swim: pal.swim, ride: pal.bike, run: pal.run, tennis: pal.tennis, other: pal.other };
  const keys = ['swim', 'ride', 'run', 'tennis', 'other'];
  weeks.forEach((wk, i) => {
    const x = padL + (chartW / weeks.length) * i + ((chartW / weeks.length) - barW) / 2;
    let yCur = padT + chartH;
    const activeKeys = keys.filter(k => wk[k] > 0);
    activeKeys.forEach((k, ki) => {
      const h = (wk[k] / maxHrs) * chartH;
      ctx.fillStyle = colors[k];
      if (ki === activeKeys.length - 1) fillRoundedTopRect(ctx, x, yCur - h, barW, h, 5);
      else ctx.fillRect(x, yCur - h, barW, h);
      yCur -= h;
    });
    const tot = wk.swim + wk.ride + wk.run + wk.tennis + wk.other;
    ctx.fillStyle = pal.strong; ctx.font = '700 10px -apple-system, BlinkMacSystemFont, sans-serif'; ctx.textAlign = 'center';
    if (tot > 0) ctx.fillText(tot.toFixed(1) + 'h', x + barW / 2, yCur - 4);
    ctx.fillStyle = pal.text; ctx.font = '500 11px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(wk.label, x + barW / 2, H - 8);
  });
  ctx.textAlign = 'left';
  window._volData = { weeks, padL, padR, chartW, W };
}

function drawHealthTrendChart() {
  const canvas = document.getElementById('healthTrendCanvas');
  const prep = prepareHiDpiCanvas(canvas, 185);
  if (!prep) return;
  const { ctx, W, H } = prep;
  const w42 = Array.isArray(state.wellness42d) ? state.wellness42d : [];
  const pal = getChartPalette();
  if (w42.length < 2) {
    ctx.fillStyle = pal.text; ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Synchronise Intervals.icu pour afficher tes courbes santé (42j).', 24, H / 2);
    return;
  }
  const plotNorm = (vals, color) => {
    const valid = vals.filter(v => v !== null && !isNaN(v) && v > 0);
    if (valid.length < 2) return;
    const minV = Math.min(...valid), maxV = Math.max(...valid);
    const rng = Math.max(1, maxV - minV);
    ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
    let started = false;
    vals.forEach((v, i) => {
      if (v === null || isNaN(v) || v <= 0) return;
      const x = 14 + (i / (vals.length - 1)) * (W - 28);
      const y = H - 20 - ((v - minV) / rng) * (H - 40);
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    });
    ctx.stroke();
  };
  ctx.strokeStyle = pal.grid; ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) { const y = (H / 4) * i; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // Ligne de référence moyenne 7j VFC (en pointillés)
  const hrvArr = w42.map(d => Number(d.hrv) || null);
  const hrvValid = hrvArr.filter(v => v !== null && !isNaN(v) && v > 0);
  if (hrvValid.length >= 2) {
    const hrvAvg7 = Number(state.metrics.hrvAvg) || (hrvValid.slice(-7).reduce((a,b)=>a+b,0) / Math.min(7, hrvValid.length));
    const minH = Math.min(...hrvValid), maxH = Math.max(...hrvValid), rngH = Math.max(1, maxH - minH);
    const yAvg = H - 20 - ((hrvAvg7 - minH) / rngH) * (H - 40);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = pal.hHrv;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(14, yAvg); ctx.lineTo(W - 14, yAvg); ctx.stroke();
    ctx.restore();
  }
  plotNorm(w42.map(d => Number(d.weight) || null), pal.hWeight);
  plotNorm(w42.map(d => Number(d.restingHR) || null), pal.hRhr);
  plotNorm(hrvArr, pal.hHrv);
  window._healthData = { w42 };
}

let activeNutritionDate = null;
function getActiveNutritionDate() { return activeNutritionDate || getTodayIso(); }
function changeNutritionDate(delta) {
  const cur = new Date(getActiveNutritionDate() + 'T12:00:00');
  cur.setDate(cur.getDate() + delta);
  activeNutritionDate = toLocalIso(cur);
  renderNutrition();
}
function getMealsForDate(iso) {
  const d = iso || getActiveNutritionDate();
  if (!state.mealsByDate[d]) state.mealsByDate[d] = [];
  return state.mealsByDate[d];
}


let _toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.style.display = 'block';
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => { t.style.display = 'none'; }, 2600);
}

// ================= DATES & SEMAINE (HEURE LOCALE) =================
const DAY_NAMES = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
function toLocalIso(dateObj) { return toLocalIsoSafe(dateObj); }
function getTodayIso() { return toLocalIsoSafe(new Date()); }
function getMondayIso(dateObj) {
  const d = new Date(dateObj ? new Date(dateObj) : new Date());
  const jsDay = d.getDay();
  const diff = jsDay === 0 ? 6 : jsDay - 1;
  d.setDate(d.getDate() - diff);
  return toLocalIso(d);
}
function formatWeekRangeLabel(weekIdx) {
  const monStr = getIsoForWeekDay(weekIdx, 0);
  const sunStr = getIsoForWeekDay(weekIdx, 6);
  const opts = { day: 'numeric', month: 'short' };
  const monD = new Date(monStr + 'T12:00:00');
  const sunD = new Date(sunStr + 'T12:00:00');
  const rangeTxt = `${monD.toLocaleDateString('fr-FR', opts)} – ${sunD.toLocaleDateString('fr-FR', opts)}`;
  if (weekIdx === 1) return `${rangeTxt} (Semaine en cours)`;
  return `${rangeTxt} (+${weekIdx - 1} sem.)`;
}
function getTodayMeals() {
  const iso = getTodayIso();
  if (!state.mealsByDate[iso]) state.mealsByDate[iso] = [];
  return state.mealsByDate[iso];
}
function getTodayJsIndex() { const d = new Date().getDay(); return d === 0 ? 6 : d - 1; }

function formatRelativeDays(activityIso) {
  const todayIso = getTodayIso();
  const actDateStr = (activityIso || '').slice(0, 10);
  if (!actDateStr) return 'Date inconnue';
  const dToday = new Date(todayIso + 'T12:00:00');
  const dAct = new Date(actDateStr + 'T12:00:00');
  const diffDays = Math.round((dToday - dAct) / (24 * 3600 * 1000));
  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Hier";
  if (diffDays > 1) return `Il y a ${diffDays} jours`;
  return `Dans ${Math.abs(diffDays)} jours`;
}

function getWeekDayLabelFromIso(isoStr) {
  const dateStr = (isoStr || '').slice(0, 10);
  if (!dateStr) return '';
  const baseMondayStr = state.planStartMonday || getMondayIso(new Date());
  const dBase = new Date(baseMondayStr + 'T12:00:00');
  const dAct = new Date(dateStr + 'T12:00:00');
  const diffDays = Math.round((dAct - dBase) / (24 * 3600 * 1000));
  const weekNum = Math.floor(diffDays / 7) + 1;
  const dayIdx = ((diffDays % 7) + 7) % 7;
  const dayName = DAY_NAMES[dayIdx] || '';
  if (weekNum >= 1) return `S${weekNum} ${dayName}`;
  return `Avant plan (${dayName})`;
}

function formatActivityIntervals(act) {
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
  const fmtPaceMps = (mps) => {
    if (!mps || mps <= 0) return '';
    const secPerKm = Math.round(1000 / mps);
    const m = Math.floor(secPerKm / 60), rem = secPerKm % 60;
    return `${m}'${String(rem).padStart(2, '0')}"/km`;
  };
  const items = list.slice(0, 14).map((it, idx) => {
    const dur = it.moving_time || it.elapsed_time || 0;
    const dist = it.distance ? `${Math.round(it.distance)}m` : '';
    const hr = it.average_heartrate ? `${Math.round(it.average_heartrate)}bpm` : '';
    const w = it.average_watts ? `${Math.round(it.average_watts)}W` : '';
    const pace = (/run/i.test(act.type || '') && it.average_speed) ? fmtPaceMps(it.average_speed) : '';
    const label = it.label || (it.type === 'RECOVERY' ? 'R' : (idx + 1));
    const metrics = [dist, fmtDur(dur), pace, w, hr].filter(Boolean).join(' ');
    return `${label}: ${metrics}`;
  });
  return `Tours/Intervalles : ${items.join(' ; ')}`;
}

function buildRecentActivitiesSummary(limit = 7) {
  const acts = Array.isArray(state.activities28d) ? state.activities28d : [];
  if (!acts.length) return "Aucune activité récente synchronisée.";
  return acts
    .slice()
    .sort((a, b) => (b.start_date_local || '').localeCompare(a.start_date_local || ''))
    .slice(0, limit)
    .map(a => {
      const dateStr = (a.start_date_local || '').slice(0, 10);
      const rel = formatRelativeDays(dateStr);
      const planSlot = getWeekDayLabelFromIso(dateStr);
      const dur = Math.round((a.moving_time || 0) / 60);
      const tss = Math.round(Number(a.icu_training_load) || 0);
      const ivTxt = formatActivityIntervals(a);
      return `${rel} (${dateStr}, ${planSlot}) : ${a.type || 'Sport'} "${a.name || ''}" ${dur}' (TSS ${tss})${ivTxt ? ' [' + ivTxt + ']' : ''}`;
    })
    .join(' | ');
}
function getIsoForWeekDay(weekIdx, dayIdx) {
  const mondayStr = getMondayIso(new Date());
  const monday = new Date(mondayStr + 'T12:00:00');
  monday.setDate(monday.getDate() + (weekIdx - 1) * 7 + dayIdx);
  return toLocalIso(monday);
}
function getWeekOrderKey(weekIdx) {
  return getIsoForWeekDay(weekIdx, 0);
}
function getWeekDayKey(weekIdx, dayIdx) {
  return getIsoForWeekDay(weekIdx, dayIdx);
}
function migrateLegacyWeekKeys() {
  let migrated = false;
  if (state.weekOrder && typeof state.weekOrder === 'object') {
    for (const k of Object.keys(state.weekOrder)) {
      if (/^\d+$/.test(k)) {
        const isoMon = getIsoForWeekDay(Number(k), 0);
        if (!state.weekOrder[isoMon]) state.weekOrder[isoMon] = state.weekOrder[k];
        delete state.weekOrder[k];
        migrated = true;
      }
    }
  }
  const migrateDayMap = (mapObj) => {
    if (!mapObj || typeof mapObj !== 'object') return;
    for (const k of Object.keys(mapObj)) {
      const m = k.match(/^w(\d+)_d(\d+)$/);
      if (m) {
        const iso = getIsoForWeekDay(Number(m[1]), Number(m[2]));
        if (!mapObj[iso]) mapObj[iso] = mapObj[k];
        delete mapObj[k];
        migrated = true;
      }
    }
  };
  migrateDayMap(state.envPrefs);
  migrateDayMap(state.customOverrides);
  if (migrated) safeStorageSet('tricoach_v13', JSON.stringify(state));
}
migrateLegacyWeekKeys();

function getEffectivePlanStartDate() {
  const v = String(state.planStartDate || '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
}
function isIsoBeforePlanStart(iso) {
  const start = getEffectivePlanStartDate();
  return Boolean(start && iso && iso < start);
}
function formatShortFrDate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}
function setPlanStartDate(val) {
  const clean = /^\d{4}-\d{2}-\d{2}$/.test(String(val || '').trim()) ? String(val).trim() : '';
  state.planStartDate = clean;
  state.planStartMonday = clean ? getMondayIso(parseLocalDate(clean)) : getMondayIso(new Date());
  saveState();
  renderAll();
  ensureAutoAiPlanning(state.activeWeek);
  showToast(clean ? `📅 Démarrage du plan fixé au ${formatShortFrDate(clean)}` : '📅 Date de démarrage réinitialisée');
}
function setPlanStartNextMonday() {
  const nextMon = addDaysIso(getMondayIso(new Date()), 7);
  setPlanStartDate(nextMon);
}
function setPlanStartPhaseMode(val) {
  const mode = ['auto', 'base', 'build'].includes(val) ? val : 'auto';
  state.planStartPhaseMode = mode;
  saveState();
  renderAll();
  const labels = {
    auto: 'Auto (selon tes 6 dernières semaines)',
    base: 'Base aérobie forcée',
    build: 'Build / Intervalles activé'
  };
  showToast(`🎯 Phase de démarrage : ${labels[mode]}`);
}

function autoAdvanceActiveWeek(persist = false) {
  const currentMonday = getMondayIso(new Date());
  const isNewWeek = !!(state.lastSeenMonday && state.lastSeenMonday < currentMonday);
  if (!state.planStartMonday) {
    state.planStartMonday = state.planStartDate ? getMondayIso(parseLocalDate(state.planStartDate)) : currentMonday;
  }
  if (isNewWeek) state.activeWeek = 1;
  state.lastSeenMonday = currentMonday;
  if (persist) saveState();
  return isNewWeek;
}

// ================= CSS NATATION (ALLURE AU 100m) =================
function parseCssSeconds() {
  const raw = String(state.profile.css || '1:50').trim();
  const parts = raw.split(':');
  if (parts.length === 2) {
    const m = parseInt(parts[0], 10) || 1;
    const s = parseInt(parts[1], 10) || 0;
    return Math.max(60, Math.min(240, m * 60 + s));
  }
  const n = parseInt(raw, 10);
  return (n >= 60 && n <= 240) ? n : 110;
}
function formatSwimPace(sec) {
  const s = Math.max(45, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function parseSwimTimeSec(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  const parts = s.split(':');
  if (parts.length === 2) {
    const m = parseInt(parts[0], 10);
    const sec = parseInt(parts[1], 10);
    if (!isNaN(m) && !isNaN(sec) && m >= 0 && sec >= 0 && sec < 60) return m * 60 + sec;
    return null;
  }
  const n = parseInt(s, 10);
  return (!isNaN(n) && n > 0) ? n : null;
}
function calcCssFromTest() {
  const t200 = parseSwimTimeSec(document.getElementById('pCss200')?.value);
  const t400 = parseSwimTimeSec(document.getElementById('pCss400')?.value);
  if (!t200 || !t400 || t400 <= t200) {
    showToast("Saisis des temps valides (mm:ss) avec 400m > 200m");
    return;
  }
  const cssSec = (t400 - t200) / 2;
  const cssFormatted = formatSwimPace(cssSec);
  const cssEl = document.getElementById('pCss');
  if (cssEl) cssEl.value = cssFormatted;
  state.profile.css = cssFormatted;
  state.profile.css200 = document.getElementById('pCss200').value.trim();
  state.profile.css400 = document.getElementById('pCss400').value.trim();
  saveState();
  renderZones();
  renderAll();
  showToast(`🏊 CSS calculé : ${cssFormatted}/100m !`);
}
function getSwimTargetText(isQuality) {
  const css = parseCssSeconds();
  return isQuality
    ? `Allure CSS : <strong>${formatSwimPace(css)}/100m</strong> (200m ≈ ${formatSwimPace(css*2)} · 400m ≈ ${formatSwimPace(css*4)})`
    : `Endurance Z2 : <strong>${formatSwimPace(css + 8)}–${formatSwimPace(css + 14)}/100m</strong> (relâché)`;
}

// ================= POLARISATION RÉALISÉE (28 JOURS · INTERVALS.ICU) =================
function computeActualPolarization28d() {
  const cutoff28 = addDaysIso(getTodayIso(), -27);
  const acts = (Array.isArray(state.activities28d) ? state.activities28d : [])
    .filter(a => {
      const d = (a.start_date_local || '').slice(0, 10);
      return d >= cutoff28;
    });
  if (!acts.length) return null;
  let lowSec = 0, highSec = 0, hasZoneData = false;
  acts.forEach(a => {
    const zt = a.icu_zone_times;
    if (Array.isArray(zt) && zt.length >= 3) {
      hasZoneData = true;
      // Zones 1-2 = index 0,1 ; Zones 3+ = index 2..
      zt.forEach((z, idx) => {
        const secs = typeof z === 'number' ? z : (Number(z?.secs) || 0);
        if (idx <= 1) lowSec += secs;
        else highSec += secs;
      });
    } else if (a.moving_time) {
      // Estimation de repli par IF si pas de temps en zone
      const ifVal = Number(a.icu_intensity) || 0;
      if (ifVal > 0 && ifVal < 78) lowSec += a.moving_time;
      else if (ifVal >= 78) { lowSec += a.moving_time * 0.5; highSec += a.moving_time * 0.5; }
    }
  });
  const total = lowSec + highSec;
  if (total <= 0) return null;
  return {
    lowPct: Math.round((lowSec / total) * 100),
    highPct: Math.round((highSec / total) * 100),
    hours: (total / 3600).toFixed(1),
    exact: hasZoneData
  };
}

// ================= COMPARATIF PRÉVU / RÉALISÉ MULTI-ACTIVITÉS (INTERVALS.ICU) =================
function getActualActivityForDay(weekIdx, dayIdx, plannedWorkout) {
  const acts = Array.isArray(state.activities28d) ? state.activities28d : [];
  if (!acts.length) return null;
  const iso = getIsoForWeekDay(weekIdx, dayIdx);
  const sameDay = acts.filter(a => (a.start_date_local || '').slice(0, 10) === iso);
  if (!sameDay.length) return null;
  if (sameDay.length === 1) return sameDay[0];
  // Agrégation multi-activités (brique vélo+CAP, tennis+renfo, etc.)
  const totalSec = sameDay.reduce((s, a) => s + (Number(a.moving_time) || 0), 0);
  const totalTss = sameDay.reduce((s, a) => s + (Number(a.icu_training_load) || 0), 0);
  const names = sameDay.map(a => a.name || a.type).join(' + ');
  const main = sameDay.reduce((best, cur) => (cur.moving_time || 0) > (best.moving_time || 0) ? cur : best, sameDay[0]);
  return {
    ...main,
    moving_time: totalSec,
    icu_training_load: totalTss,
    name: names,
    multiCount: sameDay.length
  };
}

function comparePlannedVsActual(planned, actual, iso) {
  const todayIso = getTodayIso();
  if (isIsoBeforePlanStart(iso)) {
    if (!actual) {
      return { status: 'preplan', badge: 'gris', label: 'Avant plan', durDiffPct: 0, tssDiffPct: 0, summary: '' };
    }
    const actualMin = Math.round((actual.moving_time || 0) / 60);
    const actualTss = Math.round(Number(actual.icu_training_load) || 0);
    return {
      status: 'preplan', badge: 'blue', label: 'Hors plan',
      actualMin, actualTss, durDiffPct: 0, tssDiffPct: 0,
      summary: `Avant le démarrage du plan (${formatShortFrDate(getEffectivePlanStartDate())}) · réalisé : ${actualMin}'${actualTss ? ` · TSS ${actualTss}` : ''}.${formatInternalMetrics(actual)}`
    };
  }
  if (!planned || Number(planned.dur) <= 0) {
    if (!actual) {
      return { status: 'rest', badge: 'gris', label: 'Repos', durDiffPct: 0, tssDiffPct: 0, summary: '' };
    }
    const actualMin = Math.round((actual.moving_time || 0) / 60);
    const actualTss = Math.round(Number(actual.icu_training_load) || 0);
    return {
      status: 'over', badge: 'amber', label: 'Activité bonus',
      actualMin, actualTss, durDiffPct: 0, tssDiffPct: 0,
      summary: `Repos prévu, réalisé : ${actualMin}'${actualTss ? ` · TSS ${actualTss}` : ''}.${formatInternalMetrics(actual)}`
    };
  }
  if (!actual) {
    if (iso < todayIso) {
      return { status: 'missed', badge: 'rouge', label: 'Non réalisée', durDiffPct: -100, tssDiffPct: -100, summary: 'Séance passée non détectée dans Intervals.icu.' };
    }
    return { status: 'pending', badge: 'gris', label: 'À venir', durDiffPct: 0, tssDiffPct: 0, summary: '' };
  }
  const actualMin = Math.round((actual.moving_time || 0) / 60);
  const actualTss = Math.round(Number(actual.icu_training_load) || 0);
  const durRatio = planned.dur > 0 ? actualMin / planned.dur : 1;
  const tssRatio = planned.tss > 0 ? actualTss / planned.tss : 1;
  const durDiffPct = Math.round((durRatio - 1) * 100);
  const tssDiffPct = planned.tss > 0 && actualTss > 0 ? Math.round((tssRatio - 1) * 100) : 0;

  // Classify compliance
  if (durRatio >= 0.85 && durRatio <= 1.15 && (!actualTss || (tssRatio >= 0.80 && tssRatio <= 1.25))) {
    return {
      status: 'ok', badge: 'green', label: 'Conforme ✓',
      actualMin, actualTss, durDiffPct, tssDiffPct,
      summary: `Réalisé : ${actualMin}' (prévu ${planned.dur}')${actualTss ? ` · TSS ${actualTss} (prévu ${planned.tss})` : ''}.${formatInternalMetrics(actual)}`
    };
  }
  if (durRatio > 1.15 || (actualTss && tssRatio > 1.25)) {
    return {
      status: 'over', badge: 'amber', label: 'Surcharge ↑',
      actualMin, actualTss, durDiffPct, tssDiffPct,
      summary: `Réalisé : ${actualMin}' (${durDiffPct > 0 ? '+' : ''}${durDiffPct}%)${actualTss ? ` · TSS ${actualTss} (${tssDiffPct > 0 ? '+' : ''}${tssDiffPct}%)` : ''}.${formatInternalMetrics(actual)}`
    };
  }
  return {
    status: 'under', badge: 'red', label: 'Allégée / Écourtée ↓',
    actualMin, actualTss, durDiffPct, tssDiffPct,
    summary: `Réalisé : ${actualMin}' (${durDiffPct}%)${actualTss ? ` · TSS ${actualTss} (${tssDiffPct}%)` : ''}.${formatInternalMetrics(actual)}`
  };
}


// ================= V13 : MÉTRIQUES INTERNES (DÉRIVE / EF / VI) =================
function formatInternalMetrics(actual) {
  if (!actual) return '';
  const parts = [];
  if (typeof actual.decoupling === 'number' && !isNaN(actual.decoupling)) {
    const d = actual.decoupling.toFixed(1);
    const flag = actual.decoupling > 5 ? ' ⚠️ dérive élevée' : (actual.decoupling <= 3 ? ' (stable)' : '');
    parts.push(`Dérive FC : ${d}%${flag}`);
  }
  if (typeof actual.icu_efficiency_factor === 'number' && actual.icu_efficiency_factor > 0) {
    parts.push(`EF : ${actual.icu_efficiency_factor.toFixed(2)}`);
  }
  if (typeof actual.icu_variability_index === 'number' && actual.icu_variability_index > 0) {
    const vi = actual.icu_variability_index.toFixed(2);
    const viFlag = actual.icu_variability_index > 1.08 ? ' (à-coups)' : '';
    parts.push(`VI : ${vi}${viFlag}`);
  }
  return parts.length ? ` | ${parts.join(' · ')}` : '';
}

// ================= V13 : AUTO-CALIBRATION PHYSIOLOGIQUE =================
function detectAutoCalibration() {
  const acts = Array.isArray(state.activities28d) ? state.activities28d : [];
  let suggestedFtp = null;
  let suggestedRhr = null;
  const curFtp = Number(state.profile.ftp) || 310;

  // Cherche la meilleure eFTP fiable (jamais d'estimation basse ponctuelle d'une sortie Z2)
  const minPlausibleFtp = Math.round(curFtp * 0.80);
  acts.forEach(a => {
    const eftp = Number(a.icu_eftp || a.icu_ftp || 0);
    if (eftp >= minPlausibleFtp && eftp <= 550 && (!suggestedFtp || eftp > suggestedFtp)) {
      suggestedFtp = Math.round(eftp);
    }
  });
  if (suggestedFtp && Math.abs(suggestedFtp - curFtp) < 5) suggestedFtp = null;

  // Vérifie la FC repos du profil vs restingHR mesurée
  const parts = String(state.profile.hr || '42/186').split('/');
  const curRhr = parseInt(parts[0], 10) || 42;
  const measRhr = Number(state.metrics.rhr) || 0;
  if (measRhr >= 35 && measRhr <= 90 && Math.abs(measRhr - curRhr) >= 3) {
    suggestedRhr = Math.round(measRhr);
  }

  if (suggestedFtp || suggestedRhr) {
    state.pendingCalib = { ftp: suggestedFtp, rhr: suggestedRhr };
  } else {
    state.pendingCalib = null;
  }
}

function applyAutoCalibration() {
  if (!state.pendingCalib) return;
  if (state.pendingCalib.ftp) state.profile.ftp = state.pendingCalib.ftp;
  if (state.pendingCalib.rhr) {
    const parts = String(state.profile.hr || '42/186').split('/');
    const mhr = parts[1] ? parts[1].trim() : '186';
    state.profile.hr = `${state.pendingCalib.rhr}/${mhr}`;
  }
  state.pendingCalib = null;
  saveState();
  renderAll();
  showToast('🎯 Zones physiologiques mises à jour !');
}

function dismissAutoCalibration() {
  state.pendingCalib = null;
  saveState();
  renderDashboard();
}

function getRecentComplianceImpact(precomputedWeek = null) {
  // Analyse les 3 derniers jours (avant aujourd'hui) de la semaine active
  const todayIso = getTodayIso();
  const dToday = parseLocalDate(todayIso);
  const baseWeek = precomputedWeek || buildWeekPlan(state.activeWeek);
  let missedCount = 0;
  let overCount = 0;
  let underCount = 0;
  const details = [];
  const overDetails = [];
  const underDetails = [];
  const missedDetails = [];

  for (let i = 0; i < 7; i++) {
    const iso = getIsoForWeekDay(state.activeWeek, i);
    if (iso >= todayIso) continue;
    if (isIsoBeforePlanStart(iso)) continue;
    const daysAgo = Math.round((dToday - parseLocalDate(iso)) / (24 * 3600 * 1000));
    if (daysAgo > 3) continue;
    const p = baseWeek[i];
    const act = getActualActivityForDay(state.activeWeek, i, p);
    const cmp = comparePlannedVsActual(p, act, iso);
    if (cmp.status === 'over') {
      overCount++;
      const pct = cmp.tssDiffPct || cmp.durDiffPct || 0;
      const msg = pct > 0 ? `${p.day} +${pct}%` : `${p.day} activité bonus`;
      overDetails.push(msg);
      details.push(pct > 0 ? `${p.day} surcharge (+${pct}%)` : `${p.day} activité bonus`);
    } else if (cmp.status === 'under') {
      underCount++;
      const msg = `${p.day} ${cmp.durDiffPct}%`;
      underDetails.push(msg);
      details.push(`${p.day} écourtée (${cmp.durDiffPct}%)`);
    } else if (cmp.status === 'missed') {
      missedCount++;
      missedDetails.push(p.day);
      details.push(`${p.day} manquée`);
    }
  }
  return { missedCount, overCount, underCount, details, overDetails, underDetails, missedDetails };
}

// ================= MOTEUR DE PROGRESSIVITÉ & BLOCS 3:1 =================
function computeDisciplineBaseline() {
  const todayIso = getTodayIso();
  const cutoff42 = addDaysIso(todayIso, -41);
  const cutoff14 = addDaysIso(todayIso, -13);
  const acts = (Array.isArray(state.activities28d) ? state.activities28d : [])
    .filter(a => (a.start_date_local || '').slice(0, 10) >= cutoff42);
  const stats = {
    swim: { min42: 0, sessions42: 0, sessions14: 0, lowSec: 0, highSec: 0, hasZones: false },
    ride: { min42: 0, sessions42: 0, sessions14: 0, lowSec: 0, highSec: 0, hasZones: false },
    run: { min42: 0, sessions42: 0, sessions14: 0, lowSec: 0, highSec: 0, hasZones: false }
  };
  acts.forEach(a => {
    const movSec = Number(a.moving_time) || 0;
    const min = movSec / 60;
    const dStr = (a.start_date_local || '').slice(0, 10);
    const isRecent14 = dStr >= cutoff14;
    let key = null;
    if (/swim/i.test(a.type)) key = 'swim';
    else if (/ride|bike|virtualride/i.test(a.type)) key = 'ride';
    else if (/run/i.test(a.type)) key = 'run';
    if (!key) return;
    stats[key].min42 += min;
    stats[key].sessions42++;
    if (isRecent14) stats[key].sessions14++;

    const zt = a.icu_zone_times;
    if (Array.isArray(zt) && zt.length >= 3) {
      stats[key].hasZones = true;
      zt.forEach((z, idx) => {
        const secs = typeof z === 'number' ? z : (Number(z?.secs) || 0);
        if (idx <= 1) stats[key].lowSec += secs;
        else stats[key].highSec += secs;
      });
    } else if (movSec > 0) {
      const ifVal = Number(a.icu_intensity) || 0;
      if (ifVal > 0 && ifVal < 78) stats[key].lowSec += movSec;
      else if (ifVal >= 78) { stats[key].lowSec += movSec * 0.5; stats[key].highSec += movSec * 0.5; }
    }
  });
  const thresholds = {
    swim: { minSessions42: 2, minAvgWeek: 15, baseMinAvg: 25 },
    ride: { minSessions42: 2, minAvgWeek: 30, baseMinAvg: 55 },
    run: { minSessions42: 2, minAvgWeek: 25, baseMinAvg: 40 }
  };
  const overrides = { swim: state.profile.overrideSwim, ride: state.profile.overrideRide, run: state.profile.overrideRun };
  const out = {};
  for (const [disc, s] of Object.entries(stats)) {
    const avgMin = s.min42 / 6;
    const th = thresholds[disc];
    const ov = overrides[disc] || 'auto';
    // Reprise uniquement après vraie coupure (seuils par sport) ; sortie rapide dès 2 séances sur les 14 derniers jours
    let isComeback = (s.sessions42 < th.minSessions42 || avgMin < th.minAvgWeek);
    if (s.sessions14 >= 2) isComeback = false;
    if (!state.activities28d && disc === 'run') isComeback = false;
    if (ov === 'comeback') isComeback = true;
    if (ov === 'normal') isComeback = false;

    const totalZoneSec = s.lowSec + s.highSec;
    const highPct = totalZoneSec > 0 ? Math.round((s.highSec / totalZoneSec) * 100) : 0;
    const hasBase = !isComeback && s.sessions42 >= (th.minSessions42 + 2) && avgMin >= th.baseMinAvg;
    const hasIntensity = hasBase && s.sessions14 >= 2 && highPct >= 8;
    const readiness = isComeback ? 'comeback' : (hasIntensity ? 'ready' : (hasBase ? 'transition' : 'base'));
    const readinessLabel = readiness === 'comeback'
      ? 'Reprise'
      : (readiness === 'ready' ? 'Intervalles OK' : (readiness === 'transition' ? 'Base acquise' : 'Base à bâtir'));

    out[disc] = {
      avgMinWeek: Math.round(avgMin),
      sessions42: s.sessions42,
      sessions14: s.sessions14,
      highPct,
      hasZones: s.hasZones,
      hasZoneEstimate: totalZoneSec > 0,
      hasBase,
      hasIntensity,
      readiness,
      readinessLabel,
      isComeback,
      intensityFactor: isComeback && disc === 'ride' ? 0.85 : 1.0,
      maxLongMin: isComeback && disc === 'ride' ? 75 : (isComeback && disc === 'run' ? 45 : null)
    };
  }
  return out;
}

function computePlanStartProfile(precomputedBaseline = null) {
  const b = precomputedBaseline || computeDisciplineBaseline();
  const modePref = ['auto', 'base', 'build'].includes(state.planStartPhaseMode) ? state.planStartPhaseMode : 'auto';
  const discNames = { swim: 'Nat', ride: 'Vélo', run: 'CAP' };
  const readyDiscs = ['swim', 'ride', 'run'].filter(d => b[d].readiness === 'ready');
  const baseDiscs = ['swim', 'ride', 'run'].filter(d => b[d].readiness === 'ready' || b[d].readiness === 'transition');
  const comebackDiscs = ['swim', 'ride', 'run'].filter(d => b[d].readiness === 'comeback');
  const m = state.metrics || {};
  const acwr = m.ctl > 0 ? (m.atl / m.ctl) : 1.0;
  const overloaded = acwr > 1.28;

  // Contexte 42j des sports annexes (tennis, etc.) — charge globale hors base spécifique tri
  const cutoff42 = addDaysIso(getTodayIso(), -41);
  const side42Dates = new Set();
  let side42Count = 0;
  (Array.isArray(state.tennisLogs) ? state.tennisLogs : []).forEach(t => {
    if (!t || !t.date || t.date < cutoff42) return;
    if (t.sportKey === 'shift_hard' || t.impact === 'shift') return;
    side42Dates.add(`${t.date}|${Math.round(Number(t.dur) || 0)}`);
    side42Count++;
  });
  (Array.isArray(state.activities28d) ? state.activities28d : []).forEach(a => {
    const dStr = (a.start_date_local || '').slice(0, 10);
    if (!dStr || dStr < cutoff42) return;
    if (/tennis/i.test(a.type || '')) {
      const key = `${dStr}|${Math.round((Number(a.moving_time) || 0) / 60)}`;
      if (!side42Dates.has(key)) { side42Dates.add(key); side42Count++; }
    }
  });
  const side42Suffix = side42Count > 0 ? ` · ${side42Count} séan. tennis/annexes (42j) hors base spécifique tri.` : '';

  if (modePref === 'base') {
    return {
      modePref,
      mode: 'forced_base',
      phase: 'base',
      label: 'Base aérobie (forcée)',
      shortLabel: 'Base forcée',
      reason: `Mode manuel : reprise progressive en endurance fondamentale Z1–Z2.${side42Suffix}`,
      loadFactor: 0.88,
      allowIntervals: false,
      allowQualityTouch: false,
      side42Count,
      readyDiscs,
      baseDiscs,
      comebackDiscs
    };
  }
  if (modePref === 'build') {
    return {
      modePref,
      mode: 'forced_build',
      phase: 'build',
      label: 'Build / Intervalles (forcé)',
      shortLabel: 'Build forcé',
      reason: (comebackDiscs.length
        ? `Mode manuel actif (prudence maintenue sur ${comebackDiscs.map(d => discNames[d]).join(', ')} en reprise).`
        : 'Mode manuel : intensité et intervalles autorisés dès le démarrage.') + side42Suffix,
      loadFactor: 1.0,
      allowIntervals: true,
      allowQualityTouch: true,
      side42Count,
      readyDiscs,
      baseDiscs,
      comebackDiscs
    };
  }

  // Mode Auto déterministe sur les 42 derniers jours
  const details = ['ride', 'run', 'swim']
    .map(d => `${discNames[d]} (${b[d].readinessLabel}${b[d].hasZoneEstimate ? `, ${b[d].highPct}% Z3+` : ''})`)
    .join(' · ');

  if (readyDiscs.length > 0 && !overloaded) {
    const readyTxt = readyDiscs.map(d => discNames[d]).join(', ');
    return {
      modePref,
      mode: 'auto_build',
      phase: 'build',
      label: `Transition active (${readyTxt})`,
      shortLabel: 'Transition active',
      reason: `Auto 6 sem. → ${details}. Base et intensité présentes : 1 séance qualité maîtrisée autorisée sur ${readyTxt}.${side42Suffix}`,
      loadFactor: 0.95,
      allowIntervals: true,
      allowQualityTouch: true,
      side42Count,
      readyDiscs,
      baseDiscs,
      comebackDiscs
    };
  }
  if (readyDiscs.length > 0 && overloaded) {
    return {
      modePref,
      mode: 'auto_transition',
      phase: 'base',
      label: 'Consolidation (fatigue élevée)',
      shortLabel: 'Consolidation Z2',
      reason: `Auto 6 sem. → ${details}. Charge aiguë élevée (ACWR ${acwr.toFixed(2)}), consolidation Z2 avant d'ajouter de l'intensité.${side42Suffix}`,
      loadFactor: 0.85,
      allowIntervals: false,
      allowQualityTouch: false,
      side42Count,
      readyDiscs,
      baseDiscs,
      comebackDiscs
    };
  }
  if (baseDiscs.length >= 2 || (baseDiscs.length >= 1 && comebackDiscs.length <= 1)) {
    const baseTxt = baseDiscs.map(d => discNames[d]).join(', ');
    return {
      modePref,
      mode: 'auto_transition',
      phase: 'base',
      label: `Base acquise (${baseTxt})`,
      shortLabel: overloaded ? 'Consolidation Z2' : 'Base acquise · 1 qualité douce',
      reason: overloaded
        ? `Auto 6 sem. → Charge aiguë élevée (ACWR ${acwr.toFixed(2)}), consolidation Z2 avant d'ajouter de l'intensité.${side42Suffix}`
        : `Auto 6 sem. → ${details}. Peu de Z3+ mesuré : Z2 dominant + 1 séance qualité douce (tempo / sweet spot / blocs CSS, 10–15 % Z3+ hors reprise).${side42Suffix}`,
      loadFactor: overloaded ? 0.85 : 0.92,
      allowIntervals: false,
      allowQualityTouch: !overloaded,
      side42Count,
      readyDiscs,
      baseDiscs,
      comebackDiscs
    };
  }
  return {
    modePref,
    mode: 'auto_base',
    phase: 'base',
    label: 'Base aérobie',
    shortLabel: 'Base aérobie',
    reason: `Auto 6 sem. → ${details}. Volume ou régularité limités : construction aérobie Z1–Z2 prioritaire.${side42Suffix}`,
    loadFactor: 0.82,
    allowIntervals: false,
    allowQualityTouch: false,
    side42Count,
    readyDiscs,
    baseDiscs,
    comebackDiscs
  };
}


// ================= DÉTECTION & BLOC PROGRESSION 10 KM =================
function parseTargetTimeSeconds(str) {
  if (!str) return null;
  const s = String(str).trim().toLowerCase();
  // Format hh:mm:ss or mm:ss
  const hm = s.match(/^(\d{1,2})\s*[h:]\s*(\d{1,2})(?:\s*[:m]\s*(\d{1,2}))?$/);
  if (hm) {
    const a = parseInt(hm[1], 10);
    const b = parseInt(hm[2], 10);
    const c = hm[3] !== undefined ? parseInt(hm[3], 10) : null;
    if (s.includes('h')) return a * 3600 + b * 60 + (c || 0);
    if (c !== null) return a * 3600 + b * 60 + c;
    return a * 60 + b;
  }
  // Format 38'30" or 38'
  const ap = s.match(/^(\d{2,3})\s*'\s*(\d{1,2})?/);
  if (ap) return parseInt(ap[1], 10) * 60 + (ap[2] ? parseInt(ap[2], 10) : 0);
  // Format 38min or 38
  const mn = s.match(/^(\d{2,3})\s*(?:min|mn|m)?$/);
  if (mn) return parseInt(mn[1], 10) * 60;
  return null;
}

function getActiveRunGoal(weekIdx) {
  const goals = getGoalsWithCountdown();
  const weekOffsetDays = (weekIdx - 1) * 7;
  const vma = Number(state.profile.vma) || 18.5;
  const match = goals.find(g => {
    const n = g.name || '';
    const rel = g.daysTo - weekOffsetDays;
    if (rel < 0) return false;
    if (/marathon/i.test(n) && !/semi/i.test(n) && rel <= 112) return true;
    if (/semi|half|21[.,]?1|21\s*k/i.test(n) && rel <= 84) return true;
    if (/10\s*k|10\s*km|10000/i.test(n) && rel <= 70) return true;
    return false;
  });
  if (!match) return null;
  const n = match.name || '';
  const relDays = match.daysTo - weekOffsetDays;
  const weeksOut = Math.max(1, Math.ceil(relDays / 7));
  let type = '10k', label = '10 km', paceTag = 'AS10', distKm = 10, defaultVmaPct = 0.88;
  if (/marathon/i.test(n) && !/semi/i.test(n)) {
    type = 'marathon'; label = 'Marathon'; paceTag = 'AS42'; distKm = 42.195; defaultVmaPct = 0.78;
  } else if (/semi|half|21[.,]?1|21\s*k/i.test(n)) {
    type = 'semi'; label = 'Semi-marathon'; paceTag = 'AS21'; distKm = 21.0975; defaultVmaPct = 0.84;
  }
  const targetSec = parseTargetTimeSeconds(match.targetTime);
  const targetPaceSec = targetSec ? (targetSec / distKm) : (3600 / (vma * defaultVmaPct));
  const targetKmh = 3600 / targetPaceSec;
  const pacePct = Math.round((targetKmh / vma) * 100);
  const paceStr = `${Math.floor(targetPaceSec / 60)}'${String(Math.round(targetPaceSec % 60)).padStart(2, '0')}"/km`;
  return { goal: match, type, label, paceTag, distKm, relDays, weeksOut, as10PaceSec: targetPaceSec, as10Kmh: targetKmh, targetKmh, pacePct, paceStr, estimated: !targetSec };
}
function getActive10kGoal(weekIdx) { return getActiveRunGoal(weekIdx); }

function getRunProgressionWorkout(weeksOut, info) {
  if (!info || info.type === '10k') return get10kProgressionWorkout(weeksOut, info);
  const p = info.paceStr;
  const kmh = info.targetKmh.toFixed(1);
  const vma = Number(state.profile.vma) || 18.5;
  const kHr = getKarvonenZ2HrPct();
  const wuHr = `${kHr.lowPct}-${kHr.highPct}% HR`;
  const cdHr = `${kHr.coolLowPct}-${kHr.coolHighPct}% HR`;
  const specPace = `${kmhRangeToIvPace(info.targetKmh * 1.015, info.targetKmh * 0.985)} Pace`;

  if (info.type === 'semi') {
    if (weeksOut >= 9) {
      const pL = formatPace(vma * 0.90), pH = formatPace(vma * 0.93);
      return {
        name: `Spé Semi (S-${weeksOut}) · 6×1000m Seuil`,
        format: "Développement seuil",
        dur: 56, zLow: 32, zHigh: 24, tss: 72,
        targetOutdoor: `Blocs <strong>${pH}–${pL}</strong> (90–93 % VMA)`,
        targetIndoor: `Blocs <strong>${(vma*0.90).toFixed(1)}–${(vma*0.93).toFixed(1)} km/h</strong> (90–93 % VMA)`,
        desc: `15' échauff. Z2, 6×1000m à 90–93 % VMA (~${pL}, r=1'30 trot), 10' retour au calme.`,
        ivDoc: `Warmup\n- 15m ${wuHr}\n\n6x\n- 1000mtr ${vmaRangeToIvPace(0.90, 0.93, vma)} Pace\n- 1m30s\n\nCooldown\n- 10m ${cdHr}`
      };
    }
    if (weeksOut >= 6) {
      return {
        name: `Spé Semi (S-${weeksOut}) · 3×2000m AS21 (${p})`,
        format: "Entrée spécifique AS21",
        dur: 60, zLow: 30, zHigh: 30, tss: 78,
        targetOutdoor: `Allure spécifique AS21 <strong>${p}</strong>`,
        targetIndoor: `Allure spécifique AS21 <strong>${kmh} km/h</strong> (${p})`,
        desc: `15' échauff. Z2, 3×2000m à allure cible semi (${p}, r=2'00 trot), 10' retour au calme.`,
        ivDoc: `Warmup\n- 15m ${wuHr}\n\n3x\n- 2000mtr ${specPace}\n- 2m\n\nCooldown\n- 10m ${cdHr}`
      };
    }
    if (weeksOut >= 4) {
      return {
        name: `Spé Semi (S-${weeksOut}) · 3×3000m AS21 (${p})`,
        format: "Soutien spécifique AS21",
        dur: 68, zLow: 32, zHigh: 36, tss: 88,
        targetOutdoor: `Allure spécifique AS21 <strong>${p}</strong>`,
        targetIndoor: `Allure spécifique AS21 <strong>${kmh} km/h</strong> (${p})`,
        desc: `15' échauff. Z2, 3×3000m à AS21 (${p}, r=2'30 trot), 10' retour au calme.`,
        ivDoc: `Warmup\n- 15m ${wuHr}\n\n3x\n- 3000mtr ${specPace}\n- 2m30s\n\nCooldown\n- 10m ${cdHr}`
      };
    }
    if (weeksOut >= 2) {
      return {
        name: `Spé Semi (S-${weeksOut}) · 2×4000m AS21 (${p})`,
        format: "Pic spécifique AS21",
        dur: 70, zLow: 32, zHigh: 38, tss: 90,
        targetOutdoor: `Allure spécifique AS21 <strong>${p}</strong>`,
        targetIndoor: `Allure spécifique AS21 <strong>${kmh} km/h</strong> (${p})`,
        desc: `15' échauff. Z2, 2×4000m fluides à AS21 (${p}, r=3'00 trot), 10' retour au calme.`,
        ivDoc: `Warmup\n- 15m ${wuHr}\n\n2x\n- 4000mtr ${specPace}\n- 3m\n\nCooldown\n- 10m ${cdHr}`
      };
    }
    return {
      name: `Spé Semi (S-1 Affûtage) · 3×1000m AS21`,
      format: "Affûtage & fraîcheur",
      dur: 40, zLow: 28, zHigh: 12, tss: 44,
      targetOutdoor: `Rappel AS21 <strong>${p}</strong> (très facile)`,
      targetIndoor: `Rappel AS21 <strong>${kmh} km/h</strong> (${p}, très facile)`,
      desc: `15' échauff. Z2 souple, 3×1000m relâchés à AS21 (${p}, r=2'00 trot), 10' calme.`,
      ivDoc: `Warmup\n- 15m ${wuHr}\n\n3x\n- 1000mtr ${specPace}\n- 2m\n\nCooldown\n- 10m ${cdHr}`
    };
  }

  // Marathon
  if (weeksOut >= 10) {
    return {
      name: `Spé Marathon (S-${weeksOut}) · 2×15' AS42 (${p})`,
      format: "Entrée spécifique AS42",
      dur: 60, zLow: 30, zHigh: 30, tss: 72,
      targetOutdoor: `Allure spécifique AS42 <strong>${p}</strong>`,
      targetIndoor: `Allure spécifique AS42 <strong>${kmh} km/h</strong> (${p})`,
      desc: `15' échauff. Z2, 2×15' à allure marathon (${p}, r=3'00 trot), 12' retour au calme.`,
      ivDoc: `Warmup\n- 15m ${wuHr}\n\n2x\n- 15m ${specPace}\n- 3m\n\nCooldown\n- 12m ${cdHr}`
    };
  }
  if (weeksOut >= 6) {
    return {
      name: `Spé Marathon (S-${weeksOut}) · 3×15' AS42 (${p})`,
      format: "Soutien spécifique AS42",
      dur: 75, zLow: 30, zHigh: 45, tss: 88,
      targetOutdoor: `Allure spécifique AS42 <strong>${p}</strong>`,
      targetIndoor: `Allure spécifique AS42 <strong>${kmh} km/h</strong> (${p})`,
      desc: `15' échauff. Z2, 3×15' à AS42 (${p}, r=3'00 trot), 10' retour au calme.`,
      ivDoc: `Warmup\n- 15m ${wuHr}\n\n3x\n- 15m ${specPace}\n- 3m\n\nCooldown\n- 10m ${cdHr}`
    };
  }
  if (weeksOut >= 3) {
    return {
      name: `Spé Marathon (S-${weeksOut}) · 2×25' AS42 (${p})`,
      format: "Pic spécifique AS42",
      dur: 80, zLow: 30, zHigh: 50, tss: 96,
      targetOutdoor: `Allure spécifique AS42 <strong>${p}</strong>`,
      targetIndoor: `Allure spécifique AS42 <strong>${kmh} km/h</strong> (${p})`,
      desc: `15' échauff. Z2, 2×25' à allure cible marathon (${p}, r=4'00 trot), 10' retour au calme.`,
      ivDoc: `Warmup\n- 15m ${wuHr}\n\n2x\n- 25m ${specPace}\n- 4m\n\nCooldown\n- 10m ${cdHr}`
    };
  }
  return {
    name: `Spé Marathon (S-${weeksOut} Affûtage) · 2×10' AS42`,
    format: "Affûtage & fraîcheur",
    dur: 45, zLow: 25, zHigh: 20, tss: 50,
    targetOutdoor: `Rappel AS42 <strong>${p}</strong> (fluide)`,
    targetIndoor: `Rappel AS42 <strong>${kmh} km/h</strong> (${p}, fluide)`,
    desc: `15' échauff. Z2 souple, 2×10' fluides à AS42 (${p}, r=2'30 trot), 10' retour au calme.`,
    ivDoc: `Warmup\n- 15m ${wuHr}\n\n2x\n- 10m ${specPace}\n- 2m30s\n\nCooldown\n- 10m ${cdHr}`
  };
}
function get10kProgressionWorkout(weeksOut, info) {
  const p = info.paceStr;
  const as10Kmh = info.as10Kmh.toFixed(1);
  const vma = Number(state.profile.vma) || DEFAULTS.vma;
  const kHr = getKarvonenZ2HrPct();
  const wuHr = `${kHr.lowPct}-${kHr.highPct}% HR`;
  const cdHr = `${kHr.coolLowPct}-${kHr.coolHighPct}% HR`;
  const paceRange = `${kmhRangeToIvPace(info.as10Kmh * 1.015, info.as10Kmh * 0.985)} Pace`;
  const pVma = formatPace(vma * 1.0);
  const pVmaHigh = formatPace(vma * 1.02);
  const vmaLowKmh = (vma * 1.0).toFixed(1);
  const vmaHighKmh = (vma * 1.02).toFixed(1);
  const pTransLow = formatPace(vma * 0.92);
  const pTransHigh = formatPace(vma * 0.95);
  const transLowKmh = (vma * 0.92).toFixed(1);
  const transHighKmh = (vma * 0.95).toFixed(1);

  if (weeksOut >= 8) {
    return {
      name: `Spé 10 km (S-${weeksOut}) · 10×400m VMA`,
      format: "Développement VMA",
      dur: 50, zLow: 36, zHigh: 14, tss: 66,
      targetOutdoor: `Blocs <strong>${pVmaHigh}–${pVma}</strong> (100–102 % VMA)`,
      targetIndoor: `Blocs <strong>${vmaLowKmh}–${vmaHighKmh} km/h</strong> (100–102 % VMA)`,
      desc: `15' échauff. Z2 + gammes, 10×400m à 100–102 % VMA (~${pVma}, r=1'15 trot), 10' retour au calme.`,
      ivDoc: `Warmup
- 15m ${wuHr}

10x
- 400mtr ${vmaRangeToIvPace(1.00, 1.02, vma)} Pace
- 1m15s

Cooldown
- 10m ${cdHr}`
    };
  }
  if (weeksOut === 7) {
    return {
      name: `Spé 10 km (S-7) · 6×800m Transition AS10`,
      format: "Transition VMA→AS10",
      dur: 52, zLow: 34, zHigh: 18, tss: 68,
      targetOutdoor: `Blocs <strong>${pTransHigh}–${pTransLow}</strong> (92–95 % VMA)`,
      targetIndoor: `Blocs <strong>${transLowKmh}–${transHighKmh} km/h</strong> (92–95 % VMA)`,
      desc: `15' échauff. Z2, 6×800m à 92–95 % VMA (légèrement plus vite que AS10 ${p}, r=1'30 trot), 10' retour au calme.`,
      ivDoc: `Warmup
- 15m ${wuHr}

6x
- 800mtr ${vmaRangeToIvPace(0.92, 0.95, vma)} Pace
- 1m30s

Cooldown
- 10m ${cdHr}`
    };
  }
  if (weeksOut === 6) {
    return {
      name: `Spé 10 km (S-6) · 6×1000m AS10 (${p})`,
      format: "Entrée spécifique AS10",
      dur: 55, zLow: 31, zHigh: 24, tss: 72,
      targetOutdoor: `Allure spécifique AS10 <strong>${p}</strong>`,
      targetIndoor: `Allure spécifique AS10 <strong>${as10Kmh} km/h</strong> (${p})`,
      desc: `15' échauff. Z2, 6×1000m à allure cible 10 km (${p}, r=1'45 trot), 10' retour au calme.`,
      ivDoc: `Warmup
- 15m ${wuHr}

6x
- 1000mtr ${paceRange}
- 1m45s

Cooldown
- 10m ${cdHr}`
    };
  }
  if (weeksOut === 5) {
    return {
      name: `Spé 10 km (S-5 Décharge) · 3×1000m AS10`,
      format: "Assimilation AS10",
      dur: 45, zLow: 33, zHigh: 12, tss: 50,
      targetOutdoor: `Allure spécifique AS10 <strong>${p}</strong> (fluide)`,
      targetIndoor: `Allure spécifique AS10 <strong>${as10Kmh} km/h</strong> (${p}, fluide)`,
      desc: `15' échauff. Z2, 3×1000m relâchés à AS10 (${p}, r=2'00 trot), 12' retour au calme.`,
      ivDoc: `Warmup
- 15m ${wuHr}

3x
- 1000mtr ${paceRange}
- 2m

Cooldown
- 12m ${cdHr}`
    };
  }
  if (weeksOut === 4) {
    return {
      name: `Spé 10 km (S-4) · 5×1200m AS10 (${p})`,
      format: "Soutien spécifique AS10",
      dur: 58, zLow: 32, zHigh: 26, tss: 76,
      targetOutdoor: `Allure spécifique AS10 <strong>${p}</strong>`,
      targetIndoor: `Allure spécifique AS10 <strong>${as10Kmh} km/h</strong> (${p})`,
      desc: `15' échauff. Z2, 5×1200m à allure cible 10 km (${p}, r=2'00 trot), 10' retour au calme.`,
      ivDoc: `Warmup
- 15m ${wuHr}

5x
- 1200mtr ${paceRange}
- 2m

Cooldown
- 10m ${cdHr}`
    };
  }
  if (weeksOut === 3) {
    return {
      name: `Spé 10 km (S-3 Pic) · 3×2000m AS10 (${p})`,
      format: "Pic spécifique AS10",
      dur: 60, zLow: 33, zHigh: 27, tss: 80,
      targetOutdoor: `Allure spécifique AS10 <strong>${p}</strong>`,
      targetIndoor: `Allure spécifique AS10 <strong>${as10Kmh} km/h</strong> (${p})`,
      desc: `15' échauff. Z2, 3×2000m à allure cible 10 km (${p}, r=2'15 trot), 10' retour au calme.`,
      ivDoc: `Warmup
- 15m ${wuHr}

3x
- 2000mtr ${paceRange}
- 2m15s

Cooldown
- 10m ${cdHr}`
    };
  }
  if (weeksOut === 2) {
    return {
      name: `Spé 10 km (S-2) · 2×2000m + 1000m AS10`,
      format: "Allure & relâchement",
      dur: 52, zLow: 31, zHigh: 21, tss: 68,
      targetOutdoor: `Allure spécifique AS10 <strong>${p}</strong>`,
      targetIndoor: `Allure spécifique AS10 <strong>${as10Kmh} km/h</strong> (${p})`,
      desc: `15' échauff. Z2, 2×2000m + 1×1000m à AS10 (${p}, r=2'00 trot), 10' retour au calme.`,
      ivDoc: `Warmup
- 15m ${wuHr}

Main set
- 2000mtr ${paceRange}
- 2m
- 2000mtr ${paceRange}
- 2m
- 1000mtr ${paceRange}

Cooldown
- 10m ${cdHr}`
    };
  }
  return {
    name: `Spé 10 km (S-1 Affûtage) · 4×400m AS10`,
    format: "Affûtage & fraîcheur",
    dur: 35, zLow: 29, zHigh: 6, tss: 36,
    targetOutdoor: `Rappel AS10 <strong>${p}</strong> (très facile)`,
    targetIndoor: `Rappel AS10 <strong>${as10Kmh} km/h</strong> (${p}, très facile)`,
    desc: `15' échauff. Z2 très souple, 4×400m fluides à AS10 (${p}, r=1'30 marche/trot), 10' calme.`,
    ivDoc: `Warmup
- 15m ${wuHr}

4x
- 400mtr ${paceRange}
- 1m30s

Cooldown
- 10m ${cdHr}`
  };
}

function getGoalsWithCountdown() {
  const todayD = parseLocalDate(getTodayIso());
  return (state.goals || [])
    .filter(g => g.date)
    .map(g => ({
      ...g,
      daysTo: Math.round((parseLocalDate(g.date) - todayD) / (24 * 3600 * 1000))
    }))
    .sort((a, b) => a.daysTo - b.daysTo);
}

function getAdaptiveMissedFactor() {
  const acts = Array.isArray(state.activities28d) ? state.activities28d : [];
  if (!acts.length) return 1.0;
  const todayIso = getTodayIso();
  // Compte uniquement les jours écoulés depuis le démarrage du plan (sur les 7 derniers jours)
  let checked = 0;
  let missed = 0;
  for (let offset = 1; offset <= 7; offset++) {
    const iso = addDaysIso(todayIso, -offset);
    if (isIsoBeforePlanStart(iso)) continue;
    checked++;
    const hasAct = acts.some(a => (a.start_date_local || '').slice(0, 10) === iso);
    if (!hasAct) missed++;
  }
  if (checked < 3) return 1.0;
  // Si >= 5 jours sans séance sur les 7 derniers jours : allègement automatique de 20%
  if (missed >= 5) return 0.80;
  // Si >= 4 jours sans séance : allègement automatique de 10%
  if (missed >= 4) return 0.90;
  return 1.0;
}

function getMesocycleWeekInfo(weekIdx) {
  const planStart = getEffectivePlanStartDate();
  const weekStartIso = getIsoForWeekDay(weekIdx, 0);
  const weekEndIso = getIsoForWeekDay(weekIdx, 6);
  const startProfile = computePlanStartProfile();
  let pos = (weekIdx - 1) % 4;
  if (planStart) {
    const anchorMon = getMondayIso(parseLocalDate(planStart));
    const diffDays = Math.round((parseLocalDate(weekStartIso) - parseLocalDate(anchorMon)) / (24 * 3600 * 1000));
    const blockWeekNum = Math.floor(diffDays / 7);
    if (weekEndIso < planStart) {
      const goals = getGoalsWithCountdown();
      const upcoming = goals.filter(g => g.daysTo >= 0);
      const goalA = upcoming.find(g => g.prio === 'A') || goals.find(g => g.prio === 'A') || null;
      const nextGoal = upcoming[0] || null;
      return {
        weekInBlock: 0,
        loadFactor: startProfile.loadFactor,
        label: `Avant démarrage · ${startProfile.shortLabel} (début le ${formatShortFrDate(planStart)})`,
        phase: startProfile.phase,
        isDeload: false,
        isPrePlan: true,
        prePlanAllowIntervals: startProfile.allowIntervals,
        prePlanAllowQualityTouch: Boolean(startProfile.allowQualityTouch),
        startProfile,
        daysToA: goalA ? goalA.daysTo : null,
        goalA,
        nextGoal,
        focusGoal: nextGoal || goalA
      };
    }
    pos = ((blockWeekNum % 4) + 4) % 4;
  }
  const factors = [1.0, 1.10, 1.21, 0.72];
  const labels = ['Charge S1', 'Charge S2 (+10 %)', 'Charge S3 (Pic du bloc)', 'Décharge S4 (Assimilation)'];
  const goals = getGoalsWithCountdown();
  const upcoming = goals.filter(g => g.daysTo >= 0);
  const goalA = upcoming.find(g => g.prio === 'A') || goals.find(g => g.prio === 'A') || null;
  const nextGoal = upcoming[0] || null;
  const daysToA = goalA ? goalA.daysTo : null;

  // Compute week start/end relative to today to check if an A/B/C goal falls inside or just after this week
  const weekOffsetDays = (weekIdx - 1) * 7;
  const relDaysToA = daysToA !== null ? daysToA - weekOffsetDays : null;
  let phase = 'base';
  if (relDaysToA !== null && relDaysToA >= 0) {
    if (relDaysToA <= 14) phase = 'taper';
    else if (relDaysToA <= 42) phase = 'peak';
    else if (relDaysToA <= 84) phase = 'build';
  }
  // Si la base 6 sem. est déjà solide (ou Build forcé), ne pas rétrograder artificiellement en Base
  if (phase === 'base' && startProfile.phase === 'build' && pos !== 3) {
    phase = 'build';
  }
  for (const g of upcoming) {
    const relDays = g.daysTo - weekOffsetDays;
    if (g.prio === 'A' && relDays >= 0 && relDays <= 14) {
      return { weekInBlock: 4, loadFactor: relDays <= 7 ? 0.50 : 0.65, label: `Affûtage Objectif A (${g.name})`, phase: 'taper', isDeload: true, startProfile, daysToA, goalA, nextGoal, focusGoal: g };
    }
    if (g.prio === 'B' && relDays >= 0 && relDays <= 10) {
      return { weekInBlock: 4, loadFactor: relDays <= 7 ? 0.62 : 0.78, label: `Affûtage Objectif B (${g.name})`, phase: 'taper', isDeload: true, startProfile, daysToA, goalA, nextGoal, focusGoal: g };
    }
  }
  const focusTarget = goalA || nextGoal;
  const focusShort = focusTarget ? String(focusTarget.name || '').trim().slice(0, 22) : '';
  const phaseLabel = phase === 'peak'
    ? (focusShort ? ` · Pic spécifique (${focusShort})` : ' · Pic spécifique')
    : (phase === 'build'
      ? (startProfile.mode === 'forced_build' ? ' · Build / Intervalles (forcé)' : (startProfile.mode === 'auto_build' ? ' · Build / Intervalles (base acquise)' : ' · Build / Spécifique'))
      : ' · Base aérobie');
  const missedFactor = getAdaptiveMissedFactor();
  const adaptedLabel = missedFactor < 1.0 ? ` · Ajustée -${Math.round((1 - missedFactor) * 100)}% (séances manquées)` : '';
  return { weekInBlock: pos + 1, loadFactor: Number((factors[pos] * missedFactor).toFixed(2)), label: labels[pos] + phaseLabel + adaptedLabel, phase, isDeload: pos === 3, startProfile, daysToA, goalA, nextGoal, focusGoal: nextGoal || goalA };
}

function getEffectiveFtp() {
  const baseFtp = Number(state.profile.ftp) || 310;
  return Math.round(baseFtp * computeDisciplineBaseline().ride.intensityFactor);
}

// ================= NAVIGATION =================
function switchTab(id) {
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + id).classList.add('active');
  document.querySelector(`.nav-btn[data-tab="${id}"]`).classList.add('active');
  window.scrollTo(0, 0);
  if (id === 'coach') {
    requestAnimationFrame(() => window.scrollTo(0, 0));
  }
  if (id === 'dashboard') drawChart();
  if (id === 'nutrition') drawNutritionTrendChart();
}

// ================= PUSH INTERVALS.ICU & READINESS =================
function computeAutoReadiness(precomputedWeek = null) {
  const m = state.metrics || {};
  const activePains = getActivePains();
  const hasLoad = typeof m.ctl === 'number' && typeof m.atl === 'number' && m.ctl > 0;
  const hasTsb = typeof m.tsb === 'number' && !isNaN(m.tsb);
  const hasWellness = Boolean((m.hrv && m.hrvAvg) || m.sleepScore || m.rhr || hasTsb || hasLoad);
  let score = 85;
  const reasons = [];
  let hrvDrop = false;
  if (m.hrv && m.hrvAvg) {
    const diffPct = Math.round(((m.hrv - m.hrvAvg) / m.hrvAvg) * 100);
    if (diffPct <= -12) { score -= 22; hrvDrop = true; reasons.push(`VFC en baisse (${diffPct}%)`); }
    else if (diffPct <= -6) { score -= 10; hrvDrop = true; reasons.push(`VFC légèrement basse (${diffPct}%)`); }
    else if (diffPct >= 5) { score += 5; reasons.push(`VFC favorable (+${diffPct}%)`); }
  }
  // FC de repos élevée par rapport à la moyenne des jours précédents
  const todayIsoR = getTodayIso();
  if (typeof m.rhr === 'number' && m.rhr > 0) {
    const w42 = Array.isArray(state.wellness42d) ? state.wellness42d : [];
    const prevRhrs = w42.filter(x => x && x.id && x.id < todayIsoR && Number(x.restingHR) > 0).slice(-14).map(x => Number(x.restingHR));
    if (prevRhrs.length >= 4) {
      const baseRhr = prevRhrs.reduce((a, b) => a + b, 0) / prevRhrs.length;
      const deltaRhr = Math.round(m.rhr - baseRhr);
      if (deltaRhr >= 5) { score -= 12; reasons.push(`FC repos élevée (+${deltaRhr} bpm)`); }
      else if (deltaRhr >= 3) { score -= 5; reasons.push(`FC repos en hausse (+${deltaRhr} bpm)`); }
    }
  }
  // Charge aiguë / chronique (ACWR) — aligné avec l'alerte de surcharge > 1.30
  if (hasLoad) {
    const acwr = m.atl / m.ctl;
    if (acwr > 1.30) {
      score -= 15;
      reasons.push(`Surcharge aiguë (ACWR ${acwr.toFixed(2)})`);
    }
  }
  // Fatigue / Forme (TSB) — adapté aux blocs de charge
  if (hasTsb) {
    if (m.tsb <= -30) {
      score -= 20;
      reasons.push(`Zone de surcharge (TSB ${m.tsb})`);
    } else if (m.tsb <= -20) {
      score -= 8;
      reasons.push(`Fatigue de bloc marquée (TSB ${m.tsb})`);
    }
  }
  // Sommeil court
  const badSleep = Boolean(m.sleepScore && m.sleepScore < 65);
  if (badSleep) { score -= 12; reasons.push(`Sommeil court (${m.sleepScore})`); }

  // Malus croisé modéré (sans double-pénaliser fortement un sommeil déjà compté)
  if (hasTsb && m.tsb <= -15 && (hrvDrop || badSleep)) {
    score -= hrvDrop ? 8 : 4;
    const hasTsbReason = reasons.some(r => r.includes('TSB'));
    reasons.push(hasTsbReason ? 'Charge mal assimilée (récup en baisse)' : `Charge mal assimilée (TSB ${m.tsb} + récup en baisse)`);
  }
  const maxPain = Math.max(0, ...activePains.map(p => p.score));
  if (maxPain >= 7) { score -= 35; reasons.push(`Douleur sévère (${maxPain}/10)`); }
  else if (maxPain >= 4) { score -= 15; reasons.push(`Douleur active (${maxPain}/10)`); }
  const allFbs = Object.values(state.feedbacks || {});
  const cut = addDaysIso(todayIsoR, -2);
  const hardRecent = allFbs.find(f => f.date >= cut && (f.rpe >= 8 || f.feel === 'red'));
  if (hardRecent) { score -= 15; reasons.push(`Séance récente très dure (RPE ${hardRecent.rpe}/10)`); }
  if (Array.isArray(state.activities28d) && state.activities28d.length) {
    const comp = getRecentComplianceImpact(precomputedWeek);
    if (comp.overCount > 0) {
      score -= 12 * comp.overCount;
      const list = (comp.overDetails && comp.overDetails.length) ? comp.overDetails : comp.details;
      reasons.push(`Surcharge récente (${list.join(', ')})`);
    }
    if (comp.underCount > 0) {
      score -= 8;
      const list = (comp.underDetails && comp.underDetails.length) ? comp.underDetails : comp.details;
      reasons.push(`Séance récente écourtée (${list.join(', ')})`);
    }
    if (comp.missedCount > 0 && reasons.length === 0) { reasons.push(`${comp.missedCount} séance(s) récente(s) manquée(s) — reprise douce sans rattrapage forcé`); }
  }
  // Impact récent des sports annexes à fort impact & gardes difficiles (hier ou aujourd'hui)
  const yestIsoR = addDaysIso(todayIsoR, -1);
  const recentLogs = (Array.isArray(state.tennisLogs) ? state.tennisLogs : [])
    .filter(t => t && (t.date === todayIsoR || t.date === yestIsoR));
  const hardShift = recentLogs.find(t => t.sportKey === 'shift_hard' || t.impact === 'shift');
  if (hardShift) {
    score -= 12;
    reasons.push(`Garde difficile / nuit hachée (${hardShift.date === todayIsoR ? "aujourd'hui" : 'hier'})`);
  }
  const highImpactSport = recentLogs.find(t => t.impact === 'high' && t.sportKey !== 'shift_hard');
  if (highImpactSport) {
    score -= 10;
    const spName = highImpactSport.sportName || 'Sport fort impact';
    reasons.push(`${spName} fort impact (${highImpactSport.date === todayIsoR ? "aujourd'hui" : 'hier'})`);
  }
  score = Math.max(20, Math.min(98, score));
  const mode = score >= 75 ? 'green' : score >= 55 ? 'amber' : 'red';
  const fallbackTxt = hasWellness ? 'Paramètres stables, bonne récupération.' : 'En attente de synchronisation Intervals.icu pour affiner le score.';
  return { score, mode, reason: reasons.length ? reasons.join(' · ') : fallbackTxt };
}

function getEffectiveReadiness(precomputedWeek = null) {
  return state.readinessMode === 'auto'
    ? computeAutoReadiness(precomputedWeek)
    : { mode: state.readinessMode, score: state.readinessMode==='green'?88:state.readinessMode==='amber'?68:44, reason: state.readinessMode==='green'?'Forcé en Vert (séance maintenue).':state.readinessMode==='amber'?'Forcé en Orange : Volume -25 %, Z2 strict.':'Forcé en Rouge : Priorité récupération Z1 / repos.' };
}

function getTodayAdaptedWorkout(precomputedWeek = null) {
  const todayIdx = getTodayJsIndex();
  const week = precomputedWeek || buildWeekPlan(state.activeWeek);
  const base = week[todayIdx];
  const eff = getEffectiveReadiness(week);
  const avail = Number(state.availTime) || 0;
  let dur = avail > 0 ? avail : base.dur;
  let adapted = { ...base };
  let isTimeAdjusted = avail > 0 && avail !== base.dur;

  if (eff.mode === 'amber') {
    dur = avail > 0 ? avail : Math.max(20, Math.round((base.dur * 0.75) / 5) * 5);
    const ratio = dur / (base.dur || 1);
    const newTss = Math.round((base.tss || 40) * ratio * 0.85);
    const kHr = getKarvonenZ2HrPct();
    adapted = {
      ...base,
      name: `${base.sport} Z2 (Allégée · ${dur} min)`,
      desc: `${dur} min en Z2 stricte (adaptation Orange${isTimeAdjusted ? `, contrainte ${avail} min` : ''}, ~${newTss} TSS).`,
      dur,
      zLow: dur,
      zHigh: 0,
      tss: newTss,
      ratio,
      targetOutdoor: undefined,
      targetIndoor: undefined,
      ivDoc: base.disc === 'run' ? `Endurance Z2\n- ${dur}m ${kHr.lowPct}-${kHr.highPct}% HR` : undefined,
      ergSteps: base.disc === 'ride'
        ? [{t:'warmup', d:300, pLow:0.45, pHigh:0.56}, {t:'steady', d:Math.max(300, (dur-10)*60), p:0.62}, {t:'cooldown', d:300, pLow:0.56, pHigh:0.45}]
        : base.ergSteps
    };
  } else if (eff.mode === 'red') {
    dur = avail > 0 ? Math.min(30, avail) : Math.min(30, base.dur);
    const kHr = getKarvonenZ2HrPct();
    adapted = {
      ...base,
      name: `Récupération Z1 / Mobilité (${dur} min)`,
      desc: `${dur} min très facile Z1 ou mobilité douce (adaptation Rouge${isTimeAdjusted ? `, contrainte ${avail} min` : ''}).`,
      dur,
      zLow: dur,
      zHigh: 0,
      tss: Math.round(dur * 0.4),
      ratio: dur / (base.dur || 1),
      isRecovery: true,
      targetOutdoor: undefined,
      targetIndoor: undefined,
      ivDoc: base.disc === 'run' ? `Récupération Z1\n- ${dur}m ${kHr.coolLowPct}-${kHr.coolHighPct}% HR` : undefined,
      ergSteps: base.disc === 'ride'
        ? [{t:'warmup', d:300, pLow:0.42, pHigh:0.50}, {t:'steady', d:Math.max(300, (dur-10)*60), p:0.52}, {t:'cooldown', d:300, pLow:0.50, pHigh:0.42}]
        : undefined
    };
  } else if (isTimeAdjusted) {
    const ratio = avail / (base.dur || 1);
    const newTss = Math.round(base.tss * ratio);
    const newZLow = Math.round(base.zLow * ratio);
    const newZHigh = Math.round(base.zHigh * ratio);
    const newErgSteps = Array.isArray(base.ergSteps)
      ? scaleErgStepsByReps(base.ergSteps, avail)
      : base.ergSteps;
    const newIvDoc = (base.disc === 'run' && typeof base.ivDoc === 'string' && base.ivDoc.trim())
      ? scaleIvDocByReps(base.ivDoc, avail)
      : base.ivDoc;
    adapted = {
      ...base,
      name: `${base.name} (${avail} min)`,
      desc: `Version ajustée sur ${avail} min (au lieu de ${base.dur} min, ~${newTss} TSS) : ${base.desc}`,
      dur: avail,
      zLow: newZLow,
      zHigh: newZHigh,
      tss: newTss,
      ratio,
      ivDoc: newIvDoc,
      ergSteps: newErgSteps
    };
  }
  return { workout: adapted, readiness: eff, isTimeAdjusted };
}


// ================= DÉPLACER / INVERSER DES SÉANCES =================
function openSwapModal(dayIdx) {
  swapSourceIdx = dayIdx;
  const week = buildWeekPlan(state.activeWeek);
  document.getElementById('swapModalSubtitle').textContent = `Inverser ${DAY_NAMES[dayIdx]} (${week[dayIdx].name}) avec :`;
  const restBtn = `<button class="btn-sm btn-red" style="justify-content:space-between; margin-bottom:4px;" onclick="setForcedRest(${dayIdx})">
    <span><strong>🛑 Marquer en Repos forcé</strong></span>
    <span class="badge red">0 TSS</span>
  </button>`;
  document.getElementById('swapDaysList').innerHTML = restBtn + DAY_NAMES.map((dName, i) => {
    if (i === dayIdx) return '';
    return `<button class="btn-sm" style="justify-content:space-between;" onclick="swapDays(${dayIdx}, ${i})">
      <span><strong>${dName}</strong> — ${escapeHtml(week[i].name)}</span>
      <span class="badge blue">⇄</span>
    </button>`;
  }).join('');
  document.getElementById('swapModal').classList.add('open');
  document.body.classList.add('modal-open');
}
function closeSwapModal() { document.getElementById('swapModal').classList.remove('open'); document.body.classList.remove('modal-open'); }
function swapDays(i, j) {
  const wk = getWeekOrderKey(state.activeWeek);
  if (!Array.isArray(state.weekOrder[wk]) || state.weekOrder[wk].length !== 7) state.weekOrder[wk] = [0,1,2,3,4,5,6];
  const arr = state.weekOrder[wk];
  const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  saveState(); closeSwapModal(); renderAll();
  showToast(`⇄ Séances de ${DAY_NAMES[i]} et ${DAY_NAMES[j]} inversées !`);
}
function setForcedRest(dayIdx) {
  const ovKey = getWeekDayKey(state.activeWeek, dayIdx);
  if (!state.customOverrides) state.customOverrides = {};
  state.customOverrides[ovKey] = {
    name: "Repos forcé / Récupération",
    sport: "Repos",
    disc: "strength",
    dur: 0,
    tss: 0,
    zLow: 0,
    zHigh: 0,
    desc: "Journée de repos complet placée manuellement."
  };
  saveState(); closeSwapModal(); renderAll();
  showToast(`🛑 ${DAY_NAMES[dayIdx]} placé en repos forcé`);
}
function resetWeekOrder() {
  delete state.weekOrder[getWeekOrderKey(state.activeWeek)];
  saveState(); renderAll();
  showToast("↺ Ordre initial rétabli");
}

function toggleEditSecondaryFields() {
  const cb = document.getElementById('editSecEnabled');
  const box = document.getElementById('editSecFields');
  if (box) box.style.display = (cb && cb.checked) ? 'block' : 'none';
}
function openEditWorkoutModal(dayIdx) {
  const w = buildWeekPlan(state.activeWeek)[dayIdx];
  if (!w) return;
  document.getElementById('editWorkoutDayIdx').value = dayIdx;
  document.getElementById('editWorkoutName').value = w.name || '';
  document.getElementById('editWorkoutDur').value = w.dur || 0;
  document.getElementById('editWorkoutTss').value = w.tss || 0;
  document.getElementById('editWorkoutDesc').value = w.desc || '';
  const sec = w.secondary && Number(w.secondary.dur) > 0 ? w.secondary : null;
  const cb = document.getElementById('editSecEnabled');
  if (cb) cb.checked = Boolean(sec);
  if (document.getElementById('editSecDisc')) document.getElementById('editSecDisc').value = sec ? (sec.disc || 'run') : (w.disc === 'ride' ? 'run' : 'swim');
  if (document.getElementById('editSecIsBrick')) document.getElementById('editSecIsBrick').checked = sec ? Boolean(sec.isBrick) : (w.disc === 'ride');
  if (document.getElementById('editSecName')) document.getElementById('editSecName').value = sec ? (sec.name || '') : '';
  if (document.getElementById('editSecDur')) document.getElementById('editSecDur').value = sec ? (sec.dur || 20) : 20;
  if (document.getElementById('editSecTss')) document.getElementById('editSecTss').value = sec ? (sec.tss || 18) : 18;
  if (document.getElementById('editSecDesc')) document.getElementById('editSecDesc').value = sec ? (sec.desc || '') : '';
  toggleEditSecondaryFields();
  document.getElementById('editWorkoutModal').classList.add('open');
  document.body.classList.add('modal-open');
}
function closeEditWorkoutModal() { document.getElementById('editWorkoutModal').classList.remove('open'); document.body.classList.remove('modal-open'); }
function saveEditedWorkout() {
  const dayIdx = Number(document.getElementById('editWorkoutDayIdx').value);
  const w = buildWeekPlan(state.activeWeek)[dayIdx];
  if (!w) return;
  const ovKey = getWeekDayKey(state.activeWeek, dayIdx);
  if (!state.customOverrides) state.customOverrides = {};
  const newDur = Math.max(0, Math.round(Number(document.getElementById('editWorkoutDur').value) || 0));
  const newTss = Math.max(0, Math.round(Number(document.getElementById('editWorkoutTss').value) || 0));
  const ratio = w.dur > 0 ? newDur / w.dur : 1;
  const newZLow = newDur === 0 ? 0 : Math.round((w.zLow || 0) * ratio);
  const newZHigh = newDur === 0 ? 0 : Math.round((w.zHigh || 0) * ratio);

  // Préserve et adapte la structure Garmin / ERG au lieu de la perdre
  let nextErgSteps = w.ergSteps;
  if (w.disc === 'ride') {
    if (newDur === 0) nextErgSteps = undefined;
    else if (Array.isArray(w.ergSteps) && w.ergSteps.length) nextErgSteps = ratio !== 1 ? scaleErgStepsByReps(w.ergSteps, newDur) : w.ergSteps;
    else nextErgSteps = buildFallbackErgSteps(newDur, newZLow, newZHigh);
  }
  let nextIvDoc = w.ivDoc;
  if (w.disc === 'run') {
    if (newDur === 0) nextIvDoc = undefined;
    else if (typeof w.ivDoc === 'string' && w.ivDoc.trim() && ratio !== 1) nextIvDoc = scaleIvDocByReps(w.ivDoc, newDur);
  } else if (w.disc === 'swim' && newDur > 0 && ratio !== 1) {
    nextIvDoc = buildSwimIntervalsDoc({ ...w, dur: newDur, zLow: newZLow, zHigh: newZHigh });
  }

  let nextSecondary = null;
  if (document.getElementById('editSecEnabled')?.checked) {
    const sDisc = document.getElementById('editSecDisc')?.value || 'run';
    const sDur = Math.max(5, Math.round(Number(document.getElementById('editSecDur')?.value) || 20));
    const sTss = Math.max(0, Math.round(Number(document.getElementById('editSecTss')?.value) || Math.round(sDur * 0.8)));
    const isBrick = Boolean(document.getElementById('editSecIsBrick')?.checked);
    const sSport = sDisc === 'swim' ? 'Natation' : sDisc === 'ride' ? 'Vélo' : sDisc === 'run' ? (isBrick ? 'CAP Brique' : 'CAP') : 'Renfo & Mobilité';
    const sName = (document.getElementById('editSecName')?.value || '').trim() || (isBrick ? `Transition ${sSport} ${sDur}'` : `${sSport} ${sDur}'`);
    const sDesc = (document.getElementById('editSecDesc')?.value || '').trim() || `${sDur} min en Z2 ${isBrick ? 'enchaînées juste après la séance principale.' : '(2e séance du jour).'}`;
    const kHr = getKarvonenZ2HrPct();
    nextSecondary = {
      disc: sDisc,
      sport: sSport,
      name: sName,
      format: isBrick ? 'Brique' : '2e séance',
      dur: sDur,
      tss: sTss,
      zLow: sDur,
      zHigh: 0,
      desc: sDesc,
      isBrick,
      env: sDisc === 'swim' || sDisc === 'strength' ? 'indoor' : 'outdoor',
      ivDoc: sDisc === 'run' ? `Endurance Z2\n- ${sDur}m ${kHr.lowPct}-${kHr.highPct}% HR` : (sDisc === 'swim' ? buildSwimIntervalsDoc({ name: sName, dur: sDur, zLow: sDur, zHigh: 0 }) : undefined),
      ergSteps: sDisc === 'ride' ? buildFallbackErgSteps(sDur, sDur, 0) : undefined
    };
  }

  state.customOverrides[ovKey] = {
    ...(state.customOverrides[ovKey] || {}),
    name: document.getElementById('editWorkoutName').value.trim() || w.name,
    dur: newDur,
    tss: newTss,
    zLow: newZLow,
    zHigh: newZHigh,
    desc: document.getElementById('editWorkoutDesc').value.trim() || w.desc,
    ergSteps: nextErgSteps,
    ivDoc: nextIvDoc,
    secondary: nextSecondary
  };
  saveState(); closeEditWorkoutModal(); renderAll();
  showToast(`✏️ Séance de ${DAY_NAMES[dayIdx]} modifiée !`);
}
function resetCustomOverride(dayIdx) {
  const ovKey = getWeekDayKey(state.activeWeek, dayIdx);
  if (state.customOverrides && state.customOverrides[ovKey]) {
    delete state.customOverrides[ovKey];
    saveState(); renderAll();
    showToast("↺ Séance initiale rétablie");
  }
}

// ================= INDOOR / OUTDOOR =================
function envKey(weekIdx, dayIdx) { return getWeekDayKey(weekIdx, dayIdx); }
function getDayEnv(weekIdx, dayIdx, isAstreinte, sport, disc) {
  if (disc === 'swim' || disc === 'strength') return 'indoor';
  if (/^Natation|^Renfo/i.test(sport)) return 'indoor';
  if (isAstreinte) return 'indoor';
  return state.envPrefs[envKey(weekIdx, dayIdx)] || 'outdoor';
}
function setDayEnv(dayIdx, env) { state.envPrefs[envKey(state.activeWeek, dayIdx)] = env; saveState(); renderAll(); showToast(env === 'indoor' ? "🏠 Converti en Indoor" : "🌳 Converti en Outdoor"); }
function setTodayEnv(env) { setDayEnv(getTodayJsIndex(), env); }
function setAvailTime(min) { state.availTime = min; saveState(); renderAll(); }

function formatPace(kmh) {
  const minPerKm = 60 / kmh; const m = Math.floor(minPerKm); const s = Math.round((minPerKm - m) * 60);
  return `${m}'${s.toString().padStart(2,'0')}"/km`;
}

// Calcule les zones FC par Karvonen (FC repos / FC max depuis Profil)
function getHrZones() {
  const parts = String(state.profile.hr || "42/186").split('/').map(x => parseInt(x.trim(), 10));
  const rhr = (parts[0] && !isNaN(parts[0])) ? parts[0] : (Number(state.metrics.rhr) || 42);
  const mhr = (parts[1] && !isNaN(parts[1])) ? parts[1] : 186;
  const hrr = Math.max(80, mhr - rhr);
  const k = (pct) => Math.round(rhr + hrr * pct);
  return {
    rhr, mhr,
    z1Max: k(0.60),
    z2Low: k(0.60), z2High: k(0.70),
    z3Low: k(0.70), z3High: k(0.80),
    z4Low: k(0.80), z4High: k(0.90),
    z5Low: k(0.90), z5High: mhr
  };
}
function getKarvonenZ2HrPct() {
  const hr = getHrZones();
  const lowPct = Math.max(50, Math.min(90, Math.round((hr.z2Low / hr.mhr) * 100)));
  const highPct = Math.max(lowPct + 4, Math.min(95, Math.round((hr.z2High / hr.mhr) * 100)));
  const coolLowPct = Math.max(50, lowPct - 6);
  const coolHighPct = Math.max(coolLowPct + 4, highPct - 4);
  return { lowPct, highPct, coolLowPct, coolHighPct, z2Low: hr.z2Low, z2High: hr.z2High, mhr: hr.mhr };
}
function kmhToIvPace(kmh) {
  const sec = Math.max(120, Math.min(600, Math.round(3600 / Math.max(6, Number(kmh) || 12))));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}/km`;
}
function kmhRangeToIvPace(fastKmh, slowKmh) {
  const f = Math.max(fastKmh, slowKmh);
  const s = Math.min(fastKmh, slowKmh);
  const fastSec = Math.max(120, Math.min(600, Math.round(3600 / Math.max(6, f))));
  const slowSec = Math.max(fastSec + 1, Math.min(600, Math.round(3600 / Math.max(6, s))));
  const fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  return `${fmt(fastSec)}-${fmt(slowSec)}/km`;
}
function vmaRangeToIvPace(pctLow, pctHigh, vmaOverride = null) {
  const vma = Number(vmaOverride) || Number(state.profile.vma) || DEFAULTS.vma;
  return kmhRangeToIvPace(vma * pctHigh, vma * pctLow);
}



function extractExactRideWorkPctRange(ergSteps) {
  if (!Array.isArray(ergSteps) || !ergSteps.length) return null;
  const pcts = [];
  ergSteps.forEach(s => {
    if (!s || typeof s !== 'object') return;
    if ((s.t === 'interval' || s.t === 'repeat') && Number(s.onP) >= 0.74) {
      const onDur = Number(s.onD) || 0;
      // Ignore short neuromuscular bursts (< 60s) when reading main work-block wattage
      if (onDur === 0 || onDur >= 60) pcts.push(Number(s.onP));
    } else if (s.t === 'steady' && Number(s.p) >= 0.74) {
      const dur = Number(s.d) || 0;
      if (dur === 0 || dur >= 60) pcts.push(Number(s.p));
    }
  });
  if (!pcts.length) return null;
  return { min: Math.min(...pcts), max: Math.max(...pcts) };
}

function extractExactRunWorkPaceRange(ivDoc) {
  if (!ivDoc || typeof ivDoc !== 'string') return null;
  const vma = Number(state.profile?.vma) || DEFAULTS.vma || 16;
  // Exclude slow easy/recovery jog paces (slower than ~75% VMA)
  const easyCutoffSec = Math.round(3600 / (vma * 0.75));
  const lines = ivDoc.split(/\r?\n/);
  let inSkipSection = false;
  const workSecs = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) { inSkipSection = false; continue; }
    if (!line.startsWith('-')) {
      inSkipSection = /^(warmup|cooldown|échauff|retour au calme|récup|strid|lignes?\s*droite)/i.test(line);
      continue;
    }
    const isRecLine = /\b(recup|récup|rest|jog|trot|marche|easy|souple|z1|z2|ligne[s]?\s*droite|stride|acc[ée]l)\b/i.test(line);
    // Ignore very short strides / accelerations (< 30s) so EF + lignes droites never look like intervals
    const shortSecMatch = line.match(/^-\s*(\d+)\s*s\b/i);
    if (shortSecMatch && parseInt(shortSecMatch[1], 10) < 30) continue;
    const matches = [...line.matchAll(/(\d{1,2}):(\d{2})(?:\s*-\s*(\d{1,2}):(\d{2}))?\s*\/km\s*Pace/gi)];
    for (const m of matches) {
      const s1 = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
      const vals = [];
      if (s1 >= 150 && s1 <= 480) vals.push(s1);
      if (m[3] && m[4]) {
        const s2 = parseInt(m[3], 10) * 60 + parseInt(m[4], 10);
        if (s2 >= 150 && s2 <= 480) vals.push(s2);
      }
      vals.forEach(s => {
        if (!inSkipSection && !isRecLine && s <= easyCutoffSec) workSecs.push(s);
      });
    }
  }
  if (!workSecs.length) return null;
  const fastSec = Math.min(...workSecs);
  const slowSec = Math.max(...workSecs);
  const fmt = (sec) => `${Math.floor(sec / 60)}'${String(Math.round(sec % 60)).padStart(2, '0')}"/km`;
  const fastKmh = (3600 / fastSec).toFixed(1);
  const slowKmh = (3600 / slowSec).toFixed(1);
  return {
    paceLabel: fastSec === slowSec ? fmt(fastSec) : `${fmt(fastSec)}–${fmt(slowSec)}`,
    kmhLabel: fastKmh === slowKmh ? `${fastKmh} km/h` : `${slowKmh}–${fastKmh} km/h`
  };
}

function renderCoachTipBannerHtml(workout) {
  if (!workout) return '';
  const raw = (typeof getCoachTipForWorkout === 'function')
    ? String(getCoachTipForWorkout(workout) || '').trim()
    : '';
  if (!raw) return '';
  const clean = raw.replace(/^💡\s*/, '');
  const startsWithEmoji = /^[\p{Extended_Pictographic}]/u.test(clean);
  return `${startsWithEmoji ? '' : '💡 '}<strong>Conseil du coach :</strong> ${escapeHtml(clean)}`;
}

function getEnvTargetString(workout, env) {
  const effFtp = getEffectiveFtp();
  const vma = Number(state.profile.vma) || DEFAULTS.vma || 16;
  const hr = getHrZones();
  const hrZ2Txt = `<strong>${hr.z2Low}–${hr.z2High} bpm</strong>`;
  const isQuality = (Number(workout.zHigh) || 0) > 8;
  const isBike = workout.disc === 'ride' || /Vélo|HT D100|MyWhoosh/.test(workout.sport || '');
  const isRun = !isBike && (workout.disc === 'run' || /CAP/.test(workout.sport || ''));
  const isSwim = !isBike && !isRun && (workout.disc === 'swim' || /^Natation/i.test(workout.sport || ''));

  if (workout.isRecovery) {
    if (isBike) {
      const rLow = Math.round(effFtp * 0.45), rHigh = Math.round(effFtp * 0.55);
      return `${env === 'indoor' ? '🏠 <strong>Home-trainer (ERG)</strong>' : '🌳 <strong>Vélo Route (Outdoor)</strong>'} · Récupération <strong>Z1 &lt; ${hr.z2Low} bpm</strong> (~${rLow}–${rHigh} W, très souple)`;
    }
    if (isRun) {
      return `${env === 'indoor' ? '🏠 <strong>Tapis (Indoor)</strong>' : '🌳 <strong>CAP Extérieur</strong>'} · Récupération <strong>Z1 &lt; ${hr.z2Low} bpm</strong> (footing très lent / marche si besoin)`;
    }
    if (isSwim) {
      return `🏊 <strong>Récupération douce</strong> · Nage très souple / éducatifs, zéro intensité`;
    }
    return `🧘 <strong>Récupération active</strong> · Mobilité douce / repos`;
  }
  if (isSwim) {
    const cssSec = parseCssToSec(state.profile?.css);
    const easyTxt = formatSwimPaceUnit(cssSec + 12);
    const cssTxt = formatSwimPaceUnit(cssSec);
    const fastTxt = formatSwimPaceUnit(cssSec - 4);
    return isQuality
      ? `🏊 <strong>Piscine (CSS ${cssTxt})</strong> · Échauff. <strong>~${easyTxt}</strong> · Blocs <strong>${fastTxt}–${cssTxt}</strong>`
      : `🏊 <strong>Piscine (CSS ${cssTxt})</strong> · Endurance / Technique <strong>~${easyTxt}</strong> (relâché, amplitude)`;
  }
  if (isBike) {
    const z2Low = Math.round(effFtp * 0.58), z2High = Math.round(effFtp * 0.72);
    const prefix = env === 'indoor' ? '🏠 <strong>Home-trainer (ERG)</strong>' : '🌳 <strong>Vélo Route (Outdoor)</strong>';
    if (!isQuality) {
      return `${prefix} · Cible <strong>FC Z2 ${hrZ2Txt}</strong> (repère ~${z2Low}–${z2High} W, baisse si FC &gt; ${hr.z2High})`;
    }
    const exactRange = extractExactRideWorkPctRange(workout.ergSteps);
    const qPctLow = exactRange ? exactRange.min : 0.88;
    const qPctHigh = exactRange ? exactRange.max : 0.95;
    const qLow = Math.round(effFtp * qPctLow), qHigh = Math.round(effFtp * qPctHigh);
    const workTxt = qLow === qHigh
      ? `<strong>${qLow} W</strong> (${Math.round(qPctLow * 100)}% FTP)`
      : `<strong>${qLow}–${qHigh} W</strong> (${Math.round(qPctLow * 100)}–${Math.round(qPctHigh * 100)}% FTP)`;
    return `${prefix} · Échauff./Récup <strong>FC Z2 ${hrZ2Txt}</strong> · Blocs ${workTxt}`;
  }
  if (isRun) {
    if (env === 'indoor') {
      if (workout.targetIndoor) {
        return `🏠 <strong>Tapis (Indoor)</strong> · Incline 1% · Échauff./Récup <strong>FC Z2 ${hrZ2Txt}</strong> · ${workout.targetIndoor}`;
      }
      if (!isQuality) {
        return `🏠 <strong>Tapis (Indoor)</strong> · Incline 1–2% · Cible <strong>FC Z2 ${hrZ2Txt}</strong> (ajuste la vitesse pour rester ≤ ${hr.z2High} bpm)`;
      }
      const exactRun = extractExactRunWorkPaceRange(workout.ivDoc);
      if (exactRun) {
        return `🏠 <strong>Tapis (Indoor)</strong> · Incline 1% · Échauff./Récup <strong>FC Z2 ${hrZ2Txt}</strong> · Blocs <strong>${exactRun.kmhLabel}</strong>`;
      }
      const qLow = (vma * 0.85).toFixed(1), qHigh = (vma * 0.90).toFixed(1);
      return `🏠 <strong>Tapis (Indoor)</strong> · Incline 1% · Échauff./Récup <strong>FC Z2 ${hrZ2Txt}</strong> · Blocs <strong>${qLow}–${qHigh} km/h</strong>`;
    }
    if (workout.targetOutdoor) {
      return `🌳 <strong>CAP Extérieur</strong> · Échauff./Récup <strong>FC Z2 ${hrZ2Txt}</strong> · ${workout.targetOutdoor}`;
    }
    if (!isQuality) {
      return `🌳 <strong>CAP Extérieur</strong> · Cible <strong>FC Z2 ${hrZ2Txt}</strong> (allure libre, marche en côte si FC &gt; ${hr.z2High} bpm)`;
    }
    const exactRun = extractExactRunWorkPaceRange(workout.ivDoc);
    if (exactRun) {
      return `🌳 <strong>CAP Extérieur</strong> · Échauff./Récup <strong>FC Z2 ${hrZ2Txt}</strong> · Blocs <strong>${exactRun.paceLabel}</strong>`;
    }
    const qLow = vma * 0.85, qHigh = vma * 0.90;
    return `🌳 <strong>CAP Extérieur</strong> · Échauff./Récup <strong>FC Z2 ${hrZ2Txt}</strong> · Blocs <strong>${formatPace(qHigh)}–${formatPace(qLow)}</strong>`;
  }
  return `🏠 <strong>Séance Indoor</strong> · ${escapeHtml(workout.format || '')}`;
}

// ================= DOULEURS =================
function openPainModal() { updatePainPreview(document.getElementById('painScore').value); document.getElementById('painModal').classList.add('open'); document.body.classList.add('modal-open'); }
function closePainModal() { document.getElementById('painModal').classList.remove('open'); document.body.classList.remove('modal-open'); }
function updatePainPreview(val) {
  const v = parseInt(val); const el = document.getElementById('painScoreVal'); const pr = document.getElementById('painRulePreview'); el.textContent = v;
  if (v <= 3) { el.style.color = 'var(--green)'; pr.textContent = "1–3/10 : surveillance, échauffement prolongé."; }
  else if (v <= 6) { el.style.color = 'var(--amber)'; pr.textContent = "4–6/10 : suppression haute intensité & substitution."; }
  else { el.style.color = 'var(--red)'; pr.textContent = "7–10/10 : repos strict de la zone."; }
}
function savePain() {
  state.painLogs.unshift({ id: Date.now(), zone: document.getElementById('painZone').value, score: parseInt(document.getElementById('painScore').value) || 3, note: document.getElementById('painNote').value.trim(), date: getTodayIso(), resolved: false });
  document.getElementById('painNote').value = ''; saveState(); closePainModal(); renderAll(); showToast("Douleur enregistrée !");
}
function resolvePain(id) { const p = state.painLogs.find(x => x.id === id); if (p) p.resolved = true; saveState(); renderAll(); }
function delPain(id) { state.painLogs = state.painLogs.filter(x => x.id !== id); saveState(); renderAll(); }
function getActivePains() { return state.painLogs.filter(p => !p.resolved); }
function isLowerBodyPain(p) { return /Pied|Achille|Mollet|Genou|Ischio|Hanche/i.test(p.zone); }
function isUpperBodyPain(p) { return /Épaule|Coude|Poignet/i.test(p.zone); }
function isBackPain(p) { return /Dos|Lombaire/i.test(p.zone); }

// ================= GÉNÉRATION DU PLAN 7 JOURS =================
function pickFrom(list, weekIdx, salt) { return list[(weekIdx + state.varietySeed + salt) % list.length]; }
function isDayInAstreinte(dayIdx, weekIdx = state.activeWeek) {
  if (!state.astreintes.length) return false;
  const iso = getIsoForWeekDay(weekIdx, dayIdx);
  return state.astreintes.some(a => iso >= a.start && iso <= a.end);
}

function buildWeekPlan(weekIdx) {
  const baseline = computeDisciplineBaseline();
  const meso = getMesocycleWeekInfo(weekIdx);
  const wkOrderKey = getWeekOrderKey(weekIdx);
  const aiPlan = state.aiPlans && state.aiPlans[wkOrderKey];
  const isAiSource = Boolean(aiPlan && Array.isArray(aiPlan.days) && aiPlan.days.length === 7);
  let raw = [];
  if (isAiSource) {
    raw = aiPlan.days
      .slice()
      .sort((a, b) => (Number(a.dayIdx) || 0) - (Number(b.dayIdx) || 0))
      .map(d => {
        const tpl = d.templateId ? getWorkoutById(d.templateId) : null;
        const targetDur = Math.max(0, Number(d.dur) || 0);
        const targetZLow = Math.max(0, Number(d.zLow) || 0);
        const targetZHigh = Math.max(0, Number(d.zHigh) || 0);
        let ergSteps = sanitizeAiErgSteps(d.ergSteps);
        if (!ergSteps && d.disc === 'ride' && tpl && Array.isArray(tpl.ergSteps)) {
          ergSteps = (targetDur > 0 && targetDur !== tpl.dur)
            ? scaleErgStepsByReps(tpl.ergSteps, targetDur)
            : tpl.ergSteps;
        }
        if (!ergSteps && d.disc === 'ride' && targetDur > 0) {
          ergSteps = buildFallbackErgSteps(targetDur, targetZLow, targetZHigh);
        }
        return {
          name: d.name || (tpl ? tpl.name : 'Séance'),
          format: d.format || (tpl ? tpl.format : 'Sur mesure IA'),
          dur: targetDur,
          zLow: targetZLow,
          zHigh: targetZHigh,
          tss: Math.max(0, Number(d.tss) || 0),
          desc: d.desc || (tpl ? tpl.desc : ''),
          sport: d.sport || (d.disc === 'swim' ? 'Natation' : d.disc === 'ride' ? 'Vélo' : d.disc === 'run' ? 'CAP' : 'Renfo & Mobilité'),
          disc: ['swim', 'ride', 'run', 'strength'].includes(d.disc) ? d.disc : 'strength',
          templateId: d.templateId || null,
          ivDoc: d.ivDoc ? String(d.ivDoc).trim().slice(0, 1200) : (tpl && tpl.ivDoc ? tpl.ivDoc : undefined),
          ergSteps,
          coachTip: d.coachTip ? String(d.coachTip).trim().slice(0, 240) : undefined,
          secondary: d.secondary && typeof d.secondary === 'object' && Number(d.secondary.dur) > 0 ? { ...d.secondary } : null,
          isRaceDay: Boolean(d.isRaceDay),
          racePrio: d.racePrio || null,
          customByAi: Boolean(d.customByAi || (!tpl && targetDur > 0)),
          aiGenerated: true
        };
      });
  } else {
    for (let i = 0; i < 7; i++) {
      raw.push({
        name: "En attente du Coach IA",
        format: "Plan IA",
        dur: 0,
        zLow: 0,
        zHigh: 0,
        tss: 0,
        desc: "Aucun plan généré pour cette semaine.",
        sport: "À planifier",
        disc: 'strength',
        aiPending: true
      });
    }
  }

  const rawOrder = state.weekOrder[wkOrderKey];
  const order = (Array.isArray(rawOrder) && rawOrder.length === 7) ? rawOrder : [0,1,2,3,4,5,6];
  const w = order.map((origIdx, dayIdx) => ({ ...raw[origIdx], day: DAY_NAMES[dayIdx], origIdx }));

  const activePains = getActivePains();
  const maxLower = Math.max(0, ...activePains.filter(isLowerBodyPain).map(p => p.score));
  const maxUpper = Math.max(0, ...activePains.filter(isUpperBodyPain).map(p => p.score));
  const maxBack = Math.max(0, ...activePains.filter(isBackPain).map(p => p.score));

  return w.map((s, idx) => {
    const astreinte = isDayInAstreinte(idx, weekIdx);
    const b = baseline[s.disc] || { isComeback: false, intensityFactor: 1.0, maxLongMin: null };
    let scaledDur = isAiSource
      ? Math.max(0, Math.round((Number(s.dur) || 0) / 5) * 5)
      : Math.round((s.dur * meso.loadFactor) / 5) * 5;
    const isManualComeback = (s.disc === 'swim' && state.profile.overrideSwim === 'comeback')
      || (s.disc === 'ride' && state.profile.overrideRide === 'comeback')
      || (s.disc === 'run' && state.profile.overrideRun === 'comeback');
    if (b.maxLongMin && (!isAiSource || isManualComeback) && scaledDur > b.maxLongMin) scaledDur = b.maxLongMin;
    if (!isAiSource && meso.isDeload && scaledDur > 60 && s.disc !== 'strength') scaledDur = 60;
    // Disponibilité / Indisponibilité définie dans l'onglet Profil (weeklyAvail)
    const availDay = (state.profile.weeklyAvail && state.profile.weeklyAvail[idx]) || null;
    const rawAvail = availDay && s.disc && ['run', 'ride', 'swim'].includes(s.disc) ? Number(availDay[s.disc]) : 0;
    const ovKey = getWeekDayKey(weekIdx, idx);
    const manualComeback = (s.disc === 'swim' && state.profile.overrideSwim === 'comeback')
      || (s.disc === 'ride' && state.profile.overrideRide === 'comeback')
      || (s.disc === 'run' && state.profile.overrideRun === 'comeback');
    const enforceStrictComeback = b.isComeback && (!isAiSource || manualComeback);
    if (rawAvail === -1) {
      const hasOv = state.customOverrides && state.customOverrides[ovKey];
      if (!hasOv) {
        const isRideOk = Number(availDay.ride) !== -1;
        const isRunOk = Number(availDay.run) !== -1;
        if (s.disc !== 'ride' && isRideOk) {
          const cap = Number(availDay.ride) > 0 ? Math.min(45, Number(availDay.ride)) : 45;
          return { ...s, disc: 'ride', sport: "Vélo Indoor (Indispo " + s.disc.toUpperCase() + ")", name: "Vélo Z2 de remplacement", dur: cap, zLow: cap, zHigh: 0, tss: Math.round(cap * 0.78), desc: `${cap} min strictement en Z2 (remplacement suite à indisponibilité).`, ergSteps: [{t:'warmup', d:300, pLow:0.45, pHigh:0.58}, {t:'steady', d:Math.max(300, (cap-10)*60), p:0.64}, {t:'cooldown', d:300, pLow:0.58, pHigh:0.45}], env: 'indoor', astreinte };
        } else if (s.disc !== 'run' && isRunOk) {
          const cap = Number(availDay.run) > 0 ? Math.min(40, Number(availDay.run)) : 40;
          return { ...s, disc: 'run', sport: "CAP (Indispo " + s.disc.toUpperCase() + ")", name: "CAP Endurance Z2 (remplacement)", dur: cap, zLow: cap, zHigh: 0, tss: Math.round(cap * 0.85), desc: `${cap} min strictement en Z2 (remplacement suite à indisponibilité).`, env: getDayEnv(weekIdx, idx, astreinte, "CAP", 'run'), astreinte };
        } else {
          return { ...s, disc: 'strength', sport: "Repos (Indispo)", name: "Repos / Mobilité douce", dur: 0, zLow: 0, zHigh: 0, tss: 0, desc: "Journée marquée indisponible pour ce sport dans le Profil.", env: 'indoor', astreinte };
        }
      }
    }
    const availCap = rawAvail > 0 ? rawAvail : 0;
    if (availCap > 0 && scaledDur > availCap) scaledDur = availCap;
    // Durée max vélo en semaine : gérée librement par l'utilisateur ou ses consignes
    const ratio = (s.dur > 0) ? (scaledDur / s.dur) : 1;
    const scaledErgSteps = Array.isArray(s.ergSteps) && ratio !== 1
      ? scaleErgStepsByReps(s.ergSteps, scaledDur)
      : s.ergSteps;
    const exactErgTss = s.disc === 'ride' && scaledDur > 0 ? computeTssFromErgSteps(scaledErgSteps) : null;
    const forceNoHigh = enforceStrictComeback || (!isAiSource && meso.isDeload);
    let out = {
      ...s,
      dur: scaledDur,
      ratio,
      zLow: scaledDur === 0 ? 0 : Math.round(s.zLow * ratio),
      zHigh: scaledDur === 0 || forceNoHigh ? 0 : Math.round(s.zHigh * ratio),
      tss: scaledDur === 0 ? 0 : (exactErgTss !== null ? exactErgTss : Math.round(s.tss * ratio)),
      ergSteps: scaledErgSteps,
      ftpFactor: 1.0,
      astreinte,
      env: getDayEnv(weekIdx, idx, astreinte, s.sport, s.disc)
    };
    if (out.dur > 0 && out.zHigh === 0 && out.zLow < out.dur) out.zLow = out.dur;
    // Synchronise la durée et les blocs d'intervalles affichés dans le texte (TOUS SPORTS : Vélo, CAP, Natation, Renfo)
    if (typeof out.desc === 'string' && ratio !== 1) {
      const fmtSec = (sec) => {
        const s = Math.max(10, Math.round(sec / 10) * 10);
        const m = Math.floor(s / 60);
        const r = s % 60;
        return r === 0 ? `${m}'` : `${m}'${String(r).padStart(2, '0')}`;
      };
      const parseMinSecToSec = (str) => {
        const m = str.match(/(\d+)(?:'(\d{1,2}))?/);
        if (!m) return null;
        return parseInt(m[1], 10) * 60 + (m[2] ? parseInt(m[2], 10) : 0);
      };

      if (out.disc === 'ride' && Array.isArray(scaledErgSteps) && scaledErgSteps.length > 0) {
        const wStep = scaledErgSteps.find(st => st.t === 'warmup');
        const repStep = scaledErgSteps.find(st => st.t === 'interval' || st.t === 'repeat');
        const cStep = scaledErgSteps.find(st => st.t === 'cooldown');
        if (wStep && /\d+(?:'\d{2}|')?\s*échauff/i.test(out.desc)) {
          out.desc = out.desc.replace(/\d+(?:'\d{2}|')?\s*échauff/i, `${fmtSec(wStep.d)} échauff`);
        }
        if (repStep) {
          out.desc = out.desc.replace(
            /(\d+\s*[×x]\s*)\d+(?:'\d{2}|'|\s*min)/i,
            `${repStep.r || repStep.reps}×${fmtSec(repStep.onD)}`
          );
          out.desc = out.desc.replace(
            /(r\s*=\s*)\d+(?:'\d{2}|'|\s*min)/i,
            `$1${fmtSec(repStep.offD)}`
          );
        }
        if (cStep && /retour au calme/i.test(out.desc) && !/\(\d+'\d{0,2}\)\s*retour au calme/i.test(out.desc)) {
          out.desc = out.desc.replace(/retour au calme/i, `retour au calme (${fmtSec(cStep.d)})`);
        }
      } else {
        // Mise à l'échelle universelle par RÉPÉTITIONS (CAP, Natation, Renfo) : on conserve la durée/distance de chaque bloc !
        // 1. Échauffement avec plancher 10' (ne pas attaquer à froid)
        out.desc = out.desc.replace(/(\d+(?:'\d{2})?)\s*'\s*échauff/i, (_, d) => {
          const sec = parseMinSecToSec(d);
          if (!sec) return `${d}' échauff`;
          const newSec = Math.max(Math.min(sec, 600), Math.round((sec * Math.min(1, ratio)) / 60) * 60);
          return `${fmtSec(newSec)} échauff`;
        });
        // 2. Blocs en temps ou distance : ajuste le nombre de répétitions (titre + descriptif + export Intervals)
        let scaledRepChange = null;
        out.desc = out.desc.replace(/(\d+)(\s*[×x]\s*(?:\d+(?:'\d{2})?'|\d+m|\d+s))/gi, (_, rStr, rest) => {
          const origR = parseInt(rStr, 10);
          if (!origR || origR <= 1) return `${rStr}${rest}`;
          const newR = Math.max(1, Math.round(origR * ratio));
          if (newR !== origR) scaledRepChange = { origR, newR, rest: rest.trim() };
          return `${newR}${rest}`;
        });
        // Synchronise aussi le titre (out.name)
        if (typeof out.name === 'string') {
          out.name = out.name.replace(/(\d+)(\s*[×x]\s*(?:\d+(?:'\d{2})?'|\d+m|\d+s))/gi, (_, rStr, rest) => {
            const origR = parseInt(rStr, 10);
            if (!origR || origR <= 1) return `${rStr}${rest}`;
            const newR = Math.max(1, Math.round(origR * ratio));
            return `${newR}${rest}`;
          });
        }
        // Synchronise aussi le document d'export Intervals.icu / Garmin (out.ivDoc)
        if (typeof out.ivDoc === 'string' && scaledRepChange) {
          const ivRegex = new RegExp(`^${scaledRepChange.origR}x$`, 'm');
          out.ivDoc = out.ivDoc.replace(ivRegex, `${scaledRepChange.newR}x`);
        }
        // 3. Retour au calme avec plancher 5'
        out.desc = out.desc.replace(/(\d+(?:'\d{2})?)\s*'\s*(retour au calme|calme)/i, (_, d, label) => {
          const sec = parseMinSecToSec(d);
          if (!sec) return `${d}' ${label}`;
          const newSec = Math.max(300, Math.round((sec * Math.min(1, ratio)) / 60) * 60);
          return `${fmtSec(newSec)} ${label}`;
        });
      }
      out.desc = out.desc.replace(/\b\d+\s*min\b/i, `${scaledDur} min`);
    }
    if (out.astreinte && out.sport === "Vélo Route") {
      const aDur = Math.min(60, scaledDur);
      out = { ...out, sport: "Vélo Indoor (Astreinte)", env: 'indoor', name: "Endurance Indoor Interruptible Z2", dur: aDur, zLow: aDur, zHigh: 0, tss: Math.round(aDur * 0.72), desc: `${aDur} min Z2 strict en mode interruptible (astreinte active).`, ergSteps: [{t:'warmup', d:300, pLow:0.45, pHigh:0.58}, {t:'steady', d:Math.max(300, (aDur - 10) * 60), p:0.62}, {t:'cooldown', d:300, pLow:0.58, pHigh:0.45}] };
    }
    if (maxLower >= 4 && /CAP/.test(out.sport)) {
      const isSevere = maxLower >= 7;
      const pDur = isSevere ? 20 : 45;
      out = { ...out, disc: isSevere ? 'strength' : 'ride', sport: "Vélo Indoor (Prot. Douleur)", env: 'indoor', name: isSevere ? "Repos relatif / Mobilité douce" : "Vélo Indoor Z2 sans impact", dur: pDur, zLow: pDur, zHigh: 0, tss: isSevere ? 10 : Math.round(pDur * 0.70), desc: isSevere ? "20 min de mobilité douce / étirements sans impact (douleur ≥ 7/10)." : "45 min de vélo facile Z2 sans impact (substitution douleur bas du corps).", ivDoc: undefined, ergSteps: isSevere ? undefined : [{t:'warmup', d:420, pLow:0.45, pHigh:0.58}, {t:'steady', d:1860, p:0.62}, {t:'cooldown', d:420, pLow:0.58, pHigh:0.45}] };
    }
    if (maxUpper >= 4 && /Natation/.test(out.sport)) {
      out = { ...out, disc: 'ride', sport: "Vélo Indoor (Prot. Douleur)", env: 'indoor', name: "Endurance Z2 sans bras", dur: 45, zLow: 45, zHigh: 0, tss: 32, desc: "45 min de vélo facile Z2 sans sollicitation des bras (substitution douleur haut du corps).", ivDoc: undefined, ergSteps: [{t:'warmup', d:420, pLow:0.45, pHigh:0.58}, {t:'steady', d:1860, p:0.62}, {t:'cooldown', d:420, pLow:0.58, pHigh:0.45}] };
    }
    if (maxBack >= 4 && out.zHigh > 0) {
      out = { ...out, name: `${out.sport} Z1/Z2 Souple (Prot. Dos)`, zLow: out.dur, zHigh: 0, tss: Math.round(out.dur * 0.65), desc: `${out.dur} min très souple en Z1/Z2 sans intensité (protection lombaire).`, ivDoc: undefined };
    }
    if (out.secondary && Number(out.secondary.dur) > 0) {
      let sec = { ...out.secondary };
      if (maxLower >= 4 && sec.disc === 'run') sec = null;
      if (sec && maxUpper >= 4 && sec.disc === 'swim') sec = null;
      if (sec && maxBack >= 4 && sec.zHigh > 0) {
        sec = { ...sec, zLow: sec.dur, zHigh: 0, tss: Math.round(sec.dur * 0.65) };
      }
      out.secondary = sec;
    }
    const ov = state.customOverrides && state.customOverrides[ovKey];
    if (ov) {
      out = { ...out, ...ov, customByCoach: true };
    }
    // Verrouillage automatique des jours passés (protège l'historique contre toute régénération en milieu de semaine)
    const dayIso = getIsoForWeekDay(weekIdx, idx);
    const todayIsoLock = getTodayIso();
    if (dayIso && dayIso < todayIsoLock && !isIsoBeforePlanStart(dayIso)) {
      if (!state.lockedDays || typeof state.lockedDays !== 'object') state.lockedDays = {};
      const locked = state.lockedDays[dayIso];
      if (locked && typeof locked === 'object' && locked.name) {
        out = { ...out, ...locked, day: DAY_NAMES[idx], origIdx: out.origIdx, isLockedPast: true };
      } else if (!out.aiPending && isAiSource) {
        state.lockedDays[dayIso] = {
          name: out.name,
          format: out.format,
          dur: out.dur,
          zLow: out.zLow,
          zHigh: out.zHigh,
          tss: out.tss,
          desc: out.desc,
          sport: out.sport,
          disc: out.disc,
          templateId: out.templateId || null,
          customByAi: Boolean(out.customByAi),
          aiGenerated: Boolean(out.aiGenerated),
          coachTip: out.coachTip || undefined,
          secondary: out.secondary ? { ...out.secondary } : null,
          isRaceDay: Boolean(out.isRaceDay),
          racePrio: out.racePrio || null,
          lockedAt: todayIsoLock
        };
        out.isLockedPast = true;
      }
    }
    return out;
  });
}

function calcPolarization(week) {
  let low = 0, high = 0, triMin = 0, strengthMin = 0;
  const addSess = (sess) => {
    if (!sess) return;
    const dur = Math.max(0, Number(sess.dur) || 0);
    if (dur <= 0) return;
    const disc = sess.disc || '';
    if (disc === 'swim' || disc === 'ride' || disc === 'run') triMin += dur;
    else strengthMin += dur;
    const rawL = Math.max(0, Number(sess.zLow) || 0);
    const rawH = Math.max(0, Number(sess.zHigh) || 0);
    const sum = rawL + rawH;
    if (sum > 0) {
      const sL = Math.round((rawL / sum) * dur);
      low += sL;
      high += Math.max(0, dur - sL);
    } else {
      low += dur;
    }
  };
  (Array.isArray(week) ? week : []).forEach(s => {
    if (!s) return;
    addSess(s);
    if (s.secondary && Number(s.secondary.dur) > 0) addSess(s.secondary);
  });
  const totalMin = low + high;
  const denom = totalMin || 1;
  const lowPct = totalMin > 0 ? Math.round((low / denom) * 100) : 0;
  const highPct = totalMin > 0 ? (100 - lowPct) : 0;
  return { lowPct, highPct, totalMin, triMin, strengthMin };
}
function formatDur(m) { const h = Math.floor(m / 60), min = m % 60; return h > 0 ? `${h}h${min.toString().padStart(2,'0')}` : `${min} min`; }

// ================= FEEDBACK & ANALYSE POST-SÉANCE =================

function getRpeDescriptor(rpe) {
  const v = Number(rpe) || 5;
  if (v <= 2) return 'Récupération · très facile';
  if (v <= 4) return 'Endurance Z2 · confortable';
  if (v <= 6) return 'Soutenu · Tempo / Z3';
  if (v <= 8) return 'Difficile · Seuil / Z4';
  return 'Très dur · VO2 / Maximal';
}
function updateRpeDisplay(val) {
  const v = Math.max(1, Math.min(10, parseInt(val, 10) || 5));
  const numEl = document.getElementById('fbRpeVal');
  const lblEl = document.getElementById('fbRpeLabel');
  if (numEl) numEl.textContent = String(v);
  if (lblEl) lblEl.textContent = getRpeDescriptor(v);
}
function fbKey(weekIdx, dayIdx) { return getIsoForWeekDay(weekIdx, dayIdx); }
function openTodayFeedback() { const week = buildWeekPlan(state.activeWeek); const idx = getTodayJsIndex(); openFeedbackModal(idx, week[idx].name); }
function openFeedbackModal(dayIdx, title) {
  activeFbKey = fbKey(state.activeWeek, dayIdx);
  const resolvedTitle = title || (buildWeekPlan(state.activeWeek)[dayIdx]?.name || '');
  document.getElementById('fbModalSubtitle').textContent = `${DAY_NAMES[dayIdx]} — ${resolvedTitle}`;
  const existing = state.feedbacks[activeFbKey];
  const rpe = existing ? (Number(existing.rpe) || 5) : 5;
  document.getElementById('fbRpe').value = rpe;
  updateRpeDisplay(rpe);
  document.getElementById('fbNote').value = existing ? (existing.note || '') : '';
  const delBtn = document.getElementById('fbDeleteBtn');
  if (delBtn) delBtn.style.display = (existing || state.coachReviews[activeFbKey]) ? 'inline-flex' : 'none';
  document.getElementById('fbModal').classList.add('open');
  document.body.classList.add('modal-open');
}
function closeFeedbackModal() { document.getElementById('fbModal').classList.remove('open'); document.body.classList.remove('modal-open'); }
function deleteFeedback() {
  if (!activeFbKey) return;
  delete state.feedbacks[activeFbKey];
  delete state.coachReviews[activeFbKey];
  if (state.pendingPlanAdjusts) delete state.pendingPlanAdjusts[activeFbKey];
  saveState(); closeFeedbackModal(); renderAll();
  showToast("Feedback et analyse effacés !");
}
function selectFeel(feel) { selectedFeel = feel; }
function formatFbSummaryText(fb) {
  if (!fb) return '';
  const notePart = fb.note ? ` — "${escapeHtml(fb.note)}"` : '';
  return `<strong>RPE ${Number(fb.rpe)}/10</strong> · ${escapeHtml(getRpeDescriptor(fb.rpe))}${notePart}`;
}

async function saveFeedback() {
  if (!activeFbKey) return;
  const rpe = parseInt(document.getElementById('fbRpe').value, 10) || 5;
  const note = document.getElementById('fbNote').value.trim();
  const sessionDate = /^\d{4}-\d{2}-\d{2}$/.test(activeFbKey) ? activeFbKey : getTodayIso();
  state.feedbacks[activeFbKey] = { rpe, note, date: sessionDate };
  saveState(); closeFeedbackModal();
  let dayIdx = getTodayJsIndex();
  if (activeFbKey.includes('_d')) {
    dayIdx = parseInt(activeFbKey.split('_d')[1], 10);
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(activeFbKey)) {
    const d = new Date(activeFbKey + 'T12:00:00');
    const jsDay = d.getDay();
    dayIdx = jsDay === 0 ? 6 : jsDay - 1;
  }
  await analyzeWorkout(dayIdx);
}


// ================= SPORTS ANNEXES & GARDE =================
const SIDE_SPORTS = {
  football: { name: 'Football / Futsal', icon: '⚽', impact: 'high', ivType: 'Soccer', defaultTssRate: 65, defaultDur: 75, met: 8.5 },
  crosstraining: { name: 'Cross training / WOD', icon: '🏋️', impact: 'high', ivType: 'Crossfit', defaultTssRate: 70, defaultDur: 60, met: 8.0 },
  tennis_match: { name: 'Tennis (match)', icon: '🎾', impact: 'high', ivType: 'Tennis', defaultTssRate: 75, defaultDur: 90, met: 8.0 },
  sport_co: { name: 'Sport collectif', icon: '🏀', impact: 'high', ivType: 'Workout', defaultTssRate: 60, defaultDur: 60, met: 7.5 },
  pingpong: { name: 'Ping-pong', icon: '🏓', impact: 'low', ivType: 'TableTennis', defaultTssRate: 25, defaultDur: 45, met: 3.8 },
  tennis_light: { name: 'Tennis détente', icon: '🎾', impact: 'low', ivType: 'Tennis', defaultTssRate: 35, defaultDur: 60, met: 5.0 },
  shift_light: { name: 'Sport de garde léger', icon: '🚒', impact: 'low', ivType: 'Workout', defaultTssRate: 40, defaultDur: 45, met: 5.0 },
  mobility: { name: 'Mobilité / Renfo léger', icon: '🧘', impact: 'low', ivType: 'Yoga', defaultTssRate: 20, defaultDur: 30, met: 3.0 },
  shift_hard: { name: 'Garde difficile / Nuit hachée', icon: '🚨', impact: 'shift', ivType: null, defaultTssRate: 0, defaultDur: 0, met: 0 }
};

function getSideSportMeta(sportKey) {
  return SIDE_SPORTS[sportKey] || SIDE_SPORTS.tennis_match;
}
function onSideSportChange() {
  const key = document.getElementById('tenSport')?.value || 'football';
  const meta = getSideSportMeta(key);
  const isShift = meta.impact === 'shift';
  const typeRow = document.getElementById('tenTypeRow');
  const tssRow = document.getElementById('tenTssRow');
  const pushRow = document.getElementById('tenPushRow');
  const durEl = document.getElementById('tenDur');
  if (typeRow) typeRow.style.display = isShift ? 'none' : 'block';
  if (tssRow) tssRow.style.display = isShift ? 'none' : 'block';
  if (pushRow) pushRow.style.display = isShift ? 'none' : 'flex';
  if (durEl && !isShift) durEl.value = meta.defaultDur;
  const typeSel = document.getElementById('tenType');
  if (typeSel && !isShift) {
    typeSel.value = meta.defaultTssRate >= 70 ? '75' : meta.defaultTssRate >= 45 ? '55' : '35';
  }
  calcTennisTss();
}
function openTennisModal() {
  document.getElementById('tenDate').value = getTodayIso();
  const sp = document.getElementById('tenSport');
  if (sp) onSideSportChange();
  else calcTennisTss();
  document.getElementById('tennisModal').classList.add('open');
  document.body.classList.add('modal-open');
}
function closeTennisModal() { document.getElementById('tennisModal').classList.remove('open'); document.body.classList.remove('modal-open'); }
function calcTennisTss() {
  const key = document.getElementById('tenSport')?.value || 'tennis_match';
  const meta = getSideSportMeta(key);
  if (meta.impact === 'shift') { document.getElementById('tenTss').value = 0; return; }
  const dur = parseInt(document.getElementById('tenDur').value, 10) || 60;
  const rate = parseInt(document.getElementById('tenType').value, 10) || meta.defaultTssRate || 55;
  document.getElementById('tenTss').value = Math.round((dur / 60) * rate);
}
async function saveTennis() {
  const date = document.getElementById('tenDate').value || getTodayIso();
  const sportKey = document.getElementById('tenSport')?.value || 'tennis_match';
  const meta = getSideSportMeta(sportKey);
  const isShift = meta.impact === 'shift';
  const dur = isShift ? 0 : (parseInt(document.getElementById('tenDur').value, 10) || meta.defaultDur || 60);
  const tss = isShift ? 0 : (parseInt(document.getElementById('tenTss').value, 10) || 40);
  const typeSel = document.getElementById('tenType');
  const intensityLabel = isShift ? 'Charge nerveuse' : typeSel.options[typeSel.selectedIndex].text.split(' (')[0];
  const label = isShift ? meta.name : `${meta.name} — ${intensityLabel}`;
  const note = document.getElementById('tenNote').value.trim();

  const tssRate = isShift ? 0 : (parseInt(typeSel.value, 10) || meta.defaultTssRate || 55);
  const weightKg = parseFloat(state.metrics.weight) || DEFAULTS.weight;
  const met = isShift ? 0 : (meta.met || (tssRate >= 70 ? 8.0 : tssRate >= 50 ? 6.5 : 4.5));
  const kcal = isShift ? 0 : Math.round(met * weightKg * (dur / 60));

  let synced = false;
  let errMsg = '';
  const shouldPush = !isShift && document.getElementById('tenPushIntervals').checked && state.profile.ivAthlete && state.profile.ivKey && meta.ivType;
  if (shouldPush) {
    const auth = 'Basic ' + btoa('API_KEY:' + state.profile.ivKey);
    const payload = {
      start_date_local: date + 'T18:00:00',
      type: meta.ivType,
      name: `${meta.name} — ${intensityLabel}`,
      description: note || 'TriCoach Pro',
      moving_time: dur * 60,
      icu_training_load: tss,
      calories: kcal
    };
    try {
      const res = await fetch(`https://intervals.icu/api/v1/athlete/${state.profile.ivAthlete}/activities/manual`, {
        method: 'POST',
        headers: { 'Authorization': auth, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        synced = true;
      } else {
        const errBody = await res.text().catch(() => '');
        errMsg = `HTTP ${res.status}${errBody ? ' : ' + errBody.slice(0, 80) : ''}`;
      }
    } catch (e) {
      errMsg = e.message || 'Erreur réseau';
    }
  }
  const prevAtl = Number(state.metrics.atl) || 0;
  const prevCtl = Number(state.metrics.ctl) || 0;
  let dAtl = 0, dCtl = 0;
  if (!isShift && date === getTodayIso() && tss > 0) {
    const nextAtl = prevAtl + (tss - prevAtl) * (1 - Math.exp(-1 / 7));
    const nextCtl = prevCtl + (tss - prevCtl) * (1 - Math.exp(-1 / 42));
    dAtl = nextAtl - prevAtl;
    dCtl = nextCtl - prevCtl;
    state.metrics.atl = Math.round(nextAtl);
    state.metrics.ctl = Math.round(nextCtl);
    state.metrics.tsb = state.metrics.ctl - state.metrics.atl;
    if (!synced) {
      state.metrics.sportKcal = Math.round((Number(state.metrics.sportKcal) || 0) + kcal);
    }
  }
  state.tennisLogs.unshift({
    id: Date.now(),
    date,
    sportKey,
    sportName: meta.name,
    icon: meta.icon,
    impact: meta.impact,
    dur,
    tss,
    kcal,
    label,
    note,
    synced,
    dAtl,
    dCtl
  });
  saveState();
  closeTennisModal();
  renderAll();
  if (isShift) showToast('🚨 Garde difficile enregistrée — récup prise en compte !');
  else if (synced) {
    showToast(`${meta.icon} ${meta.name} +${tss} TSS envoyé vers Intervals !`);
    if (typeof syncIntervals === 'function') syncIntervals(true).catch(() => {});
  } else if (errMsg) {
    showToast(`${meta.name} enregistré localement (Échec Intervals : ${errMsg})`);
  } else {
    showToast(`${meta.icon} ${meta.name} +${tss} TSS enregistré !`);
  }
}
function delTennis(id) {
  const removed = state.tennisLogs.find(t => t.id === id);
  state.tennisLogs = state.tennisLogs.filter(t => t.id !== id);
  if (removed) {
    if (removed.dAtl) state.metrics.atl = Math.max(0, Math.round((Number(state.metrics.atl) || 0) - removed.dAtl));
    if (removed.dCtl) state.metrics.ctl = Math.max(0, Math.round((Number(state.metrics.ctl) || 0) - removed.dCtl));
    state.metrics.tsb = state.metrics.ctl - state.metrics.atl;
    if (removed.date === getTodayIso() && removed.kcal) {
      state.metrics.sportKcal = Math.max(0, Math.round((Number(state.metrics.sportKcal) || 0) - Number(removed.kcal)));
    }
  }
  saveState();
  renderAll();
}

// ================= RENDER DASHBOARD =================
function simulateReadiness(mode) { state.readinessMode = mode; saveState(); renderAll(); }
function renderDashboard(precomputedWeek = null) {
  const m = state.metrics;
  const todayIso = getTodayIso();
  document.getElementById('kpiCtl').textContent = (typeof m.ctl === 'number' && !isNaN(m.ctl)) ? m.ctl : '—';
  document.getElementById('kpiAtl').textContent = (typeof m.atl === 'number' && !isNaN(m.atl)) ? m.atl : '—';
  const hasTsb = typeof m.tsb === 'number' && !isNaN(m.tsb);
  const tsbEl = document.getElementById('kpiTsb');
  const tsbSub = document.getElementById('kpiTsbSub');
  if (tsbEl) {
    if (!hasTsb) {
      tsbEl.textContent = '—';
      tsbEl.style.color = '';
      if (tsbSub) tsbSub.textContent = '—';
    } else {
      tsbEl.textContent = (m.tsb > 0 ? '+' : '') + m.tsb;
      if (m.tsb <= -25) { tsbEl.style.color = 'var(--red)'; if (tsbSub) tsbSub.textContent = 'Fatigue élevée'; }
      else if (m.tsb < -10) { tsbEl.style.color = 'var(--amber)'; if (tsbSub) tsbSub.textContent = 'Charge productive'; }
      else if (m.tsb <= 5) { tsbEl.style.color = 'var(--green)'; if (tsbSub) tsbSub.textContent = 'Zone optimale'; }
      else if (m.tsb <= 15) { tsbEl.style.color = 'var(--accent)'; if (tsbSub) tsbSub.textContent = 'Fraîcheur / Affûtage'; }
      else { tsbEl.style.color = 'var(--amber)'; if (tsbSub) tsbSub.textContent = 'Très frais (sous-charge)'; }
    }
  }
  document.getElementById('wHrv').textContent = (typeof m.hrv === 'number' && m.hrv > 0) ? m.hrv : '—';
  const hrvTag = m.hrvDate && m.hrvDate < todayIso ? ` · ${m.hrvDate.slice(5)}` : '';
  document.getElementById('wHrvSub').textContent = (typeof m.hrvAvg === 'number' && m.hrvAvg > 0) ? `Moy 7j : ${m.hrvAvg} ms${hrvTag}` : 'Moy 7j : —';
  document.getElementById('wSleep').textContent = (m.sleep && m.sleep !== '—') ? m.sleep : '—';
  const sleepTag = m.sleepDate && m.sleepDate < todayIso ? ` (${m.sleepDate.slice(5)})` : '';
  document.getElementById('wSleepSub').textContent = (typeof m.sleepScore === 'number' && m.sleepScore > 0) ? `Score : ${m.sleepScore}${sleepTag}` : 'Score : —';
  document.getElementById('wRhr').textContent = (typeof m.rhr === 'number' && m.rhr > 0) ? m.rhr : '—';
  document.getElementById('wWeight').textContent = (m.weight !== null && m.weight !== undefined && m.weight !== '') ? m.weight : '—';

  const activePains = getActivePains();
  const pb = document.getElementById('painBanner');
  if (activePains.length) {
    const worst = activePains.reduce((a, b) => a.score > b.score ? a : b);
    pb.style.display = 'block'; pb.className = 'pain-banner' + (worst.score <= 6 ? ' amber' : '');
    document.getElementById('painBannerText').textContent = `🩹 Alerte douleur : ${worst.zone} (${worst.score}/10)`;
  } else pb.style.display = 'none';

  const cb = document.getElementById('calibBanner');
  if (cb) {
    if (state.pendingCalib && (state.pendingCalib.ftp || state.pendingCalib.rhr)) {
      const msgs = [];
      if (state.pendingCalib.ftp) msgs.push(`eFTP détectée : ${state.pendingCalib.ftp} W (actuel ${state.profile.ftp} W)`);
      if (state.pendingCalib.rhr) msgs.push(`FC repos : ${state.pendingCalib.rhr} bpm`);
      cb.style.display = 'block';
      document.getElementById('calibBannerText').textContent = `🎯 Auto-calibration : ${msgs.join(' · ')}`;
    } else {
      cb.style.display = 'none';
    }
  }

  const painCard = document.getElementById('painCard');
  if (painCard) painCard.style.display = activePains.length ? 'block' : 'none';
  document.getElementById('painList').innerHTML = activePains.length ? activePains.map(p =>
    `<div class="flex-between" style="padding:7px 0; border-bottom:1px solid var(--border); font-size:13px;">
      <div><strong>${escapeHtml(p.zone)}</strong> <span class="badge ${p.score<=3?'green':p.score<=6?'amber':'red'}">${p.score}/10</span></div>
      <div class="flex-gap"><button class="btn-sm btn-green" onclick="resolvePain(${Number(p.id)})">Résolue ✓</button><button class="btn-sm btn-red" onclick="delPain(${Number(p.id)})">✕</button></div>
    </div>`).join('') : '<div class="muted">Aucune douleur active déclarée.</div>';

  const todayIdx = getTodayJsIndex();
  const astToday = isDayInAstreinte(todayIdx);
  const hasAcwr = typeof m.ctl === 'number' && m.ctl > 0 && typeof m.atl === 'number' && !isNaN(m.atl);
  const acwrVal = hasAcwr ? (m.atl / m.ctl) : null;
  const acwrEl = document.getElementById('kpiAcwr');
  const acwrSub = document.getElementById('kpiAcwrSub');
  const acwrBanner = document.getElementById('acwrAlertBanner');
  if (acwrEl) {
    if (!hasAcwr) {
      acwrEl.textContent = '—';
      acwrEl.style.color = '';
      if (acwrSub) acwrSub.textContent = '—';
      if (acwrBanner) acwrBanner.style.display = 'none';
    } else {
      acwrEl.textContent = acwrVal.toFixed(2);
      if (acwrVal > 1.30) {
        acwrEl.style.color = 'var(--red)';
        acwrSub.textContent = '⚠️ Surcharge aiguë';
        if (acwrBanner) {
          acwrBanner.style.display = 'block';
          document.getElementById('acwrAlertText').textContent = `⚠️ Risque de blessure élevé (ACWR ${acwrVal.toFixed(2)} > 1.30). Allège les intensités et privilégie la Z2.`;
        }
      } else if (acwrVal > 1.15) {
        acwrEl.style.color = 'var(--amber)';
        acwrSub.textContent = 'Charge montante';
        if (acwrBanner) acwrBanner.style.display = 'none';
      } else if (acwrVal < 0.80) {
        acwrEl.style.color = 'var(--accent)';
        acwrSub.textContent = 'Décharge / Affûtage';
        if (acwrBanner) acwrBanner.style.display = 'none';
      } else {
        acwrEl.style.color = 'var(--green)';
        acwrSub.textContent = astToday ? '🚨 Astreinte active' : 'Zone idéale';
        if (acwrBanner) acwrBanner.style.display = 'none';
      }
    }
  }

  const week = precomputedWeek || buildWeekPlan(state.activeWeek);
  const todayWorkout = week[todayIdx];
  document.querySelectorAll('#timeAvailChips .btn-chip').forEach(b => b.classList.toggle('active', parseInt(b.dataset.min) === state.availTime));
  document.querySelectorAll('#todayEnvChips .btn-chip').forEach(b => b.classList.toggle('active', b.dataset.env === todayWorkout.env));

  document.getElementById('todayPlannedTitle').textContent = `${todayWorkout.day} — ${todayWorkout.name}`;
  document.getElementById('todayPlannedDesc').textContent = `${todayWorkout.dur} min · ${todayWorkout.format}`;



  const { workout: adaptedW, readiness: effective, isTimeAdjusted } = getTodayAdaptedWorkout(week);
  const rb = document.getElementById('readinessBadge'), rr = document.getElementById('readinessReason');
  if (effective.mode === 'green') { rb.className = "badge green"; rb.textContent = `🟢 Vert · ${effective.score}/100`; rr.textContent = effective.reason; }
  else if (effective.mode === 'amber') { rb.className = "badge amber"; rb.textContent = `🟠 Orange · ${effective.score}/100`; rr.textContent = `${effective.reason} → Volume -25 %, Z2 strict.`; }
  else { rb.className = "badge red"; rb.textContent = `🔴 Rouge · ${effective.score}/100`; rr.textContent = `${effective.reason} → Récupération Z1 / repos.`; }
  document.getElementById('todayAdaptedTitle').textContent = adaptedW.name;
  document.getElementById('todayAdaptedDesc').textContent = adaptedW.desc;
  const durBadge = document.getElementById('todayAdaptedDurBadge');
  if (durBadge) {
    durBadge.className = isTimeAdjusted ? 'badge amber' : 'badge blue';
    durBadge.textContent = isTimeAdjusted ? `⏱ Ajustée : ${adaptedW.dur} min` : `⏱ ${adaptedW.dur} min`;
  }

  document.querySelectorAll('#readinessSimGroup [data-sim]').forEach(btn => {
    btn.classList.toggle('btn-primary', btn.dataset.sim === (state.readinessMode || 'auto'));
  });
  const envBox = document.getElementById('todayEnvTargets');
  if (envBox) {
    envBox.className = 'env-box outdoor';
    const tipHtml = renderCoachTipBannerHtml(adaptedW);
    envBox.innerHTML = tipHtml;
    envBox.style.display = tipHtml ? 'block' : 'none';
  }

  const trBox = document.getElementById('todayReviewBox');
  if (trBox) {
    const tKey = fbKey(state.activeWeek, todayIdx);
    const tRev = state.coachReviews && state.coachReviews[tKey];
    const tFb = state.feedbacks && state.feedbacks[tKey];
    if (tRev) {
      const isStruct = Boolean(parseCoachReviewBlocks(tRev));
      trBox.className = 'coach-review' + (isStruct ? ' structured' : '');
      trBox.style.display = isStruct ? 'flex' : 'block';
      trBox.innerHTML = renderCoachReviewHtml(tRev, true) + renderPendingPlanAdjustHtml(tKey);
    } else if (tFb) {
      trBox.className = 'coach-review';
      trBox.style.display = 'block';
      trBox.innerHTML = `<strong>Feedback enregistré :</strong> ${formatFbSummaryText(tFb)}`;
    } else {
      trBox.style.display = 'none';
    }
  }

  const realPol = computeActualPolarization28d();
  const realSrc = document.getElementById('polRealSource');
  const polStatusBadge = document.getElementById('polStatusBadge');
  if (realPol) {
    document.getElementById('polRealBarLow').style.width = realPol.lowPct + '%';
    document.getElementById('polRealBarHigh').style.width = realPol.highPct + '%';
    document.getElementById('polRealLowText').textContent = `🟩 Z1–Z2 (Endurance) : ${realPol.lowPct} % (${realPol.hours}h)`;
    document.getElementById('polRealHighText').textContent = `🟥 Z3+ (Qualité) : ${realPol.highPct} %`;
    if (realSrc) {
      realSrc.textContent = realPol.exact ? 'Zones exactes' : 'Estimé (IF)';
      realSrc.className = 'badge';
    }
    if (polStatusBadge) {
      if (realPol.lowPct >= 75) {
        polStatusBadge.textContent = 'Conforme 80/20';
        polStatusBadge.className = 'badge green';
      } else if (realPol.lowPct >= 65) {
        polStatusBadge.textContent = 'Trop de Z3';
        polStatusBadge.className = 'badge amber';
      } else {
        polStatusBadge.textContent = 'Surcharge intensité';
        polStatusBadge.className = 'badge red';
      }
    }
  } else if (polStatusBadge) {
    polStatusBadge.textContent = 'En attente synchro';
    polStatusBadge.className = 'badge';
  }
  document.getElementById('tennisList').innerHTML = state.tennisLogs.length ? state.tennisLogs.slice(0, 6).map(t => {
    const icon = t.icon || (t.impact === 'shift' ? '🚨' : '🎾');
    const impactBadge = t.impact === 'shift'
      ? '<span class="badge red">Récup réduite</span>'
      : t.impact === 'high'
        ? `<span class="badge amber">+${Number(t.tss)} TSS · Fort impact</span>`
        : `<span class="badge">+${Number(t.tss)} TSS · Léger</span>`;
    const durTxt = Number(t.dur) > 0 ? ` (${Number(t.dur)} min)` : '';
    return `<div class="flex-between" style="padding:7px 0; border-bottom:1px solid var(--border); font-size:13px; gap:8px;">
      <div><strong>${icon} ${escapeHtml(t.date)}</strong> · ${escapeHtml(t.label)}${durTxt} ${impactBadge}</div>
      <button class="btn-sm btn-red" onclick="delTennis(${Number(t.id)})">✕</button>
    </div>`;
  }).join('') : '<div class="muted">Aucune activité annexe ni garde difficile déclarée récemment.</div>';
  renderKeyPaceProgressionCard();
  updateTriHeroCard(week, effective, todayIso);
  if (document.getElementById('tab-dashboard')?.classList.contains('active')) {
    drawChart();
  }
}

function renderKeyPaceProgressionCard() {
  const card = document.getElementById('goalProgressCard');
  const body = document.getElementById('goalProgressBody');
  if (!card || !body) return;
  const acts = Array.isArray(state.activities28d) ? state.activities28d : [];
  const todayIso = getTodayIso();
  const cut21 = addDaysIso(todayIso, -21);
  const cut42 = addDaysIso(todayIso, -42);

  // Détermination d'un plafond FC d'endurance à partir du profil (sinon garde-fou large)
  const hrParts = String(state.profile?.hr || '').split('/').map(x => parseInt(x.trim(), 10));
  const maxHr = (hrParts.length === 2 && hrParts[1] >= 130 && hrParts[1] <= 230) ? hrParts[1] : 0;
  const restHr = (hrParts.length === 2 && hrParts[0] >= 30 && hrParts[0] <= 100) ? hrParts[0] : 0;
  const maxAerobicHr = maxHr
    ? (restHr ? Math.round(restHr + 0.80 * (maxHr - restHr)) : Math.round(maxHr * 0.83))
    : 170;

  const avg = (arr) => arr.reduce((s, x) => s + x, 0) / arr.length;
  const fmtPace = (secPerKm) => {
    const s = Math.max(120, Math.round(secPerKm));
    return `${Math.floor(s / 60)}'${String(s % 60).padStart(2, '0')}"/km`;
  };
  const fmtDecoup = (items) => {
    const ds = items.map(x => x.decoup).filter(d => typeof d === 'number' && !isNaN(d) && d > -15 && d < 35);
    if (!ds.length) return '';
    const dAvg = avg(ds);
    const label = dAvg <= 3.5 ? 'stable' : (dAvg <= 5.0 ? 'correcte' : 'dérive élevée');
    return ` · Dérive FC moy. <strong>${dAvg.toFixed(1).replace('.', ',')}%</strong> (${label})`;
  };

  const rows = [];

  // ---- CAP : sorties régulières d'endurance (>= 25 min, >= 3 km, FC valide, hors séances intenses) ----
  const runPool = acts.filter(a => {
    const d = String(a.start_date_local || '').slice(0, 10);
    if (d < cut42 || d > todayIso) return false;
    if (!/run/i.test(String(a.type || ''))) return false;
    const dur = Number(a.moving_time) || 0;
    const dist = Number(a.distance) || 0;
    const hr = Number(a.average_heartrate) || 0;
    if (dur < 1500 || dist < 3000 || hr < 90 || hr > maxAerobicHr) return false;
    const inten = Number(a.icu_intensity) || 0;
    if (inten > 85) return false;
    const rawMpm = (dist / dur) * 60;
    return rawMpm >= 100 && rawMpm <= 340;
  });

  if (runPool.length) {
    const allHaveIvEf = runPool.every(a => Number(a.icu_efficiency_factor) > 0);
    const toRunItem = (a) => {
      const hr = Number(a.average_heartrate);
      const rawMpm = (Number(a.distance) / Number(a.moving_time)) * 60;
      const efRaw = rawMpm / hr;
      const ef = allHaveIvEf ? Number(a.icu_efficiency_factor) : efRaw;
      const iso = String(a.start_date_local || '').slice(0, 10);
      return { iso, hr, mpm: rawMpm, ef, efRaw, decoup: typeof a.decoupling === 'number' ? a.decoupling : null };
    };
    const allItems = runPool.map(toRunItem);
    const recent = allItems.filter(x => x.iso >= cut21);
    const prev = allItems.filter(x => x.iso < cut21);
    const refHr = Math.round(avg((recent.length ? recent : allItems).map(x => x.hr)));

    if (recent.length) {
      const curEfRaw = avg(recent.map(x => x.efRaw));
      const curPaceAtRef = (1000 / (curEfRaw * refHr)) * 60;
      let badge = '<span class="badge">Réf. en cours</span>';
      let detail = `Sorties Z2/EF (≥25 min, ≤${maxAerobicHr} bpm) · Réf. <strong>${fmtPace(curPaceAtRef)}</strong> à <strong>${refHr} bpm</strong>${fmtDecoup(recent)}`;
      if (prev.length >= 2 && recent.length >= 2) {
        const curEf = avg(recent.map(x => x.ef));
        const prvEf = avg(prev.map(x => x.ef));
        const prvEfRaw = avg(prev.map(x => x.efRaw));
        const pct = ((curEf - prvEf) / prvEf) * 100;
        const prvPaceAtRef = (1000 / (prvEfRaw * refHr)) * 60;
        const deltaSec = Math.round(curPaceAtRef - prvPaceAtRef);
        const sign = pct >= 0 ? '+' : '';
        const cls = pct >= 1.5 ? 'green' : (pct <= -1.5 ? 'amber' : 'blue');
        badge = `<span class="badge ${cls}">EF ${sign}${pct.toFixed(1).replace('.', ',')}%</span>`;
        const secTxt = deltaSec === 0 ? 'stable' : (deltaSec < 0 ? `${deltaSec}"/km` : `+${deltaSec}"/km`);
        detail = `À <strong>${refHr} bpm</strong> : ${fmtPace(prvPaceAtRef)} → <strong>${fmtPace(curPaceAtRef)}</strong> (${secTxt}) · ${recent.length} vs ${prev.length} sorties${fmtDecoup(recent)}`;
      }
      rows.push(`<div class="flex-between" style="padding:8px 0; border-bottom:1px solid var(--border-subtle); gap:8px; flex-wrap:wrap;">
        <div style="min-width:0; max-width:100%; overflow-wrap:break-word;"><strong>🏃 CAP Endurance</strong><div class="muted" style="font-size:11.5px; margin-top:2px;">${detail}</div></div>
        ${badge}
      </div>`);
    }
  }

  // ---- Vélo : sorties régulières d'endurance (>= 30 min, FC & watts valides, VI <= 1.08) ----
  const ridePool = acts.filter(a => {
    const d = String(a.start_date_local || '').slice(0, 10);
    if (d < cut42 || d > todayIso) return false;
    if (!/ride|bike|virtualride/i.test(String(a.type || ''))) return false;
    const dur = Number(a.moving_time) || 0;
    const hr = Number(a.average_heartrate) || 0;
    const w = Number(a.icu_weighted_avg_watts) || Number(a.average_watts) || 0;
    if (dur < 1800 || hr < 85 || hr > maxAerobicHr || w < 60) return false;
    const vi = Number(a.icu_variability_index) || 0;
    if (vi > 1.08) return false;
    const inten = Number(a.icu_intensity) || 0;
    if (inten > 82) return false;
    return true;
  });

  if (ridePool.length) {
    const allHaveIvEf = ridePool.every(a => Number(a.icu_efficiency_factor) > 0);
    const toRideItem = (a) => {
      const hr = Number(a.average_heartrate);
      const w = Number(a.icu_weighted_avg_watts) || Number(a.average_watts);
      const efRaw = w / hr;
      const ef = allHaveIvEf ? Number(a.icu_efficiency_factor) : efRaw;
      const iso = String(a.start_date_local || '').slice(0, 10);
      return { iso, hr, w, ef, efRaw, decoup: typeof a.decoupling === 'number' ? a.decoupling : null };
    };
    const allItems = ridePool.map(toRideItem);
    const recent = allItems.filter(x => x.iso >= cut21);
    const prev = allItems.filter(x => x.iso < cut21);
    const refHr = Math.round(avg((recent.length ? recent : allItems).map(x => x.hr)));

    if (recent.length) {
      const curWAtRef = Math.round(avg(recent.map(x => x.efRaw)) * refHr);
      let badge = '<span class="badge">Réf. en cours</span>';
      let detail = `Sorties Z2 régulières (≥30 min, VI≤1,08) · Réf. <strong>${curWAtRef} W</strong> à <strong>${refHr} bpm</strong>${fmtDecoup(recent)}`;
      if (prev.length >= 2 && recent.length >= 2) {
        const curEf = avg(recent.map(x => x.ef));
        const prvEf = avg(prev.map(x => x.ef));
        const prvWAtRef = Math.round(avg(prev.map(x => x.efRaw)) * refHr);
        const pct = ((curEf - prvEf) / prvEf) * 100;
        const deltaW = curWAtRef - prvWAtRef;
        const sign = pct >= 0 ? '+' : '';
        const cls = pct >= 1.5 ? 'green' : (pct <= -1.5 ? 'amber' : 'blue');
        badge = `<span class="badge ${cls}">EF ${sign}${pct.toFixed(1).replace('.', ',')}%</span>`;
        detail = `À <strong>${refHr} bpm</strong> : ${prvWAtRef} W → <strong>${curWAtRef} W</strong> (${deltaW >= 0 ? '+' : ''}${deltaW} W) · ${recent.length} vs ${prev.length} sorties${fmtDecoup(recent)}`;
      }
      rows.push(`<div class="flex-between" style="padding:8px 0; gap:8px; flex-wrap:wrap;">
        <div style="min-width:0; max-width:100%; overflow-wrap:break-word;"><strong>🚴 Vélo Endurance</strong><div class="muted" style="font-size:11.5px; margin-top:2px;">${detail}</div></div>
        ${badge}
      </div>`);
    }
  }

  if (!rows.length) { card.style.display = 'none'; return; }
  card.style.display = 'block';
  body.innerHTML = rows.join('') + `<div class="muted" style="font-size:11px; margin-top:6px; padding-top:6px; border-top:1px solid var(--border-subtle);">Calculé uniquement sur tes sorties d’endurance régulières (échauffements, fractionnés et compétitions exclus). Plus l’EF monte et plus la dérive FC reste basse (&lt; 3,5 %), plus ton moteur aérobie progresse.</div>`;
}

function updateTriHeroCard(week, readiness, todayIso) {
  const kicker = document.getElementById('heroKicker');
  const title = document.getElementById('heroHeadline');
  const meta = document.getElementById('heroMeta');
  const scoreEl = document.getElementById('heroScoreVal');
  if (!kicker || !title || !meta || !scoreEl) return;

  const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const monthNames = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const dt = parseLocalDate(todayIso);
  kicker.textContent = `${dayNames[dt.getDay()]} ${dt.getDate()} ${monthNames[dt.getMonth()]} · Semaine ${state.activeWeek}`;

  if (readiness.mode === 'green') title.textContent = "Feu vert pour accélérer";
  else if (readiness.mode === 'amber') title.textContent = "Cap sur l'endurance";
  else title.textContent = "Priorité récupération";

  scoreEl.textContent = readiness.score;

  // Volume prévu vs réalisé cette semaine par discipline (Nat / Vélo / CAP)
  const monIso = getMondayIso(dt);
  const planH = { swim: 0, bike: 0, run: 0 };
  (Array.isArray(week) ? week : []).forEach(w => {
    const h = (Number(w.dur) || 0) / 60;
    const sp = `${w.sport || ''} ${w.name || ''}`;
    if (/nat|swim/i.test(sp)) planH.swim += h;
    else if (/v[eé]lo|bike|ride|ht/i.test(sp)) planH.bike += h;
    else if (/cap|run|course/i.test(sp)) planH.run += h;
  });
  const doneH = { swim: 0, bike: 0, run: 0 };
  (Array.isArray(state.activities28d) ? state.activities28d : []).forEach(a => {
    const d = (a.start_date_local || '').slice(0, 10);
    if (d < monIso || d > todayIso) return;
    const h = (Number(a.moving_time) || 0) / 3600;
    const t = String(a.type || '');
    if (/swim/i.test(t)) doneH.swim += h;
    else if (/ride|bike|virtualride/i.test(t)) doneH.bike += h;
    else if (/run/i.test(t)) doneH.run += h;
  });

  const pct = (done, plan) => plan > 0 ? Math.min(100, Math.round((done / plan) * 100)) : (done > 0 ? 100 : 0);
  const pSwim = pct(doneH.swim, planH.swim);
  const pBike = pct(doneH.bike, planH.bike);
  const pRun = pct(doneH.run, planH.run);

  const setArc = (id, circ, p) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.strokeDashoffset = (circ * (1 - p / 100)).toFixed(2);
  };
  setArc('ringSwimArc', 289.03, pSwim);
  setArc('ringBikeArc', 219.91, pBike);
  setArc('ringRunArc', 150.80, pRun);

  const swTxt = document.getElementById('ringSwimTxt');
  const bkTxt = document.getElementById('ringBikeTxt');
  const rnTxt = document.getElementById('ringRunTxt');
  if (swTxt) swTxt.textContent = `Nat ${pSwim}%`;
  if (bkTxt) bkTxt.textContent = `Vélo ${pBike}%`;
  if (rnTxt) rnTxt.textContent = `CAP ${pRun}%`;

  const totDone = doneH.swim + doneH.bike + doneH.run;
  const totPlan = planH.swim + planH.bike + planH.run;
  const goals = typeof getGoalsWithCountdown === 'function' ? getGoalsWithCountdown() : [];
  const nextGoal = goals.find(g => g.daysTo >= 0 && g.prio === 'A') || goals.find(g => g.daysTo >= 0);
  const parts = [];
  if (nextGoal) parts.push(`<span>J-${nextGoal.daysTo} · ${escapeHtml(nextGoal.name)}</span>`);
  else parts.push(`<span>Objectif à définir</span>`);
  parts.push(`<span>${totDone.toFixed(1)}h / ${totPlan.toFixed(1)}h</span>`);
  meta.innerHTML = parts.join('<span class="sep">·</span>');
}

function setTheme(theme) {
  const t = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', t);
  safeStorageSet('tricoach_theme_v1', t);
  const meta = document.getElementById('metaThemeColor');
  if (meta) meta.setAttribute('content', t === 'dark' ? '#090d16' : '#f2f2f7');
  const sun = document.getElementById('themeIconSun');
  const moon = document.getElementById('themeIconMoon');
  if (sun) sun.style.display = t === 'dark' ? 'block' : 'none';
  if (moon) moon.style.display = t === 'dark' ? 'none' : 'block';
  const segL = document.getElementById('segLightBtn');
  const segD = document.getElementById('segDarkBtn');
  if (segL) segL.classList.toggle('active', t === 'light');
  if (segD) segD.classList.toggle('active', t === 'dark');
  if (document.getElementById('tab-dashboard')?.classList.contains('active')) drawChart();
  if (document.getElementById('tab-nutrition')?.classList.contains('active')) drawNutritionTrendChart();
}
function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  setTheme(cur === 'dark' ? 'light' : 'dark');
}

function drawChart() {
  const canvas = document.getElementById('pmcCanvas');
  const prep = prepareHiDpiCanvas(canvas, 185);
  if (!prep) return;
  const { ctx, W, H } = prep;
  const pal = getChartPalette();
  ctx.strokeStyle = pal.grid; ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) { const y = (H / 4) * i; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  let ctl = [], atl = [], tsb = [];
  if (Array.isArray(state.wellness42d) && state.wellness42d.length >= 5) {
    state.wellness42d.forEach(d => {
      const c = Number(d.ctl) || 0;
      const a = Number(d.atl) || 0;
      ctl.push(c);
      atl.push(a);
      tsb.push(c - a);
    });
  } else {
    const n = 42;
    for (let i = 0; i < n; i++) { const c = 56 + i * 0.28 + Math.sin(i / 4) * 2; const a = c + Math.sin(i / 2.2) * 10 + (i > 30 ? 4 : -2); ctl.push(c); atl.push(a); tsb.push(c - a); }
  }
  const n = ctl.length || 1;
  const maxVal = Math.max(80, ...ctl, ...atl);
  const minVal = Math.min(-25, ...tsb);
  const range = Math.max(10, maxVal - minVal);
  function plot(arr, color) {
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
    arr.forEach((v, i) => {
      const x = n > 1 ? (i / (n - 1)) * (W - 20) + 10 : W / 2;
      const y = H - ((v - minVal) / range) * (H - 30) - 15;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
  // Repère horizontal TSB = 0
  if (minVal < 0 && maxVal > 0) {
    const yZero = H - ((0 - minVal) / range) * (H - 30) - 15;
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = pal.green;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(10, yZero); ctx.lineTo(W - 10, yZero); ctx.stroke();
    ctx.restore();
  }
  plot(ctl, pal.swim); plot(atl, pal.purple); plot(tsb, pal.green);
  window._pmcData = { ctl, atl, tsb, dates: Array.isArray(state.wellness42d) && state.wellness42d.length === n ? state.wellness42d.map(x => x.id) : null };
  drawVolumeChart();
  drawHealthTrendChart();
}
(function attachPmcTooltip() {
  document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('pmcCanvas');
    const tip = document.getElementById('pmcTooltip');
    if (!canvas || !tip) return;
    const handleMove = (clientX) => {
      const d = window._pmcData;
      if (!d || !d.ctl.length) return;
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const idx = Math.round((x / rect.width) * (d.ctl.length - 1));
      const label = d.dates && d.dates[idx] ? d.dates[idx] : `J-${d.ctl.length - 1 - idx}`;
      tip.innerHTML = `<strong>${label}</strong> · <span style="color:var(--c-swim)">CTL ${Math.round(d.ctl[idx])}</span> · <span style="color:var(--purple)">ATL ${Math.round(d.atl[idx])}</span> · <span style="color:var(--green-text)">TSB ${Math.round(d.tsb[idx])}</span>`;
      tip.style.display = 'block';
    };
    canvas.addEventListener('mousemove', e => handleMove(e.clientX));
    canvas.addEventListener('touchstart', e => { if (e.touches[0]) handleMove(e.touches[0].clientX); }, { passive: true });
    canvas.addEventListener('touchmove', e => { if (e.touches[0]) handleMove(e.touches[0].clientX); }, { passive: true });
    canvas.addEventListener('mouseleave', () => tip.style.display = 'none');
    canvas.addEventListener('touchend', () => setTimeout(() => tip.style.display = 'none', 1500));
  });
})();
(function attachExtraTooltips() {
  document.addEventListener('DOMContentLoaded', () => {
    const fmtH = (h) => {
      const totMin = Math.round(h * 60);
      if (totMin <= 0) return '0\'';
      const hh = Math.floor(totMin / 60), mm = totMin % 60;
      return hh > 0 ? `${hh}h${String(mm).padStart(2,'0')}` : `${mm}'`;
    };
    const volC = document.getElementById('volCanvas');
    const volTip = document.getElementById('volTooltip');
    if (volC && volTip) {
      const moveVol = (clientX) => {
        const d = window._volData;
        if (!d || !d.weeks || !d.weeks.length) return;
        const rect = volC.getBoundingClientRect();
        const xNorm = ((clientX - rect.left) / rect.width) * (d.W || rect.width);
        const rel = xNorm - d.padL;
        if (rel < 0 || rel > d.chartW) { volTip.style.display = 'none'; return; }
        const idx = Math.max(0, Math.min(d.weeks.length - 1, Math.floor((rel / d.chartW) * d.weeks.length)));
        const w = d.weeks[idx];
        const tot = w.swim + w.ride + w.run + w.tennis + w.other;
        const parts = [];
        if (w.swim > 0) parts.push(`<span style="color:var(--c-swim)">Nat ${fmtH(w.swim)}</span>`);
        if (w.ride > 0) parts.push(`<span style="color:var(--green-text)">Vélo ${fmtH(w.ride)}</span>`);
        if (w.run > 0) parts.push(`<span style="color:var(--amber-text)">CAP ${fmtH(w.run)}</span>`);
        if (w.tennis > 0) parts.push(`<span style="color:var(--purple-text)">Annexe ${fmtH(w.tennis)}</span>`);
        if (w.other > 0) parts.push(`<span style="color:var(--muted)">Autre ${fmtH(w.other)}</span>`);
        volTip.innerHTML = `<strong>${w.startIso.slice(5)} → ${w.endIso.slice(5)}</strong> (${fmtH(tot)})` + (parts.length ? `<br>${parts.join(' · ')}` : '');
        volTip.style.display = 'block';
      };
      volC.addEventListener('mousemove', e => moveVol(e.clientX));
      volC.addEventListener('touchstart', e => { if (e.touches[0]) moveVol(e.touches[0].clientX); }, { passive: true });
      volC.addEventListener('touchmove', e => { if (e.touches[0]) moveVol(e.touches[0].clientX); }, { passive: true });
      volC.addEventListener('mouseleave', () => volTip.style.display = 'none');
      volC.addEventListener('touchend', () => setTimeout(() => volTip.style.display = 'none', 1800));
    }
    const hC = document.getElementById('healthTrendCanvas');
    const hTip = document.getElementById('healthTooltip');
    if (hC && hTip) {
      const moveH = (clientX) => {
        const d = window._healthData;
        if (!d || !d.w42 || d.w42.length < 2) return;
        const rect = hC.getBoundingClientRect();
        const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
        const idx = Math.round((x / rect.width) * (d.w42.length - 1));
        const item = d.w42[idx];
        if (!item) return;
        const dateStr = item.id || `J-${d.w42.length - 1 - idx}`;
        const wt = item.weight ? `${Number(item.weight).toFixed(1)} kg` : '—';
        const rhr = item.restingHR ? `${Math.round(item.restingHR)} bpm` : '—';
        const hrv = item.hrv ? `${Math.round(item.hrv)} ms` : '—';
        hTip.innerHTML = `<strong>${dateStr}</strong> · <span style="color:var(--h-weight)">Poids ${wt}</span> · <span style="color:var(--h-rhr)">FC ${rhr}</span> · <span style="color:var(--h-hrv)">VFC ${hrv}</span>`;
        hTip.style.display = 'block';
      };
      hC.addEventListener('mousemove', e => moveH(e.clientX));
      hC.addEventListener('touchstart', e => { if (e.touches[0]) moveH(e.touches[0].clientX); }, { passive: true });
      hC.addEventListener('touchmove', e => { if (e.touches[0]) moveH(e.touches[0].clientX); }, { passive: true });
      hC.addEventListener('mouseleave', () => hTip.style.display = 'none');
      hC.addEventListener('touchend', () => setTimeout(() => hTip.style.display = 'none', 1800));
    }
  });
})();



function renderAiSeasonAndWeekCard() {
  const wkOrderKey = getWeekOrderKey(state.activeWeek);
  const aiPlan = state.aiPlans && state.aiPlans[wkOrderKey];
  const hasAi = Boolean(aiPlan && Array.isArray(aiPlan.days) && aiPlan.days.length === 7);

  const badge = document.getElementById('aiPlanSourceBadge');
  if (badge) {
    badge.className = hasAi ? 'badge purple' : 'badge amber';
    badge.textContent = hasAi ? '✨ Coach IA' : (_isGeneratingPlan ? 'Génération IA…' : 'En attente IA');
  }

  const seasonBox = document.getElementById('seasonPlanBox');
  if (seasonBox) {
    const sp = state.seasonPlan;
    const mesoCur = getMesocycleWeekInfo(state.activeWeek);
    if (sp && (sp.summary || (Array.isArray(sp.phases) && sp.phases.length))) {
      const phasesHtml = (sp.phases || []).map(p => `
        <div class="season-phase-item">
          <div class="season-phase-top">
            <strong style="font-size:12.5px;">${escapeHtml(p.name)}</strong>
            <span class="flex-gap">${p.priority ? `<span class="badge blue">${escapeHtml(p.priority)}</span>` : ''}${p.period ? `<span class="muted" style="font-size:11px;">${escapeHtml(p.period)}</span>` : ''}</span>
          </div>
          <div class="muted" style="font-size:12px;">${escapeHtml(p.focus)}</div>
        </div>`).join('');
      seasonBox.innerHTML = `
        <div class="ai-season-box" style="margin-top:0;">
          <div class="ai-season-header">
            <span class="badge blue">Actuel : ${escapeHtml(mesoCur.label)}</span>
            ${sp.generatedAt ? `<span class="muted" style="font-size:11px;">MàJ ${escapeHtml(sp.generatedAt)}</span>` : ''}
          </div>
          ${sp.summary ? `<div style="margin-bottom:6px;">${escapeHtml(sp.summary)}</div>` : ''}
          ${phasesHtml}
          ${sp.keyNotes ? `<div class="muted" style="margin-top:8px; padding-top:6px; border-top:1px solid var(--border-subtle); font-size:11.5px;"><strong>Vigilance :</strong> ${escapeHtml(sp.keyNotes)}</div>` : ''}
        </div>`;
    } else {
      seasonBox.innerHTML = `<div class="muted" style="font-size:12px;">Feuille de route non générée. Clique sur « 🔄 Actualiser » pour cartographier ta saison autour de tes objectifs.</div>`;
    }
  }

  const ftpBox = document.getElementById('ftpTestsBox');
  if (ftpBox) {
    const sp = state.seasonPlan;
    const cal = typeof computeTestCalibrationStatus === 'function' ? computeTestCalibrationStatus(state.activeWeek) : null;
    const effFtp = typeof getEffectiveFtp === 'function' ? getEffectiveFtp() : (Number(state.profile?.ftp) || 0);
    const baseFtp = Number(state.profile?.ftp) || effFtp;
    const ftpTxt = baseFtp ? (effFtp && effFtp < baseFtp ? `${effFtp} W (reprise / base ${baseFtp} W)` : `${baseFtp} W`) : 'non renseignée';
    const lastTxt = cal && cal.lastFtpDate ? `${formatShortFrDate(cal.lastFtpDate)} (il y a ${cal.daysSinceFtp} j)` : 'aucun récent détecté';
    const windowBadge = cal
      ? (cal.canTestFtp && cal.ftpDue
          ? '<span class="badge green">Fenêtre idéale cette semaine</span>'
          : cal.canTestFtp
            ? '<span class="badge blue">FTP à jour</span>'
            : '<span class="badge amber">Différé cette semaine</span>')
      : '';
    const ftpTests = (sp && Array.isArray(sp.tests))
      ? sp.tests.filter(t => t && !/vma/i.test(String(t.type || '')))
      : [];
    const listHtml = ftpTests.length
      ? ftpTests.map(t => `<div style="font-size:12px; padding:6px 0; border-top:1px solid var(--border-subtle); display:flex; align-items:baseline; gap:6px; flex-wrap:wrap;"><span class="badge purple">${escapeHtml(t.type)}</span>${t.period ? `<strong>${escapeHtml(t.period)}</strong>` : ''}<span class="muted">${escapeHtml(t.reason)}</span></div>`).join('')
      : `<div class="muted" style="font-size:12px; padding-top:6px; border-top:1px solid var(--border-subtle);">Aucun test FTP planifié dans la feuille de route. Clique sur « 🔄 Actualiser » pour positionner tes prochains tests.</div>`;
    ftpBox.innerHTML = `
      <div class="ai-season-box" style="margin-top:0;">
        <div class="flex-between" style="margin-bottom:6px;">
          <span style="font-size:12px;">FTP actuelle : <strong>${escapeHtml(ftpTxt)}</strong></span>
          ${windowBadge}
        </div>
        <div class="muted" style="font-size:11.5px; margin-bottom:6px;">Dernier test FTP : ${escapeHtml(lastTxt)}</div>
        ${listHtml}
      </div>`;
  }

  const briefBox = document.getElementById('aiWeekBriefBox');
  if (briefBox) {
    if (hasAi && aiPlan.weekBrief) {
      const displayBrief = (typeof looksEnglishText === 'function' && looksEnglishText(aiPlan.weekBrief) && typeof buildFrenchWeekBrief === 'function')
        ? buildFrenchWeekBrief(aiPlan, state.activeWeek, getMesocycleWeekInfo(state.activeWeek), computePlanStartProfile())
        : aiPlan.weekBrief;
      briefBox.style.display = 'block';
      briefBox.innerHTML = `<div class="ai-week-brief" style="margin-top:0; padding:8px 10px; font-size:12px; line-height:1.4;">${escapeHtml(displayBrief)}</div>`;
    } else if (!hasAi) {
      briefBox.style.display = 'block';
      briefBox.innerHTML = `<div class="ai-week-brief" style="margin-top:0; padding:8px 10px; font-size:12px; line-height:1.4;">${_isGeneratingPlan ? '⏳ Génération de la semaine sur mesure en cours…' : 'Semaine en attente — clique sur « ✍️ Consignes » ou sur le bouton ci-dessous.'}</div>`;
    } else {
      briefBox.style.display = 'none';
      briefBox.innerHTML = '';
    }
  }
}

let _activePlanPanel = null;
function togglePlanPanel(panelKey) {
  _activePlanPanel = (_activePlanPanel === panelKey) ? null : panelKey;
  syncPlanPanelsUi();
}
function syncPlanPanelsUi() {
  ['note', 'season', 'ftp', 'disc'].forEach(k => {
    const p = document.getElementById(`planPanel-${k}`);
    if (p) p.style.display = (_activePlanPanel === k) ? 'block' : 'none';
  });
  document.querySelectorAll('#planToolButtons [data-plan-panel]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.planPanel === _activePlanPanel);
  });
}
function togglePlanStartEditor() {
  const ed = document.getElementById('planStartEditor');
  const btn = document.getElementById('btnTogglePlanStart');
  if (!ed) return;
  const open = ed.style.display === 'none' || !ed.style.display;
  ed.style.display = open ? 'block' : 'none';
  if (btn) btn.classList.toggle('active', open);
}

// ================= RENDER PLAN =================
function changeWeek(delta) {
  state.activeWeek = Math.max(1, state.activeWeek + delta);
  saveState();
  renderAll();
  ensureAutoAiPlanning(state.activeWeek);
}
function goToActiveWeek() {
  if (state.activeWeek === 1) return;
  state.activeWeek = 1;
  saveState();
  renderAll();
  ensureAutoAiPlanning(1);
}
function rerollWeekVariety() {
  generateAiWeekPlan(state.activeWeek);
}

function renderPlan(precomputedWeek = null) {
  renderAiSeasonAndWeekCard();
  const meso = getMesocycleWeekInfo(state.activeWeek);
  const baseline = computeDisciplineBaseline();
  document.getElementById('activeWeekLabel').textContent = meso.isPrePlan
    ? `${formatWeekRangeLabel(state.activeWeek)} · Avant démarrage`
    : `${formatWeekRangeLabel(state.activeWeek)} · Bloc S${meso.weekInBlock}`;
  const backBtn = document.getElementById('btnBackToActiveWeek');
  if (backBtn) backBtn.style.display = state.activeWeek !== 1 ? 'inline-flex' : 'none';
  const wkOrderKey = getWeekOrderKey(state.activeWeek);
  const rawOrder = state.weekOrder && state.weekOrder[wkOrderKey];
  const hasCustomOrder = Array.isArray(rawOrder) && rawOrder.length === 7 && rawOrder.some((v, i) => v !== i);
  const resetOrderBtn = document.getElementById('btnResetWeekOrder');
  if (resetOrderBtn) resetOrderBtn.style.display = hasCustomOrder ? 'inline-flex' : 'none';
  const nextTxt = meso.nextGoal ? `Prochain : [${meso.nextGoal.prio}] ${meso.nextGoal.name} (J-${meso.nextGoal.daysTo})` : 'Aucun objectif à venir';
  const aTxt = (meso.goalA && (!meso.nextGoal || meso.goalA.id !== meso.nextGoal.id)) ? ` · Obj A : ${meso.goalA.name} (J-${meso.daysToA})` : '';
  document.getElementById('weekPhaseLabel').textContent = `${meso.label} · ${nextTxt}${aTxt}`;
  const _discBadgeCls = (d) => d.isComeback ? 'amber' : (d.readiness === 'ready' ? 'purple' : (d.readiness === 'transition' ? 'blue' : 'green'));
  const _discMeta = (d, isRide = false) => {
    const zTxt = d.hasZoneEstimate ? ` · ${d.highPct}% Z3+` : '';
    const ftpTxt = isRide && d.isComeback ? ` · ${getEffectiveFtp()}W` : '';
    return `${d.avgMinWeek}'/sem${zTxt}${ftpTxt}`;
  };
  const _discTiles = `
    <div class="plan-disc-grid">
      <div class="plan-disc-tile">
        <strong style="font-size:12px;">🏊 Natation</strong>
        <span class="badge ${_discBadgeCls(baseline.swim)}" style="font-size:10.5px; padding:2px 7px;">${baseline.swim.readinessLabel}</span>
        <span class="muted" style="font-size:11px;">${_discMeta(baseline.swim)}</span>
      </div>
      <div class="plan-disc-tile">
        <strong style="font-size:12px;">🚴 Vélo</strong>
        <span class="badge ${_discBadgeCls(baseline.ride)}" style="font-size:10.5px; padding:2px 7px;">${baseline.ride.readinessLabel}</span>
        <span class="muted" style="font-size:11px;">${_discMeta(baseline.ride, true)}</span>
      </div>
      <div class="plan-disc-tile">
        <strong style="font-size:12px;">🏃 CAP</strong>
        <span class="badge ${_discBadgeCls(baseline.run)}" style="font-size:10.5px; padding:2px 7px;">${baseline.run.readinessLabel}</span>
        <span class="muted" style="font-size:11px;">${_discMeta(baseline.run)}</span>
      </div>
    </div>`;
  const b10k = getActive10kGoal(state.activeWeek);
  const b10kHtml = b10k
    ? `<div style="margin-top:8px; text-align:center;"><span class="badge purple">🎯 Bloc Spé ${escapeHtml(b10k.label)} · S-${b10k.weeksOut} (J-${b10k.relDays}) · ${escapeHtml(b10k.paceTag)} ${escapeHtml(b10k.paceStr)}${b10k.estimated ? ' (est.)' : ''}</span></div>`
    : '';
  document.getElementById('disciplineBaselineBanner').innerHTML = _discTiles + b10kHtml;

  const week = precomputedWeek || buildWeekPlan(state.activeWeek);
  const activeWeekSlice = week.filter((_, idx) => !isIsoBeforePlanStart(getIsoForWeekDay(state.activeWeek, idx)));
  const isEntireWeekPrePlan = activeWeekSlice.length === 0;
  const pol = calcPolarization(isEntireWeekPrePlan ? week : activeWeekSlice);
  document.getElementById('planPolLow').style.width = pol.lowPct + '%';
  document.getElementById('planPolHigh').style.width = pol.highPct + '%';
  document.getElementById('planPolText').textContent = `Endurance ${pol.lowPct}% · Qualité ${pol.highPct}%`;
  document.getElementById('planVolText').textContent = pol.strengthMin > 0
    ? `${formatDur(pol.totalMin)} (dont ${formatDur(pol.strengthMin)} renfo)`
    : formatDur(pol.totalMin);
  const hasAiWeek = Boolean(state.aiPlans && state.aiPlans[wkOrderKey] && Array.isArray(state.aiPlans[wkOrderKey].days) && state.aiPlans[wkOrderKey].days.length === 7);
  const wsEl = document.getElementById('weekSummaryBar');
  const bdEl = document.getElementById('weekDiscBreakdown');
  if (wsEl) {
    let plannedCount = 0, plannedTss = 0, doneCount = 0, doneTss = 0, activeDays = 0;
    const discStats = {
      swim: { pCount: 0, dCount: 0, pMin: 0 },
      ride: { pCount: 0, dCount: 0, pMin: 0 },
      run:  { pCount: 0, dCount: 0, pMin: 0 }
    };
    const wkStartIso = getIsoForWeekDay(state.activeWeek, 0);
    const wkEndIso = getIsoForWeekDay(state.activeWeek, 6);
    const actsThisWeek = (Array.isArray(state.activities28d) ? state.activities28d : []).filter(a => {
      const d = String(a.start_date_local || '').slice(0, 10);
      return d >= wkStartIso && d <= wkEndIso && (isEntireWeekPrePlan || !isIsoBeforePlanStart(d));
    });
    actsThisWeek.forEach(a => {
      if (/swim/i.test(a.type)) discStats.swim.dCount++;
      else if (/ride|bike|virtualride/i.test(a.type)) discStats.ride.dCount++;
      else if (/run/i.test(a.type)) discStats.run.dCount++;
    });
    week.forEach((x, idx) => {
      const iso = getIsoForWeekDay(state.activeWeek, idx);
      if (!isEntireWeekPrePlan && isIsoBeforePlanStart(iso)) return;
      activeDays++;
      if (x.dur > 0) {
        plannedCount++;
        if (discStats[x.disc]) { discStats[x.disc].pCount++; discStats[x.disc].pMin += Number(x.dur) || 0; }
      }
      plannedTss += (Number(x.tss) || 0);
      if (x.secondary && Number(x.secondary.dur) > 0) {
        plannedCount++;
        plannedTss += (Number(x.secondary.tss) || 0);
        if (discStats[x.secondary.disc]) { discStats[x.secondary.disc].pCount++; discStats[x.secondary.disc].pMin += Number(x.secondary.dur) || 0; }
      }
      const a = getActualActivityForDay(state.activeWeek, idx, x);
      if (a) { doneCount += (a.multiCount || 1); doneTss += Math.round(Number(a.icu_training_load) || 0); }
    });
    if (activeDays === 0) {
      wsEl.innerHTML = `Avant démarrage du plan (début le ${formatShortFrDate(getEffectivePlanStartDate())})`;
      if (bdEl) bdEl.style.display = 'none';
    } else {
      const pct = plannedCount > 0 ? Math.min(100, Math.round((doneCount / plannedCount) * 100)) : 0;
      const partialNote = isEntireWeekPrePlan
        ? ` · transition avant le ${formatShortFrDate(getEffectivePlanStartDate())}`
        : (activeDays < 7 ? ` · dès le ${formatShortFrDate(getEffectivePlanStartDate())}` : '');
      const budget = hasAiWeek ? computeWeeklyLoadBudget(state.activeWeek) : null;
      const vsPrev = (!isEntireWeekPrePlan && budget && budget.prevTss > 0 && plannedTss > 0)
        ? ` (${Math.round(((plannedTss - budget.prevTss) / budget.prevTss) * 100) >= 0 ? '+' : ''}${Math.round(((plannedTss - budget.prevTss) / budget.prevTss) * 100)}% vs S-1)`
        : '';
      wsEl.innerHTML = `${doneCount}/${plannedCount} séance(s) (${pct}%) · TSS ${doneTss} / ~${plannedTss}${vsPrev}${partialNote}`;
      if (bdEl) {
        if (hasAiWeek) {
          bdEl.style.display = 'grid';
          bdEl.innerHTML = `
            <div class="week-disc-cell"><strong>🏊 Nat</strong><span class="muted">${discStats.swim.dCount}/${discStats.swim.pCount} · ${formatDur(discStats.swim.pMin)}</span></div>
            <div class="week-disc-cell"><strong>🚴 Vélo</strong><span class="muted">${discStats.ride.dCount}/${discStats.ride.pCount} · ${formatDur(discStats.ride.pMin)}</span></div>
            <div class="week-disc-cell"><strong>🏃 CAP</strong><span class="muted">${discStats.run.dCount}/${discStats.run.pCount} · ${formatDur(discStats.run.pMin)}</span></div>`;
        } else {
          bdEl.style.display = 'none';
        }
      }
    }
  }

  if (!hasAiWeek) {
    const isNextWeek = state.activeWeek > 1;
    document.getElementById('weekDaysContainer').innerHTML = `
      <div class="card" style="text-align:center; padding:22px 16px;">
        <div style="font-size:15px; font-weight:700; margin-bottom:6px;">${_isGeneratingPlan ? '⏳ Génération de la semaine en cours…' : '✨ Semaine non encore planifiée'}</div>
        <div class="muted" style="font-size:12.5px; margin-bottom:14px;">${isNextWeek ? "Le Coach IA construira cette semaine à partir du bilan réel (volume, TSS, ressentis RPE et forme) de la semaine précédente." : "Clique ci-dessous pour laisser le Coach IA construire cette semaine en fonction de ta forme et de tes objectifs."}</div>
        <button class="btn-purple btn-sm" ${_isGeneratingPlan ? 'disabled' : ''} onclick="generateAiWeekPlan(state.activeWeek)">${isNextWeek ? '📊 Générer S+' + (state.activeWeek - 1) + ' avec le bilan précédent' : '✨ Générer cette semaine avec le Coach IA'}</button>
      </div>`;
  } else {
    const todayIso = getTodayIso();
    const openPastKeys = new Set(
      Array.from(document.querySelectorAll('#weekDaysContainer details.day-past[open]'))
        .map(el => el.dataset.dayKey)
        .filter(Boolean)
    );
    document.getElementById('weekDaysContainer').innerHTML = week.map((s, idx) => {
      const key = fbKey(state.activeWeek, idx);
      const fb = state.feedbacks[key];
      const review = state.coachReviews[key];
      const iso = getIsoForWeekDay(state.activeWeek, idx);
      const actualAct = getActualActivityForDay(state.activeWeek, idx, s);
      const totalPlannedForCmp = (s.secondary && Number(s.secondary.dur) > 0)
        ? { ...s, dur: (Number(s.dur) || 0) + (Number(s.secondary.dur) || 0), tss: (Number(s.tss) || 0) + (Number(s.secondary.tss) || 0) }
        : s;
      const cmp = comparePlannedVsActual(totalPlannedForCmp, actualAct, iso);
      const cmpBadge = cmp.status === 'ok' ? '<span class="badge green">✓ Conforme</span>'
        : cmp.status === 'over' ? `<span class="badge amber">${escapeHtml(cmp.label)}</span>`
        : cmp.status === 'under' ? '<span class="badge red">↓ Écourtée</span>'
        : cmp.status === 'missed' ? '<span class="badge red">✕ Non réalisée</span>'
        : cmp.status === 'preplan' ? `<span class="badge">${escapeHtml(cmp.label)}</span>`
        : cmp.status === 'rest' ? '<span class="badge">Repos</span>'
        : '';
      const isQuality = (Number(s.zHigh) || 0) > 8 || (Number(s.secondary?.zHigh) || 0) > 8;
      const isBike = s.disc === 'ride' || /Vélo|HT D100|MyWhoosh/.test(s.sport || '');
      const isSwim = s.disc === 'swim' || /^Natation/i.test(s.sport || '');
      const canToggleEnv = s.disc === 'run' || isBike || /CAP/.test(s.sport || '');
      const showTargetBox = (canToggleEnv || isSwim) && Number(s.dur) > 0;
      const isTodayCard = state.activeWeek === 1 && idx === getTodayJsIndex();
      const isPastDay = Boolean(iso && todayIso && iso < todayIso);
      const isRaceDay = Boolean(s.isRaceDay);
      const hasSec = Boolean(s.secondary && Number(s.secondary.dur) > 0);
      const sec = hasSec ? s.secondary : null;
      const lockBadge = s.isLockedPast ? '<span class="badge" title="Séance passée verrouillée">🔒 Figée</span>' : '';
      const customBadge = s.customByCoach ? '<span class="badge purple">✨ Coach</span>' : '';
      const raceBadge = isRaceDay ? `<span class="badge amber">🏆 Jour J${s.racePrio ? ' [' + escapeHtml(s.racePrio) + ']' : ''}</span>` : '';
      const secBadge = hasSec ? `<span class="badge purple">${sec.isBrick ? '🔗 Brique' : '2× Bi-quotidien'}</span>` : '';
      const secTargetHtml = hasSec
        ? `<div class="env-box outdoor" style="margin-top:6px;">${renderCoachTipBannerHtml(sec)}</div>`
        : '';
      const secBlockHtml = hasSec ? `
        <div class="secondary-session-box">
          <div class="flex-between" style="margin-bottom:4px;">
            <strong style="font-size:12.5px; color:var(--purple-text);">${sec.isBrick ? '🔗 Enchaînement (Brique)' : '➕ 2e séance'} · ${escapeHtml(sec.sport)}</strong>
            <span class="badge blue" style="font-size:10.5px;">⏱ ${sec.dur}' · TSS ~${sec.tss}</span>
          </div>
          <div style="font-weight:700; font-size:13px;">${escapeHtml(sec.name)}</div>
          <div class="day-desc" style="margin-bottom:4px;">${escapeHtml(sec.desc)}</div>
          ${secTargetHtml}
          <button class="btn-sm btn-green" style="margin-top:7px; width:100%;" onclick="pushSecondaryToIntervals(${idx})">📤 Envoyer Séance 2 vers Intervals</button>
        </div>` : '';
      const totalDurDay = (Number(s.dur) || 0) + (hasSec ? (Number(sec.dur) || 0) : 0);
      const totalTssDay = (Number(s.tss) || 0) + (hasSec ? (Number(sec.tss) || 0) : 0);
      const coachTipHtml = Number(s.dur) > 0 ? renderCoachTipBannerHtml(s) : '';
      const innerBody = `
      ${(cmpBadge || raceBadge || secBadge || lockBadge || customBadge) ? `<div class="flex-gap" style="margin-bottom:8px;">${raceBadge}${secBadge}${cmpBadge}${lockBadge}${customBadge}</div>` : ''}
      <div style="font-weight:700; font-size:13.5px;">${escapeHtml(s.name)}</div>
      <div class="day-desc">${escapeHtml(s.desc)}</div>
      ${coachTipHtml ? `<div class="env-box outdoor" style="margin-top:6px;">${coachTipHtml}</div>` : ''}
      ${secBlockHtml}
      <div class="day-meta" style="margin-top:10px; padding-top:8px; border-top:1px solid var(--border-subtle);">
        <span class="badge blue">⏱ ${totalDurDay} min</span>
        <span class="badge">TSS ~${totalTssDay}</span>
        ${canToggleEnv ? `<button class="btn-chip ${s.env==='indoor'?'active':''}" style="min-height:30px; padding:4px 10px;" onclick="setDayEnv(${idx},'indoor')" aria-label="Indoor">🏠</button><button class="btn-chip ${s.env==='outdoor'?'active':''}" style="min-height:30px; padding:4px 10px;" onclick="setDayEnv(${idx},'outdoor')" aria-label="Outdoor">🌳</button>` : ''}
        <button class="btn-chip" style="min-height:30px; padding:4px 10px; font-size:11.5px;" onclick="openSwapModal(${idx})">⇄ Jour / Repos</button>
      </div>
      <div class="day-actions-grid">
        <button class="btn-sm btn-green" onclick="pushDayToIntervals(${idx})">${hasSec ? '📤 Envoyer (2)' : '📤 Intervals'}</button>
        <button class="btn-sm" onclick="openEditWorkoutModal(${idx})">✏️ Modifier</button>
        <button class="btn-sm" onclick="openFeedbackModal(${idx})">📝 Feedback</button>
        <button class="btn-sm btn-purple" onclick="analyzeWorkout(${idx})">🤖 Analyse</button>
      </div>
      ${s.customByCoach ? `<button class="btn-sm btn-amber" style="margin-top:6px; width:100%;" onclick="resetCustomOverride(${idx})">↺ Rétablir la séance initiale</button>` : ''}
      ${cmp.summary ? `<div class="env-box ${cmp.status==='ok'?'outdoor':''}" style="margin-top:8px;"><strong>📊 Prévu / Réalisé :</strong> ${escapeHtml(cmp.summary)}</div>` : ''}
      ${fb ? `<div class="fb-summary">${formatFbSummaryText(fb)}</div>` : ''}
      ${review ? `<div class="coach-review${parseCoachReviewBlocks(review) ? ' structured' : ''}">${renderCoachReviewHtml(review, false)}${renderPendingPlanAdjustHtml(key)}</div>` : ''}`;

      if (isPastDay) {
        const pastStatusPill = cmpBadge || `<span class="badge ${isQuality ? 'red' : 'green'}">${isQuality ? 'Qualité' : 'Endurance'}</span>`;
        const durMeta = totalDurDay > 0 ? ` · ${totalDurDay}'` : '';
        const secSub = hasSec ? ` + ${sec.sport}` : '';
        return `<details class="day-card day-past${isRaceDay ? ' is-race-day' : ''}" data-day-key="${escapeHtml(key)}"${openPastKeys.has(key) ? ' open' : ''}>
      <summary class="day-past-summary">
        <div class="day-past-left">
          <span class="day-past-day">${escapeHtml(s.day)} · ${escapeHtml(s.sport)}${escapeHtml(secSub)}</span>
          <span class="day-past-name">${escapeHtml(s.name)}${durMeta}</span>
        </div>
        <div class="day-past-right">
          ${pastStatusPill}
          <span class="day-past-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="day-past-body">
        ${innerBody}
      </div>
    </details>`;
      }

      return `<div class="day-card${isTodayCard ? ' is-today' : ''}${isRaceDay ? ' is-race-day' : ''}">
      <div class="day-header">
        <div class="day-title">${escapeHtml(s.day)} · ${escapeHtml(s.sport)}${isTodayCard ? ' <span class="badge blue">Aujourd\'hui</span>' : ''}</div>
        <span class="badge ${isRaceDay ? 'amber' : (isQuality ? 'red' : 'green')}">${isRaceDay ? 'Course' : (isQuality ? 'Qualité' : 'Endurance')}</span>
      </div>
      ${innerBody}
    </div>`;
    }).join('');
  }

  const psdInput = document.getElementById('planStartDate');
  const psdMode = document.getElementById('planStartPhaseMode');
  const psdClear = document.getElementById('btnClearPlanStart');
  const psdHint = document.getElementById('planStartHint');
  const psdBadge = document.getElementById('planStartBadge');
  const effStart = getEffectivePlanStartDate();
  const startProfile = meso.startProfile || computePlanStartProfile(baseline);
  if (psdInput && psdInput.value !== effStart) psdInput.value = effStart;
  if (psdMode && psdMode.value !== startProfile.modePref) psdMode.value = startProfile.modePref;
  if (psdClear) psdClear.style.display = effStart ? 'inline-flex' : 'none';
  if (psdBadge) psdBadge.textContent = effStart ? `${formatShortFrDate(effStart)} · ${startProfile.shortLabel}` : `Semaine en cours · ${startProfile.shortLabel}`;
  if (psdHint) {
    psdHint.textContent = effStart
      ? `${startProfile.reason} (Blocs S1–S4 calés à partir du ${formatShortFrDate(effStart)}.)`
      : startProfile.reason;
  }

  const checkinBtn = document.getElementById('btnWeeklyCheckin');
  const showCheckin = state.activeWeek === 1;
  if (checkinBtn) {
    checkinBtn.style.display = showCheckin ? 'inline-flex' : 'none';
    const nextWkKey = getWeekOrderKey(state.activeWeek + 1);
    const nextValidated = Boolean(state.aiPlans?.[nextWkKey]?.validatedByCheckin);
    const isSunday = getTodayJsIndex() === 6;
    checkinBtn.className = isSunday && !nextValidated ? 'btn-amber btn-sm' : (nextValidated ? 'btn-green btn-sm' : 'btn-sm');
    checkinBtn.textContent = nextValidated ? '✅ S+1 validée (revoir bilan)' : (isSunday ? '🏁 Bilan du dimanche & S+1' : '🏁 Bilan de S & S+1');
  }
  const pushWeekBtn = document.getElementById('btnPushWeekIv');
  const showPushWeek = hasAiWeek && state.activeWeek >= 1;
  if (pushWeekBtn) pushWeekBtn.style.display = showPushWeek ? 'inline-flex' : 'none';
  const readaptBtn = document.getElementById('btnReadaptWeek');
  const showReadapt = state.activeWeek === 1 && hasAiWeek && getTodayJsIndex() > 0;
  if (readaptBtn) readaptBtn.style.display = showReadapt ? 'inline-flex' : 'none';
  const actionsRow = document.getElementById('planWeekActionsRow');
  if (actionsRow) actionsRow.style.display = (showCheckin || showPushWeek || showReadapt || hasCustomOrder) ? 'flex' : 'none';
  syncPlanPanelsUi();
  document.getElementById('goalsList').innerHTML = getGoalsWithCountdown().map(g => {
    const countdown = g.daysTo >= 0 ? `J-${g.daysTo}` : `Passé`;
    const tgt = computeGoalTargetMetrics(g);
    const tgtBadge = tgt ? `<div style="margin-top:5px;"><span class="badge purple">📐 ${escapeHtml(tgt.summary)}</span></div>` : '';
    const specsHtml = g.specs
      ? `<div class="env-box outdoor" style="margin-top:8px; font-size:11.5px; white-space:pre-wrap;"><strong>🔎 Spécificités du parcours :</strong><br>${formatSafeMultiline(g.specs)}</div>`
      : `<div class="muted" style="font-size:11px; margin-top:6px; text-align:center;">Parcours non analysé — clique sur « 🔎 Analyser ».</div>`;
    return `<div class="goal-item">
      <div style="text-align:center;">
        <div class="flex-gap" style="justify-content:center; margin-bottom:4px;">
          <span class="badge ${g.prio==='A'?'red':g.prio==='B'?'amber':'blue'}">Obj. ${escapeHtml(g.prio)}</span>
          ${g.targetTime ? `<span class="badge green">⏱ ${escapeHtml(g.targetTime)}</span>` : ''}
          <span class="badge">${countdown}</span>
        </div>
        <div style="font-weight:700; font-size:14px;">${escapeHtml(g.name)}</div>
        <div class="muted" style="font-size:11.5px; margin-top:2px;">${escapeHtml(g.date)}</div>
        ${tgtBadge}
      </div>
      <div class="goal-actions-grid">
        <button class="btn-sm" onclick="openEditGoalModal(${Number(g.id)})">✏️ Modifier</button>
        <button class="btn-sm btn-purple" onclick="analyzeGoalSpecs(${Number(g.id)})">🔎 Analyser</button>
        <button class="btn-sm btn-green" onclick="evaluateGoalFeasibility(${Number(g.id)})">🎯 Faisabilité</button>
        <button class="btn-sm btn-red" onclick="delGoal(${Number(g.id)})">🗑 Suppr</button>
      </div>
      ${specsHtml}
      ${g.feasibility ? `<div class="coach-review" style="margin-top:8px; font-size:11.5px; border-color:var(--accent-border); background:var(--accent-soft);"><strong>🎯 Faisabilité (Coach IA) :</strong><br>${formatSafeMultiline(g.feasibility)}</div>` : ''}
    </div>`;
  }).join('') || '<div class="muted" style="text-align:center;">Aucun objectif défini.</div>';

  document.getElementById('astreinteList').innerHTML = state.astreintes.length ? state.astreintes.map((a, i) =>
    `<div class="flex-between" style="padding:8px 10px; margin-bottom:6px; border-radius:12px; background:var(--card-2); border:1px solid var(--border-subtle);"><span class="badge amber">🚨 ${escapeHtml(a.start)} → ${escapeHtml(a.end)}</span><button class="btn-sm btn-red" onclick="delAst(${i})">Suppr</button></div>`).join('') : '<div class="muted" style="text-align:center;">Aucun créneau d\'astreinte enregistré.</div>';
}

function addGoal() {
  const n = document.getElementById('goalName').value.trim();
  const d = document.getElementById('goalDate').value;
  const t = (document.getElementById('goalTime')?.value || '').trim();
  const p = document.getElementById('goalPrio').value;
  if (!n || !d) return;
  const newGoal = { id: Date.now(), name: n, date: d, targetTime: t, prio: p, specs: '' };
  state.goals.push(newGoal);
  document.getElementById('goalName').value = '';
  if (document.getElementById('goalTime')) document.getElementById('goalTime').value = '';
  saveState(); renderAll();
  analyzeGoalSpecs(newGoal.id).then(() => ensureAutoAiPlanning(state.activeWeek)).catch(() => {});
}


function openEditGoalModal(id) {
  const g = state.goals.find(x => x.id === id);
  if (!g) return;
  document.getElementById('editGoalId').value = g.id;
  document.getElementById('editGoalName').value = g.name || '';
  document.getElementById('editGoalDate').value = g.date || '';
  document.getElementById('editGoalTime').value = g.targetTime || '';
  document.getElementById('editGoalPrio').value = g.prio || 'A';
  document.getElementById('editGoalModal').classList.add('open');
  document.body.classList.add('modal-open');
}

function closeEditGoalModal() {
  document.getElementById('editGoalModal').classList.remove('open');
  document.body.classList.remove('modal-open');
}

function saveEditedGoal() {
  const id = Number(document.getElementById('editGoalId').value);
  const g = state.goals.find(x => x.id === id);
  if (!g) return;
  const newName = document.getElementById('editGoalName').value.trim();
  const newDate = document.getElementById('editGoalDate').value;
  const newTime = document.getElementById('editGoalTime').value.trim();
  const newPrio = document.getElementById('editGoalPrio').value;
  if (!newName || !newDate) {
    showToast("Le nom et la date sont obligatoires");
    return;
  }
  const timeChanged = (g.targetTime || '') !== newTime;
  const nameChanged = (g.name || '') !== newName;
  g.name = newName;
  g.date = newDate;
  g.targetTime = newTime;
  g.prio = newPrio;
  if (timeChanged || nameChanged) {
    g.feasibility = '';
  }
  saveState();
  closeEditGoalModal();
  renderAll();
  showToast(`✏️ Objectif "${g.name}" mis à jour !`);
  ensureAutoAiPlanning(state.activeWeek);
}

function delGoal(id) {
  state.goals = state.goals.filter(g => g.id !== id);
  saveState();
  renderPlan();
  if (state.goals.length > 0) {
    ensureAutoAiPlanning(state.activeWeek);
  } else {
    state.seasonPlan = null;
    saveState();
    renderPlan();
  }
}
function addAstreinte() { const s = document.getElementById('astStart').value, e = document.getElementById('astEnd').value; if (!s || !e) return; state.astreintes.push({ start: s, end: e }); saveState(); renderAll(); }
function delAst(i) { state.astreintes.splice(i, 1); saveState(); renderAll(); }

// ================= NUTRITION (BOUTONS + PHOTO VISION) =================
function selectMealType(type) {
  selectedMealType = type;
  document.querySelectorAll('#mealTypeChips .btn-chip').forEach(b => b.classList.toggle('active', b.dataset.type === type));
}
function compressMealImage(file, maxDim = 1024, quality = 0.76) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Lecture image impossible'));
    reader.onload = (e) => {
      const rawUrl = e.target.result;
      const img = new Image();
      img.onerror = () => {
        const [meta, base64] = String(rawUrl).split(',');
        const mimeMatch = meta.match(/data:(.*);base64/);
        resolve({ mimeType: mimeMatch ? mimeMatch[1] : (file.type || 'image/jpeg'), base64, dataUrl: rawUrl });
      };
      img.onload = () => {
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (Math.max(w, h) > maxDim) {
          const ratio = maxDim / Math.max(w, h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const compressedUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = compressedUrl.split(',')[1];
        resolve({ mimeType: 'image/jpeg', base64, dataUrl: compressedUrl });
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

function handleMealPhoto(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  compressMealImage(file, 1024, 0.76).then(photo => {
    mealPhotoData = photo;
    const img = document.getElementById('mealPhotoPreview');
    img.src = photo.dataUrl; img.style.display = 'block';
    document.getElementById('clearPhotoBtn').style.display = 'inline-flex';
  }).catch(() => showToast("Impossible de charger la photo"));
}
function clearMealPhoto() {
  mealPhotoData = null;
  document.getElementById('mealPhotoInput').value = '';
  document.getElementById('mealPhotoPreview').style.display = 'none';
  document.getElementById('clearPhotoBtn').style.display = 'none';
}

const LOCAL_FOODS = [
  { kw: 'oeuf', kcal: 78, p: 6.5, c: 0.5, f: 5.5 }, { kw: 'fromage blanc', kcal: 48, p: 8, c: 4, f: 0.2, per100: true },
  { kw: 'skyr', kcal: 63, p: 11, c: 4, f: 0.2, per100: true }, { kw: 'yaourt grec', kcal: 97, p: 9, c: 3.6, f: 5, per100: true },
  { kw: 'yaourt', kcal: 62, p: 4, c: 5, f: 2.5, per100: true }, { kw: 'poulet', kcal: 165, p: 31, c: 0, f: 3.6, per100: true },
  { kw: 'dinde', kcal: 135, p: 29, c: 0, f: 1.5, per100: true }, { kw: 'steak', kcal: 180, p: 26, c: 0, f: 8, per100: true },
  { kw: 'jambon', kcal: 120, p: 21, c: 1, f: 3.5, per100: true }, { kw: 'saumon', kcal: 208, p: 20, c: 0, f: 13, per100: true },
  { kw: 'thon', kcal: 132, p: 28, c: 0, f: 1.5, per100: true }, { kw: 'banane', kcal: 95, p: 1.2, c: 23, f: 0.3 },
  { kw: 'pomme', kcal: 80, p: 0.4, c: 21, f: 0.2 }, { kw: 'compote', kcal: 65, p: 0.3, c: 15, f: 0.1 },
  { kw: 'flocon', kcal: 370, p: 13, c: 60, f: 7, per100: true }, { kw: 'avoine', kcal: 370, p: 13, c: 60, f: 7, per100: true },
  { kw: 'riz', kcal: 130, p: 2.7, c: 28, f: 0.3, per100: true }, { kw: 'pate', kcal: 131, p: 5, c: 25, f: 1.1, per100: true },
  { kw: 'patate douce', kcal: 86, p: 1.6, c: 20, f: 0.1, per100: true }, { kw: 'lentille', kcal: 116, p: 9, c: 20, f: 0.4, per100: true },
  { kw: 'whey', kcal: 120, p: 24, c: 2, f: 1.5 }, { kw: 'pain', kcal: 80, p: 2.5, c: 15, f: 1 },
  { kw: 'avocat', kcal: 160, p: 2, c: 8.5, f: 15, per100: true }, { kw: 'amande', kcal: 579, p: 21, c: 22, f: 50, per100: true },
  { kw: 'miel', kcal: 64, p: 0.1, c: 17, f: 0 }, { kw: 'gel', kcal: 95, p: 0, c: 24, f: 0 },
  { kw: 'barre', kcal: 160, p: 4, c: 24, f: 5 }, { kw: 'lait', kcal: 46, p: 3.3, c: 4.8, f: 1.6, per100: true },
  { kw: 'huile', kcal: 90, p: 0, c: 0, f: 10 }, { kw: 'cafe', kcal: 2, p: 0.2, c: 0, f: 0 }
];
function normalizeFoodText(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function estimateLocal(text) {
  const low = normalizeFoodText(text);
  let kcal = 0, p = 0, c = 0, f = 0, matched = false;
  const used = new Set();
  LOCAL_FOODS.forEach(item => {
    const idx = low.indexOf(item.kw);
    if (idx === -1) return;
    // Avoid double-matching 'yaourt' inside 'yaourt grec' or 'flocon' + 'avoine' together
    if (item.kw === 'yaourt' && used.has('yaourt grec')) return;
    if (item.kw === 'avoine' && used.has('flocon')) return;
    used.add(item.kw);
    matched = true;
    const prefix = low.slice(Math.max(0, idx - 16), idx);
    let factor = 1;
    if (item.per100) {
      const gm = prefix.match(/(\d{2,4})\s*(?:g|ml|cl)?\s*(?:de\s*|d['’]\s*)?$/);
      if (gm) {
        const val = Number(gm[1]);
        factor = Math.max(0.1, val / 100);
      }
    } else {
      const qm = prefix.match(/(\d{1,2})\s*(?:x\s*|cuill[eè]res?\s*(?:a\s*soupe\s*)?(?:de\s*)?|tranches?\s*(?:de\s*)?|doses?\s*(?:de\s*)?)?$/);
      if (qm) factor = Math.max(1, Number(qm[1]));
    }
    kcal += item.kcal * factor;
    p += item.p * factor;
    c += item.c * factor;
    f += item.f * factor;
  });
  return matched
    ? { kcal: Math.round(kcal), p: Math.round(p), c: Math.round(c), f: Math.round(f), desc: text, source: 'local' }
    : { kcal: 380, p: 22, c: 42, f: 12, desc: text || 'Repas photographié', source: 'local' };
}

function harmonizeMealMacros(est) {
  const p = Math.max(0, Math.round(Number(est?.p) || 0));
  const c = Math.max(0, Math.round(Number(est?.c) || 0));
  const f = Math.max(0, Math.round(Number(est?.f) || 0));
  let kcal = Math.max(0, Math.round(Number(est?.kcal) || 0));
  const macroKcal = Math.round(p * 4 + c * 4 + f * 9);
  if (macroKcal > 0 && (kcal === 0 || Math.abs(kcal - macroKcal) / Math.max(kcal, macroKcal) > 0.15)) {
    kcal = macroKcal;
  }
  return { ...est, kcal, p, c, f };
}

async function addMeal() {
  const text = document.getElementById('mealText').value.trim();
  if (!text && !mealPhotoData) { showToast("Décris le repas ou prends une photo"); return; }
  const btn = document.getElementById('addMealBtn');
  btn.textContent = "⏳ Analyse en cours..."; btn.disabled = true;

  let est = estimateLocal(text);
  let usedAi = false;
  let aiWarn = false;
  try {
    const parts = [{ text: `Analyse ce repas (photo et/ou texte : "${text || 'aucune précision'}"). Décris brièvement ce que tu vois et estime les calories et macronutriments totaux de façon réaliste (en vérifiant que kcal ≈ 4*p + 4*c + 9*f). Réponds UNIQUEMENT en JSON strict : {"desc":"","kcal":0,"p":0,"c":0,"f":0}` }];
    if (mealPhotoData) parts.push({ inline_data: { mime_type: mealPhotoData.mimeType, data: mealPhotoData.base64 } });
    const result = await fetchGeminiWithRetry(
      state.profile.geminiKey,
      {
        contents: [{ parts }],
        generationConfig: { temperature: 0.15, maxOutputTokens: 350 }
      },
      null,
      30000,
      !mealPhotoData
    );
    if (result.ok) {
      const raw = result.data?.candidates?.[0]?.content?.parts?.map(pt => pt.text || '').join('') || '';
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      const parsed = jsonMatch ? safeParseJson(jsonMatch[0], null) : null;
      if (parsed && (Number(parsed.kcal) > 0 || Number(parsed.p) > 0 || Number(parsed.c) > 0)) {
        est = { ...parsed, source: 'ai' };
        usedAi = true;
      } else {
        aiWarn = true;
      }
    } else {
      aiWarn = true;
    }
  } catch (e) {
    aiWarn = true;
  }

  est = harmonizeMealMacros(est);
  getMealsForDate().push({
    type: selectedMealType,
    text: (est.desc || text || 'Repas photo').trim(),
    kcal: est.kcal,
    p: est.p,
    c: est.c,
    f: est.f,
    source: usedAi ? 'ai' : 'local'
  });
  document.getElementById('mealText').value = '';
  clearMealPhoto();
  btn.textContent = "🔍 Analyser & Ajouter le repas"; btn.disabled = false;
  saveState(); renderNutrition();
  if (aiWarn) showToast("⚠️ IA indisponible — estimation locale ajoutée (vérifiable avec ✏️)");
  else showToast("✅ Repas analysé et ajouté !");
}
function addQuickMeal(type, text, kcal, p, c, f, source = 'fav') {
  const clean = harmonizeMealMacros({ kcal, p, c, f });
  getMealsForDate().push({ type, text, kcal: clean.kcal, p: clean.p, c: clean.c, f: clean.f, source });
  saveState(); renderNutrition();
  showToast(`⚡ ${text} ajouté !`);
}

function getWeekOffsetForIso(iso) {
  const curMon = parseLocalDate(getMondayIso(new Date()));
  const target = parseLocalDate(iso);
  const diffDays = Math.round((target - curMon) / (24 * 3600 * 1000));
  return { weekIdx: 1 + Math.floor(diffDays / 7), dayIdx: ((diffDays % 7) + 7) % 7 };
}

function computeNutritionTargets(iso, precomputedWeek = null) {
  const isToday = iso === getTodayIso();
  const neat = Number(state.profile?.neat || DEFAULTS.neat);
  const sportK = getSportKcalForDate(iso);
  const out = neat + sportK;
  const weightKg = parseFloat(state.metrics?.weight) || DEFAULTS.weight;
  const protPerKg = parseFloat(state.profile?.protPerKg) || DEFAULTS.protPerKg;
  const nutriGoal = state.profile?.nutriGoal || 'maintain';

  // Detect planned duration (primary + secondary/brick) on the REAL week of `iso`
  let wDur = 0;
  let dayLabel = '';
  const { weekIdx, dayIdx } = getWeekOffsetForIso(iso);
  if (isToday) {
    const tw = getTodayAdaptedWorkout(weekIdx === state.activeWeek ? precomputedWeek : null).workout;
    if (tw) {
      wDur = (Number(tw.dur) || 0) + (Number(tw.secondary?.dur) || 0);
      dayLabel = tw.name || '';
    }
  } else {
    const wk = (weekIdx === state.activeWeek && precomputedWeek) ? precomputedWeek : buildWeekPlan(weekIdx);
    const dObj = wk && wk[dayIdx];
    if (dObj) {
      wDur = (Number(dObj.dur) || 0) + (Number(dObj.secondary?.dur) || 0);
      dayLabel = dObj.name || '';
    }
  }

  // Detect J-1 / J-2 before an A/B race for automatic carb-loading
  const goals = Array.isArray(state.goals) ? state.goals : [];
  let carbLoadGoal = null;
  let carbLoadDays = null;
  const isoDate = parseLocalDate(iso);
  for (const g of goals) {
    if (!g || !g.date || (g.prio !== 'A' && g.prio !== 'B')) continue;
    const diff = Math.round((parseLocalDate(g.date) - isoDate) / (24 * 3600 * 1000));
    if (diff === 1 || diff === 2) {
      carbLoadGoal = g;
      carbLoadDays = diff;
      break;
    }
  }
  const isCarbLoad = Boolean(carbLoadGoal);

  let goalDelta = 0;
  let modeLabel = 'Maintien';
  if (isCarbLoad) {
    goalDelta = 300;
    modeLabel = `Recharge J-${carbLoadDays}`;
  } else if (nutriGoal === 'cut') {
    goalDelta = -300;
    modeLabel = 'Déficit doux';
  } else if (nutriGoal === 'fuel') {
    goalDelta = 250;
    modeLabel = 'Recharge / Perf';
  }

  const targetKcal = Math.round(Math.max(1400, neat * 0.78, out + goalDelta));
  const protT = Math.round(weightKg * protPerKg);
  const fatPerKg = isCarbLoad ? 0.65 : (nutriGoal === 'cut' ? 0.80 : 0.85);
  const fatT = Math.round(Math.max(45, weightKg * fatPerKg));
  const remainingForCarbs = Math.max(weightKg * 2.5 * 4, targetKcal - protT * 4 - fatT * 9);
  const carbT = Math.round(remainingForCarbs / 4);
  const carbPerKg = weightKg > 0 ? (carbT / weightKg) : 0;
  const fatPerKgEff = weightKg > 0 ? (fatT / weightKg) : 0;

  let fuelTip = '';
  if (isCarbLoad) {
    fuelTip = `🏁 <strong>Recharge glucidique (J-${carbLoadDays} · ${escapeHtml(carbLoadGoal.name)})</strong> : vise <strong>${Math.round(weightKg * 7)}–${Math.round(weightKg * 8)} g de glucides</strong> aujourd'hui (pâtes, riz, pain, boisson), peu de fibres et bonne hydratation.`;
  } else if (wDur >= 120) {
    fuelTip = `💧 <strong>Sortie longue (${wDur} min${dayLabel ? ' · ' + escapeHtml(dayLabel) : ''})</strong> : prévois <strong>60–90 g de glucides/h</strong> + <strong>500–750 ml/h</strong> (électrolytes), et une collation P+G dans l'heure qui suit.`;
  } else if (wDur >= 75) {
    fuelTip = `🍌 <strong>Séance soutenue (${wDur} min)</strong> : vise <strong>45–60 g de glucides/h</strong> pendant l'effort + <strong>500 ml/h</strong> d'eau.`;
  } else if (wDur >= 60) {
    fuelTip = `💧 <strong>Séance d'1 h+ (${wDur} min)</strong> : <strong>30–40 g de glucides/h</strong> si l'intensité est élevée + hydratation régulière.`;
  }

  return {
    neat, sportK, out, weightKg, protPerKg, fatPerKg: fatPerKgEff, carbPerKg,
    nutriGoal, modeLabel, isCarbLoad, carbLoadGoal, carbLoadDays,
    wDur, targetKcal, protT, carbT, fatT, fuelTip
  };
}

function drawNutritionTrendChart(todayTargetKcal = null) {
  const canvas = document.getElementById('nutriTrendCanvas');
  const prep = prepareHiDpiCanvas(canvas, 185);
  if (!prep) return;
  const { ctx, W, H } = prep;
  const days = [];
  const base = new Date(getTodayIso() + 'T12:00:00');
  for (let i = 6; i >= 0; i--) {
    const d = new Date(base); d.setDate(d.getDate() - i);
    const iso = toLocalIso(d);
    const ms = state.mealsByDate[iso] || [];
    const kcal = ms.reduce((s, m) => s + (Number(m.kcal) || 0), 0);
    const prot = ms.reduce((s, m) => s + (Number(m.p) || 0), 0);
    const tgt = (i === 0 && todayTargetKcal) ? todayTargetKcal : (Number(state.profile?.neat || DEFAULTS.neat) + getSportKcalForDate(iso));
    days.push({ label: iso.slice(5), kcal, prot, tgt });
  }
  const avgTarget = Math.round(days.reduce((s, d) => s + d.tgt, 0) / days.length);
  const maxKcal = Math.max(2200, avgTarget * 1.15, ...days.map(d => d.kcal));
  const maxProt = Math.max(150, ...days.map(d => d.prot));
  const padL = 12, padR = 12, padT = 18, padB = 24;
  const chH = H - padT - padB;
  const slotW = (W - padL - padR) / days.length;
  const bw = Math.min(20, slotW * 0.34);
  const pal = getChartPalette();
  ctx.strokeStyle = pal.grid; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(padL, padT + chH); ctx.lineTo(W - padR, padT + chH); ctx.stroke();

  // Horizontal dashed average kcal target line
  const tgtY = padT + chH - (avgTarget / maxKcal) * chH;
  ctx.save();
  ctx.strokeStyle = pal.green || '#16a34a';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(padL, tgtY); ctx.lineTo(W - padR, tgtY); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = pal.green || '#16a34a';
  ctx.font = '700 9px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Cible ~${avgTarget}`, W - padR, Math.max(10, tgtY - 3));

  days.forEach((d, i) => {
    const cx = padL + slotW * i + slotW / 2;
    const hK = (d.kcal / maxKcal) * chH;
    const hP = (d.prot / maxProt) * chH;
    ctx.fillStyle = pal.swim;
    fillRoundedTopRect(ctx, cx - bw - 1, padT + chH - hK, bw, hK, 4);
    ctx.fillStyle = pal.bike;
    fillRoundedTopRect(ctx, cx + 1, padT + chH - hP, bw, hP, 4);
    ctx.fillStyle = pal.text; ctx.font = '500 10px -apple-system, BlinkMacSystemFont, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(d.label, cx, H - 7);
    if (d.kcal > 0) {
      ctx.fillStyle = pal.strong; ctx.font = '700 9px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(Math.round(d.kcal), cx - bw / 2 - 1, padT + chH - hK - 3);
    }
    if (d.prot > 0) {
      ctx.fillStyle = pal.bike; ctx.font = '700 9px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(Math.round(d.prot) + 'g', cx + bw / 2 + 1, padT + chH - hP - 3);
    }
  });
  ctx.textAlign = 'left';
}
function clearMeals() { state.mealsByDate[getActiveNutritionDate()] = []; saveState(); renderNutrition(); }
function deleteMeal(idx) {
  const meals = getMealsForDate();
  if (idx < 0 || idx >= meals.length) return;
  meals.splice(idx, 1);
  saveState(); renderNutrition();
  showToast("Repas supprimé !");
}
function openEditMealModal(idx) {
  const meals = getMealsForDate();
  const m = meals[idx];
  if (!m) return;
  document.getElementById('editMealIdx').value = idx;
  document.getElementById('editMealType').value = m.type || 'Déjeuner';
  document.getElementById('editMealText').value = m.text || '';
  document.getElementById('editMealKcal').value = m.kcal || 0;
  document.getElementById('editMealP').value = m.p || 0;
  document.getElementById('editMealC').value = m.c || 0;
  document.getElementById('editMealF').value = m.f || 0;
  document.getElementById('editMealModal').classList.add('open');
  document.body.classList.add('modal-open');
}
function closeEditMealModal() {
  document.getElementById('editMealModal').classList.remove('open');
  document.body.classList.remove('modal-open');
}
function saveEditedMeal() {
  const idx = Number(document.getElementById('editMealIdx').value);
  const meals = getMealsForDate();
  if (idx < 0 || idx >= meals.length) return;
  meals[idx] = {
    type: document.getElementById('editMealType').value,
    text: document.getElementById('editMealText').value.trim(),
    kcal: Math.max(0, Math.round(Number(document.getElementById('editMealKcal').value) || 0)),
    p: Math.max(0, Math.round(Number(document.getElementById('editMealP').value) || 0)),
    c: Math.max(0, Math.round(Number(document.getElementById('editMealC').value) || 0)),
    f: Math.max(0, Math.round(Number(document.getElementById('editMealF').value) || 0)),
    source: 'manual'
  };
  saveState(); closeEditMealModal(); renderNutrition();
  showToast("Repas mis à jour !");
}
function getSportKcalForDate(iso) {
  let kcalSum = 0;
  let hasIvForDate = false;
  const hasSyncedActs = Boolean(state.lastIvSync) || (Array.isArray(state.activities28d) && state.activities28d.length > 0);
  if (hasSyncedActs && state.activities28d.length) {
    const acts = state.activities28d.filter(a => (a.start_date_local || '').slice(0, 10) === iso);
    if (acts.length) {
      hasIvForDate = true;
      acts.forEach(a => { kcalSum += computeActivityKcal(a); });
    }
  }
  if (Array.isArray(state.tennisLogs)) {
    state.tennisLogs
      .filter(t => t.date === iso && t.kcal && (!hasIvForDate || !t.synced))
      .forEach(t => { kcalSum += Number(t.kcal) || 0; });
  }
  if (iso === getTodayIso() && !hasSyncedActs) {
    return Math.round(Math.max(kcalSum, Number(state.metrics.sportKcal || 0)));
  }
  return Math.round(kcalSum);
}

function addQuickMealByFavIdx(idx) {
  const favs = Array.isArray(state.favoriteMeals) ? state.favoriteMeals : [];
  const f = favs[idx];
  if (!f) return;
  addQuickMeal(f.type || 'Collation / Effort', f.text || '', Number(f.kcal) || 0, Number(f.p) || 0, Number(f.c) || 0, Number(f.f) || 0);
}
function renderFavoriteMeals() {
  const el = document.getElementById('favoriteMealsChips');
  if (!el) return;
  const favs = Array.isArray(state.favoriteMeals) ? state.favoriteMeals : [];
  if (!favs.length) {
    el.innerHTML = '<span class="muted">Aucun favori enregistré. Clique sur « + Nouveau favori » ou sur ⭐ dans un repas.</span>';
    return;
  }
  el.innerHTML = favs.map((f, idx) =>
    `<span class="btn-chip" style="display:inline-flex; align-items:center; gap:6px; padding-right:6px;">
      <span style="cursor:pointer;" onclick="addQuickMealByFavIdx(${idx})">${escapeHtml(f.text)} <span class="muted">(${Math.round(f.kcal||0)} kcal)</span></span>
      <button type="button" onclick="deleteFavoriteMeal(${idx})" style="background:transparent; border:none; color:var(--red); padding:0 3px; font-size:12px; cursor:pointer;" title="Supprimer le favori">✕</button>
    </span>`
  ).join('');
}
function openAddFavMealModal() {
  document.getElementById('favMealType').value = selectedMealType || 'Collation / Effort';
  document.getElementById('favMealText').value = '';
  document.getElementById('favMealKcal').value = '';
  document.getElementById('favMealP').value = '';
  document.getElementById('favMealC').value = '';
  document.getElementById('favMealF').value = '';
  document.getElementById('addFavMealModal').classList.add('open');
  document.body.classList.add('modal-open');
}
function closeAddFavMealModal() {
  document.getElementById('addFavMealModal').classList.remove('open');
  document.body.classList.remove('modal-open');
}
function saveNewFavoriteMeal() {
  const text = document.getElementById('favMealText').value.trim();
  if (!text) { showToast("Saisis un nom de favori"); return; }
  if (!Array.isArray(state.favoriteMeals)) state.favoriteMeals = [];
  state.favoriteMeals.push({
    id: Date.now(),
    type: document.getElementById('favMealType').value,
    text,
    kcal: Math.max(0, Math.round(Number(document.getElementById('favMealKcal').value) || 0)),
    p: Math.max(0, Math.round(Number(document.getElementById('favMealP').value) || 0)),
    c: Math.max(0, Math.round(Number(document.getElementById('favMealC').value) || 0)),
    f: Math.max(0, Math.round(Number(document.getElementById('favMealF').value) || 0))
  });
  saveState(); closeAddFavMealModal(); renderFavoriteMeals();
  showToast("⭐ Favori enregistré !");
}
function saveMealAsFavorite(idx) {
  const m = getMealsForDate()[idx];
  if (!m) return;
  if (!Array.isArray(state.favoriteMeals)) state.favoriteMeals = [];
  state.favoriteMeals.push({
    id: Date.now(),
    type: m.type || 'Collation / Effort',
    text: m.text || 'Repas favori',
    kcal: Math.round(Number(m.kcal) || 0),
    p: Math.round(Number(m.p) || 0),
    c: Math.round(Number(m.c) || 0),
    f: Math.round(Number(m.f) || 0)
  });
  saveState(); renderFavoriteMeals();
  showToast(`⭐ "${m.text}" ajouté aux favoris !`);
}
function deleteFavoriteMeal(idx) {
  if (!Array.isArray(state.favoriteMeals)) return;
  state.favoriteMeals.splice(idx, 1);
  saveState(); renderFavoriteMeals();
  showToast("Favori supprimé");
}

function renderNutrition(precomputedWeek = null) {
  const activeIso = getActiveNutritionDate();
  const isToday = activeIso === getTodayIso();
  const mealsToday = getMealsForDate(activeIso);
  const badge = document.getElementById('mealsDateBadge');
  if (badge) badge.textContent = isToday ? `Aujourd'hui (${activeIso})` : activeIso;
  let kcal = 0, p = 0, c = 0, f = 0;
  mealsToday.forEach(m => { kcal += Number(m.kcal)||0; p += Number(m.p)||0; c += Number(m.c)||0; f += Number(m.f)||0; });

  const t = computeNutritionTargets(activeIso, precomputedWeek);
  const bal = kcal - t.out;
  const remKcal = Math.round(t.targetKcal - kcal);
  document.getElementById('nIn').textContent = Math.round(kcal);
  document.getElementById('nOut').textContent = Math.round(t.out);
  document.getElementById('nOutSub').textContent = `${t.neat} + ${t.sportK} sport`;
  document.getElementById('nBal').textContent = (bal > 0 ? '+' : '') + Math.round(bal);

  const noteEl = document.getElementById('nutriTargetNote');
  if (noteEl) {
    noteEl.textContent = remKcal >= 0
      ? `Cible ${t.modeLabel} : ${t.targetKcal} kcal · Reste : ${remKcal} kcal`
      : `Cible ${t.modeLabel} : ${t.targetKcal} kcal · Dépassée de +${Math.abs(remKcal)} kcal`;
  }
  const tipEl = document.getElementById('nutriFuelTip');
  if (tipEl) {
    if (t.fuelTip) { tipEl.style.display = 'block'; tipEl.innerHTML = t.fuelTip; }
    else { tipEl.style.display = 'none'; tipEl.innerHTML = ''; }
  }

  const balBadge = document.getElementById('nutriBalanceBadge');
  if (balBadge) {
    const diffTarget = kcal - t.targetKcal;
    if (t.isCarbLoad && diffTarget >= -200 && diffTarget <= 450) {
      balBadge.className = 'badge green'; balBadge.textContent = t.modeLabel;
    } else if (diffTarget < -400) {
      balBadge.className = 'badge amber'; balBadge.textContent = `Sous la cible (${Math.round(diffTarget)} kcal)`;
    } else if (diffTarget > 350) {
      balBadge.className = (t.wDur >= 95 || t.isCarbLoad) ? 'badge blue' : 'badge red';
      balBadge.textContent = `Surplus (+${Math.round(diffTarget)} kcal)`;
    } else {
      balBadge.className = 'badge green'; balBadge.textContent = 'Dans la cible';
    }
  }

  document.getElementById('pLabel').textContent = `${Math.round(p)} / ${t.protT} g (${t.protPerKg.toFixed(1)} g/kg)`;
  document.getElementById('cLabel').textContent = `${Math.round(c)} / ${t.carbT} g (${t.carbPerKg.toFixed(1)} g/kg)`;
  document.getElementById('fLabel').textContent = `${Math.round(f)} / ${t.fatT} g (${t.fatPerKg.toFixed(1)} g/kg)`;
  document.getElementById('pBar').style.width = Math.min(100, (p / Math.max(1, t.protT)) * 100) + '%';
  document.getElementById('cBar').style.width = Math.min(100, (c / Math.max(1, t.carbT)) * 100) + '%';
  document.getElementById('fBar').style.width = Math.min(100, (f / Math.max(1, t.fatT)) * 100) + '%';

  const srcBadge = (src) => {
    if (src === 'ai') return '<span class="meal-source-badge ai">IA</span>';
    if (src === 'local') return '<span class="meal-source-badge local">Local</span>';
    if (src === 'fav') return '<span class="meal-source-badge">Favori</span>';
    if (src === 'manual') return '<span class="meal-source-badge">Manuel</span>';
    return '';
  };
  document.getElementById('mealsList').innerHTML = mealsToday.length ? mealsToday.map((m, i) =>
    `<div style="padding:8px 0; border-bottom:1px solid var(--border); font-size:13px;">
      <div class="flex-between">
        <div class="flex-gap" style="gap:6px; align-items:center;"><strong>${escapeHtml(m.type)}</strong> · <span class="badge blue">${Math.round(m.kcal||0)} kcal</span> ${srcBadge(m.source)}</div>
        <div class="flex-gap">
          <button class="btn-sm" onclick="saveMealAsFavorite(${i})" title="Ajouter aux favoris">⭐</button>
          <button class="btn-sm" onclick="openEditMealModal(${i})">✏️</button>
          <button class="btn-sm btn-red" onclick="deleteMeal(${i})">✕</button>
        </div>
      </div>
      <div class="muted">${escapeHtml(m.text)}</div>
      <div class="muted">P: ${Math.round(m.p||0)}g · G: ${Math.round(m.c||0)}g · L: ${Math.round(m.f||0)}g</div>
    </div>`).join('') : '<div class="muted" style="text-align:center;">Aucun repas enregistré pour ce jour.</div>';
  renderFavoriteMeals();
  if (document.getElementById('tab-nutrition')?.classList.contains('active')) {
    drawNutritionTrendChart(isToday ? t.targetKcal : null);
  }
}


// ================= PROFIL & INTERVALS.ICU =================
function saveProfile() {
  state.profile.vma = document.getElementById('pVma').value.trim();
  state.profile.ftp = document.getElementById('pFtp').value.trim();
  const cssEl = document.getElementById('pCss');
  if (cssEl) state.profile.css = cssEl.value.trim();
  const css200El = document.getElementById('pCss200');
  if (css200El) state.profile.css200 = css200El.value.trim();
  const css400El = document.getElementById('pCss400');
  if (css400El) state.profile.css400 = css400El.value.trim();
  state.profile.hr = document.getElementById('pHr').value.trim();
  const pKgEl = document.getElementById('pProtPerKg');
  if (pKgEl) state.profile.protPerKg = parseFloat(pKgEl.value) || 2.0;
  state.profile.prot = Math.round((parseFloat(state.metrics.weight) || 75.8) * (state.profile.protPerKg || 2.0));
  state.profile.neat = parseInt(document.getElementById('neatInput').value) || 2100;
  const ngEl = document.getElementById('nutriGoalSelect');
  if (ngEl) state.profile.nutriGoal = ngEl.value || 'maintain';
  state.profile.ivAthlete = document.getElementById('ivAthlete').value.trim();
  state.profile.ivKey = document.getElementById('ivKey').value.trim();
  state.profile.geminiKey = document.getElementById('geminiKey').value.trim();
  const groqEl = document.getElementById('groqKey');
  if (groqEl) state.profile.groqKey = groqEl.value.trim();
  state.profile.coachNote = document.getElementById('coachNote').value.trim();
  state.profile.overrideSwim = document.getElementById('overrideSwim').value;
  state.profile.overrideRide = document.getElementById('overrideRide').value;
  state.profile.overrideRun = document.getElementById('overrideRun').value;
  const thMin = document.getElementById('pTargetHoursMin');
  const thMax = document.getElementById('pTargetHoursMax');
  const mSw = document.getElementById('pMaxSwim');
  const mRi = document.getElementById('pMaxRide');
  const mRu = document.getElementById('pMaxRun');
  if (thMin) state.profile.targetHoursMin = thMin.value.trim();
  if (thMax) state.profile.targetHoursMax = thMax.value.trim();
  if (mSw) state.profile.maxSwim = mSw.value;
  if (mRi) state.profile.maxRide = mRi.value;
  if (mRu) state.profile.maxRun = mRu.value;
  const enAst = document.getElementById('pEnableAstreintes');
  if (enAst) state.profile.enableAstreintes = Boolean(enAst.checked);
  saveState();
}

// ================= ASSISTANT DE PREMIÈRE CONNEXION =================
let _obStep = 1;
const _OB_TITLES = [
  '👋 Bienvenue sur TriCoach Pro',
  '🔗 Connexion Intervals.icu',
  '🎯 Objectif & volume hebdo',
  '⚙️ Tes contraintes'
];
function shouldShowOnboarding() {
  if (state.onboardingDone) return false;
  if (state.lastIvSync > 0) return false;
  if (state.profile.vma || state.profile.ftp || state.profile.css || state.profile.ivAthlete) return false;
  if (Array.isArray(state.activities28d) && state.activities28d.length > 0) return false;
  if (Array.isArray(state.goals) && state.goals.some(g => g && g.name && g.name !== 'Triathlon L / XXL')) return false;
  return true;
}
function renderOnboardingStep() {
  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById('obStep' + i);
    if (el) el.style.display = i === _obStep ? 'block' : 'none';
  }
  const titleEl = document.getElementById('obTitle');
  const badgeEl = document.getElementById('obStepBadge');
  const barEl = document.getElementById('obProgressBar');
  const prevBtn = document.getElementById('obPrevBtn');
  const nextBtn = document.getElementById('obNextBtn');
  if (titleEl) titleEl.textContent = _OB_TITLES[_obStep - 1] || _OB_TITLES[0];
  if (badgeEl) badgeEl.textContent = `${_obStep} / 4`;
  if (barEl) barEl.style.width = `${_obStep * 25}%`;
  if (prevBtn) prevBtn.style.visibility = _obStep === 1 ? 'hidden' : 'visible';
  if (nextBtn) nextBtn.textContent = _obStep === 4 ? '✅ Terminer' : 'Suivant ▶';
}
function openOnboardingModal(manual = false) {
  _obStep = 1;
  document.getElementById('obVma').value = state.profile.vma || '';
  document.getElementById('obFtp').value = state.profile.ftp || '';
  document.getElementById('obCss').value = state.profile.css || '';
  document.getElementById('obHr').value = state.profile.hr || '';
  document.getElementById('obWeight').value = state.metrics.weight || '';
  document.getElementById('obIvAthlete').value = state.profile.ivAthlete || '';
  document.getElementById('obIvKey').value = state.profile.ivKey || '';
  const gA = (state.goals || []).find(g => g.prio === 'A') || (state.goals || [])[0];
  document.getElementById('obGoalName').value = (!manual && gA?.name === 'Triathlon L / XXL') ? '' : (gA?.name || '');
  document.getElementById('obGoalDate').value = (!manual && gA?.name === 'Triathlon L / XXL') ? '' : (gA?.date || '');
  document.getElementById('obGoalTime').value = gA?.targetTime || '';
  document.getElementById('obPlanStart').value = state.planStartDate || '';
  document.getElementById('obVolMin').value = state.profile.targetHoursMin || '';
  document.getElementById('obVolMax').value = state.profile.targetHoursMax || '';
  document.getElementById('obMaxSwim').value = state.profile.maxSwim ?? '';
  document.getElementById('obMaxRide').value = state.profile.maxRide ?? '';
  document.getElementById('obMaxRun').value = state.profile.maxRun ?? '';
  document.getElementById('obEnableAstreintes').checked = state.profile.enableAstreintes !== false;
  document.getElementById('obCoachNote').value = state.profile.coachNote || '';
  renderOnboardingStep();
  const bd = document.getElementById('onboardingModal');
  if (bd) { bd.classList.add('open'); document.body.classList.add('modal-open'); }
}
function closeOnboardingModal() {
  const bd = document.getElementById('onboardingModal');
  if (bd) bd.classList.remove('open');
  document.body.classList.remove('modal-open');
}
function onboardingStep(delta) {
  const next = _obStep + delta;
  if (next > 4) { finishOnboarding(); return; }
  _obStep = Math.max(1, Math.min(4, next));
  renderOnboardingStep();
}
function skipOnboarding() {
  state.onboardingDone = true;
  saveState();
  closeOnboardingModal();
  renderAll();
}
async function finishOnboarding() {
  state.profile.vma = document.getElementById('obVma').value.trim();
  state.profile.ftp = document.getElementById('obFtp').value.trim();
  state.profile.css = document.getElementById('obCss').value.trim();
  state.profile.hr = document.getElementById('obHr').value.trim();
  const wVal = parseFloat(document.getElementById('obWeight').value);
  if (!isNaN(wVal) && wVal > 30 && wVal < 200) {
    state.metrics.weight = wVal;
    state.profile.prot = Math.round(wVal * (state.profile.protPerKg || 2.0));
  }
  state.profile.ivAthlete = document.getElementById('obIvAthlete').value.trim();
  state.profile.ivKey = document.getElementById('obIvKey').value.trim();
  state.profile.targetHoursMin = document.getElementById('obVolMin').value.trim();
  state.profile.targetHoursMax = document.getElementById('obVolMax').value.trim();
  state.profile.maxSwim = document.getElementById('obMaxSwim').value;
  state.profile.maxRide = document.getElementById('obMaxRide').value;
  state.profile.maxRun = document.getElementById('obMaxRun').value;
  state.profile.enableAstreintes = Boolean(document.getElementById('obEnableAstreintes').checked);
  state.profile.coachNote = document.getElementById('obCoachNote').value.trim();

  const gName = document.getElementById('obGoalName').value.trim();
  const gDate = document.getElementById('obGoalDate').value;
  const gTime = document.getElementById('obGoalTime').value.trim();
  if (gName && gDate) {
    const newGoal = { id: Date.now(), name: gName, date: gDate, prio: 'A', ...(gTime ? { targetTime: gTime } : {}) };
    if (!Array.isArray(state.goals) || (state.goals.length === 1 && state.goals[0].name === 'Triathlon L / XXL')) {
      state.goals = [newGoal];
    } else {
      const idx = state.goals.findIndex(g => g.prio === 'A');
      if (idx >= 0) state.goals[idx] = { ...state.goals[idx], ...newGoal, id: state.goals[idx].id };
      else state.goals.unshift(newGoal);
    }
  }
  const ps = document.getElementById('obPlanStart').value;
  if (ps) state.planStartDate = ps;
  state.onboardingDone = true;
  saveState();
  closeOnboardingModal();
  renderAll();
  showToast("✅ Profil configuré !");
  if (state.profile.ivAthlete && state.profile.ivKey) {
    await syncIntervals(true);
  }
  ensureAutoAiPlanning(state.activeWeek);
}

function renderZones() {
  const vma = parseFloat(state.profile.vma) || 18.5;
  const baseFtp = parseInt(state.profile.ftp) || 310;
  const effFtp = getEffectiveFtp();
  const isReduced = effFtp < baseFtp;

  const ftpHeader = isReduced
    ? `Vélo (${effFtp} W reprise / ${baseFtp} W réf.)`
    : `Vélo (${baseFtp} W)`;

  const hr = getHrZones();
  const rows = [
    ["Z1 Récup", `< ${hr.z1Max} bpm`, `< ${Math.round(effFtp * 0.55)} W`, `> ${formatPace(vma * 0.60)} (priorité FC)`],
    ["Z2 Endurance (80%)", `<strong>${hr.z2Low}–${hr.z2High} bpm</strong>`, `${Math.round(effFtp * 0.56)}–${Math.round(effFtp * 0.75)} W`, `Priorité FC (${hr.z2Low}–${hr.z2High} bpm)`],
    ["Z3 Tempo", `${hr.z3Low}–${hr.z3High} bpm`, `${Math.round(effFtp * 0.76)}–${Math.round(effFtp * 0.90)} W`, `${formatPace(vma * 0.80)}–${formatPace(vma * 0.73)}`],
    ["Z4 Seuil (20%)", `${hr.z4Low}–${hr.z4High} bpm`, `${Math.round(effFtp * 0.91)}–${Math.round(effFtp * 1.05)} W`, `${formatPace(vma * 0.90)}–${formatPace(vma * 0.81)}`],
    ["Z5 VO2 / VMA", `${hr.z5Low}–${hr.z5High} bpm`, `${Math.round(effFtp * 1.06)}–${Math.round(effFtp * 1.20)} W`, `${formatPace(vma * 1.05)}–${formatPace(vma * 0.91)}`]
  ];

  const cssSec = parseCssSeconds();
  const kHr = getKarvonenZ2HrPct();
  const threshPace = kmhToIvPace(vma * 0.87);
  document.getElementById('zonesTable').innerHTML =
    `<thead><tr><th>Zone</th><th>FC (Karvonen ${hr.rhr}/${hr.mhr})</th><th>${ftpHeader}</th><th>CAP (Cible / Allure)</th></tr></thead><tbody>` +
    rows.map(r => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('') +
    `<tr><td><strong>CSS Nat</strong></td><td colspan="3">Seuil : <strong>${formatSwimPace(cssSec)}/100m</strong> · Z2 : ${formatSwimPace(cssSec+8)}–${formatSwimPace(cssSec+14)}/100m · 200m : ${formatSwimPace(cssSec*2)} · 400m : ${formatSwimPace(cssSec*4)}</td></tr>` +
    `<tr><td><strong>Intervals</strong></td><td colspan="3">Export CAP : échauff./calme <strong>${kHr.lowPct}–${kHr.highPct}% HR</strong> (= ${hr.z2Low}–${hr.z2High} bpm Karvonen), blocs en <strong>mm:ss/km</strong> depuis VMA, récups libres. <span class="muted">Réglage indicatif Intervals (TSS/zones) : seuil ~${threshPace}, FC max ${hr.mhr} bpm.</span></td></tr>` +
    `</tbody>`;
}


function renderAll() {
  document.getElementById('pVma').value = state.profile.vma ?? '';
  document.getElementById('pFtp').value = state.profile.ftp ?? '';
  if (document.getElementById('pCss')) document.getElementById('pCss').value = state.profile.css || '';
  if (document.getElementById('pCss200')) document.getElementById('pCss200').value = state.profile.css200 || '';
  if (document.getElementById('pCss400')) document.getElementById('pCss400').value = state.profile.css400 || '';
  document.getElementById('pHr').value = state.profile.hr || '';
  if (document.getElementById('pProtPerKg')) document.getElementById('pProtPerKg').value = state.profile.protPerKg || DEFAULTS.protPerKg;
  document.getElementById('neatInput').value = state.profile.neat;
  if (document.getElementById('nutriGoalSelect')) document.getElementById('nutriGoalSelect').value = state.profile.nutriGoal || 'maintain';
  document.getElementById('ivAthlete').value = state.profile.ivAthlete;
  document.getElementById('ivKey').value = state.profile.ivKey;
  document.getElementById('geminiKey').value = state.profile.geminiKey || '';
  if (document.getElementById('groqKey')) document.getElementById('groqKey').value = state.profile.groqKey || '';
  document.getElementById('coachNote').value = state.profile.coachNote || '';
  document.getElementById('overrideSwim').value = state.profile.overrideSwim || 'auto';
  document.getElementById('overrideRide').value = state.profile.overrideRide || 'auto';
  document.getElementById('overrideRun').value = state.profile.overrideRun || 'auto';
  if (document.getElementById('pTargetHoursMin')) document.getElementById('pTargetHoursMin').value = state.profile.targetHoursMin || '';
  if (document.getElementById('pTargetHoursMax')) document.getElementById('pTargetHoursMax').value = state.profile.targetHoursMax || '';
  if (document.getElementById('pMaxSwim')) document.getElementById('pMaxSwim').value = state.profile.maxSwim ?? '';
  if (document.getElementById('pMaxRide')) document.getElementById('pMaxRide').value = state.profile.maxRide ?? '';
  if (document.getElementById('pMaxRun')) document.getElementById('pMaxRun').value = state.profile.maxRun ?? '';
  const showAst = state.profile.enableAstreintes !== false;
  if (document.getElementById('pEnableAstreintes')) document.getElementById('pEnableAstreintes').checked = showAst;
  const astCard = document.getElementById('astreinteCard');
  if (astCard) astCard.style.display = showAst ? 'block' : 'none';
  const sideTitle = document.getElementById('sideSportsTitle');
  if (sideTitle) sideTitle.textContent = showAst ? '⚽ Sports annexes & garde' : '⚽ Sports annexes';
  const currentWeek = buildWeekPlan(state.activeWeek);
  renderDashboard(currentWeek);
  renderPlan(currentWeek);
  renderNutrition(currentWeek);
  renderZones();
  renderWeeklyAvail();
}

// Fermeture universelle des modales au clic sur le fond sombre
document.querySelectorAll('.modal-backdrop').forEach(bd => {
  bd.addEventListener('click', (e) => {
    if (e.target === bd) {
      bd.classList.remove('open');
      document.body.classList.remove('modal-open');
    }
  });
});

let _resizeChartTimer = null;
window.addEventListener('resize', () => {
  if (_resizeChartTimer) clearTimeout(_resizeChartTimer);
  _resizeChartTimer = setTimeout(() => {
    if (document.getElementById('tab-dashboard')?.classList.contains('active')) {
      drawChart();
    } else if (document.getElementById('tab-nutrition')?.classList.contains('active')) {
      drawNutritionTrendChart();
    }
  }, 150);
});

setTheme(document.documentElement.getAttribute('data-theme') || 'light');
const _weekAdvanced = autoAdvanceActiveWeek(false);
renderAll();
if (_weekAdvanced) showToast(`📅 Nouveau lundi : passage automatique en Semaine ${state.activeWeek} !`);
(async () => {
  await autoRestoreSupabaseSession();
  if (state.profile.ivAthlete && state.profile.ivKey) {
    const st = document.getElementById('connStatus');
    if (st) { st.textContent = "Connecté ✓"; st.classList.add('live'); }
    await syncIntervals(true);
  }
  if (shouldShowOnboarding()) {
    openOnboardingModal(false);
    return;
  }
  ensureAutoAiPlanning(state.activeWeek);
})();

/* --- Service Worker & Update Check --- */
async function checkAppUpdate() {
  showToast("🔄 Vérification de la mise à jour...");
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const r of regs) {
        await r.update();
        if (r.waiting) r.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    }
  } catch (e) {}
  setTimeout(() => location.reload(), 450);
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
