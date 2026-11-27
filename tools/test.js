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
// XP: Eintragen 20, vergangener Tag unter Ziel +60, heute zählt der Bonus noch nicht
var s = S(); s.sessions = [{ date: '2026-11-26', min: 100 }, { date: '2026-11-27', min: 50 }];
eq(L.xp(s, '2026-11-27'), 100, 'xp');
s.quests = { '2026-11-27': { a: 40 } }; eq(L.xp(s, '2026-11-27'), 140, 'xp quests');
s = S(); s.sessions = [{ date: '2026-11-26', min: 400 }]; eq(L.xp(s, '2026-11-27'), 20, 'über Ziel kein Bonus, kein Abzug');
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
// Eltern-Belohnungen: nur Familien-Quests und Familien-Bosse zählen, erst nach Bestätigung
eq([L.parentPoints('f1'), L.parentPoints('b1'), L.parentPoints('b5'), L.parentPoints('b2'), L.parentPoints('m1'), L.parentPoints('s1')], [1, 3, 3, 0, 0, 0], 'Punkte');
s = S(); s.quests = { '2026-11-27': { f2: 50, m3: 40 }, '2026-11-23': { b5: 150 }, '2026-11-26': { f1: 50 } };
eq(L.pending(s).map(function (x) { return [x.key, x.id, x.points]; }), [['2026-11-23', 'b5', 3], ['2026-11-26', 'f1', 1], ['2026-11-27', 'f2', 1]], 'wartend');
eq(L.pending(s)[0].title, 'Großprojekt', 'Titel');
eq(L.balance(s), 0, 'ohne Bestätigung keine Punkte');
s.confirmed = { '2026-11-23|b5': 3, '2026-11-27|f2': 1 };
eq(L.pending(s).length, 1, 'bestätigte verschwinden');
eq(L.balance(s), 4, 'Guthaben');
s.rewards = [{ id: 'r1', title: 'Kino', cost: 3, redeemed: '2026-11-27' }, { id: 'r2', title: 'Pizza', cost: 5 }];
eq(L.balance(s), 1, 'Eingelöstes wird abgezogen');
eq(L.balance(S()), 0, 'alter Spielstand ohne Felder');
print(fails ? fails + ' Fehler' : 'ALLE TESTS OK');
