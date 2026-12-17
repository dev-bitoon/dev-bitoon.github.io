'use strict'
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const live = $('#live')
const say = (t) => { live.textContent = ''; setTimeout(() => { live.textContent = t }, 30) }

/* ================= crate (kept in this browser only) ================= */
const KEY = 'spindle-crate'
const crate = {
  get() { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } },
  set(ids) { try { localStorage.setItem(KEY, JSON.stringify(ids)) } catch {} paint() },
  has(id) { return this.get().includes(id) },
  toggle(id) { const ids = this.get(); const i = ids.indexOf(id); if (i < 0) ids.push(id); else ids.splice(i, 1); this.set(ids); return i < 0 },
}
function paint() {
  const n = crate.get().length
  for (const c of $$('[data-crate-count]')) { if (c.textContent !== String(n)) { c.textContent = n; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump') } }
  for (const b of $$('[data-add]')) {
    const on = crate.has(b.dataset.add), lbl = $('.lbl', b)
    b.setAttribute('aria-pressed', String(on))
    if (!b.dataset.label) b.dataset.label = lbl.textContent
    lbl.textContent = on ? 'In crate ✓' : b.dataset.label
  }
}
for (const b of $$('[data-add]')) b.addEventListener('click', () => {
  const added = crate.toggle(b.dataset.add)
  say(added ? 'Added to your crate' : 'Removed from your crate')
})
paint()
addEventListener('storage', paint)

/* ================= hero wheel: spins slowly, drag to spin it yourself ================= */
const wheel = $('[data-wheel]')
if (wheel) {
  const rot = $('.wheel-rot', wheel)
  let angle = -8, vel = still ? 0 : 0.05, drag = null, onScreen = true, raf = 0
  const base = still ? 0 : 0.05
  const at = (e) => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI }
  const draw = () => { rot.style.transform = `rotate(${angle}deg)` }
  const tick = () => {
    raf = 0
    if (!drag) { vel += (base - vel) * 0.02; angle += vel }
    draw()
    if (onScreen && !document.hidden && (drag || Math.abs(vel) > 0.0005)) raf = requestAnimationFrame(tick)
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(tick) }
  wheel.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return // let phones scroll the page
    drag = { last: at(e), t: performance.now() }; wheel.setPointerCapture(e.pointerId); wheel.classList.add('dragging'); go()
  })
  wheel.addEventListener('pointermove', (e) => {
    if (!drag) return
    let d = at(e) - drag.last; if (d > 180) d -= 360; if (d < -180) d += 360
    const now = performance.now(); angle += d; vel = d / Math.max(16, now - drag.t) * 16
    drag.last = at(e); drag.t = now
  })
  const end = () => { drag = null; wheel.classList.remove('dragging'); if (still) vel = 0; go() }
  wheel.addEventListener('pointerup', end); wheel.addEventListener('pointercancel', end)
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) go() }).observe(wheel)
  document.addEventListener('visibilitychange', go)
  draw(); go()
}

/* ================= genre list: a cover peeks out by the pointer ================= */
const genres = $('[data-genres]')
if (genres && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const sec = genres.closest('section'), peek = $('[data-peek-img]', sec)
  for (const a of $$('a', genres)) a.addEventListener('pointerenter', () => { peek.src = a.dataset.peek; peek.classList.add('on') })
  genres.addEventListener('pointerleave', () => peek.classList.remove('on'))
  genres.addEventListener('pointermove', (e) => {
    const r = sec.getBoundingClientRect()
    peek.style.translate = `${Math.min(e.clientX - r.left + 40, r.width - 220)}px ${e.clientY - r.top - 100}px`
  })
}

