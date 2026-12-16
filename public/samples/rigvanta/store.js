const $ = selector => document.querySelector(selector)
const currency = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0})
const money = value => currency.format(value)

// Each column shares a category across the three sets of product images.
const groups = [
  ['Processors', ['AMD Ryzen 5 7600','6 cores · AM5',189], ['AMD Ryzen 7 7700','8 cores · AM5',289], ['AMD Ryzen 9 7900','12 cores · AM5',389]],
  ['Graphics cards', ['RTX 4070 SUPER','12 GB · Triple fan',599], ['RTX 4060','8 GB · Dual fan',299], ['RTX 4080 SUPER','16 GB · Triple fan',999]],
  ['Memory', ['32 GB DDR5','2 × 16 GB · Silver',99], ['16 GB DDR5','2 × 8 GB · Black',59], ['64 GB DDR5','2 × 32 GB · White',189]],
  ['Motherboards', ['B650 Alloy','ATX · AM5 · DDR5',159], ['B650 Carbon','ATX · AM5 · Wi-Fi',179], ['X670E Frost','ATX · AM5 · Wi-Fi',269]],
  ['Storage', ['1 TB NVMe SSD','M.2 · PCIe 4.0',69], ['2 TB NVMe SSD','M.2 · Silver heat spreader',119], ['4 TB NVMe SSD','M.2 · Integrated heatsink',239]],
  ['Power supplies', ['750 W Modular','ATX · Black',99], ['850 W Modular','ATX · White',139], ['1000 W Modular','ATX · Graphite',179]],
  ['Cooling', ['Core 120','Single tower · 120 mm',39], ['Core 140 Duo','Dual tower · 140 mm',69], ['Flow 240','Liquid cooler · 240 mm',119]],
  ['Cases', ['Fractal North White','Oak · ATX',139], ['Fractal Torrent Black','Tinted glass · ATX',189], ['Fractal North Black','Walnut · ATX',139]]
]
const products = groups.flatMap(([category,...items],group) => items.map(([name,spec,price],tier) => ({
  id: category === 'Cases' ? name : `part-${group}-${tier}`, name, spec, price, category, group, tier
}))).sort((a,b) => a.tier - b.tier)

// Name, case finish, photo, case price and one choice per hardware group.
const presets = [
  ['Meshify 3 Black','Ambience Pro · Tinted glass','meshify-black',219,[1,0,0,1,1,0,2]],
  ['North White','Chalk white · Oak','north-white',139,[0,1,1,0,0,0,0]],
  ['Torrent Black','Black · Tinted glass','torrent-black',189,[2,2,0,1,1,2,1]],
  ['Meshify 3 White','Ambience Pro · Clear glass','meshify-white',219,[1,2,2,2,1,1,2]],
  ['North Black','Charcoal black · Walnut','north-black',139,[1,0,0,1,1,0,1]],
  ['Torrent White','White · Clear glass','torrent-white',219,[2,2,2,2,2,2,1]]
]
const casePhotos = ['north-white','torrent-black','north-black']
const labels = ['Processor','Graphics','Memory','Motherboard','Storage','Power supply','Cooling']
const cartKey = 'rigvanta-cart-usd-v2'
let cart = []
try {
  const saved = JSON.parse(localStorage.getItem(cartKey) || '[]')
  if (Array.isArray(saved)) cart = saved.filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.spec === 'string' && Number.isFinite(item.price) && item.price > 0 && Number.isInteger(item.quantity) && item.quantity > 0).map((item) => ({ ...item, quantity: Math.min(item.quantity, 99) }))
} catch { /* A fresh cart also works with unavailable or corrupted storage. */ }
let toastTimer
function toast(message) {
  $('#toast').textContent = message
  $('#toast').classList.add('visible')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3000)
}

