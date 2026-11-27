// Aufruf im App-Ordner: jsc logic.js tools/test.js
var L = globalThis.Logic, fails = 0;
function eq(a, b, name) { if (JSON.stringify(a) !== JSON.stringify(b)) { fails++; print('FEHLER ' + name + ': ' + JSON.stringify(a) + ' != ' + JSON.stringify(b)); } }
var P = { sleep: 8, schoolDays: 5, school: 7, way: 1, homework: 1, hobby: 7, goal: 3, guess: 3 };
function S() { return { profile: P, sessions: [], zero: {}, quests: {} }; }

eq(L.dayKey(new Date(2026, 10, 27, 23, 59)), '2026-11-27', 'dayKey');
eq(L.addDays('2026-11-30', 1), '2026-12-01', 'addDays');
eq(L.monday('2026-11-29'), '2026-11-23', 'monday am Sonntag');
// über Mitternacht aufteilen
var sp = L.splitSession(new Date(2026, 10, 27, 23, 0).getTime(), new Date(2026, 10, 28, 1, 30).getTime(), 'ps');
eq(sp.map(function (x) { return [x.date, x.min]; }), [['2026-11-27', 60], ['2026-11-28', 90]], 'split');
eq(L.splitSession(1000, 1000, 'ps'), [], 'leere Session');
// Tagesbudget: Freitag mit Schule, Samstag ohne
eq(L.dayBudget(P, '2026-11-27'), { sleep: 480, school: 480, homework: 60, hobby: 60, free: 360 }, 'Freitag');
eq(L.dayBudget(P, '2026-11-28'), { sleep: 480, school: 0, homework: 0, hobby: 60, free: 900 }, 'Samstag');
eq(L.fmt(0), '0 Min', 'fmt0'); eq(L.fmt(375), '6 Std 15 Min', 'fmt'); eq(L.fmt(120), '2 Std', 'fmt2');
// XP gibt es nur für Quests, die die Eltern bestätigt haben – nie fürs Eintragen
var s = S(); s.sessions = [{ date: '2026-11-26', min: 100 }, { date: '2026-11-27', min: 50 }];
eq(L.xp(s), 0, 'Eintragen gibt keine XP');
s.quests = { '2026-11-27': { f1: 50, m1: 40 } }; eq(L.xp(s), 0, 'abgehakt zählt noch nicht');
s.confirmed = { '2026-11-27|m1': 1 }; eq(L.xp(s), 40, 'bestätigt zählt');
eq(L.level(0).rank, 'Noob', 'Startrang'); eq(L.level(100).rank, 'Rookie', 'zweiter Rang');
eq(L.level(0).level, 1, 'level1'); eq(L.level(100).level, 2, 'level2'); eq(L.level(250).level, 3, 'level3'); eq(L.level(249).into, 149, 'into');
// Serie
s = S(); s.sessions = [{ date: '2026-11-25', min: 10 }]; s.zero = { '2026-11-26': true };
eq(L.streak(s, '2026-11-27'), 2, 'Serie ab gestern');
s.sessions.push({ date: '2026-11-27', min: 5 }); eq(L.streak(s, '2026-11-27'), 3, 'Serie inkl heute');
eq(L.streak(s, '2026-11-30'), 0, 'Serie gerissen');
// Quests: drei, stabil, verschiedene Arten
var q = L.dailyQuests('2026-11-27', 360);
eq(q.map(function (x) { return x.kind; }), ['family', 'move', 'self'], 'Quest-Arten');
eq(q.map(function (x) { return x.id; }), L.dailyQuests('2026-11-27', 0).map(function (x) { return x.id; }), 'Quest-IDs bleiben trotz Spielzeit');
eq(L.bossQuest('2026-11-27').id, L.bossQuest('2026-11-23').id, 'Boss gleich in der Woche');
// Tipp
s = S(); s.sessions = [{ date: '2026-11-27', min: 360 }];
eq(L.tip(s, '2026-11-27').indexOf('6 Std') >= 0, true, 'Tipp nennt Spielzeit');
eq(typeof L.tip(S(), '2026-11-27'), 'string', 'Tipp ohne Daten');
// Statistik
s = S(); s.sessions = [{ date: '2026-11-23', min: 60 }, { date: '2026-11-27', min: 180 }, { date: '2026-11-16', min: 600 }];
var w = L.week(s, '2026-11-27');
eq([w.days.length, w.total, w.logged, w.avg, w.prevAvg], [7, 240, 2, 120, 600], 'Woche');
eq(L.yearDays(120), 30, 'Jahreshochrechnung');
eq(L.badges(S(), '2026-11-27').filter(function (b) { return b.got; }).length, 0, 'keine Abzeichen am Anfang');
// Eltern: alle Quests und Bosse müssen bestätigt werden
s = S(); s.quests = { '2026-11-27': { f2: 50, m3: 40, s1: 30 }, '2026-11-23': { b2: 150 } };
eq(L.pending(s).map(function (x) { return x.id; }), ['b2', 'f2', 'm3', 's1'], 'alles wartet');
eq([L.pending(s)[0].title, L.pending(s)[0].xp], ['Tag ohne Konsole', 150], 'Titel und XP');
s.confirmed = { '2026-11-23|b2': true, '2026-11-27|f2': true };
eq(L.pending(s).length, 2, 'bestätigte verschwinden');
// Belohnungspunkte kommen aus Levelaufstiegen, höhere Level bringen mehr
eq([1, 2, 5, 9, 10, 11, 20, 40].map(L.levelPoints), [0, 1, 4, 8, 11, 12, 23, 47], 'ein Punkt je Level, +2 bei jedem zehnten');
// XP je Level steigt, aber höchstens auf 600 – Punkte bleiben erreichbar
eq([L.xpFor(1), L.xpFor(2), L.xpFor(10), L.xpFor(11), L.xpFor(20)], [0, 100, 2700, 3250, 8650], 'XP-Schwellen');
eq([L.level(8649).level, L.level(8650).level, L.level(8650).need], [19, 20, 600], 'Deckel');
// Banales bringt wenig, Familie viel
eq(L.dailyQuests('2026-11-27', 0).map(function (x) { return x.xp; }), [50, 30, 10], 'Quest-XP');
// Fahrplan: vor Level 10 bis 10, danach die nächsten zehn
eq(L.roadmap(1).map(function (x) { return x.level; }), [2, 3, 4, 5, 6, 7, 8, 9, 10], 'Fahrplan Anfang');
eq([L.roadmap(10)[0].level, L.roadmap(10).length, L.roadmap(19)[9].level, L.roadmap(20)[0].level], [11, 10, 20, 21], 'Fahrplan ab 10');
eq(L.roadmap(1)[8], { level: 10, rank: 'Skiller', xp: 2700, points: 3 }, 'Fahrplan-Zeile');
eq([L.xp(s), L.level(200).level, L.balance(s)], [200, 2, 1], 'Guthaben aus Level');
s.rewards = [{ id: 'r1', title: 'Kino', cost: 5, redeemed: '2026-11-27' }];
eq(L.balance(s), 0, 'nie negativ');
eq(L.balance(S()), 0, 'alter Spielstand ohne Felder');
// mehr Abzeichen und Ränge; verdiente Serien-Abzeichen bleiben
eq(L.badges(S(), '2026-11-27').length >= 36, true, 'viele Abzeichen');
eq(L.badges(S(), '2026-11-27').filter(function (b) { return b.got; }).length, 0, 'neu: keines');
s = S(); s.zero = { '2026-10-01': true, '2026-10-02': true, '2026-10-03': true, '2026-10-10': true };
eq(L.bestStreak(s), 3, 'beste Serie');
eq(L.badges(s, '2026-11-27').filter(function (b) { return b.name === 'On Fire'; })[0].got, true, 'bleibt nach Riss');
eq([14, 18, 23, 50, 100].map(function (l) { return L.level(L.xpFor(l)).rank; }), ['Sweat', 'Clutch-Master', 'Carry', 'Mythos', 'Unsterblich'], 'neue Ränge');
print(fails ? fails + ' Fehler' : 'ALLE TESTS OK');