/* ================= shop: genre, condition, price, search and sort ================= */
const rack = $('[data-rack]')
if (rack) {
  const cards = $$('.rcard', rack), q = $('#q'), max = $('[data-max]'), sort = $('[data-sort]')
  const st = { genre: new URLSearchParams(location.search).get('genre') || 'all', cond: 'all' }
  if (!$(`.chip[data-genre="${CSS.escape(st.genre)}"]`)) st.genre = 'all'
  const press = (sel, attr, v) => { for (const b of $$(sel)) b.setAttribute('aria-pressed', String(b.dataset[attr] === v)) }
  const apply = () => {
    const term = q.value.trim().toLowerCase(), cap = +max.value
    $('[data-max-out]').textContent = `$${cap}`
    let n = 0
    for (const c of cards) {
      const ok = (st.genre === 'all' || c.dataset.genre === st.genre) && (st.cond === 'all' || c.dataset.cond === st.cond) &&
        +c.dataset.price <= cap && (!term || c.textContent.toLowerCase().includes(term))
      c.hidden = !ok; if (ok) n++
    }
    const how = sort.value
    const key = { order: (c) => +c.dataset.order, low: (c) => +c.dataset.price, high: (c) => -c.dataset.price, artist: (c) => c.dataset.artist }[how]
    cards.slice().sort((a, b) => { const x = key(a), y = key(b); return typeof x === 'string' ? x.localeCompare(y) : x - y }).forEach((c) => rack.append(c))
    $('[data-count]').textContent = n === 1 ? 'Showing 1 record' : `Showing ${n} records`
    $('[data-empty]').hidden = n > 0
    press('.chip', 'genre', st.genre); press('.seg button', 'cond', st.cond)
  }
  for (const b of $$('.chip')) b.addEventListener('click', () => { st.genre = b.dataset.genre; apply() })
  for (const b of $$('.seg button')) b.addEventListener('click', () => { st.cond = b.dataset.cond; apply() })
  q.addEventListener('input', apply); max.addEventListener('input', apply); sort.addEventListener('change', apply)
  $('[data-reset]').addEventListener('click', () => { st.genre = 'all'; st.cond = 'all'; q.value = ''; max.value = 50; sort.value = 'order'; apply(); q.focus() })
  apply()
}

/* ================= preview player: a short piece made with Web Audio ================= */
const AC = window.AudioContext || window.webkitAudioContext
let ctx = null, noiseBuf = null, current = null
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const hz = (m) => 440 * 2 ** ((m - 69) / 12)
const STYLE = {
  electronic: { scale: [0, 2, 3, 5, 7, 8, 10], drums: 'four', bass: 'off', keys: 'stab', swing: 0 },
  ambient: { scale: [0, 2, 4, 7, 9, 11, 14], drums: 'none', bass: 'drone', keys: 'pad', swing: 0 },
  jazz: { scale: [0, 2, 3, 5, 7, 9, 10], drums: 'ride', bass: 'walk', keys: 'rhodes', swing: 0.22 },
  soul: { scale: [0, 2, 3, 5, 7, 9, 10], drums: 'back', bass: 'funk', keys: 'organ', swing: 0.1 },
  hiphop: { scale: [0, 2, 3, 5, 7, 8, 10], drums: 'boom', bass: 'sub', keys: 'rhodes', swing: 0.16 },
  indie: { scale: [0, 2, 4, 5, 7, 9, 11], drums: 'back', bass: 'eighth', keys: 'jangle', swing: 0 },
  folk: { scale: [0, 2, 4, 5, 7, 9, 11], drums: 'shaker', bass: 'root', keys: 'pick', swing: 0.05 },
}

