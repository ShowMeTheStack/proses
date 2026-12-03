// Learn's one curated order: every topic, lesson and exercise of a part, chapter by chapter, and the learning bar
// that walks it. The order is derived from the content itself: each lesson's embedded topics come just before the
// lesson, and each exercise follows the step it was written for (the hand-written course steps first, then the lesson
// that links it, else the chapter's end). The one-line notes of the old course steps ride along as hints.
// A student who starts from the Learn page walks with a bar on top (step k of n, Skip, and Next once the step is done);
// arriving any other way (the Topics tab, a deep link) opens the plain page.
(function (S) {
  'use strict';
  const { h, icon } = S.UI;
  const C = () => S.Content;
  const KIND = { topic: 'Topic', lesson: 'Lesson', exercise: 'Exercise' };
  const ICON = { topic: 'watch', lesson: 'book', exercise: 'edit' };
  const key = (type, id) => type + ':' + id;
  const FLOW = 'proses.learnFlow';

  let built = null;
  function build() {
    if (built) return built;
    const c = C(); if (!c) return (built = { parts: [], flat: [], at: new Map() });
    const topicIds = new Set((S.topics || []).map((t) => t.id));
    const partOfTopic = (id) => { const t = S.byId(id), f = t && (S.families || []).find((x) => x.id === t.family); return f ? f.part : null; };
    // the old course steps: notes, and what each exercise / topic followed
    const note = new Map(), after = new Map();
    for (const co of c.courses.values()) {
      let prev = null;
      for (const s of co.steps.map(c.stepOf)) {
        const k = key(s.type, s.id);
        if (s.note && !note.has(k)) note.set(k, s.note);
        if (prev && !after.has(k)) after.set(k, prev);
        prev = k;
      }
    }
    const topicsIn = (lesson) => {
      const js = JSON.stringify(lesson.blocks || []), hits = [];
      for (const m of js.matchAll(/"([a-z0-9][a-z0-9-]*)"/g)) if (topicIds.has(m[1]) && !hits.includes(m[1])) hits.push(m[1]);
      return hits;
    };
    const exercisesIn = (lesson) => (lesson.blocks || []).filter((b) => b && b.exercise).map((b) => b.exercise);
    const seenTopic = new Set(), parts = [];
    for (const part of S.parts || []) {
      const chs = c.chapters.filter((ch) => ch.part === part.id && (ch.lessons.length || ch.exercises.length));
      const out = [];
      for (const ch of chs) {
        const seq = [];
        for (const lid of ch.lessons) {
          const l = c.lessons.get(lid); if (!l) continue;
          for (const t of topicsIn(l)) if (!seenTopic.has(t) && partOfTopic(t) === part.id) { seenTopic.add(t); seq.push(key('topic', t)); }
          seq.push(key('lesson', lid));
        }
        // a topic anchor that a lesson of this chapter explains moves to just after that lesson
        const lessonFor = new Map();
        for (const lid of ch.lessons) { const l = c.lessons.get(lid); if (l) for (const t of topicsIn(l)) if (!lessonFor.has(t)) lessonFor.set(t, key('lesson', lid)); }
        const linkedBy = new Map();
        for (const lid of ch.lessons) { const l = c.lessons.get(lid); if (l) for (const x of exercisesIn(l)) if (!linkedBy.has(x)) linkedBy.set(x, key('lesson', lid)); }
        const tail = [];
        for (const xid of ch.exercises) {
          const k = key('exercise', xid);
          let a = after.get(k);
          if (a && a.startsWith('topic:') && lessonFor.has(a.slice(6))) a = lessonFor.get(a.slice(6));
          if (!a || !seq.includes(a)) a = linkedBy.get(xid);
          if (!a || !seq.includes(a)) { tail.push(k); continue; }
          let i = seq.indexOf(a) + 1;
          while (i < seq.length && seq[i].startsWith('exercise:')) i++;   // after exercises already placed there
          seq.splice(i, 0, k);
        }
        seq.push(...tail);
        out.push({ ch, keys: seq });
      }
      // topics of the part no lesson embeds: after the step the old course put them after, else the part's end
      const orphans = (S.topics || []).filter((t) => partOfTopic(t.id) === part.id && !seenTopic.has(t.id)).map((t) => t.id);
      for (const t of orphans) {
        seenTopic.add(t);
        const k = key('topic', t), a = after.get(k), home = a && out.find((o) => o.keys.includes(a));
        if (home) home.keys.splice(home.keys.indexOf(a) + 1, 0, k);
        else if (out.length) out[out.length - 1].keys.push(k);
      }
      if (out.length) parts.push({ part, chapters: out });
    }
    const flat = [], at = new Map();
    for (const p of parts) for (const o of p.chapters) {
      o.items = o.keys.map((k) => { const [type, id] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)]; return { type, id, note: note.get(k) || '', part: p.part, ch: o.ch }; });
      o.items.forEach((it, j) => { it.pos = j; it.of = o.items.length; it.i = flat.length; at.set(key(it.type, it.id), it); flat.push(it); });
    }
    return (built = { parts, flat, at });
  }

  const titleOf = (it) => (it.type === 'topic' ? (S.byId(it.id) || {}).title : it.type === 'lesson' ? (C().lessons.get(it.id) || {}).title : (C().exercises.get(it.id) || {}).title) || it.id;
  const isDone = (it) => (it.type === 'topic' ? !!(S.Learner && S.Learner.done.has(it.id)) : S.Learn ? S.Learn.isDone(it.type, it.id) : false);
  const hashOf = (it) => (it.type === 'topic' ? 'topic=' + it.id : it.type + '=' + it.id);
  const itemOf = (hash) => {
    const m = /^(topic|lesson|exercise)[=/]([a-z0-9][a-z0-9-]*)/i.exec(hash || '');
    return m ? build().at.get(key(m[1].toLowerCase(), m[2])) || null : null;
  };
  const flowOn = () => { try { return sessionStorage.getItem(FLOW) === '1'; } catch (e) { return false; } };
  const setFlow = (on) => { try { on ? sessionStorage.setItem(FLOW, '1') : sessionStorage.removeItem(FLOW); } catch (e) { /* private mode */ } };

  S.LearnOrder = {
    build, titleOf, isDone, hashOf, itemOf, KIND, ICON,
    /** Open a step from the Learn page (or from the bar): the bar comes along. */
    go(it) { setFlow(true); location.hash = hashOf(it); },
    chapterDone: (o) => o.items.filter(isDone).length,
  };

  S.LearnFlow = {
    active: () => flowOn(),
    /** After every route: keep the bar on Learn's own steps while walking; drop it on any other page. */
    after(app, main, hash, pageId) {
      const it = itemOf(hash);
      if (!it) { if (pageId !== 'learn') setFlow(false); return; }
      if (!flowOn()) return;
      const bar = h('div.learn-bar', { id: 'learnBar' });
      const draw = () => {
        bar.innerHTML = '';
        const o = build().parts.find((p) => p.part === it.part).chapters.find((x) => x.ch === it.ch);
        const next = build().flat[it.i + 1] || null, done = isDone(it);
        const where = h('div.lb-where',
          h('div.lb-top', h('a', { href: '#learn', id: 'learnBarHome' }, 'Learn'), ' › Part ' + it.part.n + ': ' + it.part.title + ' › ' + it.ch.title),
          h('div.lb-sub.muted', KIND[it.type] + ' · step ' + (it.pos + 1) + ' of ' + it.of + ' · ' + S.LearnOrder.chapterDone(o) + ' of ' + it.of + ' done in this chapter'),
          it.note ? h('p.lb-note', it.note) : null);
        const nav = h('div.lb-nav');
        if (done) nav.appendChild(h('span.lb-done', icon('check'), 'Done'));
        if (next) {
          const b = h('button.btn' + (done ? '.primary' : ''), { type: 'button', id: done ? 'learnNext' : 'learnSkip' },
            done ? h('span', 'Next: ' + titleOf(next)) : h('span', 'Skip'), icon('stepOver'));
          b.addEventListener('click', () => S.LearnOrder.go(next));
          nav.appendChild(b);
        } else {
          const b = h('a.btn' + (done ? '.primary' : ''), { href: '#learn', id: 'learnFinish' }, done ? 'Back to Learn' : 'Skip to Learn');
          nav.appendChild(b);
        }
        bar.append(where, nav);
      };
      draw();
      const onDone = () => draw();
      window.addEventListener('proses-done', onDone);
      main.insertBefore(bar, main.firstChild);
      const page = app.page || {}, d = page.dispose;
      page.dispose = function () { window.removeEventListener('proses-done', onDone); if (d) d.call(page); };
      app.page = page;
    },
  };

  // every way a step gets done tells the bar (app.markDone for topics, S.Learn's mark for lessons and exercises)
  const ping = () => { try { window.dispatchEvent(new Event('proses-done')); } catch (e) { /* no window */ } };
  S.LearnFlow.ping = ping;
})(globalThis.Proses = globalThis.Proses || {});
