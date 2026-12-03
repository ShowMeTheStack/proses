// Courses used to be ordered paths through each part. Learn now lists every topic, lesson and exercise in one curated
// order (learn-order.js), and the course steps live on there as its notes and ordering hints. Old links still work:
// #courses and #course=id open Learn; #course=id/k opens that step of the old path, walking Learn's order from there.
(function (S) {
  'use strict';
  S.Pages.register('courses', {
    nav: 'learn',
    open(app, main, rest) {
      const m = /^course[=/]([^/]+)\/(\d+)$/.exec(rest || '');
      const c = m && S.Content && S.Content.courses.get(m[1]);
      const s = c && c.steps[+m[2]] !== undefined ? S.Content.stepOf(c.steps[+m[2]]) : null;
      const it = s && S.LearnOrder && S.LearnOrder.itemOf(s.type + '=' + s.id);
      setTimeout(() => { if (it) S.LearnOrder.go(it); else location.replace('#learn'); }, 0);
      return { dispose() {} };
    },
  });
})(globalThis.Proses = globalThis.Proses || {});
