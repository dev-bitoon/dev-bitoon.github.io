const $ = (s, root = document) => root.querySelector(s)
const $$ = (s, root = document) => [...root.querySelectorAll(s)]
const money = (n) => '$' + n.toLocaleString('en-US')
const params = new URLSearchParams(location.search)

// ---------- cart: kept in localStorage, nothing leaves the browser ----------
const KEY = 'ostrand-cart'
const FREE_FROM = 600, DELIVERY = 45, NAMED_DAY = 40
let cart = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } })()
const subtotal = () => cart.reduce((s, l) => s + l.price * l.qty, 0)
const deliveryFor = (sub) => (sub === 0 || sub >= FREE_FROM ? 0 : DELIVERY)
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)) } catch {} render() }
const clampQty = (n) => Math.min(9, Math.max(1, Number.parseInt(n, 10) || 1))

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
  remove.onclick = () => { cart = cart.filter((x) => x !== l); save(); $('.drawer-close')?.focus() }
  return el('li', {},
    el('img', { src: l.img, alt: '', width: 76, height: 76 }),
    el('div', {}, el('a', { className: 'line-name', href: `${l.id}.html`, textContent: l.name }),
      el('div', { className: 'line-meta' }, el('div', { className: 'qty', role: 'group' }, minus, count, plus), remove)),
    el('span', { className: 'line-price', textContent: money(l.price * l.qty) }))
}

function summaryLine(l) {
  return el('li', {}, el('img', { src: l.img, alt: '', width: 60, height: 60 }),
    el('div', {}, el('span', { className: 'line-name', textContent: l.name }), el('div', { className: 'line-meta', textContent: `Quantity ${l.qty}` })),
    el('span', { className: 'line-price', textContent: money(l.price * l.qty) }))
}

function render() {
  const qty = cart.reduce((s, l) => s + l.qty, 0), sub = subtotal(), del = deliveryFor(sub)
  $$('[data-cart-count]').forEach((n) => { n.textContent = qty })
  $$('.cart-button').forEach((b) => { b.ariaLabel = `Cart, ${qty} ${qty === 1 ? 'item' : 'items'}` })
  const lines = $('[data-cart-lines]')
  if (lines) {
    lines.replaceChildren(...cart.map(line))
    $('[data-cart-empty]').hidden = cart.length > 0
    $('[data-cart-foot]').hidden = cart.length === 0
    lines.hidden = cart.length === 0
    $('[data-cart-subtotal]').textContent = money(sub)
    $('[data-cart-delivery]').textContent = del ? money(del) : 'Free'
    $('[data-cart-note]').textContent = del ? `Add ${money(FREE_FROM - sub)} more for free delivery.` : 'Delivery is free on this order.'
  }
  renderSummary()
}

// ---------- drawer ----------
const drawer = $('#cart')
$$('.cart-button').forEach((b) => b.addEventListener('click', () => drawer.showModal()))
$('[data-close]')?.addEventListener('click', () => drawer.close())
drawer?.addEventListener('click', (e) => { if (e.target === drawer) drawer.close() })

// ---------- product page: quantity and add ----------
$$('.add .qty button').forEach((b) => b.addEventListener('click', () => {
  const input = $('input', b.parentElement)
  input.value = clampQty(Number(input.value) + Number(b.dataset.step))
}))
$$('[data-add]').forEach((form) => form.addEventListener('submit', (e) => {
  e.preventDefault()
  const { id, name, price, img } = form.dataset
  const qty = clampQty(form.elements.qty.value)
  const found = cart.find((l) => l.id === id)
  if (found) found.qty = clampQty(found.qty + qty)
  else cart.push({ id, name, price: Number(price), img, qty })
  form.elements.qty.value = 1
  save()
  drawer.showModal()
}))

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
      const ok = cat === 'all' || li.dataset.cat === cat
      const promo = li.classList.contains('promo')
      li.hidden = promo ? !(cat === 'all' && sort.value === 'featured') : !ok
      if (ok && !promo) shown++
    }
    const order = sort.value === 'featured' ? items : [...items].sort((a, b) => (sort.value === 'low' ? 1 : -1) * ((a.dataset.price || 0) - (b.dataset.price || 0)))
    grid.append(...order)
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === cat)))
    $('[data-shop-title]').textContent = cat === 'all' ? 'All pieces' : names[cat]
    $('[data-shop-count]').textContent = shown
    $('[data-shop-empty]').hidden = shown > 0
    const q = new URLSearchParams()
    if (cat !== 'all') q.set('cat', cat)
    if (sort.value !== 'featured') q.set('sort', sort.value)
    history.replaceState(null, '', q.size ? `?${q}` : location.pathname)
  }
  $$('[data-filter]').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.filter; apply() }))
  $$('[data-cat-link]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); cat = a.dataset.catLink; apply(); chips.find((c) => c.dataset.filter === cat)?.focus() }))
  sort.addEventListener('change', apply)
  apply()
}

// ---------- checkout (demo: nothing is charged or sent) ----------
const checkout = $('[data-checkout]')
function renderSummary() {
  if (!checkout) return
  const sub = subtotal()
  const del = deliveryFor(sub) + (checkout.elements.when.value === 'named' && sub ? NAMED_DAY : 0)
  $('[data-sum-lines]').replaceChildren(...cart.map(summaryLine))
  $('[data-sum-empty]').hidden = cart.length > 0
  $('[data-sum-subtotal]').textContent = money(sub)
  $('[data-sum-delivery]').textContent = del ? money(del) : 'Free'
  $('[data-sum-total]').textContent = money(sub + del)
}
if (checkout) {
  const rules = {
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    name: (v) => v.trim().length > 1, street: (v) => v.trim().length > 2,
    town: (v) => v.trim().length > 1, postcode: (v) => v.trim().length > 2,
  }
  const check = (input) => {
    const ok = rules[input.name](input.value)
    input.setAttribute('aria-invalid', String(!ok))
    $(`#${input.getAttribute('aria-describedby')}`).hidden = ok
    return ok
  }
  Object.keys(rules).forEach((n) => checkout.elements[n].addEventListener('blur', (e) => { if (e.target.value) check(e.target) }))
  checkout.addEventListener('change', renderSummary)
  checkout.addEventListener('submit', (e) => {
    e.preventDefault()
    const bad = Object.keys(rules).map((n) => checkout.elements[n]).filter((i) => !check(i))
    if (bad.length) { bad[0].focus(); return }
    if (!cart.length) { $('[data-sum-empty]').hidden = false; $('[data-sum-empty] a').focus(); return }
    const pieces = cart.reduce((s, l) => s + l.qty, 0)
    const total = $('[data-sum-total]').textContent
    const ref = 'OST-' + String(Date.now()).slice(-5)
    $('[data-done-text]').textContent = `Order ${ref}: ${pieces} ${pieces === 1 ? 'piece' : 'pieces'}, ${total} in total, for delivery to ${checkout.elements.town.value.trim()}. This is a demo shop, so nothing was charged and nothing was sent.`
    checkout.hidden = true
    $('.co-sum').hidden = true
    const done = $('[data-done]')
    done.hidden = false
    done.focus()
    cart = []
    save()
  })
}

render()