const category = $('#category')
const pageSize = 8
for (const [name] of groups) category.add(new Option(name,name))
function productCard(product) {
  const card = document.createElement('article')
  card.className = 'product'
  const row = Math.floor(product.group / 4)
  const x = product.group % 4 * 100 / 3
  const y = product.tier ? (row + (product.tier-1)*2) * 100/3 : row*100
  const photo = product.category === 'Cases' ? `background:center/cover url(images/${casePhotos[product.tier]}-case.webp)` : `background-position:${x}% ${y}%`
  card.innerHTML = `<div class="product-image ${product.tier ? 'upgrade' : ''}" style="${photo}" aria-hidden="true"></div>
    <h3>${product.name}</h3><p>${product.spec}</p>
    <div class="product-bottom"><strong>${money(product.price)}</strong><button class="icon-button add-part" aria-label="Add ${product.name} to cart">+</button></div>`
  card.querySelector('button').onclick = () => addToCart(product)
  return card
}
function renderProducts(page = 1) {
  const query = $('#search').value.trim().toLowerCase()
  const shown = products.filter(item => (category.value === 'all' || category.value === item.category)
    && [item.name,item.spec,item.category].join(' ').toLowerCase().includes(query))
  if ($('#sort').value === 'low') shown.sort((a,b) => a.price - b.price)
  if ($('#sort').value === 'high') shown.sort((a,b) => b.price - a.price)
  const grid = $('#products')
  const pages = Math.ceil(shown.length / pageSize)
  const start = (page - 1) * pageSize
  grid.querySelectorAll('.reveal').forEach(element => reveal.unobserve(element))
  grid.replaceChildren(...shown.slice(start,start + pageSize).map(productCard))
  grid.hidden = !shown.length
  grid.setAttribute('aria-label',pages ? `Components, page ${page} of ${pages}` : 'Components')
  revealOnScroll(grid)
  const pagination = $('#pagination')
  pagination.hidden = pages <= 1
  pagination.replaceChildren()
  for (let number = 1; number <= pages; number++) {
    const button = document.createElement('button')
    button.textContent = number
    button.setAttribute('aria-label','Page '+number)
    if (number === page) button.setAttribute('aria-current','page')
    else button.onclick = () => {
      renderProducts(number)
      grid.focus({preventScroll:true})
      $('.catalog-tools').scrollIntoView({block:'start'})
    }
    pagination.append(button)
  }
  $('#result-count').textContent = `${shown.length} component${shown.length === 1 ? '' : 's'}`
  $('#no-results').hidden = shown.length !== 0
}
category.onchange = $('#sort').onchange = $('#search').oninput = () => renderProducts()
$('#reset').onclick = () => {
  category.value = 'all'
  $('#search').value = ''
  renderProducts()
  $('#search').focus()
}

function persist() {
  try { localStorage.setItem(cartKey, JSON.stringify(cart)) } catch { /* Session cart remains usable. */ }
  renderCart()
}
function addToCart(product) {
  const existing = cart.find((item) => item.id === product.id)
  if (existing?.quantity === 99) { toast('Maximum quantity is 99 per item.'); return }
  if (existing) existing.quantity += 1
  else cart.push({ id: product.id, name: product.name, spec: product.spec, price: product.price, quantity: 1 })
  persist()
  toast(`${product.name} added to your cart`)
}
function renderCart() {
  $('#cart-count').textContent = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  $('#cart-total').textContent = money(total)
  $('#download-cart').disabled = cart.length === 0
  const container = $('#cart-items')
  container.replaceChildren()
  if (!cart.length) {
    const empty = document.createElement('p')
    empty.className = 'empty-state'
    empty.textContent = 'Your cart is ready for a first component.'
    container.append(empty)
  }
  cart.forEach((item) => {
    const row = document.createElement('article')
    row.className = 'cart-row'
    row.innerHTML = '<div><h3></h3><p></p><div class="cart-quantity"><button aria-label="Decrease quantity">−</button><span></span><button aria-label="Increase quantity">+</button></div></div><div><strong></strong><br><button class="remove-item">Remove</button></div>'
    // Stored strings enter as text, never HTML.
    row.querySelector('h3').textContent = item.name
    row.querySelector('p').textContent = item.spec
    row.querySelector('strong').textContent = money(item.price * item.quantity)
    row.querySelector('.cart-quantity span').textContent = item.quantity
    const [minus, plus, remove] = row.querySelectorAll('button')
    minus.setAttribute('aria-label', `Decrease quantity of ${item.name}`)
    plus.setAttribute('aria-label', `Increase quantity of ${item.name}`)
    remove.setAttribute('aria-label', `Remove ${item.name}`)
    plus.disabled = item.quantity >= 99
    const change = (delta) => { item.quantity += delta; cart = cart.filter((entry) => entry.quantity > 0); persist(); const remaining = container.children[cart.indexOf(item)]; (remaining?.querySelector(delta > 0 ? '[aria-label^="Increase"]' : '[aria-label^="Decrease"]') || $('#cart .close-cart')).focus() }
    minus.addEventListener('click', () => change(-1))
    plus.addEventListener('click', () => change(1))
    remove.addEventListener('click', () => { cart = cart.filter((entry) => entry.id !== item.id); persist(); $('#cart .close-cart').focus() })
    container.append(row)
  })
}