function engine(seed, genre, bpm) {
  ctx ||= new AC()
  if (ctx.state === 'suspended') ctx.resume()
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  const S = STYLE[genre] || STYLE.electronic, R = rng(seed)
  const out = ctx.createGain(); out.gain.value = 0
  const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 6200; tone.Q.value = 0.4
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4
  out.connect(tone).connect(comp).connect(ctx.destination)
  const t0 = ctx.currentTime + 0.05
  out.gain.setValueAtTime(0, t0); out.gain.linearRampToValueAtTime(1.5, t0 + 0.4)
  // tape-like wobble for everything tonal
  const lfo = ctx.createOscillator(), wow = ctx.createGain(); lfo.frequency.value = 0.55; wow.gain.value = 6; lfo.connect(wow); lfo.start(t0)
  // vinyl crackle: soft hiss plus random pops
  const pops = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), pd = pops.getChannelData(0)
  for (let i = 0; i < pd.length; i++) { pd[i] = (Math.random() * 2 - 1) * 0.012; if (Math.random() < 0.00035) { const a = (Math.random() * 2 - 1) * 0.7; for (let k = 0; k < 40 && i + k < pd.length; k++) pd[i + k] += a * Math.exp(-k / 6) } }
  const crackle = ctx.createBufferSource(); crackle.buffer = pops; crackle.loop = true
  const cf = ctx.createBiquadFilter(); cf.type = 'highpass'; cf.frequency.value = 900
  const cg = ctx.createGain(); cg.gain.value = genre === 'hiphop' ? 0.9 : 0.55
  crackle.connect(cf).connect(cg).connect(out); crackle.start(t0)

  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d) }
  const osc = (type, f, t, dur, peak, a = 0.005, cut = 0, detune = 0) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; o.detune.value = detune; wow.connect(o.detune)
    let n = o
    if (cut) { const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = cut; o.connect(f2); n = f2 }
    n.connect(g).connect(out); env(g, t, a, peak, dur); o.start(t); o.stop(t + a + dur + 0.05)
  }
  const noise = (t, dur, peak, type, f, q = 0.7) => {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain()
    s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q
    s.connect(fl).connect(g).connect(out); env(g, t, 0.002, peak, dur); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05)
  }
  const kick = (t, v = 1) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.13); o.connect(g).connect(out); env(g, t, 0.003, 0.9 * v, 0.32); o.start(t); o.stop(t + 0.4) }
  const snare = (t, v = 1) => { noise(t, 0.17, 0.42 * v, 'bandpass', 1900); osc('triangle', 185, t, 0.09, 0.22 * v) }
  const hat = (t, v = 1, open = false) => noise(t, open ? 0.22 : 0.035, 0.13 * v, 'highpass', 7500)

  const root = 43 + Math.floor(R() * 8)
  const progs = [[0, 5, 3, 4], [0, 3, 5, 4], [0, 4, 5, 3], [0, 6, 5, 4], [0, 2, 3, 4]]
  const prog = progs[Math.floor(R() * progs.length)]
  const note = (deg, oct = 0) => { const sc = S.scale, n = sc.length; const o = Math.floor(deg / n); return root + sc[((deg % n) + n) % n] + 12 * (o + oct) }
  const chord = (d, seventh) => [note(d, 1), note(d + 2, 1), note(d + 4, 1)].concat(seventh ? [note(d + 6, 1)] : [])
  const hatMask = Array.from({ length: 16 }, () => R())
  const stabMask = Array.from({ length: 16 }, () => R() < 0.28)
  const step = 60 / bpm / 4, barLen = genre === 'ambient' ? 32 : 16
  let i = 0, next = t0 + 0.05
  const play = (k, t) => {
    const s = k % 16, bar = Math.floor(k / barLen), d = prog[bar % 4], ch = chord(d, genre === 'jazz' || genre === 'hiphop')
    const sw = s % 2 ? S.swing * step : 0, tt = t + sw
    // drums
    if (S.drums === 'four') { if (s % 4 === 0) kick(tt); if (s === 4 || s === 12) { noise(tt, 0.12, 0.3, 'bandpass', 1300, 1.2) } if (s % 4 === 2) hat(tt, 1, true); else if (hatMask[s] > 0.5) hat(tt, 0.5) }
    if (S.drums === 'back') { if (s === 0 || s === 8 || (s === 10 && hatMask[3] > 0.5)) kick(tt); if (s === 4 || s === 12) snare(tt); if (s % 2 === 0) hat(tt, s % 4 ? 0.6 : 1) }
    if (S.drums === 'boom') { if (s === 0 || s === 7 || s === 10) kick(tt, s ? 0.8 : 1); if (s === 4 || s === 12) snare(tt, 1.1); if (s % 2 === 0) hat(tt, hatMask[s] > 0.4 ? 0.8 : 0.45) }
    if (S.drums === 'ride') { if ([0, 4, 6, 8, 12, 14].includes(s)) noise(tt, 0.28, 0.06, 'highpass', 5200); if (s === 0) kick(tt, 0.35); if (s === 4 || s === 12) noise(tt, 0.2, 0.07, 'bandpass', 2400) }
    if (S.drums === 'shaker' && s % 2 === 0) noise(tt, 0.06, s % 4 ? 0.05 : 0.08, 'highpass', 6000)
    // bass
    const b = note(d, -1)
    if (S.bass === 'off' && s % 4 === 2) osc('sawtooth', hz(b), tt, 0.16, 0.22, 0.005, 700)
    if (S.bass === 'walk' && s % 4 === 0) osc('triangle', hz(note(d + [0, 2, 4, 5][s / 4], -1)), tt, step * 3.4, 0.4, 0.01, 900)
    if (S.bass === 'funk' && [0, 3, 6, 10, 11].includes(s)) osc('square', hz(s === 6 ? b + 12 : b), tt, 0.14, 0.16, 0.005, 600)
    if (S.bass === 'sub' && (s === 0 || s === 10)) osc('sine', hz(b), tt, step * 5, 0.5, 0.01)
    if (S.bass === 'eighth' && s % 2 === 0) osc('sawtooth', hz(b), tt, 0.12, 0.15, 0.005, 500)
    if (S.bass === 'root' && (s === 0 || s === 8)) osc('triangle', hz(b), tt, step * 6, 0.3, 0.01, 800)
    if (S.bass === 'drone' && k % barLen === 0) osc('sine', hz(b), tt, step * barLen * 0.95, 0.22, 1.2)
    // keys
    if (S.keys === 'stab' && stabMask[s]) for (const m of ch) osc('sawtooth', hz(m), tt, 0.16, 0.06, 0.005, 2200)
    if (S.keys === 'pad' && k % barLen === 0) for (const m of ch) for (const dt of [-8, 8]) osc('triangle', hz(m), tt, step * barLen * 0.9, 0.05, 1.6, 2400, dt)
    if (S.keys === 'pad' && R() < 0.09) osc('sine', hz(note(Math.floor(R() * 7), 2)), tt, 2.2, 0.05, 0.01)
    if (S.keys === 'rhodes' && (s === 0 || (stabMask[s] && s % 2 === 0))) for (const m of ch) { osc('sine', hz(m), tt, s ? 0.5 : 1.4, 0.07, 0.01); osc('sine', hz(m) * 2, tt, 0.25, 0.015, 0.005) }
    if (S.keys === 'organ' && s % 8 === 0) for (const m of ch) osc('square', hz(m), tt, step * 7, 0.025, 0.03, 1400)
    if (S.keys === 'jangle' && s % 2 === 0) osc('sawtooth', hz(ch[(s / 2) % 3] + 12), tt, 0.3, 0.05, 0.004, 3200)
    if (S.keys === 'pick' && s % 2 === 0) { const pat = [0, 2, 1, 2, 0, 2, 1, 2]; osc('triangle', hz(ch[pat[s / 2]] + (s % 8 === 6 ? 12 : 0)), tt, 0.9, 0.12, 0.004, 2600) }
  }
  const timer = setInterval(() => { while (next < ctx.currentTime + 0.15) { play(i, next); i++; next += step } }, 25)
  const stop = () => {
    clearInterval(timer)
    const t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(0, t + 0.25)
    setTimeout(() => { try { crackle.stop(); lfo.stop() } catch {} out.disconnect() }, 400)
  }
  return stop
}

