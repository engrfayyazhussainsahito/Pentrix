// Progress tracking, quizzes and "mark complete" buttons. 100% client-side (localStorage).
// Inlined into every page <head> by astro.config.mjs; __BASE__ is replaced at build time.
(function () {
  var BASE = '__BASE__';
  var KEY = 'pb:progress:v1';
  var PASS = 0.7;

  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function state() { var s = read(); s.pages = s.pages || {}; s.quiz = s.quiz || {}; return s; }
  function route(p) {
    if (BASE && p.indexOf(BASE) === 0) p = p.slice(BASE.length);
    return p.replace(/\/+$/, '') || '/';
  }
  function isDone(s, r) {
    var q = s.quiz[r];
    return !!s.pages[r] || !!(q && q.score / q.total >= PASS);
  }

  function paint() {
    var s = state(), here = route(location.pathname);
    document.querySelectorAll('.sidebar-content a[href]').forEach(function (a) {
      var r = route(new URL(a.href).pathname);
      a.classList.toggle('pb-done', isDone(s, r));
    });
    document.querySelectorAll('[data-pb-complete]').forEach(function (b) {
      var d = !!s.pages[here];
      b.setAttribute('aria-pressed', String(d));
      b.textContent = d ? 'Completed. Click to undo' : (b.getAttribute('data-label') || 'Mark as complete');
    });
    document.querySelectorAll('[data-pb-summary]').forEach(function (el) {
      var keys = Object.keys(s.pages);
      var labs = keys.filter(function (k) { return /\/lab-/.test(k); }).length;
      var chapters = keys.filter(function (k) { return /^\/chapters\/[^/]+$/.test(k); }).length;
      var quizzes = Object.keys(s.quiz).filter(function (k) { return s.quiz[k].score / s.quiz[k].total >= PASS; }).length;
      el.textContent = chapters + ' chapters, ' + labs + ' labs and ' + quizzes + ' quizzes completed on this device.';
    });
    document.querySelectorAll('[data-pb-quiz]').forEach(function (qz) {
      var saved = s.quiz[here], out = qz.querySelector('[data-pb-result]');
      if (saved && out && !out.textContent) out.textContent = 'Last score: ' + saved.score + ' / ' + saved.total + '.';
    });
  }

  function grade(qz) {
    var answers = JSON.parse(qz.getAttribute('data-answers') || '[]'), score = 0;
    qz.querySelectorAll('.pb-q').forEach(function (q, i) {
      var picked = q.querySelector('input:checked');
      var ok = !!picked && Number(picked.value) === answers[i];
      if (ok) score++;
      q.classList.toggle('pb-correct', ok);
      q.classList.toggle('pb-wrong', !ok);
      var ex = q.querySelector('[data-explain]');
      if (ex) ex.hidden = false;
    });
    var s = state();
    s.quiz[route(location.pathname)] = { score: score, total: answers.length };
    write(s);
    qz.querySelector('[data-pb-result]').textContent =
      'Score: ' + score + ' / ' + answers.length + (score / answers.length >= PASS ? '. Passed.' : '. Review the explanations and try again.');
    paint();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('button');
    if (!t) return;
    if (t.hasAttribute('data-pb-complete')) {
      var s = state(), r = route(location.pathname);
      if (s.pages[r]) delete s.pages[r]; else s.pages[r] = Date.now();
      write(s); paint();
    } else if (t.hasAttribute('data-pb-check')) {
      grade(t.closest('[data-pb-quiz]'));
    } else if (t.hasAttribute('data-pb-reset')) {
      if (confirm('Reset all progress stored in this browser?')) { try { localStorage.removeItem(KEY); } catch (x) {} paint(); }
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
})();