let finish = 0
const fields = labels.map((label,i) => {
  const field = document.createElement('label')
  field.textContent = label
  const select = document.createElement('select')
  select.name = ['cpu','gpu','ram','board','ssd','psu','cooler'][i]
  groups[i].slice(1).forEach(([name,,price],tier) => select.add(new Option(`${name} · ${money(price)}`,tier)))
  field.append(select)
  $('#build-fields').append(field)
  return select
})
function configuration(index,choices) {
  const [title,tone,,price] = presets[index]
  const selected = choices.map((tier,i) => groups[i][Number(tier)+1])
  return {
    id: `build-${presets[index][2]}-${choices.join('-')}`,
    name: title+' PC',
    spec: [tone,...selected.map(([name])=>name)].join(' · '),
    price: price + selected.reduce((sum,part)=>sum+part[2],0),
    selected
  }
}
function getBuild() { return configuration(finish,fields.map(field=>field.value)) }
function renderBuild() {
  const [name,tone,photo,price] = presets[finish]
  $('#build-image').style.backgroundImage = `url(images/${photo}.webp)`
  $('#build-image').setAttribute('aria-label', name+' PC · '+tone)
  $('#finish-name').textContent = name
  $('#lighting').textContent = tone+' · '+money(price)+' case'
  for (const button of $('#swatches').children) button.setAttribute('aria-pressed',String(button.value === String(finish)))
  $('#build-total').textContent = money(getBuild().price)
}
presets.forEach(([name,tone,photo,,choices],i) => {
  const swatch = document.createElement('button')
  swatch.type = 'button'
  swatch.title = name+' · '+tone
  swatch.setAttribute('aria-label',swatch.title)
  swatch.style.backgroundImage = `url(images/${photo}.webp)`
  swatch.value = i
  swatch.onclick = () => { finish = i; renderBuild() }
  $('#swatches').append(swatch)
  const preset = configuration(i,choices)
  const card = document.createElement('article')
  card.innerHTML = `<div class="finish-photo"><img src="images/${photo}.webp" loading="lazy" alt="Fractal ${name} · ${tone}"></div>
    <div class="pair"><h3>${name}</h3><strong>${money(preset.price)}</strong></div>
    <p>${preset.selected.slice(0,3).map(([label])=>label.replace('AMD ','')).join(' · ')}</p>
    <button class="text-button" data-preset="${name}" aria-label="Configure ${name} PC">Configure build ↗</button>`
  card.querySelector('button').onclick = () => choosePreset(i)
  $('#presets').append(card)
})
function choosePreset(i) {
  finish = i
  fields.forEach((field,j) => field.value = presets[i][4][j])
  renderBuild()
  $('#builder').scrollIntoView()
  $('#swatches').children[i].focus({preventScroll:true})
}

