/* ======================================================================
   রিপোর্ট ফাইল ক্লাউড সিঙ্ক (Firestore-এ base64 টুকরো করে; Spark প্ল্যানে চলে)
   - ফাইল তৈরি হলে ক্লাউডে আপলোড; ডিলিট করলে লোকাল + ক্লাউড দুই জায়গা থেকেই মোছে
   - নতুন ডিভাইসে লগইন করলে ক্লাউড থেকে নেমে আসে; অন্য ডিভাইস/অ্যাডমিন মুছলে এখানেও মোছে
   - সীমা: প্রতি ইউজারে সর্বোচ্চ ১০টি ফাইল, লোকালে ৩০ দিন ও ক্লাউডে ৭ দিন পর অটো-মোছা, প্রতিটি সর্বোচ্চ ৩ MB
   - ৭ দিনের পুরনো ফাইল ক্লাউড থেকে সরে, লোকালে থাকে (অন্য ডিভাইসে লাগলে ডাটা মাইগ্রেশন)
   ====================================================================== */
(function () {
  'use strict';
  if (!window.FS) return;
  var FS = window.FS, add0 = FS.add, del0 = FS.del, clr0 = FS.clear;
  var DAY = 864e5, KEEP_DAYS = 30, CLOUD_DAYS = 7, MAX_FILES = 10, MAX_BYTES = 3 * 1048576, PART = 700000;
  var PK = 'fq_pending', SK = 'fq_seen';     // 'itqa' দিয়ে শুরু নয়, তাই এই দুটো কী নিজে সিঙ্ক হয় না
  function C() { return window.ITQA_CLOUD; }
  function ready() { var c = C(); return !!(c && c.ready); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function log(ev, d) { try { if (ready()) C().log(ev, d); } catch (e) {} }
  var Q = Promise.resolve();
  function enq(fn) { var p = Q.then(fn); Q = p.catch(function () {}); return p; }

  function fcol() { var c = C(); return c.M.fs.collection(c.fdb, 'users', c.uid, 'files'); }
  function pcol(id) { var c = C(); return c.M.fs.collection(c.fdb, 'users', c.uid, 'files', id, 'parts'); }
  function fdoc(id) { var c = C(); return c.M.fs.doc(c.fdb, 'users', c.uid, 'files', id); }
  function pdoc(id, i) { var c = C(); return c.M.fs.doc(c.fdb, 'users', c.uid, 'files', id, 'parts', String(i)); }
  function fid(name) { return C().enc(name).slice(0, 150); }

  function toB64(blob) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { var s = String(r.result); res(s.slice(s.indexOf(',') + 1)); };
      r.onerror = function () { rej(r.error); };
      r.readAsDataURL(blob);
    });
  }
  function fromB64(b64, type) {
    var bin = atob(b64), n = bin.length, u = new Uint8Array(n), i;
    for (i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return new Blob([u], { type: type || 'application/octet-stream' });
  }

  /* ---------- ক্লাউড অপারেশন ---------- */
  async function cdel(id) {                       // একটি ফাইলের মেটা + সব টুকরো একসাথে মোছা
    var c = C(), fs = c.M.fs, snap = await fs.getDocs(pcol(id)), b = fs.writeBatch(c.fdb);
    b.delete(fdoc(id)); snap.forEach(function (d) { b.delete(d.ref); });
    await b.commit();
  }
  async function cdelAll() {
    var snap = await C().M.fs.getDocs(fcol()), ids = [];
    snap.forEach(function (d) { ids.push(d.id); });
    for (var i = 0; i < ids.length; i++) await cdel(ids[i]);
  }
  async function upload(blob, name, type) {
    var c = C(), fs = c.M.fs, id = fid(name), b64 = await toB64(blob), parts = [], i;
    for (i = 0; i < b64.length; i += PART) parts.push(b64.slice(i, i + PART));
    var old = await fs.getDocs(pcol(id)), extra = [];
    old.forEach(function (d) { if (+d.id >= parts.length) extra.push(d.ref); });
    for (i = 0; i < parts.length; i += 4) {
      var b = fs.writeBatch(c.fdb);
      parts.slice(i, i + 4).forEach(function (v, j) { b.set(pdoc(id, i + j), { i: i + j, v: v }); });
      await b.commit();
    }
    var ts = Date.now(), b2 = fs.writeBatch(c.fdb);
    b2.set(fdoc(id), { name: name, type: type || '', size: blob.size || 0, ts: ts, n: parts.length });
    extra.forEach(function (r) { b2.delete(r); });
    await b2.commit();
    return ts;
  }
  async function download(R) {
    var snap = await C().M.fs.getDocs(pcol(R.id)), a = [], s = '', i;
    snap.forEach(function (d) { var x = d.data(); a[+x.i] = x.v; });
    for (i = 0; i < (R.n || a.length); i++) { if (typeof a[i] !== 'string') throw new Error('part missing'); s += a[i]; }
    return fromB64(s, R.type);
  }
  async function localTs(name) { var a = await FS.list(), i; for (i = 0; i < a.length; i++) if (a[i].name === name) return a[i].ts; return 0; }

  /* ---------- অপেক্ষমাণ মোছা (অফলাইনে মুছলে পরে ক্লাউড থেকেও যাবে) ---------- */
  function addPend(name) { var p = jget(PK, {}); p.names = p.names || []; if (name === true) p.all = true; else if (p.names.indexOf(name) < 0) p.names.push(name); jset(PK, p); }
  function donePend(name) { var p = jget(PK, {}); if (name === true) delete p.all; else p.names = (p.names || []).filter(function (x) { return x !== name; }); if (p.all || (p.names && p.names.length)) jset(PK, p); else localStorage.removeItem(PK); }

  /* ---------- সিঙ্ক ---------- */
  async function syncRun() {
    if (!ready()) return;
    var c = C(), fs = c.M.fs, pend = jget(PK, {}), seen = jget(SK, {}), now = Date.now(), i, n;
    if (pend.all) { await cdelAll(); donePend(true); }
    for (i = 0; i < (pend.names || []).length; i++) { await cdel(fid(pend.names[i])); donePend(pend.names[i]); }
    var snap = await fs.getDocs(fcol()), cloud = {};
    snap.forEach(function (d) { var x = d.data(); if (x && typeof x.name === 'string') cloud[x.name] = { id: d.id, name: x.name, type: x.type, size: x.size, ts: +x.ts || 0, n: x.n }; });
    var loc = {}; (await FS.list()).forEach(function (r) { loc[r.name] = r; });

    // রিটেনশন: ৩০ দিন পার বা ১০টির বেশি হলে পুরনোগুলো দুই জায়গা থেকেই মোছা
    var all = {}, k; for (k in loc) all[k] = 1; for (k in cloud) all[k] = 1;
    var list = Object.keys(all).map(function (nm) { return { n: nm, ts: (loc[nm] ? loc[nm].ts : cloud[nm].ts) || 0 }; }).sort(function (a, b) { return b.ts - a.ts; });
    for (i = 0; i < list.length; i++) {
      n = list[i].n;
      if (now - list[i].ts > KEEP_DAYS * DAY || i >= MAX_FILES) {
        if (cloud[n]) { await cdel(cloud[n].id); delete cloud[n]; }
        if (loc[n]) { await del0.call(FS, loc[n].id); delete loc[n]; }
        delete seen[n];
      }
    }

    var names = {}; for (k in loc) names[k] = 1; for (k in cloud) names[k] = 1;
    var keys = Object.keys(names);
    for (i = 0; i < keys.length; i++) {
      n = keys[i]; var L = loc[n], R = cloud[n], rec = seen[n], act = '';
      if (L && R) {
        var lc = !rec || L.ts !== rec.l, cc = !rec || R.ts !== rec.c;
        if (lc && !cc) act = 'up'; else if (cc && !lc) act = 'down'; else if (lc && cc) act = L.ts >= R.ts ? 'up' : 'down';
      } else if (L && !R) {
        if (rec && L.ts === rec.l) act = (now - L.ts > CLOUD_DAYS * DAY) ? '' : 'rm';   // ৭ দিনের পুরনো হলে মেয়াদ-শেষ ধরে লোকালে রাখা; নইলে অন্য ডিভাইস/অ্যাডমিন মুছেছে → এখানেও মুছবে
        else act = 'up';
      } else act = 'down';
      if (act === 'up' && L && now - (L.ts || 0) > CLOUD_DAYS * DAY) act = '';          // ৭ দিনের পুরনো ফাইল ক্লাউডে তোলা হয় না
      try {
        if (act === 'up') {
          if ((L.size || (L.blob && L.blob.size) || 0) > MAX_BYTES) continue;
          var ts = await upload(L.blob, n, L.type); seen[n] = { c: ts, l: L.ts };
        } else if (act === 'down') {
          var blob = await download(R); await add0.call(FS, blob, n, R.type, R.ts);
          seen[n] = { c: R.ts, l: await localTs(n) };
        } else if (act === 'rm') { await del0.call(FS, L.id); delete seen[n]; }
      } catch (e) {}
    }
    // ক্লাউডে ৭ দিনের বেশি পুরনো ফাইল মোছা (ওপরে নতুন ডিভাইস আগে নামিয়ে নিয়েছে; লোকাল ফাইল অক্ষুণ্ণ)
    for (k in cloud) { if (now - (cloud[k].ts || 0) > CLOUD_DAYS * DAY) { try { await cdel(cloud[k].id); } catch (e) {} } }
    jset(SK, seen);
  }

  /* ---------- FS-এ হুক ---------- */
  FS.add = function (blob, name, type) {
    var p = add0.apply(this, arguments); name = String(name || 'file');
    if (!FS._mute && blob && (blob.size || 0) <= MAX_BYTES) {
      Promise.resolve(p).then(function () {
        if (!ready()) return;
        return enq(async function () {
          var ts = await upload(blob, name, type || blob.type || ''), seen = jget(SK, {});
          seen[name] = { c: ts, l: await localTs(name) }; jset(SK, seen);
          log('file_upload', name + ' (' + Math.round((blob.size || 0) / 1024) + ' KB)');
        });
      }).catch(function () {});
    }
    return p;
  };
  FS.del = function (id) {
    var self = this;
    return FS.list().then(function (a) { var r = a.filter(function (x) { return x.id === id; })[0]; return r && r.name; }, function () { return null; })
      .then(function (nm) {
        return del0.call(self, id).then(function (res) {
          if (nm) {
            var seen = jget(SK, {}); delete seen[nm]; jset(SK, seen);
            addPend(nm); log('file_delete', nm);
            if (ready()) enq(function () { return cdel(fid(nm)); }).then(function () { donePend(nm); }, function () {});
          }
          return res;
        });
      });
  };
  FS.clear = function () {
    var self = this;
    return FS.count().then(function (n) { return n || 0; }, function () { return 0; }).then(function (cnt) {
      return clr0.call(self).then(function (res) {
        jset(SK, {}); addPend(true); log('file_clear', cnt + ' ফাইল');
        if (ready()) enq(cdelAll).then(function () { donePend(true); }, function () {});
        return res;
      });
    });
  };

  /* ---------- লাইভ লিসেনার: অন্য ডিভাইস/অ্যাডমিনের পরিবর্তন সাথে সাথে ---------- */
  var unsub = null, deb = null;
  function watch() {
    if (unsub) { try { unsub(); } catch (e) {} unsub = null; }
    if (!ready()) return;
    var first = true;
    unsub = C().M.fs.onSnapshot(fcol(), function () {
      if (first) { first = false; return; }
      clearTimeout(deb); deb = setTimeout(function () { enq(syncRun).catch(function () {}); }, 1500);
    }, function () {});
  }
  window.addEventListener('itqa-auth', function () { watch(); if (ready()) enq(syncRun).catch(function () {}); });
  window.addEventListener('online', function () { enq(syncRun).catch(function () {}); });
  window.FSsync = {
    run: function () { return enq(syncRun); },
    wipeLocal: async function () { var n = 0; try { n = await FS.count(); } catch (e) {} await clr0.call(FS); jset(SK, {}); localStorage.removeItem(PK); return n; }
  };
})();
