/* رسم الشهادة وكشف الحضور على canvas، ثم تحويلهما إلى PDF (jsPDF) */
var LESSON = {
  school: 'ابتدائية عياش', dept: 'الإدارة العامة للتعليم بمنطقة جازان',
  teacher: 'ثرية محمد جيلان', principal: 'نادية حكمي',
  title: 'حرف (ش)', unit: 'الوحدة الثالثة: مدينتي', subject: 'لغتي', grade: 'الصف الأول الابتدائي (ب)',
  hijri: '٨/٧/١٤٤٨هـ', greg: '١٧/١٢/٢٠٢٦م', day: 'الخميس'
};
var G = '#0B6B3A', GD = '#06402B', GOLD = '#C9A227', INK = '#1B2A24';
var _fonts, _logo;
function loadAssets() {
  if (_fonts) return _fonts;
  var f1 = new FontFace('Naskh', 'url(naskh.woff2)', { weight: '700' });
  var f2 = new FontFace('Marhey', 'url(marhey.woff2)', { weight: '700' });
  _logo = new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = 'logo.webp'; });
  _fonts = Promise.all([f1.load(), f2.load(), _logo]).then(function (r) {
    document.fonts.add(r[0]); document.fonts.add(r[1]); _logo = r[2];
  });
  return _fonts;
}
function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.direction = 'rtl'; return [c, x]; }
function T(x, _u, px, s, cx, y, col, font, align) {
  x.font = '700 ' + px + 'px ' + (font || 'Naskh'); x.fillStyle = col || INK; x.textAlign = align || 'center'; x.textBaseline = 'middle';
  x.fillText(s, cx, y);
}
function fitName(x, s, maxW, start) {
  var px = start; x.font = '700 ' + px + 'px Marhey';
  while (x.measureText(s).width > maxW && px > 30) { px -= 2; x.font = '700 ' + px + 'px Marhey'; }
  return px;
}
function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
function serialText(n) { return 'AY-' + String(n).padStart(4, '0'); }