const featured = casePhotos.map(photo => presets.findIndex(preset => preset[2] === photo))
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const stage = $('.stage')
const pictures = featured.map((index, n) => {
  const [name,tone,photo] = presets[index]
  const image = n ? new Image(960,960) : $('.hero-photo img')
  image.alt = 'Fractal '+name+', '+tone
  if (n) {
    image.src = 'images/'+photo+'-case.webp'
    $('.hero-photo').append(image)
  }
  return image
})
let slide = 0
$('#configure').onclick = () => choosePreset(featured[slide])
function showPC(index) {
  slide = index
  pictures.forEach((image,n) => image.setAttribute('aria-hidden',String(n !== slide)))
}
let visible = true
let timer
function scheduleSlide() {
  clearInterval(timer)
  if (visible && !motion.matches && !document.hidden) {
    timer = setInterval(() => showPC((slide + 1) % pictures.length), 3000)
  }
}
document.addEventListener('visibilitychange',scheduleSlide)
motion.addEventListener('change',scheduleSlide)
new IntersectionObserver(([entry]) => {
  visible = entry.intersectionRatio >= .45
  scheduleSlide()
},{threshold:.45}).observe(stage)
showPC(0)
scheduleSlide()
finish = featured[0]
fields.forEach((field,i) => field.value = presets[finish][4][i])
$('#build-form').onchange = renderBuild
$('#build-form').onsubmit = e => e.preventDefault()
function download(name, contents) {
  const url = URL.createObjectURL(new Blob([contents], { type: 'text/plain;charset=utf-8' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(link); link.click(); link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

$('#add-build').onclick = () => addToCart(getBuild())
$('#download-build').onclick = () => {
  const build = getBuild()
  const [name,tone,,price] = presets[finish]
  const rows = build.selected.map(([part,,cost],i) => `${labels[i]}: ${part} · ${money(cost)}`)
  download('rigvanta-build.txt', ['RIGVANTA — '+name+' PC','Case: Fractal '+name+' · '+tone+' · '+money(price),...rows,
    'Total: '+money(build.price),'','Demo prices. Exact fit and power requirements are unverified.'].join('\n'))
}
$('#download-cart').addEventListener('click', () => download('rigvanta-cart.txt', `RIGVANTA — DEMO CART\n\n${cart.map((item) => `${item.quantity} × ${item.name}\n${item.spec}\n${money(item.price * item.quantity)}`).join('\n\n')}\n\nSubtotal: ${money(cart.reduce((sum, item) => sum + item.price * item.quantity, 0))}\n\nPortfolio concept only. No orders or payments. Tax and shipping are not calculated.`))
const dialog = $('#cart')
$('.cart-trigger').onclick = () => { closeMenu(); dialog.showModal(); document.body.style.overflow = 'hidden' }
document.querySelectorAll('.close-cart').forEach((button) => button.addEventListener('click', () => dialog.close()))
dialog.addEventListener('close', () => { document.body.style.overflow = '' })
dialog.addEventListener('click', (event) => { const bounds = dialog.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close() })
const menuButton = $('.menu-toggle')
function closeMenu() { $('#nav-links').classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Open navigation'); document.body.style.overflow = '' }
menuButton.addEventListener('click', () => { const open = $('#nav-links').classList.toggle('open'); menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation') })
document.addEventListener('click', event => { if (!event.target.closest('header') && $('#nav-links').classList.contains('open')) closeMenu() })
$('#nav-links').querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu))
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') { closeMenu(); menuButton.focus() } })
matchMedia('(min-width: 768px)').addEventListener('change', closeMenu)
// Time the reveal independently of the wheel so it finishes even after a short scroll.
const reveal = new IntersectionObserver(entries => {
  for (const {target,intersectionRatio} of entries) {
    if (intersectionRatio < .1) continue
    target.classList.add('arrived')
    reveal.unobserve(target)
  }
}, {threshold:.1, rootMargin:'0px 0px -40px 0px'})
function revealOnScroll(root) {
  const targets = root.querySelectorAll(`
    .section-head > *, .build-grid article, .preview, #build-fields label, #build-form .note, .build-total, .actions,
    .catalog-tools, .catalog-meta, .product, .guide h2, .guide details, .footer-bottom
  `)
  for (const element of targets) {
    element.classList.add('reveal')
    reveal.observe(element)
  }
}
revealOnScroll(document)
renderProducts(); renderBuild(); renderCart()
