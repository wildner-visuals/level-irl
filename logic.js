// Reine Rechenlogik ohne DOM (Tests: tools/test.js)
(function (root) {
  'use strict';
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return dayKey(d); };
  const weekday = (k) => (parse(k).getDay() + 6) % 7; // 0 = Montag
  const monday = (k) => addDays(k, -weekday(k));

  function fmt(min) {
    min = Math.round(min);
    const h = Math.floor(min / 60), m = min % 60;
    if (!h) return m + ' Min';
    return h + ' Std' + (m ? ' ' + m + ' Min' : '');
  }

  // Zerlegt eine Spielsitzung an Mitternacht in Tageseinträge
  function splitSession(start, end, dev) {
    const out = [];
    let t = start;
    while (t < end) {
      const d = new Date(t);
      const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
      const stop = Math.min(next, end);
      const min = Math.round((stop - t) / 60000);
      if (min > 0) out.push({ date: dayKey(d), min, dev });
      t = stop;
    }
    return out;
  }

  const minutesOn = (s, k) => s.sessions.reduce((a, x) => a + (x.date === k ? x.min : 0), 0);
  const checked = (s, k) => !!s.zero[k] || s.sessions.some((x) => x.date === k);
  const loggedDays = (s) => [...new Set(s.sessions.map((x) => x.date).concat(Object.keys(s.zero)))].sort();

  // Minuten des Tages ohne Zocken
  function dayBudget(p, k) {
    const isSchool = weekday(k) < p.schoolDays;
    const sleep = Math.round(p.sleep * 60);
    const school = isSchool ? Math.round((p.school + p.way) * 60) : 0;
    const homework = isSchool ? Math.round(p.homework * 60) : 0;
    const hobby = Math.round((p.hobby * 60) / 7);
    return { sleep, school, homework, hobby, free: Math.max(0, 1440 - sleep - school - homework - hobby) };
  }

  const underGoal = (s, k) => checked(s, k) && minutesOn(s, k) <= s.profile.goal * 60;
  const questList = (s) => Object.values(s.quests).flatMap((day) => Object.keys(day).map((id) => ({ id, xp: day[id] })));

  // XP wird immer aus den Daten berechnet; es gibt nie Abzüge
  function xp(s, today) {
    let sum = questList(s).reduce((a, q) => a + q.xp, 0);
    for (const k of loggedDays(s)) {
      sum += 20;
      if (k < today && underGoal(s, k)) sum += 60;
    }
    return sum;
  }

  const RANKS = [[1, 'NPC'], [3, 'Rookie'], [5, 'Side-Quester'], [8, 'Grinder'], [12, 'Pro'], [17, 'Elite'], [23, 'Champion'], [30, 'Legende'], [40, 'Final Boss']];
  function level(total) {
    let lvl = 1, need = 100, into = total;
    while (into >= need) { into -= need; lvl++; need += 50; }
    const rank = RANKS.filter((r) => lvl >= r[0]).pop()[1];
    return { level: lvl, into, need, rank };
  }

  function streak(s, today) {
    let k = checked(s, today) ? today : addDays(today, -1);
    let n = 0;
    while (checked(s, k)) { n++; k = addDays(k, -1); }
    return n;
  }

  // {m} = Minuten, wächst mit der Spielzeit
  const QUESTS = {
    family: [
      ['f1', '🍽️', 'Küchen-Raid', 'Hilf {m} Minuten in der Küche – kochen, Tisch oder Spülmaschine.'],
      ['f2', '🧺', 'Loot-Run Wäsche', 'Nimm deinen Eltern {m} Minuten Wäsche oder Aufräumen ab.'],
      ['f3', '🛒', 'Versorgungsmission', 'Frag, ob du einkaufen gehen oder die Einkäufe reintragen kannst.'],
      ['f4', '💬', 'Koop-Modus', 'Rede {m} Minuten mit Mama oder Papa – Handy bleibt weg.'],
      ['f5', '🗑️', 'Boss: Der Müll', 'Bring den Müll raus, bevor jemand fragen muss.'],
      ['f6', '📞', 'Alte Gilde', 'Ruf Oma, Opa oder jemanden aus der Familie an.'],
      ['f7', '🧹', 'Zonen-Säuberung', 'Räum {m} Minuten dein Zimmer auf.']
    ],
    move: [
      ['m1', '🚶', 'Open World', 'Geh {m} Minuten raus. Echte Grafik, volle Auflösung.'],
      ['m2', '💪', 'Strength +1', '20 Liegestütze und 30 Kniebeugen. In Etappen erlaubt.'],
      ['m3', '🚴', 'Speedrun', 'Fahr {m} Minuten Rad oder geh joggen.'],
      ['m4', '🤸', 'Respawn Stretch', 'Dehn dich 10 Minuten – Nacken, Rücken, Handgelenke.'],
      ['m5', '⚽', 'Multiplayer draußen', 'Schreib jemandem und unternehmt was draußen.'],
      ['m6', '🌇', 'Screenshot IRL', 'Geh raus und mach ein richtig gutes Foto von irgendwas.']
    ],
    self: [
      ['s1', '💧', 'Health-Potion', 'Trink zwei große Gläser Wasser.'],
      ['s2', '📚', 'Skill-Tree', 'Mach {m} Minuten was für Schule oder Ausbildung.'],
      ['s3', '🌙', 'Save Point', 'Heute Abend: Bildschirme 30 Minuten vor dem Schlafen aus.'],
      ['s4', '🎸', 'Neuer Skill', 'Übe {m} Minuten etwas Neues: Instrument, Zeichnen, Kochen, Schneiden.'],
      ['s5', '🚿', 'Fresh Spawn', 'Fenster auf, 5 Minuten lüften, kurz duschen oder frisch machen.'],
      ['s6', '🎯', 'Questlog', 'Schreib 3 Dinge auf, die du diese Woche schaffen willst.']
    ]
  };
  const BOSSES = [
    ['b1', '👨‍🍳', 'Chefkoch', 'Koch diese Woche einmal für die Familie – von Anfang bis Ende.'],
    ['b2', '🏕️', 'Tag ohne Konsole', 'Ein kompletter Tag diese Woche ohne Zocken.'],
    ['b3', '🏋️', 'Probetraining', 'Teste einen Sport oder Verein – oder geh zweimal trainieren.'],
    ['b4', '🤝', 'Squad IRL', 'Organisiere ein echtes Treffen mit Freunden.'],
    ['b5', '🔧', 'Großprojekt', 'Hilf deinen Eltern eine Stunde bei etwas Größerem.'],
    ['b6', '💶', 'Real Money', 'Verdien dir etwas dazu: Rasen, Auto waschen, Nachbarn helfen.']
  ];

  const hash = (str) => { let h = 0; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const dayNumber = (k) => Math.round(parse(k).getTime() / 86400000);

  function dailyQuests(k, gamedMin) {
    const m = gamedMin > 240 ? 30 : gamedMin > 120 ? 20 : 15;
    return ['family', 'move', 'self'].map((kind, i) => {
      const list = QUESTS[kind];
      const [id, icon, title, text] = list[(dayNumber(k) + i * 2) % list.length];
      return { id, icon, title, text: text.replace('{m}', m), kind, xp: kind === 'family' ? 50 : kind === 'move' ? 40 : 30 };
    });
  }

  function bossQuest(k) {
    const [id, icon, title, text] = BOSSES[Math.floor(dayNumber(monday(k)) / 7) % BOSSES.length];
    return { id, icon, title, text, kind: 'boss', xp: 150 };
  }

  function tip(s, k) {
    const min = minutesOn(s, k), goal = s.profile.goal * 60;
    const pick = (arr) => arr[hash(k) % arr.length];
    if (!checked(s, k)) return pick([
      'Noch nichts eingetragen. Starte den Timer, sobald du loslegst – ehrlich spielen gibt XP.',
      'Neuer Tag, neue Runde. Erledige eine Quest, bevor du die Konsole anmachst.'
    ]);
    if (!min) return 'Heute noch gar nicht gezockt. Respekt. Das ist Endgame-Niveau. 👑';
    const t = fmt(min);
    if (min > 300) return pick([
      'Heute ' + t + '. Die 15 Minuten, um deinen Eltern zu helfen, die hast du locker, oder?',
      'Heute ' + t + ' auf dem Zähler. Morgen eine Stunde weniger und raus – deal?',
      t + ' heute. Das ist fast ein Arbeitstag. Gönn deinen Augen und deinem Rücken eine Pause.'
    ]);
    if (min > goal) return pick([
      'Heute ' + t + ' – über deinem Ziel. Kein Drama: Hol dir die XP über eine Quest zurück.',
      t + ' heute. Nutz morgen den Tag mal für was draußen und hilf 15 Minuten mit.'
    ]);
    return pick([
      t + ' heute – du liegst unter deinem Ziel. Stark. Wenn der Tag so endet, gibt es morgen +60 XP.',
      t + ' heute und noch im grünen Bereich. Perfekter Moment für eine Quest.'
    ]);
  }

  function week(s, today) {
    const start = monday(today);
    const days = [0, 1, 2, 3, 4, 5, 6].map((i) => { const k = addDays(start, i); return { date: k, min: minutesOn(s, k), logged: checked(s, k) }; });
    const stats = (list) => {
      const logged = list.filter((d) => d.logged);
      const total = logged.reduce((a, d) => a + d.min, 0);
      return { total, logged: logged.length, avg: logged.length ? Math.round(total / logged.length) : 0 };
    };
    const prev = days.map((d) => { const k = addDays(d.date, -7); return { min: minutesOn(s, k), logged: checked(s, k) }; });
    return Object.assign({ days, prevAvg: stats(prev).avg, prevLogged: stats(prev).logged }, stats(days));
  }

  // Durchschnitt pro Tag -> volle 24-Stunden-Tage pro Jahr
  const yearDays = (avgMin) => Math.round((avgMin * 365) / 1440);

  function badges(s, today) {
    const done = questList(s), st = streak(s, today), lvl = level(xp(s, today)).level;
    const under = loggedDays(s).filter((k) => k < today && underGoal(s, k)).length;
    const count = (prefix) => done.filter((q) => q.id[0] === prefix).length;
    const zeroDay = loggedDays(s).some((k) => k < today && !minutesOn(s, k));
    return [
      ['🎬', 'First Blood', 'Erste Spielzeit eingetragen', loggedDays(s).length >= 1],
      ['✅', 'Quest accepted', 'Erste Quest erledigt', done.length >= 1],
      ['🔥', 'On Fire', '3 Tage am Stück eingetragen', st >= 3],
      ['🌋', 'Unaufhaltbar', '14 Tage am Stück', st >= 14],
      ['🎯', 'Im Ziel', '5 Tage unter deinem Ziel', under >= 5],
      ['🏰', 'Disziplin-Tank', '20 Tage unter deinem Ziel', under >= 20],
      ['❤️', 'Familienheld', '10 Familien-Quests', count('f') >= 10],
      ['🥾', 'Entdecker', '10 Draußen-Quests', count('m') >= 10],
      ['🐉', 'Bossjäger', 'Erste Boss-Quest besiegt', count('b') >= 1],
      ['👻', 'Ghost Mode', 'Ein ganzer Tag ohne Zocken', zeroDay],
      ['⭐', 'Level 10', 'Level 10 erreicht', lvl >= 10],
      ['💯', 'Century', '100 Quests erledigt', done.length >= 100]
    ].map(([icon, name, text, got]) => ({ icon, name, text, got }));
  }

  // Eltern-Belohnungen: zählen nur Dinge, die Eltern selbst sehen können – nie die Spielzeit
  const parentPoints = (id) => (id[0] === 'f' ? 1 : id === 'b1' || id === 'b5' ? 3 : 0);
  const ALL_QUESTS = Object.values(QUESTS).flat().concat(BOSSES);

  function pending(s) {
    const done = s.confirmed || {};
    return Object.keys(s.quests).sort().flatMap((key) => Object.keys(s.quests[key])
      .filter((id) => parentPoints(id) && !done[key + '|' + id])
      .map((id) => { const [, icon, title] = ALL_QUESTS.find((q) => q[0] === id); return { key, id, icon, title, points: parentPoints(id) }; }));
  }

  const balance = (s) => Object.values(s.confirmed || {}).reduce((a, p) => a + p, 0)
    - (s.rewards || []).reduce((a, r) => a + (r.redeemed ? r.cost : 0), 0);

  root.Logic = { parentPoints, pending, balance, dayKey, parse, addDays, weekday, monday, fmt, splitSession, minutesOn, checked, loggedDays, dayBudget, underGoal, xp, level, streak, dailyQuests, bossQuest, tip, week, yearDays, badges };
})(globalThis);