function drawCert(name, serial) {
  var W = 1754, H = 1240, p = mk(W, H), c = p[0], x = p[1];
  x.fillStyle = '#FFFDF6'; x.fillRect(0, 0, W, H);
  x.strokeStyle = G; x.lineWidth = 14; x.strokeRect(36, 36, W - 72, H - 72);
  x.strokeStyle = GOLD; x.lineWidth = 4; x.strokeRect(62, 62, W - 124, H - 124);
  [[62, 62], [W - 62, 62], [62, H - 62], [W - 62, H - 62]].forEach(function (q) {
    x.fillStyle = GOLD; x.beginPath(); x.arc(q[0], q[1], 13, 0, 7); x.fill();
  });
  /* رأس الشهادة */
  T(x, 0, 28, 'المملكة العربية السعودية', 1640, 128, INK, 'Naskh', 'right');
  T(x, 0, 28, 'وزارة التعليم', 1640, 164, INK, 'Naskh', 'right');
  T(x, 0, 28, LESSON.dept, 1640, 200, INK, 'Naskh', 'right');
  T(x, 0, 30, LESSON.school, 1640, 238, G, 'Naskh', 'right');
  T(x, 0, 26, 'التاريخ: ' + LESSON.hijri, 114, 128, INK, 'Naskh', 'left');
  T(x, 0, 26, 'الموافق: ' + LESSON.greg, 114, 164, INK, 'Naskh', 'left');
  if (_logo) { var lw = 250, lh = lw * 112 / 220; x.drawImage(_logo, W / 2 - lw / 2, 96, lw, lh); }
  /* العنوان */
  T(x, 0, 104, 'شهادة حضور', W / 2, 330, GD, 'Marhey');
  T(x, 0, 42, 'درس تطبيقي', W / 2, 410, GOLD, 'Marhey');
  x.strokeStyle = GOLD; x.lineWidth = 3; x.beginPath(); x.moveTo(W / 2 - 260, 450); x.lineTo(W / 2 + 260, 450); x.stroke();
  /* النص */
  T(x, 0, 36, 'تشهد ' + LESSON.school + ' بأن المعلمة', W / 2, 520, INK);
  var px = fitName(x, name, 1250, 84);
  T(x, 0, px, name, W / 2, 618, G, 'Marhey');
  x.strokeStyle = GOLD; x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2 - 560, 676); x.lineTo(W / 2 + 560, 676); x.stroke();
  T(x, 0, 36, 'قد حضرت الدرس التطبيقي في مادة ' + LESSON.subject + ' للصف الأول الابتدائي (ب)', W / 2, 740, INK);
  T(x, 0, 44, 'بعنوان: ' + LESSON.title + ' — ' + LESSON.unit, W / 2, 810, GD);
  T(x, 0, 32, 'المقدَّم عن بُعد عبر منصة مدرستي يوم ' + LESSON.day + ' ' + LESSON.hijri + ' الموافق ' + LESSON.greg, W / 2, 878, INK);
  T(x, 0, 32, 'وتُقدَّم لها هذه الشهادة تقديرا لحضورها وتفاعلها.', W / 2, 936, INK);
  /* التذييل */
  T(x, 0, 28, 'معلمة الدرس', 1380, 1040, INK);
  T(x, 0, 38, LESSON.teacher, 1380, 1090, GD, 'Marhey');
  T(x, 0, 28, 'مديرة المدرسة', 374, 1040, INK);
  T(x, 0, 38, LESSON.principal, 374, 1090, GD, 'Marhey');
  T(x, 0, 26, 'رقم الشهادة', W / 2, 1040, INK);
  T(x, 0, 34, serialText(serial), W / 2, 1086, G, 'Marhey');
  return c;
}
function pdfFrom(canvases, landscape) {
  var J = window.jspdf.jsPDF, d = new J({ orientation: landscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4', compress: true });
  var w = landscape ? 297 : 210, h = landscape ? 210 : 297;
  canvases.forEach(function (c, i) { if (i) d.addPage(); d.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, w, h); });
  return d;
}
function certPdf(name, serial) { return pdfFrom([drawCert(name, serial)], true); }

function drawSheetPages(list) {
  var W = 1240, H = 1754, per = 24, pages = [], total = Math.max(1, Math.ceil(list.length / per));
  for (var pg = 0; pg < total; pg++) {
    var p = mk(W, H), c = p[0], x = p[1];
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.strokeStyle = G; x.lineWidth = 8; x.strokeRect(30, 30, W - 60, H - 60);
    if (_logo) { var lw = 190, lh = lw * 112 / 220; x.drawImage(_logo, W / 2 - lw / 2, 60, lw, lh); }
    T(x, 0, 24, 'المملكة العربية السعودية', 1170, 84, INK, 'Naskh', 'right');
    T(x, 0, 24, 'وزارة التعليم', 1170, 116, INK, 'Naskh', 'right');
    T(x, 0, 24, LESSON.dept, 1170, 148, INK, 'Naskh', 'right');
    T(x, 0, 26, LESSON.school, 1170, 182, G, 'Naskh', 'right');
    T(x, 0, 62, 'كشف حضور الدرس التطبيقي', W / 2, 290, GD, 'Marhey');
    T(x, 0, 30, LESSON.subject + ' - ' + LESSON.grade + ' - ' + LESSON.title + ' - ' + LESSON.unit, W / 2, 352, INK);
    T(x, 0, 28, 'المعلمة: ' + LESSON.teacher + '    |    ' + LESSON.day + ' ' + LESSON.hijri + ' الموافق ' + LESSON.greg, W / 2, 398, INK);
    var X0 = 80, X1 = W - 80, top = 440, rh = 46;
    var cols = [X1, X1 - 90, X1 - 800, X1 - 970, X0]; /* م | الاسم | الوقت | التوقيع */
    x.fillStyle = G; x.fillRect(X0, top, X1 - X0, rh);
    T(x, 0, 26, 'م', (cols[0] + cols[1]) / 2, top + rh / 2, '#fff');
    T(x, 0, 26, 'اسم المعلمة', (cols[1] + cols[2]) / 2, top + rh / 2, '#fff');
    T(x, 0, 26, 'وقت التسجيل', (cols[2] + cols[3]) / 2, top + rh / 2, '#fff');
    T(x, 0, 26, 'رقم الشهادة', (cols[3] + cols[4]) / 2, top + rh / 2, '#fff');
    var rows = list.slice(pg * per, pg * per + per);
    for (var i = 0; i < per; i++) {
      var y = top + rh * (i + 1), r = rows[i];
      x.fillStyle = i % 2 ? '#F3F8F5' : '#fff'; x.fillRect(X0, y, X1 - X0, rh);
      x.strokeStyle = '#B8C9C0'; x.lineWidth = 1; x.strokeRect(X0, y, X1 - X0, rh);
      if (r) {
        T(x, 0, 24, ar(pg * per + i + 1), (cols[0] + cols[1]) / 2, y + rh / 2, INK);
        var s = r.name, px = 26; x.font = '700 ' + px + 'px Naskh';
        while (x.measureText(s).width > 680 && px > 16) { px -= 1; x.font = '700 ' + px + 'px Naskh'; }
        T(x, 0, px, s, cols[1] - 14, y + rh / 2, INK, 'Naskh', 'right');
        T(x, 0, 22, r.time, (cols[2] + cols[3]) / 2, y + rh / 2, INK);
        T(x, 0, 22, serialText(r.serial), (cols[3] + cols[4]) / 2, y + rh / 2, INK);
      }
    }
    T(x, 0, 24, 'إجمالي الحاضرات: ' + ar(list.length) + '    -    صفحة ' + ar(pg + 1) + ' من ' + ar(total), W / 2, H - 78, GD);
    pages.push(c);
  }
  return pages;
}
function sheetPdf(list) { return pdfFrom(drawSheetPages(list), false); }