function stopAll(quiet) {
  if (!current) return
  current.stop(); clearTimeout(current.end)
  for (const p of $$(`[data-player][data-seed="${current.seed}"]`)) p.classList.remove('is-playing')
  for (const b of $$('[data-needle], .track')) b.setAttribute('aria-pressed', 'false')
  for (const b of $$('[data-needle]')) $('.lbl', b).textContent = 'Drop the needle'
  current = null
  if (!quiet) say('Preview stopped')
}
function start(player, track) {
  if (!AC) { say('Your browser cannot play the preview.'); return }
  stopAll(true)
  const seed = +player.dataset.seed
  const stop = engine(seed * 31 + track * 7, player.dataset.genre, +player.dataset.bpm + (track % 3) * 4)
  current = { seed, track, stop, end: setTimeout(() => stopAll(), 30000) }
  for (const p of $$(`[data-player][data-seed="${seed}"]`)) p.classList.add('is-playing')
  for (const b of $$(`[data-player][data-seed="${seed}"] .track[data-track="${track}"]`)) b.setAttribute('aria-pressed', 'true')
  for (const b of $$(`[data-player][data-seed="${seed}"] [data-needle]`)) { b.setAttribute('aria-pressed', 'true'); $('.lbl', b).textContent = 'Lift the needle' }
  const name = $(`.track[data-track="${track}"] .t-t`, player)
  say(`Playing a preview of ${name ? name.textContent : 'this record'}`)
}
for (const p of $$('[data-player]')) {
  for (const b of $$('.track', p)) b.addEventListener('click', () => {
    const t = +b.dataset.track
    if (current && current.seed === +p.dataset.seed && current.track === t) stopAll(); else start(p, t)
  })
  for (const b of $$('[data-needle]', p)) b.addEventListener('click', () => {
    if (current && current.seed === +p.dataset.seed) stopAll(); else start(p, 0)
  })
}
addEventListener('pagehide', () => stopAll(true))

