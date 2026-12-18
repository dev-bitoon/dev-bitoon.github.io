const $ = (s, root = document) => root.querySelector(s)
const $$ = (s, root = document) => [...root.querySelectorAll(s)]
const money = (n) => '$' + n.toLocaleString('en-US')
const params = new URLSearchParams(location.search)
const reduce = matchMedia('(prefers-reduced-motion: reduce)')

// ---------- menu: close after a link is chosen or on a click outside ----------
const menu = $('.menu')
if (menu) {
  $$('a', menu).forEach((a) => a.addEventListener('click', () => { menu.open = false }))
  document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus() } })
}

// ---------- bag: kept in localStorage, nothing leaves the browser ----------
const KEY = 'brackwell-bag'
const FREE_FROM = 150, DELIVERY = 9
let bag = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } })()
const subtotal = () => bag.reduce((s, l) => s + l.price * l.qty, 0)
const deliveryFor = (sub) => (sub === 0 || sub >= FREE_FROM ? 0 : DELIVERY)
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)) } catch {} render() }
const clampQty = (n) => Math.min(9, Math.max(1, Number.parseInt(n, 10) || 1))
const meta = (l) => [l.size !== 'One size' && `Size ${l.size}`, l.colour].filter(Boolean).join(' · ')

function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...kids)
  return node
}

function line(l) {
  const minus = el('button', { type: 'button', textContent: '−', ariaLabel: `One fewer ${l.name}` })
  const plus = el('button', { type: 'button', textContent: '+', ariaLabel: `One more ${l.name}` })
  const count = el('input', { type: 'number', value: l.qty, min: 1, max: 9, ariaLabel: `Quantity of ${l.name}` })
  minus.onclick = () => { l.qty = clampQty(l.qty - 1); save() }
  plus.onclick = () => { l.qty = clampQty(l.qty + 1); save() }
  count.onchange = () => { l.qty = clampQty(count.value); save() }
  const remove = el('button', { type: 'button', className: 'remove', textContent: 'Remove', ariaLabel: `Remove ${l.name}` })
  remove.onclick = () => { bag = bag.filter((x) => x !== l); save(); $('.bag-close')?.focus() }
  return el('li', {},
    el('img', { src: l.img, alt: '', width: 72, height: 72 }),
    el('div', {}, el('a', { className: 'line-name', href: `${l.id}.html`, textContent: l.name }),
      el('div', { className: 'line-meta' }, el('span', { textContent: meta(l) }), el('div', { className: 'qty', role: 'group', ariaLabel: 'Quantity' }, minus, count, plus), remove)),
    el('span', { className: 'line-price', textContent: money(l.price * l.qty) }))
}

function render() {
  const qty = bag.reduce((s, l) => s + l.qty, 0), sub = subtotal(), del = deliveryFor(sub)
  $$('[data-bag-count]').forEach((n) => { n.textContent = qty })
  $$('.bag-button').forEach((b) => { b.ariaLabel = `Bag, ${qty} ${qty === 1 ? 'item' : 'items'}` })
  const lines = $('[data-bag-lines]')
  if (lines) {
    lines.replaceChildren(...bag.map(line))
    $('[data-bag-empty]').hidden = bag.length > 0
    $('[data-bag-foot]').hidden = bag.length === 0
    lines.hidden = bag.length === 0
    $('[data-bag-subtotal]').textContent = money(sub)
    $('[data-bag-delivery]').textContent = del ? money(del) : 'Free'
    $('[data-bag-note]').textContent = del ? `Add ${money(FREE_FROM - sub)} more for free delivery.` : 'Delivery is free on this order.'
  }
  renderSummary()
}

const drawer = $('#bag')
$$('.bag-button').forEach((b) => b.addEventListener('click', () => drawer.showModal()))
$('[data-close]')?.addEventListener('click', () => drawer.close())
drawer?.addEventListener('click', (e) => { if (e.target === drawer) drawer.close() })

// ---------- add to bag (hero and product pages) ----------
$$('.pd-buy .qty button').forEach((b) => b.addEventListener('click', () => {
  const input = $('input', b.parentElement)
  input.value = clampQty(Number(input.value) + Number(b.dataset.step))
}))
$$('[data-add]').forEach((form) => {
  const error = $('#size-error', form)
  const sizeInputs = () => $$('input[name=size]', form)
  form.addEventListener('change', (e) => { if (e.target.name === 'size' && error) error.hidden = true })
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const size = new FormData(form).get('size')
    if (!size) { if (error) error.hidden = false; sizeInputs()[0]?.focus(); return }
    const { id, name, price, colour, img } = form.dataset
    const qty = clampQty(form.elements.qty.value)
    const found = bag.find((l) => l.id === id && l.size === size && l.colour === colour)
    if (found) found.qty = clampQty(found.qty + qty)
    else bag.push({ id, name, colour, size, price: Number(price), img, qty })
    if (form.elements.qty.type === 'number') form.elements.qty.value = 1
    save()
    drawer.showModal()
  })
})

