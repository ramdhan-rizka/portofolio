(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches

  // Ubin: klik memutar satu ubin, lalu ubin di sekitarnya ikut berputar bergelombang
  const putar = (u, n = 1) => u.style.setProperty('--p', (u._p = (u._p || 0) + n))
  $$('.hero,.kontak').forEach(w => {
    const us = $$('.u', w)
    w.addEventListener('click', ev => {
      const u = ev.target.closest('.u'); if (!u) return
      const a = u.getBoundingClientRect()
      us.forEach(v => { const b = v.getBoundingClientRect(), d = Math.hypot(a.x - b.x, a.y - b.y) / a.width; if (d < 4.5) setTimeout(putar, d * 110, v, d < .5 ? 2 : 1) })
    })
    us.forEach(u => u.addEventListener('pointerenter', ev => ev.pointerType === 'mouse' && putar(u)))
    if (tenang) return
    let tampak = false; new IntersectionObserver(([x]) => tampak = x.isIntersecting).observe(w)
    setInterval(() => tampak && !document.hidden && putar(us[Math.random() * us.length | 0]), 900)
  })

  // Nama: ketebalan huruf mengikuti jarak kursor
  // Hurufnya dipecah di sini, bukan di HTML, supaya mesin pencari membaca nama sebagai kata utuh
  const h1 = $('.hero h1'); h1.setAttribute('aria-label', h1.textContent)
  $$('.baris', h1).forEach(b => { b.ariaHidden = 'true'; b.replaceChildren(...[...b.textContent].map(c => Object.assign(document.createElement('span'), { className: 'h', textContent: c }))) })
  const hs = $$('.h', h1)
  if (!tenang) {
    hs.forEach((h, i) => h.animate([{ fontWeight: 100 }, { fontWeight: 900 }, { fontWeight: 800 }], { duration: 1100, delay: 250 + i * 45, easing: 'ease-out', fill: 'backwards' }))
    const papan = $('.hero .papan'); let pos = null
    papan.addEventListener('pointermove', ev => {
      if (pos) { pos = [ev.clientX, ev.clientY]; return } pos = [ev.clientX, ev.clientY]
      requestAnimationFrame(() => { const [x, y] = pos, r = hs.map(h => h.getBoundingClientRect()), R = papan.clientWidth * .3
        hs.forEach((h, i) => { const b = r[i], d = Math.hypot(x - b.x - b.width / 2, y - b.y - b.height / 2); h.style.setProperty('--w', Math.round(d < R ? 150 + 650 * d / R : 800)) }); pos = null })
    })
    papan.addEventListener('pointerleave', () => hs.forEach(h => h.style.removeProperty('--w')))
  }

  // Panel font: goresan merakit diri saat panel masuk layar, klik menjalankan adegannya
  const io = new IntersectionObserver(es => es.forEach(x => x.target.classList.toggle('masuk', x.isIntersecting)), { threshold: .35 })
  $$('.panel').forEach(p => {
    io.observe(p); const b = $('.main', p), sekali = ['donelo', 'kyonira'].includes(p.dataset.k); let j
    const main = () => {
      if (sekali) { p.classList.remove('nyala'); void p.offsetWidth; p.classList.add('nyala'); clearTimeout(j); j = setTimeout(() => p.classList.remove('nyala'), 2300) }
      else b.setAttribute('aria-pressed', p.classList.toggle('nyala'))
    }
    if (sekali) b.removeAttribute('aria-pressed')
    b.addEventListener('click', main); $('.wadah', p).addEventListener('click', main)
  })

  // Efek yang mengikuti posisi scroll
  const judul = tenang ? [] : $$('.muncul,.tumbuh'), pita = $('.pita'), rol = $$('.roll'), pu = $$('.u', pita)
  let antre = false
  const gulir = () => {
    antre = false; const H = innerHeight
    for (const el of judul) { const y = el.getBoundingClientRect().top; if (y > H * 1.2 || y < -H) continue; const t = Math.min(1, Math.max(0, (H - y) / (H * .55))); el.style.setProperty('--w', Math.round(100 + 750 * t)) }
    if (tenang) return
    for (const el of rol) { const b = el.getBoundingClientRect(); if (b.top < H * 1.2 && b.bottom > -H) el.style.setProperty('--t', Math.min(1, Math.max(.04, (H * .92 - b.top) / Math.min(b.height, H * .8))).toFixed(3)) }
    const a = pita.getBoundingClientRect(); if (a.top < H && a.bottom > 0) { const s = (H - a.top) * .35; pu.forEach((u, i) => u.style.setProperty('--s', (i % 2 ? -s : s).toFixed(1))) }
  }
  addEventListener('scroll', () => { if (!antre) { antre = true; requestAnimationFrame(gulir) } }, { passive: true }); addEventListener('resize', gulir); gulir()

  // Tumpukan slide Himiko Lab
  const t = $('.tumpuk'), k = $$('.kartu-h', t), hit = $('.himiko .hitung'); let kini = 0, mulai = null, dx = 0
  const susun = () => { k.forEach((c, i) => { const d = (i - kini + k.length) % k.length; c.style.zIndex = k.length - d; c.style.transform = `translate(${d * 5}%,${d * -1.5}%) rotate(${d * 3.5}deg) scale(${1 - d * .03})`; c.setAttribute('aria-hidden', d > 0) }); hit.textContent = `${hit.dataset.slide} ${kini + 1} / ${k.length}` }
  const geser = (a, arah = -1) => {
    const c = k[kini]; if (a > 0) { if (!tenang) c.animate([{ transform: c.style.transform }, { transform: `translate(${arah * 115}%,0) rotate(${arah * 14}deg)`, zIndex: 9 }, { transform: 'translate(25%,-7%) rotate(17deg) scale(.85)', zIndex: 0 }], { duration: 650, easing: 'cubic-bezier(.3,.7,.3,1)' }) }
    kini = (kini + a + k.length) % k.length; susun()
  }
  $$('.himiko .kendali button').forEach(b => b.addEventListener('click', () => geser(+b.dataset.arah)))
  t.addEventListener('pointerdown', ev => { mulai = ev.clientX; dx = 0; t.setPointerCapture(ev.pointerId); k[kini].classList.add('tarik') })
  t.addEventListener('pointermove', ev => { if (mulai === null) return; dx = ev.clientX - mulai; k[kini].style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)` })
  const lepas = batal => { if (mulai === null) return; mulai = null; k[kini].classList.remove('tarik'); !batal && (Math.abs(dx) > 60 || Math.abs(dx) < 5) ? geser(1, dx > 5 ? 1 : -1) : susun() }
  t.addEventListener('pointerup', () => lepas(false)); t.addEventListener('pointercancel', () => lepas(true)); susun()

  // Katalog Lapila: klik sisi kanan untuk maju, sisi kiri untuk mundur
  const buku = $('.buku'), lb = $$('.lembar', buku), hb = $('.meja .hitung'); let n = 0
  const balik = a => {
    const m = Math.min(lb.length, Math.max(0, n + a)), gerak = a > 0 ? lb[m - 1] : lb[m]; if (m !== n && gerak) gerak.style.zIndex = 99
    n = m; buku.style.setProperty('--geser', n === 0 ? '-25%' : n === lb.length ? '25%' : '0%'); hb.textContent = `${hb.dataset.slide} ${n + 1} / ${lb.length + 1}`
    lb.forEach((l, i) => l.classList.toggle('lewat', i < n))
    setTimeout(() => lb.forEach((l, i) => l.style.zIndex = i < n ? i + 1 : lb.length * 2 - i), tenang ? 0 : 480)
  }
  balik(0); lb.forEach((l, i) => l.style.zIndex = lb.length * 2 - i)
  $$('.meja .kendali button').forEach(b => b.addEventListener('click', () => balik(+b.dataset.arah)))
  buku.addEventListener('click', ev => { const b = buku.getBoundingClientRect(); balik(ev.clientX > b.left + b.width / 2 ? 1 : -1) })
  if (!tenang) { const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { o.disconnect(); setTimeout(() => n || balik(1), 500) } }, { threshold: .6 }); o.observe(buku) }

  // Morvyn: pilih layar dari daftar, atau ketuk menu yang tampil di dalam ponselnya
  const muka = $('.muka'), mi = $$('img', muka), butir = $$('.butir'), ln = $('.lain', muka); let kn = 'beranda'
  const pilih = k => butir.forEach(x => { const a = x.dataset.k === k; x.classList.toggle('aktif', a); $('button', x).setAttribute('aria-expanded', a) })
  const menu = ya => { ln.classList.toggle('buka-lain', ya); pilih(ya ? 'lainnya' : kn) }
  const buka = k => { kn = muka.dataset.kini = k; mi.forEach(x => { const a = x.dataset.k === k; x.classList.toggle('aktif', a); x.setAttribute('aria-hidden', !a) }); menu(false) }
  butir.forEach(x => $('button', x).addEventListener('click', () => { x.dataset.k === 'lainnya' ? (buka('beranda'), menu(true)) : buka(x.dataset.k); if (muka.getBoundingClientRect().bottom < 160) muka.parentElement.scrollIntoView({ block: 'center' }) })); buka(kn)
  $$('button', ln).forEach(x => x.addEventListener('click', ev => { ev.stopPropagation(); buka(x.dataset.k) }))
  muka.addEventListener('click', ev => {
    if (ln.classList.contains('buka-lain')) return menu(false)
    const b = muka.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width, y = (ev.clientY - b.top) / b.height
    if (kn === 'catatan-editor') { if (y < .13 && x < .2) buka('catatan-daftar'); return }
    if (y > .855 && y < .985) { const n = Math.min(4, Math.max(0, (x - .05) / .18 | 0)); n === 4 ? menu(true) : buka(['catatan-daftar', 'keuangan', 'beranda', 'agenda'][n]) }
    else if (kn === 'catatan-daftar' && y > .29 && y < .5 && x < .5) buka('catatan-editor')
  })
  const rak = $('.rak'), sk = $('.saklar', rak); sk.addEventListener('click', () => sk.setAttribute('aria-checked', rak.classList.toggle('gelap')))

  // Voucher dan kartu nama dua sisi
  $$('.flip').forEach(f => f.addEventListener('click', () => f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') !== 'true')))

  // Carousel Nusa: tombol, geser jari, atau tarik dengan mouse
  const st = $('.strip'), si = $$('img', st), hs2 = $('.nusa .hitung'); let tx = null, sl = 0
  const langkah = () => si[1].offsetLeft - si[0].offsetLeft, ke = () => st.scrollLeft >= st.scrollWidth - st.clientWidth - 4 ? si.length - 1 : Math.min(si.length - 1, Math.round(st.scrollLeft / langkah()))
  const tulis = () => hs2.textContent = `${hs2.dataset.slide} ${ke() + 1} / ${si.length}`; st.addEventListener('scroll', tulis, { passive: true }); tulis()
  $$('.nusa .kendali button').forEach(b => b.addEventListener('click', () => st.scrollBy({ left: b.dataset.arah * langkah(), behavior: tenang ? 'auto' : 'smooth' })))
  st.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') return; tx = ev.clientX; sl = st.scrollLeft; st.setPointerCapture(ev.pointerId); st.classList.add('tarik') })
  st.addEventListener('pointermove', ev => { if (tx !== null) st.scrollLeft = sl - (ev.clientX - tx) * 1.2 })
  for (const x of ['pointerup', 'pointercancel']) st.addEventListener(x, () => { tx = null; st.classList.remove('tarik') })

  // Video: hanya berjalan saat terlihat, klik untuk menjeda
  $$('.vid').forEach(b => {
    const v = $('video', b); let jeda = tenang
    const main = ya => ya ? v.play().catch(() => {}) : v.pause()
    for (const x of ['play', 'pause']) v.addEventListener(x, () => b.setAttribute('aria-pressed', !v.paused))
    b.addEventListener('click', () => { jeda = !v.paused; main(v.paused) })
    new IntersectionObserver(([x]) => main(x.isIntersecting && !jeda), { threshold: .5 }).observe(b)
  })

  // Foto melebar saat disentuh, difokus, atau diklik
  const fs = $$('.lipat button'), aktif = f => fs.forEach(x => x.classList.toggle('aktif', x === f))
  fs.forEach(f => { f.addEventListener('pointerenter', ev => ev.pointerType === 'mouse' && aktif(f)); f.addEventListener('focus', () => aktif(f)); f.addEventListener('click', () => aktif(f)) })

  // Perbesar karya
  const dlg = $('.kotak'), gi = $('img', dlg)
  $$('.buka').forEach(b => b.addEventListener('click', () => { const i = $('img', b); gi.src = i.src; gi.alt = i.alt; $('p', dlg).textContent = i.alt; dlg.showModal() }))
  dlg.addEventListener('click', ev => ev.target !== gi && dlg.close())

  const s = $('.salin'), teks = s.textContent
  s.addEventListener('click', async () => { try { await navigator.clipboard.writeText(s.dataset.alamat); s.textContent = s.dataset.ok; setTimeout(() => s.textContent = teks, 1800) } catch { getSelection().selectAllChildren($('.surel')) } })
})()
