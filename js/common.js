/* ============================================================
   Fungsi bersama untuk halaman utama dan halaman baca:
   - membaca isi artikel (blok paragraf & gambar)
   - format tanggal, waktu baca, cuplikan
   - footer dengan ikon TikTok & WhatsApp
   ============================================================ */
(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';

  function safeUrl(u) {
    try {
      var x = new URL(String(u || '').trim());
      return (x.protocol === 'http:' || x.protocol === 'https:') ? x.href : null;
    } catch (e) { return null; }
  }

  // Isi artikel: JSON berisi blok [{type:'text'|'image', ...}].
  // Postingan lama (teks biasa) dibaca sebagai paragraf dipisah baris kosong.
  function parseBlocks(content) {
    var t = String(content || '').trim();
    if (!t) return [];
    if (t.charAt(0) === '[') {
      try {
        var arr = JSON.parse(t);
        if (Array.isArray(arr)) {
          return arr.filter(function (b) {
            if (!b || typeof b !== 'object') return false;
            if (b.type === 'image') return !!safeUrl(b.url);
            if (b.type === 'text') return !!String(b.text || '').trim();
            if (b.type === 'download') return true;
            return false;
          });
        }
      } catch (e) { /* bukan JSON, lanjut sebagai teks biasa */ }
    }
    return t.split(/\n\s*\n/).map(function (s) { return s.trim(); }).filter(Boolean)
      .map(function (s) { return { type: 'text', text: s }; });
  }

  function plainText(blocks) {
    return blocks.filter(function (b) { return b.type === 'text'; })
      .map(function (b) { return b.text; }).join(' ');
  }

  // Waktu baca dihitung otomatis: ±200 kata per menit
  function readMinutes(text) {
    var words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
    return words ? Math.max(1, Math.ceil(words / 200)) : 0;
  }

  function excerptOf(text) {
    var t = String(text || '').replace(/\s+/g, ' ').trim();
    if (t.length <= 140) return t;
    return t.slice(0, 140).replace(/\s+\S*$/, '') + '…';
  }

  function dateId(s) {
    var d = new Date(s);
    return isNaN(d) ? '' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  /* ---- Footer ---- */
  function isSet(v) { return !!v && String(v).indexOf('ISI_') === -1; }

  // Ikon donasi (hati), lainnya pakai ikon bawaan
  function socialIcon(kind) {
    if (kind !== 'donasi') return socialIconBase(kind);
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z');
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '2');
    p.setAttribute('stroke-linejoin', 'round');
    s.appendChild(p);
    return s;
  }
  function socialIconBase(kind) {
    var s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('fill', 'currentColor');
    p.setAttribute('d', kind === 'tiktok'
      ? 'M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z'
      : 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z');
    s.appendChild(p);
    return s;
  }

  function buildFooter(links) {
    var CFG = window.APP_CONFIG || {};
    var L = links || { tiktok: CFG.TIKTOK_URL, wa: CFG.WHATSAPP_URL };
    var foot = document.getElementById('footer');
    if (!foot) return;
    var C = window.APP_CONFIG || {};
    foot.textContent = '';

    // Dua kolom: Follow us (TikTok) dan Contact us (WhatsApp)
    var cols = document.createElement('div');
    cols.className = 'foot-cols';
    [
      ['tiktok', 'Follow us', 'TikTok', L.tiktok],
      ['whatsapp', 'Contact us', 'WhatsApp', L.wa],
      ['donasi', 'Dukung kami', 'Donasi', L.donasi]
    ].forEach(function (s) {
      var url = safeUrl(s[3]);
      if (!url || !isSet(s[3])) return;
      var col = document.createElement('div');
      col.className = 'foot-col';
      var label = document.createElement('p');
      label.className = 'foot-label';
      label.textContent = s[1];
      col.appendChild(label);
      var a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'social-btn';
      a.setAttribute('aria-label', s[2]);
      a.appendChild(socialIcon(s[0]));
      col.appendChild(a);
      cols.appendChild(col);
    });
    if (cols.children.length) foot.appendChild(cols);

    // Link halaman: About, Contact, Privacy Policy
    var nav = document.createElement('nav');
    nav.className = 'foot-nav';
    [['about.html', 'About'], ['contact.html', 'Contact'], ['privacy.html', 'Privacy Policy']].forEach(function (l) {
      var a = document.createElement('a');
      a.href = l[0];
      a.textContent = l[1];
      nav.appendChild(a);
    });
    foot.appendChild(nav);

    var copy = document.createElement('p');
    copy.className = 'footer-copy';
    copy.textContent = '© 2026 KOTOKO Audio Sound System';
    foot.appendChild(copy);
  }

  // Teks sambutan (halaman depan): daftar paragraf dengan rata & gaya.
  // Format baru: JSON [{text, align, b, i}]. Teks biasa tetap dibaca per baris.
  var ALIGNS = ['left', 'center', 'right', 'justify'];
  function parseWelcome(raw) {
    var t = String(raw || '').trim();
    if (!t) return [];
    if (t.charAt(0) === '[') {
      try {
        var arr = JSON.parse(t);
        if (Array.isArray(arr)) {
          return arr.filter(function (p) { return p && String(p.text || '').trim(); }).map(function (p) {
            return {
              text: String(p.text).trim(),
              align: ALIGNS.indexOf(p.align) >= 0 ? p.align : 'left',
              b: !!p.b,
              i: !!p.i
            };
          });
        }
      } catch (e) { /* bukan JSON, lanjut sebagai teks biasa */ }
    }
    return t.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean)
      .map(function (s) { return { text: s, align: 'left', b: false, i: false }; });
  }

  /* ---- Teks kaya (kata sambutan): hanya tag aman yang dipertahankan ---- */
  var FONT_EM = { '1': '0.7em', '2': '0.85em', '3': '1em', '4': '1.15em', '5': '1.35em', '6': '1.6em', '7': '1.9em' };
  var ALIGN_OK = { left: 1, center: 1, right: 1, justify: 1 };
  var TAG_MAP = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', BR: 'br', DIV: 'div', P: 'p', SPAN: 'span', FONT: 'span' };
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function cleanRich(html) {
    var src = document.createElement('div');
    src.innerHTML = String(html || '');
    var out = document.createElement('div');
    (function walk(from, to) {
      Array.prototype.forEach.call(from.childNodes, function (n) {
        if (n.nodeType === 3) { to.appendChild(document.createTextNode(n.nodeValue)); return; }
        if (n.nodeType !== 1) return;
        var name = TAG_MAP[n.tagName];
        if (!name) { walk(n, to); return; }   // tag lain dibuang, isinya tetap
        var node = document.createElement(name);
        if (name === 'div' || name === 'p' || name === 'span') {
          var align = (n.style && n.style.textAlign) || '';
          if (ALIGN_OK[align]) node.style.textAlign = align;
          var size = '';
          if (n.tagName === 'FONT') size = FONT_EM[n.getAttribute('size')] || '';
          else if (n.style && /^\d+(\.\d+)?(em|px)$/.test(n.style.fontSize || '')) size = n.style.fontSize;
          if (size) node.style.fontSize = size;
        }
        walk(n, node);
        to.appendChild(node);
      });
    })(src, out);
    return out.innerHTML;
  }
  // Data sambutan lama (JSON paragraf atau teks biasa) diubah jadi HTML
  function welcomeHtml(raw) {
    var t = String(raw || '').trim();
    if (!t) return '';
    if (t.charAt(0) === '<') return t;
    if (t.charAt(0) === '[') {
      return parseWelcome(t).map(function (p) {
        var inner = esc(p.text);
        if (p.i) inner = '<i>' + inner + '</i>';
        if (p.b) inner = '<b>' + inner + '</b>';
        return '<div style="text-align:' + p.align + '">' + inner + '</div>';
      }).join('');
    }
    return t.split(/\n+/).map(function (s) { return '<div>' + esc(s.trim()) + '</div>'; }).join('');
  }

  // Link footer & halaman Contact: dari config.js dulu, lalu diganti dari database (diatur di admin)
  function applyLinks(L) {
    buildFooter(L);
    document.querySelectorAll('[data-link]').forEach(function (a) {
      var kind = a.getAttribute('data-link');
      var raw = kind === 'wa' ? L.wa : (kind === 'tiktok' ? L.tiktok : L.donasi);
      var url = isSet(raw) ? safeUrl(raw) : null;
      var holder = a.closest('p') || a;
      holder.hidden = !url;
      if (!url) return;
      a.href = url;
      var m = kind === 'wa' ? /wa\.me\/(\d+)/.exec(url) : (kind === 'tiktok' ? /@([^/?#]+)/.exec(url) : null);
      if (m) a.textContent = kind === 'wa' ? '0' + m[1].replace(/^62/, '') : '@' + m[1];
    });
  }

  function initFooter() {
    var C = window.APP_CONFIG || {};
    applyLinks({ tiktok: C.TIKTOK_URL, wa: C.WHATSAPP_URL, donasi: C.DONASI_URL });
    if (!C.SUPABASE_URL || !C.SUPABASE_KEY || String(C.SUPABASE_URL).indexOf('ISI_') !== -1) return;
    var base = String(C.SUPABASE_URL).replace(/\/+$/, '');
    var h = { apikey: C.SUPABASE_KEY };
    if (/^eyJ/.test(C.SUPABASE_KEY)) h.Authorization = 'Bearer ' + C.SUPABASE_KEY;
    fetch(base + '/rest/v1/site_settings?select=key,value&key=in.(tiktok_url,whatsapp_url,donasi_url)', { headers: h })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var m = {};
        (Array.isArray(rows) ? rows : []).forEach(function (r) { m[r.key] = r.value || ''; });
        applyLinks({
          tiktok: 'tiktok_url' in m ? m.tiktok_url : C.TIKTOK_URL,
          wa: 'whatsapp_url' in m ? m.whatsapp_url : C.WHATSAPP_URL,
          donasi: 'donasi_url' in m ? m.donasi_url : C.DONASI_URL
        });
      }).catch(function () { /* tetap pakai link dari config.js */ });
  }

  window.NP = {
    safeUrl: safeUrl,
    parseBlocks: parseBlocks,
    parseWelcome: parseWelcome,
    welcomeHtml: welcomeHtml,
    cleanRich: cleanRich,
    plainText: plainText,
    readMinutes: readMinutes,
    excerptOf: excerptOf,
    dateId: dateId
  };

  initFooter();
})();
