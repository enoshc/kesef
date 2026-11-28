/* תאימות לדפדפנים ישנים: iOS עד 17.4, Chrome עד 122, Samsung Internet עד 26.
   app.css משתמש ב-light-dark() וב-color-mix(). דפדפן שלא מכיר אותם מאבד את כל הצבעים.
   כאן, ורק בדפדפן כזה, קוראים את app.css ובונים ממנו עותק עם צבעים רגילים,
   בהיר כברירת מחדל וכהה כשהמכשיר במצב כהה או כשנבחר מצב כהה באפליקציה.
   בדפדפן חדש הקובץ לא עושה כלום. */
(function () {
  'use strict';
  var S = window.CSS && CSS.supports;
  var hasLD = !!(S && CSS.supports('color', 'light-dark(#000,#fff)'));
  var hasMix = !!(S && CSS.supports('color', 'color-mix(in srgb,#000 50%,#fff)'));
  if (hasLD && hasMix) return;
  var root = document.documentElement;
  root.classList.add('compat-wait');
  var done = function () { root.classList.remove('compat-wait'); };
  setTimeout(done, 2500);

  // מחזיר את הארגומנטים של פונקציה, בהתחשב בסוגריים פנימיים
  function args(s, open) {
    var depth = 0, cur = '', out = [], i = open;
    for (i = open; i < s.length; i++) {
      var c = s[i];
      if (c === '(') { depth++; if (depth === 1) continue; }
      else if (c === ')') { depth--; if (depth === 0) { out.push(cur.trim()); return {a: out, end: i}; } }
      else if (c === ',' && depth === 1) { out.push(cur.trim()); cur = ''; continue; }
      cur += c;
    }
    return null;
  }
  function resolve(v, mode) {
    var guard = 0;
    while (!hasLD && v.indexOf('light-dark(') >= 0 && guard++ < 200) {
      var i = v.indexOf('light-dark('), r = args(v, i + 10);
      if (!r) break;
      v = v.slice(0, i) + (mode === 'dark' ? r.a[1] : r.a[0]) + v.slice(r.end + 1);
    }
    guard = 0;
    while (!hasMix && v.indexOf('color-mix(') >= 0 && guard++ < 200) {
      var j = v.indexOf('color-mix('), q = args(v, j + 9);
      if (!q) break;
      // color-mix(in srgb, A p%, B q%): לוקחים את הצבע שתופס את רוב התערובת
      var pct = function (s) { var m = /\s(\d+(?:\.\d+)?)%\s*$/.exec(s || ''); return m ? +m[1] : null; };
      var col = function (s) { return (s || '').replace(/\s+\d+(\.\d+)?%\s*$/, '').trim(); };
      var p1 = pct(q.a[1]), p2 = pct(q.a[2]);
      if (p1 == null) p1 = p2 == null ? 50 : 100 - p2;
      var pick = p1 >= 50 ? col(q.a[1]) : col(q.a[2]);
      v = v.slice(0, j) + (pick || 'transparent') + v.slice(q.end + 1);
    }
    return v;
  }
  function needs(v) { return (!hasLD && v.indexOf('light-dark(') >= 0) || (!hasMix && v.indexOf('color-mix(') >= 0); }
  function darkSel(sel, attr) {
    return sel.split(',').map(function (p) {
      p = p.trim();
      if (/^:root/.test(p)) return p.replace(/^:root/, ':root' + attr);
      if (/^html/.test(p)) return p.replace(/^html/, 'html' + attr);
      return ':root' + attr + ' ' + p;
    }).join(',');
  }
  // עובר על כל ה-CSS ומחליף במקום רק את הכללים שצריך, כדי שסדר הקסקייד יישאר כמו במקור
  function walk(css) {
    var i = 0, n = css.length, out = '';
    while (i < n) {
      var open = css.indexOf('{', i);
      if (open < 0) { out += css.slice(i); break; }
      var head = css.slice(i, open).replace(/\/\*[\s\S]*?\*\//g, '').trim();
      var depth = 1, k = open + 1;
      while (k < n && depth) { if (css[k] === '{') depth++; else if (css[k] === '}') depth--; k++; }
      var body = css.slice(open + 1, k - 1);
      if (/^@(media|supports|layer|container)/.test(head)) out += head + '{' + walk(body) + '}';
      else if (!head || head[0] === '@' || !needs(body)) out += head + '{' + body + '}';
      else {
        var light = [], dark = [], diff = false;
        body.split(';').forEach(function (d) {
          var c = d.indexOf(':');
          if (c < 0 || !needs(d)) { if (d.trim()) { light.push(d.trim()); } return; }
          var prop = d.slice(0, c).trim(), val = d.slice(c + 1).trim();
          var L = resolve(val, 'light'), D = resolve(val, 'dark');
          light.push(prop + ':' + L);
          if (L !== D) { dark.push(prop + ':' + D); diff = true; }
        });
        var onlyLight = /data-theme=light/.test(head), onlyDark = /data-theme=dark/.test(head);
        if (onlyDark) { out += head + '{' + light.join(';') + (diff ? ';' + dark.join(';') : '') + '}'; }
        else {
          out += head + '{' + light.join(';') + '}';
          if (diff && !onlyLight) {
            out += '@media (prefers-color-scheme:dark){' + darkSel(head, ':not([data-theme=light])') + '{' + dark.join(';') + '}}';
            out += darkSel(head, '[data-theme=dark]') + '{' + dark.join(';') + '}';
          }
        }
      }
      i = k;
    }
    return out;
  }
  var hide = document.createElement('style');
  hide.textContent = 'html.compat-wait body{visibility:hidden}';
  document.head.appendChild(hide);
  function run() {
    var link = document.querySelector('link[rel=stylesheet][href*="app.css"]');
    if (!link) { done(); return; }
    fetch(link.getAttribute('href')).then(function (r) { return r.text(); }).then(function (css) {
      var st = document.createElement('style');
      st.id = 'compat-css';
      st.textContent = walk(css);
      link.parentNode.insertBefore(st, link);
      link.disabled = true;
      link.parentNode.removeChild(link);
      done();
    }).catch(done);
  }
  if (document.querySelector('link[rel=stylesheet][href*="app.css"]')) run();
  else document.addEventListener('DOMContentLoaded', run);
})();
