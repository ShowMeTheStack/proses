// Part 16, distributed file systems: the guided tour, the course, and the pages the diagram checker looks at. No
// challenge here: none of the challenge kinds (scheduling, synchronisation, page tables, disk scheduling, the shell)
// measures a distributed file system, so this part's harder work is in its level-3 exercises.
(function (S) {
  'use strict';
  const C = S.Content;
  if (!C || C.courses.has('dfs-course')) return;

  // ---- a course through every topic of the part --------------------------------------------------------------------
  C.course({
    id: 'dfs-course', title: 'Distributed file systems', blurb: 'All eight topics of part 16, from one client and a server to the cost of each design, with lessons and exercises on the way.',
    steps: [
      { lesson: 'dfs-remote', note: 'Calls become messages.' },
      { topic: 'dfs-model', note: 'One client, one server.' },
      { exercise: 'dfs-x-requests', note: 'Which call sends what.' },
      { lesson: 'dfs-retry', note: 'Stateless and idempotent.' },
      { topic: 'dfs-stateless', note: 'Lost messages and a crash.' },
      { exercise: 'dfs-x-twice', note: 'A WRITE done twice.' },
      { exercise: 'dfs-x-retry-table', note: 'Every try of one request.' },
      { lesson: 'dfs-notidem', note: 'When a retry is not safe.' },
      { topic: 'dfs-dupcache', note: 'The duplicate-request cache.' },
      { exercise: 'dfs-x-dup-table', note: 'What the client is told.' },
      { lesson: 'dfs-attrs', note: 'Trusting the cache for a while.' },
      { topic: 'dfs-attr', note: 'Stale reads.' },
      { exercise: 'dfs-x-stale-set', note: 'Find them.' },
      { lesson: 'dfs-c2o', note: 'Flush on close, check on open.' },
      { topic: 'dfs-close', note: 'Close-to-open, and the last writer.' },
      { exercise: 'dfs-x-c2o-table', note: 'Close, then open.' },
      { exercise: 'dfs-x-lost-count', note: 'Count the lost updates.' },
      { lesson: 'dfs-callbacks', note: 'Whole files and promises.' },
      { topic: 'dfs-afs', note: 'Callbacks on the timeline.' },
      { exercise: 'dfs-x-afs-table', note: 'Open by open.' },
      { topic: 'dfs-afs-crash', note: 'A crash forgets the promises.' },
      { exercise: 'dfs-x-probe-set', note: 'Probing often enough.' },
      { lesson: 'dfs-tradeoff', note: 'Measure both.' },
      { topic: 'dfs-cost', note: 'Two designs, one workload.' },
      { exercise: 'dfs-x-cost-size', note: 'When whole files cost more.' },
    ],
  });

  // ---- what the diagram checker looks at on these pages -------------------------------------------------------------
  if (S.Checks && !S.Checks.some((c) => c.name === 'p16 lesson dfs-remote')) {
    const lessonReady = "document.querySelector('#lessonView')", exReady = "document.querySelector('#exerciseView')";
    for (const id of C.chapters.filter((c) => c.part === 'dfs').flatMap((c) => c.lessons)) S.Checks.push({ group: 'learn', name: 'p16 lesson ' + id, hash: 'lesson=' + id, ready: lessonReady, sel: '#main' });
    for (const id of ['dfs-x-requests', 'dfs-x-idem', 'dfs-x-retry-table', 'dfs-x-dup-table', 'dfs-x-stale-set', 'dfs-x-c2o-table', 'dfs-x-lost-count', 'dfs-x-afs-table', 'dfs-x-probe-set', 'dfs-x-cost-table'])
      S.Checks.push({ group: 'learn', name: 'p16 exercise ' + id, hash: 'exercise=' + id, ready: exReady, sel: '#main' });
    S.Checks.push({ group: 'learn', name: 'p16 learn part dfs', hash: 'learn', ready: "document.querySelector('#learn-part-dfs .learn-table')", sel: '#learn-part-dfs' });
  }
})(globalThis.Proses = globalThis.Proses || {});