/* ================= demo forms: check fields, send nothing ================= */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
function check(form) {
  let first = null
  for (const input of $$('input[required]', form)) {
    const v = input.value.trim(), err = $(`#${input.id}-err`)
    const msg = !v ? (input.type === 'email' ? 'Enter your email address.' : 'Enter your name.') : input.type === 'email' && !EMAIL.test(v) ? 'Enter an email address like name@example.com.' : ''
    input.setAttribute('aria-invalid', String(!!msg)); err.hidden = !msg; err.textContent = msg
    if (msg) first ||= input
  }
  if (first) first.focus()
  return !first
}
for (const form of $$('[data-demo-form]')) form.addEventListener('submit', (e) => {
  e.preventDefault()
  if (!check(form)) return
  const done = $('[data-done]', form.parentElement)
  form.hidden = true; done.hidden = false; done.focus()
})

/* listening nights: booking dialog */
const dlg = $('[data-book-dialog]')
if (dlg) {
  const form = $('form', dlg), done = $('[data-done]', dlg)
  for (const b of $$('[data-book]')) b.addEventListener('click', () => {
    $('[data-book-event]', dlg).textContent = b.dataset.book
    form.hidden = false; done.hidden = true; form.reset()
    for (const i of $$('[aria-invalid]', form)) i.removeAttribute('aria-invalid')
    for (const er of $$('.err', form)) er.hidden = true
    dlg.showModal()
  })
  for (const c of $$('[data-close]', dlg)) c.addEventListener('click', () => dlg.close())
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() })
}

/* sell: rough estimate */
const est = $('[data-estimate]')
if (est) {
  const calc = () => {
    const n = +$('#e-count').value, per = +$('#e-genre').value
    const cond = +$('input[name=cond]:checked', est).value, pay = +$('input[name=pay]:checked', est).value
    $('[data-count-out]').textContent = n
    const mid = n * per * cond * pay
    const r5 = (x) => Math.max(5, Math.round(x / 5) * 5)
    $('[data-est]').textContent = `$${r5(mid * 0.78).toLocaleString('en-US')} to $${r5(mid * 1.22).toLocaleString('en-US')}`
  }
  est.addEventListener('input', calc); est.addEventListener('change', calc); est.addEventListener('submit', (e) => e.preventDefault())
  calc()
}

/* crate page */
const list = $('[data-crate-list]')
if (list) {
  const cat = JSON.parse($('#catalog').textContent)
  const order = $('[data-order]'), done = $('[data-done]', list.closest('.crate-grid'))
  const money = (n) => `$${n.toLocaleString('en-US')}`
  const render = () => {
    const ids = crate.get().filter((id) => cat[id])
    list.innerHTML = ids.map((id) => { const r = cat[id]; return `<li>
      <a class="thumb" href="r-${id}.html" tabindex="-1" aria-hidden="true"><span class="cover" style="--ink:#fff"><img src="photos/${r.c}-sm.webp" alt="" width="84" height="84"></span></a>
      <div><p class="ci-a">${r.a}</p><p class="ci-t"><a href="r-${id}.html">${r.t}</a></p><p class="rc-meta"><span class="grade${r.g === 'New' ? ' new' : ''}">${r.g}</span></p></div>
      <span class="price">${money(r.p)}</span>
      <button type="button" class="text-link ci-x" data-remove="${id}">Remove<span class="sr-only"> ${r.t}</span></button></li>` }).join('')
    $('[data-crate-empty]').hidden = ids.length > 0
    const sub = ids.reduce((s, id) => s + cat[id].p, 0)
    const post = +$('input[name=ship]:checked', order).value
    const ship = post && sub < 80 ? post : 0
    $('[data-sub]').textContent = money(sub)
    $('[data-ship]').textContent = ship ? money(ship) : 'Free'
    $('[data-total]').textContent = money(sub + ship)
    $('button[type=submit]', order).disabled = !ids.length
  }
  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-remove]'); if (!b) return
    crate.toggle(b.dataset.remove); render(); say('Removed from your crate')
    ;($('[data-remove]', list) || $('.crate-empty .button'))?.focus()
  })
  order.addEventListener('change', render)
  order.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!crate.get().length || !check(order)) return
    $('[data-order-no]').textContent = 'SS-' + Math.floor(10000 + Math.random() * 89999)
    crate.set([]); order.hidden = true; done.hidden = false; done.focus(); list.innerHTML = ''
    $('[data-crate-empty]').hidden = true
  })
  addEventListener('storage', render)
  render()
}