// ---------- product page: colour swatches swap the photo ----------
$$('.swatch input').forEach((sw) => sw.addEventListener('change', () => {
  const form = sw.form, img = $('[data-pd-img]'), n = sw.dataset.img
  form.dataset.colour = sw.value
  form.dataset.img = `photos/${n}-sm.webp`
  $('[data-colour-name]').textContent = sw.value
  $('[data-pd-colour]').textContent = sw.value
  img.src = `photos/${n}.webp`
  img.srcset = `photos/${n}-sm.webp 520w, photos/${n}.webp 1000w`
  img.alt = `${form.dataset.name} in ${sw.value.toLowerCase()}`
}))

// ---------- home hero: one piece at a time; the background follows its colour ----------
const hero = $('.hero')
if (hero) {
  const data = JSON.parse($('#hero-data').textContent)
  const imgs = $$('.slide-img'), form = $('[data-hero-form]'), sizesBox = $('[data-hero-sizes]')
  const textEls = $$('.hero-name, .hero-price, .hero-line, .hero-word')
  let i = 0, busy = false
  const pad = (n) => String(n).padStart(2, '0')
  const snap = (img, fn) => { img.classList.add('no-t'); fn(); img.offsetWidth; img.classList.remove('no-t') }

  function fill(n) {
    const d = data[n], next = data[(n + 1) % data.length]
    $('[data-hero-name]').textContent = d.name
    $('[data-hero-colour]').textContent = d.colour
    $('[data-hero-link]').href = `${d.id}.html`
    $('[data-hero-amount]').textContent = money(d.price)
    $('[data-hero-line]').textContent = d.line
    const word = $('[data-hero-word]')
    word.textContent = d.word
    word.style.setProperty('--wl', d.word.length)
    $$('[data-pick]', hero).forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.pick) === n)))
    $('[data-hero-n]').textContent = pad(n + 1)
    Object.assign(form.dataset, { id: d.id, name: d.name, colour: d.colour, price: d.price, img: d.img })
    const was = new FormData(form).get('size')
    const pick = d.sizes.includes(was) ? was : d.sizes[1]
    sizesBox.replaceChildren(...d.sizes.map((s) => el('label', { className: 'size' },
      el('input', { type: 'radio', name: 'size', value: s, checked: s === pick }), el('span', { textContent: s }))))
    const thumb = $('[data-next-img]')
    thumb.src = next.img
    $('[data-next-name]').textContent = next.name
    $('.next-thumb').ariaLabel = `Next piece: ${next.name}`
    $('[data-hero-live]').textContent = `${d.name}, ${d.colour.toLowerCase()}, ${money(d.price)}`
  }

  function go(step) {
    if (busy) return
    const n = (i + step + data.length) % data.length, cur = imgs[i], nxt = imgs[n], d = data[n]
    hero.style.setProperty('--bg', d.tint)
    hero.dataset.on = d.on
    document.body.dataset.on = d.on
    if (reduce.matches) {
      cur.classList.remove('is-current'); nxt.classList.add('is-current'); fill(n); i = n; return
    }
    busy = true
    if (step > 0) {
      cur.classList.replace('is-current', 'is-leaving')
    } else {
      snap(nxt, () => nxt.classList.add('is-leaving'))
      nxt.classList.remove('is-leaving')
      cur.classList.remove('is-current')
    }
    nxt.classList.add('is-current')
    textEls.forEach((t) => t.classList.add('fade'))
    setTimeout(() => { fill(n); textEls.forEach((t) => t.classList.remove('fade')) }, 260)
    setTimeout(() => { snap(cur, () => cur.classList.remove('is-leaving')); busy = false }, 980)
    i = n
  }

  $$('[data-step]', hero).forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.step))))
  $$('[data-pick]', hero).forEach((b) => b.addEventListener('click', () => { const k = Number(b.dataset.pick); if (k !== i) go(k - i) }))
  // swipe on the garment for touch screens
  const stage = $('[data-stage]')
  let x0 = null
  stage.addEventListener('pointerdown', (e) => { x0 = e.clientX })
  stage.addEventListener('pointerup', (e) => {
    if (x0 === null) return
    const dx = e.clientX - x0; x0 = null
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
  })
}

