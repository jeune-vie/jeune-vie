(() => {
  'use strict';

  const qs = (s, el = document) => el.querySelector(s);
  const qsa = (s, el = document) => Array.from(el.querySelectorAll(s));

  const monthsGrid = qs('#months-grid');
  const weeksList = qs('#weeks-list');
  const weeksTitle = qs('#weeks-title');
  const weeksSubtitle = qs('#weeks-subtitle');
  const weekDetail = qs('#week-detail');
  const weekDetailTitle = qs('#week-detail-title');
  const weekDetailIntro = qs('#week-detail-intro');
  const footerYear = qs('#footer-year');
  const menuToggle = qs('.menu-toggle');
  const siteNav = qs('#site-nav');
  const weekProgress = qs('#week-progress');
  const progressBar = weekProgress ? qs('.progress-bar', weekProgress) : null;
  const progressLabel = weekProgress ? qs('.progress-label', weekProgress) : null;
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  let DATA = { weeks: [] };
  let CURRENT_MONTH = null;

  // Remplacements précis des métriques (taille, poids, comparaison) par semaine
  const METRICS_OVERRIDE = {
    1:  { weight: '0 g',            size: '0 mm',        comparison: 'invisible' },
    2:  { weight: '0 g',            size: '0 mm',        comparison: 'invisible' },
    3:  { weight: '< 0,01 g',       size: '~0,2 mm',     comparison: 'grain de sel' },
    4:  { weight: '< 0,1 g',        size: '1–2 mm',      comparison: 'graine de pavot' },

    5:  { weight: '~0,1 g',         size: '2–3 mm',      comparison: 'graine de sésame' },
    6:  { weight: '~0,4 g',         size: '4–6 mm',      comparison: 'lentille' },
    7:  { weight: '~1 g',           size: '9–13 mm',     comparison: 'myrtille' },
    8:  { weight: '~2 g',           size: '16–20 mm',    comparison: 'framboise' },

    9:  { weight: '~3 g',           size: '22–30 mm',    comparison: 'raisin' },
    10: { weight: '~4–5 g',         size: '31–40 mm',    comparison: 'fraise' },
    11: { weight: '~7–10 g',        size: '41–50 mm',    comparison: 'figue sèche' },
    12: { weight: '~14 g',          size: '54–60 mm',    comparison: 'citron vert' },

    13: { weight: '~23 g',          size: '~7 cm',       comparison: 'kiwi' },
    14: { weight: '~43 g',          size: '~8,5 cm',     comparison: 'citron' },
    15: { weight: '~70 g',          size: '~10 cm',      comparison: 'pomme' },
    16: { weight: '~100 g',         size: '~11,5 cm',    comparison: 'avocat' },

    17: { weight: '~140 g',         size: '~13 cm',      comparison: 'orange' },
    18: { weight: '~190 g',         size: '~14 cm',      comparison: 'pêche' },
    19: { weight: '~240 g',         size: '~15 cm',      comparison: 'nectarine' },
    20: { weight: '~300 g',         size: '~25 cm',      comparison: 'pamplemousse' },

    21: { weight: '~360 g',         size: '~26,5 cm',    comparison: 'grosse orange' },
    22: { weight: '~430 g',         size: '~27,5 cm',    comparison: 'pamplemousse' },
    23: { weight: '~500 g',         size: '~28,5 cm',    comparison: 'petit melon charentais' },
    24: { weight: '~600 g',         size: '~30 cm',      comparison: 'melon charentais' },

    25: { weight: '~700 g',         size: '~32 cm',      comparison: 'melon moyen' },
    26: { weight: '~800 g',         size: '~33 cm',      comparison: 'chou-fleur' },
    27: { weight: '~900 g',         size: '~34 cm',      comparison: 'gros chou-fleur' },
    28: { weight: '~1 000 g',       size: '~35 cm',      comparison: 'petit potiron' },

    29: { weight: '~1 150 g',       size: '~36,5 cm',    comparison: 'potiron' },
    30: { weight: '~1 300 g',       size: '~38 cm',      comparison: 'potiron moyen' },
    31: { weight: '~1 500 g',       size: '~39,5 cm',    comparison: 'gros pamplemousse' },
    32: { weight: '~1 700 g',       size: '~41 cm',      comparison: 'petit melon d’hiver' },

    33: { weight: '~1 900 g',       size: '~42,5 cm',    comparison: 'melon' },
    34: { weight: '~2 100 g',       size: '~44 cm',      comparison: 'gros melon' },
    35: { weight: '~2 400 g',       size: '~45,5 cm',    comparison: 'petit chou rond' },
    36: { weight: '~2 600 g',       size: '~47 cm',      comparison: 'chou rond moyen' },

    37: { weight: '~2 900 g',       size: '~48,5 cm',    comparison: 'gros chou rond' },
    38: { weight: '~3 100 g',       size: '~49,5 cm',    comparison: 'très gros chou rond' },
    39: { weight: '~3 300 g',       size: '~50,5 cm',    comparison: 'boule type ballon de handball' },
    40: { weight: '~3 400–3 600 g', size: '~50–52 cm',   comparison: 'grosse boule type ballon de handball' }
  };

  // Références officielles générales à ajouter si absentes
  const GENERAL_OFFICIAL_SOURCES = [
    { label: 'OMS — Recommandations de soins prénatals', url: 'https://www.who.int/publications/i/item/9789241549912', domain: 'who.int' },
    { label: 'HAS — Suivi et orientation des femmes enceintes', url: 'https://www.has-sante.fr/jcms/c_2857012/fr/suivi-et-orientation-des-femmes-enceintes', domain: 'has-sante.fr' },
    { label: 'NHS — Pregnancy: week by week', url: 'https://www.nhs.uk/pregnancy/week-by-week/', domain: 'nhs.uk' },
    { label: 'INSERM — Dossier Grossesse', url: 'https://www.inserm.fr/dossier/grossesse/', domain: 'inserm.fr' }
  ];

  async function loadData() {
    let base = null;
    let supplement = null;
    try {
      const resp = await fetch('assets/data/grossesse.json', { cache: 'no-store' });
      base = await resp.json();
    } catch (_) {
      if (window.GROSSESSE_BASE) base = window.GROSSESSE_BASE;
    }
    try {
      const respSupp = await fetch('assets/data/grossesse_supplement.json', { cache: 'no-store' });
      if (respSupp && respSupp.ok) supplement = await respSupp.json();
    } catch (_) {
      if (window.GROSSESSE_SUPP) supplement = window.GROSSESSE_SUPP;
    }

    if (!base || !Array.isArray(base.weeks)) {
      base = { weeks: [] };
    }

    const supByWeek = (supplement && Array.isArray(supplement.supplement))
      ? new Map(supplement.supplement.map(s => [Number(s.weekNumber), s]))
      : new Map();

    // Construire l'union des semaines présentes dans base et/ou supplément
    const weeksMap = new Map(base.weeks.map(w => [Number(w.weekNumber), Object.assign({}, w)]));
    supByWeek.forEach((s, k) => {
      if (!weeksMap.has(k)) {
        const m = Math.min(9, Math.floor((k - 1) / 4) + 1);
        weeksMap.set(k, {
          weekNumber: k,
          month: m,
          title: `Semaine ${k}`,
          baby: { development: '', size: '', weight: '', comparison: '', perception: (s.baby && s.baby.perception) || '' },
          mother: {
            physiologicalChanges: '',
            feelings: (s.mother && s.mother.feelings) || '',
            hormones: (s.mother && Array.isArray(s.mother.hormones)) ? s.mother.hormones : [],
            possibleSymptoms: (s.mother && Array.isArray(s.mother.possibleSymptoms)) ? s.mother.possibleSymptoms : [],
            nutrition: { recommendedFoods: '', keyNutrients: [], notes: '' }
          },
          reassuringMessage: '',
          sources: Array.isArray(s.sources) ? s.sources : []
        });
      }
    });

    // Si aucune source n'est disponible, générer un squelette 1–40 pour affichage
    if (weeksMap.size === 0) {
      for (let k = 1; k <= 40; k++) {
        const m = Math.min(9, Math.floor((k - 1) / 4) + 1);
        weeksMap.set(k, {
          weekNumber: k,
          month: m,
          title: `Semaine ${k}`,
          baby: { development: '', size: '', weight: '', comparison: '' },
          mother: { physiologicalChanges: '', feelings: '', hormones: [], possibleSymptoms: [], nutrition: { recommendedFoods: '', keyNutrients: [], notes: '' } },
          reassuringMessage: '',
          sources: []
        });
      }
    }

    const result = { weeks: Array.from(weeksMap.values()).sort((a,b)=>a.weekNumber-b.weekNumber) };

    // Fusionner les champs du supplément dans chaque semaine
    result.weeks.forEach(w => {
      const s = supByWeek.get(Number(w.weekNumber));
      if (s) {
        if (s.baby && typeof s.baby.perception === 'string') {
          if (!w.baby) w.baby = {};
          w.baby.perception = s.baby.perception;
        }
        if (s.baby && typeof s.baby.size === 'string') { if (!w.baby) w.baby = {}; w.baby.size = s.baby.size; }
        if (s.baby && typeof s.baby.weight === 'string') { if (!w.baby) w.baby = {}; w.baby.weight = s.baby.weight; }
        if (s.baby && typeof s.baby.comparison === 'string') { if (!w.baby) w.baby = {}; w.baby.comparison = s.baby.comparison; }
        if (s.mother && typeof s.mother.feelings === 'string') {
          if (!w.mother) w.mother = {};
          if (!w.mother.feelings) w.mother.feelings = s.mother.feelings;
        }
        if (s.mother && Array.isArray(s.mother.hormones)) {
          if (!w.mother) w.mother = {};
          if (!Array.isArray(w.mother.hormones) || w.mother.hormones.length === 0) w.mother.hormones = s.mother.hormones;
        }
        if (s.mother && Array.isArray(s.mother.possibleSymptoms)) {
          if (!w.mother) w.mother = {};
          if (!Array.isArray(w.mother.possibleSymptoms) || w.mother.possibleSymptoms.length === 0) w.mother.possibleSymptoms = s.mother.possibleSymptoms;
        }
        if (Array.isArray(s.sources)) { w.sources = s.sources; }
      }

      const o = METRICS_OVERRIDE[w.weekNumber];
      if (o) {
        if (!w.baby) w.baby = {};
        w.baby.weight = o.weight;
        w.baby.size = o.size;
        w.baby.comparison = o.comparison;
      }

      const officialDomains = ['who.int', 'has-sante.fr', 'nhs.uk', 'inserm.fr'];
      const src = Array.isArray(w.sources) ? w.sources.slice() : [];
      const hasOfficial = src.some((s) => {
        try {
          const host = new URL(s.url || '#').hostname.replace(/^www\./, '');
          return officialDomains.some(dom => host.endsWith(dom));
        } catch (_) { return false; }
      });
      if (!hasOfficial) {
        const existing = new Set(src.map(s => s.url));
        GENERAL_OFFICIAL_SOURCES.forEach(s => { if (!existing.has(s.url)) src.push({ label: s.label, url: s.url }); });
      }
      w.sources = src.length ? src : GENERAL_OFFICIAL_SOURCES.map(s => ({ label: s.label, url: s.url }));
      if (!w.mother) w.mother = {};
      if (!w.mother.nutrition) w.mother.nutrition = { recommendedFoods: '', keyNutrients: [], notes: '' };
    });

    return result;
  }

  function monthRange(month) {
    const arr = DATA.weeks.filter(w => w.month === month).map(w => w.weekNumber).sort((a,b)=>a-b);
    if (!arr.length) return null;
    return { min: arr[0], max: arr[arr.length-1] };
  }

  function renderMonths() {
    monthsGrid.innerHTML = '';
    for (let m = 1; m <= 9; m++) {
      const range = monthRange(m);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'month-card';
      btn.setAttribute('role', 'listitem');
      btn.innerHTML = `<h4>Mois ${m}</h4><p>${range ? `Semaines ${range.min}–${range.max}` : '—'}</p>`;
      btn.addEventListener('click', () => selectMonth(m));
      monthsGrid.appendChild(btn);
    }
  }

  function selectMonth(month) {
    CURRENT_MONTH = month;
    const range = monthRange(month);
    weeksTitle.textContent = `Mois ${month}`;
    weeksSubtitle.textContent = range ? `Sélectionnez une semaine (Semaines ${range.min}–${range.max})` : 'Aucune semaine disponible';
    renderWeeks(month);
    qs('#navigation').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderWeeks(month) {
    weeksList.innerHTML = '';
    const list = DATA.weeks.filter(w => w.month === month).sort((a,b)=>a.weekNumber-b.weekNumber);
    list.forEach(w => {
      const li = document.createElement('li');
      li.className = 'week-item';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = w.title;
      btn.addEventListener('click', () => {
        renderWeek(w.weekNumber);
        updateHash(w.weekNumber);
      });
      const span = document.createElement('span');
      span.className = 'week-range';
      span.textContent = `Mois ${w.month}`;
      li.appendChild(btn);
      li.appendChild(span);
      weeksList.appendChild(li);
    });
  }

  function organBlock(w) {
    const o = (w.baby && w.baby.organs) ? w.baby.organs : {};
    const map = [
      ['heart','Cœur'],['brain','Cerveau'],['lungs','Poumons'],['liver','Foie'],['kidneys','Reins'],
      ['digestiveSystem','Système digestif'],['nervousSystem','Système nerveux'],['skeleton','Squelette'],['muscles','Muscles']
    ];
    return map.map(([k, label]) => {
      const item = o[k] || {};
      const present = item && item.present ? 'présent' : 'en préparation';
      const stage = item && item.developmentStage ? safe(item.developmentStage) : '—';
      const est = item && item.estimatedCompletion ? safe(item.estimatedCompletion) : '—';
      return `
        <div class="organ">
          <h4>${label} <span class="badge">estimation pédagogique</span></h4>
          <div><strong>Présence :</strong> ${present}</div>
          <div><strong>Fonctionnalité :</strong> ${stage}</div>
          <div><strong>Degré estimé :</strong> ${est}</div>
        </div>
      `;
    }).join('');
  }

  function sourcesBlock(w) {
    const src = w.sources || [];
    if (Array.isArray(src) && src.length) {
      const items = src.map(s => {
        const label = safe(s.label || s.name || s.url || 'Source');
        const url = safeUrl(s.url || '#');
        return `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a></li>`;
      }).join('');
      return `<ul>${items}</ul>`;
    }
    return `
      <p class="note">Sources spécifiques non fournies pour cette semaine.</p>
      <a class="btn-secondary" href="#sources">Consulter les sources générales</a>
    `;
  }

  function reassuranceTips(weekNumber) {
    const n = Number(weekNumber) || 0;
    if (n <= 12) {
      return [
        "Les variations de symptômes sont fréquentes au premier trimestre ; reposez‑vous et hydratez‑vous.",
        "Des repas légers et fractionnés, et un rythme régulier, améliorent souvent le confort.",
        "En cas de doute, un contact avec votre professionnel·le de santé rassure et guide."
      ];
    } else if (n <= 27) {
      return [
        "Les mouvements du bébé se perçoivent progressivement et varient selon les jours.",
        "Des pauses, une posture confortable et une activité douce (si possible) sont bénéfiques.",
        "Votre ressenti compte : adaptez votre rythme sans culpabilité."
      ];
    }
    return [
      "La fin de grossesse s’accompagne souvent de sommeil morcelé et de pression pelvienne : c’est fréquent.",
      "Respiration calme, hydratation et micro‑pauses apportent beaucoup de confort.",
      "Rester attentive à votre bien‑être et demander du soutien est une force."
    ];
  }

  function describeNutrient(label, weekNumber) {
    const t = (Number(weekNumber) <= 12) ? 1 : (Number(weekNumber) <= 27) ? 2 : 3;
    const raw = String(label || '');
    const key = raw
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

    const T1 = ' (utile au 1er trimestre)';
    const T2 = ' (utile au 2e trimestre)';
    const T3 = ' (utile au 3e trimestre)';
    const tri = t === 1 ? T1 : t === 2 ? T2 : T3;

    if (key.includes('folate') || key.includes('b9')) {
      return `Folates (vitamine B9) — cofacteurs essentiels à la fermeture du tube neural et à la division cellulaire précoces${T1}. Présents dans les légumes verts/les légumineuses ; les besoins sont précoces et continus.`;
    }
    if (key.includes('fer')) {
      return `Fer — soutient l’augmentation du volume sanguin maternel et le transport d’oxygène ; aide à limiter la fatigue. Besoins en hausse surtout au 2e–3e trimestre${t === 1 ? '' : tri}.`;
    }
    if (key.includes('iode')) {
      return `Iode — nécessaire à la synthèse des hormones thyroïdiennes, impliquées dans le neuro‑développement fœtal. Important tout au long de la grossesse ; privilégier des sources sûres.${tri}`;
    }
    if (key.includes('vitamine d')) {
      return `Vitamine D — favorise l’absorption du calcium et soutient l’ossification fœtale et l’équilibre osseux maternel. Intérêt constant, souvent souligné au 2e–3e trimestre${t === 1 ? '' : tri}.`;
    }
    if (key.includes('calcium')) {
      return `Calcium — contribue à la minéralisation du squelette fœtal et au maintien de la santé osseuse maternelle ; besoins marqués surtout au 3e trimestre${t === 3 ? T3 : ''}.`;
    }
    if (key.includes('dha') || key.includes('omega') || key.includes('om ega')) {
      return `DHA/Oméga‑3 — participent au développement du cerveau et de la rétine du fœtus ; intérêt croissant à mesure que le système nerveux se complexifie${t >= 2 ? tri : T1}.`;
    }
    if (key.includes('fibre')) {
      return `Fibres — aident le transit et limitent la constipation fréquente pendant la grossesse ; utiles aussi pour la satiété douce. Pertinent à tous les trimestres${tri}.`;
    }
    if (key.includes('proteine')) {
      return `Protéines — indispensables à la construction des tissus maternels et fœtaux (croissance, placenta) ; à répartir sur la journée selon l’appétit${tri}.`;
    }
    if (key.includes('hydrat')) {
      return `Hydratation — soutient le volume plasmatique, le confort urinaire et le transit ; à fractionner dans la journée selon la soif et la tolérance${tri}.`;
    }
    if (key.includes('magnesium')) {
      return `Magnésium (aliments) — peut aider en cas de crampes et soutenir la détente musculaire/sommeil ; intérêt souvent plus marqué au 2e–3e trimestre${t >= 2 ? tri : ''}.`;
    }
    if (key.includes('potassium')) {
      return `Potassium (aliments) — participe à l’équilibre hydrosodé ; utile en cas de sensation de jambes lourdes/œdèmes en fin de journée${t === 3 ? T3 : ''}.`;
    }
    // Par défaut, renvoyer l’étiquette initiale avec une mention générique
    return `${raw} — soutien nutritionnel utile à ce stade${tri}.`;
  }

  function renderWeek(weekNumber) {
    const w = DATA.weeks.find(x => x.weekNumber === Number(weekNumber));
    if (!w) return;
    weekDetailTitle.textContent = w.title;
    weekDetailIntro.textContent = `À ${w.title.toLowerCase()}, de nombreux changements se produisent. Chaque grossesse est différente ; ces informations sont générales.`;

    const hormones = (w.mother.hormones || []).map(h=>`<li>${safe(h)}</li>`).join('');
    const symptoms = (w.mother.possibleSymptoms || []).map(s=>`<li>${safe(s)}</li>`).join('');
    const nutrients = (w.mother.nutrition?.keyNutrients || []).map(n=>`<li>${safe(describeNutrient(n, w.weekNumber))}</li>`).join('');
    const tips = reassuranceTips(w.weekNumber).map(t=>`<li>${safe(t)}</li>`).join('');

    weekDetail.innerHTML = `
      <section class="detail-card">
        <h3>Résumé rassurant</h3>
        <p class="note">Ce contenu est informatif et ne remplace pas un avis médical.</p>
        <p>${safe(w.reassuringMessage)}</p>
        <ul class="reassurance-tips">${tips}</ul>
        ${w.wellbeingTip ? `<p class="note weekly-tip">${safe(w.wellbeingTip)}</p>` : ''}
      </section>

      <section class="detail-card">
        <h3>Développement du bébé</h3>
        <div class="kv">
          <div class="pill">Taille : ${safe(w.baby.size)}</div>
          <div class="pill">Poids : ${safe(w.baby.weight)}</div>
          <div class="pill">Comparaison : ${safe(w.baby.comparison)}</div>
        </div>
        <div class="divider"></div>
        <p>${safe(w.baby.development)}</p>
      </section>

      <section class="detail-card">
        <h3>Développement des organes</h3>
        <p class="note">Les pourcentages sont des estimations pédagogiques, non des valeurs cliniques exactes.</p>
        <div class="organs-grid">${organBlock(w)}</div>
      </section>

      ${w.baby && w.baby.perception ? `
      <section class="detail-card">
        <h3>Perceptions et sens du bébé</h3>
        <p>${safe(w.baby.perception)}</p>
      </section>` : ''}

      <section class="detail-card">
        <h3>Ce que le corps de la mère produit principalement</h3>
        <h4>Hormones dominantes</h4>
        <ul>${hormones}</ul>
        <div class="divider"></div>
        <h4>Adaptations physiologiques</h4>
        <p>${safe(w.mother.physiologicalChanges)}</p>
      </section>

      <section class="detail-card">
        <h3>Symptômes possibles chez la mère</h3>
        <ul>${symptoms}</ul>
        <p class="note">Chaque grossesse est différente ; ces symptômes sont possibles mais non systématiques.</p>
      </section>

      <section class="detail-card warning-card">
        <h3>Quand consulter rapidement</h3>
        <ul>
          <li>Saignements vaginaux ou pertes liquidiennes soudaines</li>
          <li>Douleurs abdominales intenses et persistantes</li>
          <li>Maux de tête importants avec troubles visuels, ou œdèmes du visage/mains</li>
          <li>Diminution notable des mouvements du bébé</li>
          <li>Fièvre ≥ 38 °C</li>
          <li>Contractions douloureuses régulières avant 37 semaines</li>
        </ul>
        <p class="note">En cas de doute, contactez votre professionnel·le de santé ou les urgences obstétricales. Ce site ne remplace pas un avis médical.</p>
      </section>

      ${w.mother && w.mother.feelings ? `
      <section class="detail-card">
        <h3>Ressenti et vécu de la mère</h3>
        <p>${safe(w.mother.feelings)}</p>
      </section>` : ''}

      <section class="detail-card">
        <h3>Nutrition & compléments</h3>
        <p>${safe(w.mother.nutrition.recommendedFoods)}</p>
        <h4>Nutriments importants</h4>
        <ul>${nutrients}</ul>
        <p class="note">${safe(w.mother.nutrition.notes)}</p>
      </section>

      <section class="detail-card">
        <h3>Sources spécifiques à cette semaine</h3>
        ${sourcesBlock(w)}
      </section>

      <section class="detail-card">
        <h3>Message de fin rassurant</h3>
        <p>${safe(w.reassuringMessage)}</p>
        <div class="cta-row">
          ${renderPrevNext(w.weekNumber)}
          <button type="button" class="btn-secondary" id="copy-link">Copier le lien</button>
          <a href="#navigation" class="btn-secondary">Revenir aux mois</a>
        </div>
      </section>
    `;

    updateProgress(w.weekNumber);
    const copyBtn = qs('#copy-link');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          copyBtn.textContent = 'Lien copié';
          setTimeout(() => { copyBtn.textContent = 'Copier le lien'; }, 1500);
        } catch (_) {}
      });
    }
    qs('#week-detail-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderPrevNext(weekNumber) {
    const prev = DATA.weeks.find(w => w.weekNumber === weekNumber - 1);
    const next = DATA.weeks.find(w => w.weekNumber === weekNumber + 1);
    const parts = [];
    if (prev) parts.push(`<a class="btn-secondary" href="#" data-goto="${prev.weekNumber}">← ${safe(prev.title)}</a>`);
    if (next) parts.push(`<a class="btn-secondary" href="#" data-goto="${next.weekNumber}">${safe(next.title)} →</a>`);
    setTimeout(() => {
      qsa('a[data-goto]').forEach(a => a.addEventListener('click', (e) => {
        e.preventDefault();
        const n = Number(a.getAttribute('data-goto'));
        if (Number.isFinite(n)) {
          renderWeek(n);
          updateHash(n);
        }
      }));
    }, 0);
    return parts.join('');
  }

  function updateHash(weekNumber) {
    try {
      const url = new URL(window.location.href);
      url.hash = `week-${weekNumber}`;
      url.searchParams.set('week', String(weekNumber));
      history.replaceState(null, '', url.toString());
    } catch (_) {}
  }

  function getInitialWeek() {
    const m = (window.location.hash || '').match(/week-(\d{1,2})/);
    if (m) return Number(m[1]);
    try {
      const url = new URL(window.location.href);
      const w = url.searchParams.get('week');
      if (w) return Number(w);
    } catch (_) {}
    return null;
  }

  function safe(v) {
    if (v == null) return '';
    return String(v)
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;')
      .replace(/'/g,'&#39;');
  }

  function safeUrl(u) {
    try {
      const url = new URL(String(u), window.location.origin);
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        return safe(url.href);
      }
    } catch (_) {}
    return '#';
  }

  async function init() {
    try {
      DATA = await loadData();
      renderMonths();
      setupMenuToggle();
      const initial = getInitialWeek();
      if (Number.isFinite(initial)) {
        const w = DATA.weeks.find(x => x.weekNumber === initial);
        if (w) selectMonth(w.month);
        if (w) renderWeek(w.weekNumber);
      } else {
        const first = DATA.weeks[0];
        if (first) { selectMonth(first.month); }
      }
    } catch (_) {
      // Fallback total: dataset squelette pour affichage statique
      DATA = buildSkeleton();
      renderMonths();
      const first = DATA.weeks[0];
      if (first) { selectMonth(first.month); }
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  function buildSkeleton() {
    const weeks = [];
    for (let k = 1; k <= 40; k++) {
      const m = Math.min(9, Math.floor((k - 1) / 4) + 1);
      weeks.push({
        weekNumber: k,
        month: m,
        title: `Semaine ${k}`,
        baby: { development: '', size: '', weight: '', comparison: '' },
        mother: { physiologicalChanges: '', feelings: '', hormones: [], possibleSymptoms: [], nutrition: { recommendedFoods: '', keyNutrients: [], notes: '' } },
        reassuringMessage: '',
        sources: []
      });
    }
    return { weeks };
  }
  function updateProgress(weekNumber) {
    if (!weekProgress || !progressBar || !progressLabel) return;
    const w = Math.max(1, Math.min(40, Number(weekNumber) || 1));
    const pct = Math.round((w / 40) * 100);
    weekProgress.setAttribute('aria-valuenow', String(w));
    progressBar.style.width = pct + '%';
    progressLabel.textContent = `Semaine ${w} / 40`;
  }

  function setupMenuToggle() {
    if (!menuToggle) return;
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      document.body.classList.toggle('menu-open');
    });
  }

  

  
})();