// ---------- shop: filter and sort, kept in the address ----------
const grid = $('[data-shop-grid]')
if (grid) {
  const items = $$(':scope > li', grid)
  const chips = $$('.chip[data-filter]')
  const sort = $('[data-sort]')
  const names = Object.fromEntries(chips.map((c) => [c.dataset.filter, c.firstChild.textContent.trim()]))
  let cat = names[params.get('cat')] ? params.get('cat') : 'all'
  if (['low', 'high'].includes(params.get('sort'))) sort.value = params.get('sort')
  const apply = () => {
    let shown = 0
    for (const li of items) {
      if (li.classList.contains('promo')) { li.hidden = !(cat === 'all' && sort.value === 'featured'); continue }
      li.hidden = !(cat === 'all' || li.dataset.cat === cat)
      if (!li.hidden) shown++
    }
    const order = sort.value === 'featured' ? items : [...items].sort((a, b) => (sort.value === 'low' ? 1 : -1) * ((a.dataset.price || 1e9) - (b.dataset.price || 1e9)))
    grid.append(...order)
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === cat)))
    $('[data-shop-title]').textContent = cat === 'all' ? 'all types' : names[cat].toLowerCase()
    $('[data-shop-count]').textContent = shown
    $('[data-shop-empty]').hidden = shown > 0
    const q = new URLSearchParams()
    if (cat !== 'all') q.set('cat', cat)
    if (sort.value !== 'featured') q.set('sort', sort.value)
    history.replaceState(null, '', q.size ? `?${q}` : location.pathname)
  }
  $$('[data-filter]').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.filter; apply() }))
  sort.addEventListener('change', apply)
  apply()
}

// ---------- checkout (demo: nothing is charged or sent) ----------
const checkout = $('[data-checkout]')
function renderSummary() {
  if (!checkout) return
  const sub = subtotal(), del = deliveryFor(sub)
  $('[data-sum-lines]').replaceChildren(...bag.map((l) => el('li', {},
    el('img', { src: l.img, alt: '', width: 72, height: 72 }),
    el('div', {}, el('span', { className: 'line-name', textContent: l.name }), el('div', { className: 'line-meta', textContent: `${meta(l)} · Qty ${l.qty}` })),
    el('span', { className: 'line-price', textContent: money(l.price * l.qty) }))))
  $('[data-sum-empty]').hidden = bag.length > 0
  $('[data-sum-subtotal]').textContent = money(sub)
  $('[data-sum-delivery]').textContent = del ? money(del) : 'Free'
  $('[data-sum-total]').textContent = money(sub + del)
}
if (checkout) {
  const rules = {
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    person: (v) => v.trim().length > 1, street: (v) => v.trim().length > 2,
    town: (v) => v.trim().length > 1, postcode: (v) => v.trim().length > 2,
  }
  const check = (input) => {
    const ok = rules[input.name](input.value)
    input.setAttribute('aria-invalid', String(!ok))
    $(`#${input.getAttribute('aria-describedby')}`).hidden = ok
    return ok
  }
  // clear an error while the visitor types, so the layout settles before they click
  const recheck = (e) => { const f = e.target; if (rules[f.name] && f.getAttribute('aria-invalid') === 'true') check(f) }
  checkout.addEventListener('input', recheck)
  checkout.addEventListener('change', (e) => { if (rules[e.target.name] && e.target.value) check(e.target) })
  checkout.addEventListener('submit', (e) => {
    e.preventDefault()
    const bad = Object.keys(rules).map((n) => checkout.elements[n]).filter((f) => !check(f))
    if (bad.length) { bad[0].focus(); return }
    if (!bag.length) { $('[data-sum-empty]').hidden = false; $('[data-sum-empty] a').focus(); return }
    const pieces = bag.reduce((s, l) => s + l.qty, 0)
    const total = $('[data-sum-total]').textContent
    $('[data-done-text]').textContent = `${pieces} ${pieces === 1 ? 'piece' : 'pieces'}, ${total} in total, for delivery to ${checkout.elements.town.value.trim()}. This is a demo shop, so nothing was charged and nothing was sent.`
    checkout.hidden = true
    $('.co-sum').hidden = true
    const done = $('[data-done]')
    done.hidden = false
    done.focus()
    bag = []
    save()
  })
}

render()
