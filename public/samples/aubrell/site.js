const $ = (s, root = document) => root.querySelector(s)
const $$ = (s, root = document) => [...root.querySelectorAll(s)]
const params = new URLSearchParams(location.search)

// Real day names for the next week. Without JS the selects keep their simple fallback options.
$$('select.days').forEach((select) => {
  select.textContent = ''
  for (let date = new Date(), left = 7; left; left--) {
    date.setDate(date.getDate() + 1)
    select.append(new Option(date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })))
  }
})

// Mobile menu closes after a link is chosen
$$('.menu a').forEach((a) => a.addEventListener('click', () => a.closest('details').removeAttribute('open')))

// Home: the header stays clear while it sits over the hero photo
const header = $('.top')
const heroFrame = $('.hero-frame')
if (heroFrame) new IntersectionObserver(([e]) => header.classList.toggle('clear', e.isIntersecting), { rootMargin: `-${header.offsetHeight}px 0px 0px` }).observe(heroFrame)

// Listing filters
const filters = $('#filters')
if (filters) {
  const cards = $$('#results .card')
  const { type, district, beds } = filters.elements
  if (['buy', 'rent'].includes(params.get('type'))) type.value = params.get('type')
  if (params.get('district')) district.value = params.get('district')
  if (params.get('beds')) beds.value = params.get('beds')
  const apply = () => {
    let shown = 0
    for (const card of cards) {
      const ok = (type.value === 'all' || card.dataset.type === type.value) &&
        (!district.value || card.dataset.district === district.value) &&
        Number(card.dataset.beds) >= Number(beds.value)
      card.hidden = !ok
      if (ok) shown++
    }
    $('#count').textContent = `${shown} ${shown === 1 ? 'home' : 'homes'}`
    $('#empty').hidden = shown > 0
    const q = new URLSearchParams()
    if (type.value !== 'all') q.set('type', type.value)
    if (district.value) q.set('district', district.value)
    if (beds.value !== '0') q.set('beds', beds.value)
    history.replaceState(null, '', q.size ? `?${q}` : location.pathname)
  }
  filters.addEventListener('change', apply)
  filters.addEventListener('submit', (e) => e.preventDefault())
  $('#clear').onclick = () => { filters.reset(); apply(); type[0].focus() }
  apply()
}

// Photo viewer on property pages
const viewer = $('#viewer')
if (viewer) {
  const shots = $$('#gallery .shot')
  const big = $('img', viewer)
  let at = 0
  const show = (i) => {
    at = (i + shots.length) % shots.length
    const img = $('img', shots[at])
    big.src = shots[at].href
    big.alt = img.alt
    $('.viewer-count', viewer).textContent = `Photo ${at + 1} of ${shots.length}`
  }
  shots.forEach((shot, i) => shot.addEventListener('click', (e) => { e.preventDefault(); show(i); viewer.showModal() }))
  $('.prev', viewer).onclick = () => show(at - 1)
  $('.next', viewer).onclick = () => show(at + 1)
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(at - 1)
    if (e.key === 'ArrowRight') show(at + 1)
  })
  viewer.addEventListener('close', () => shots[at].focus())
}

// Shared form checks: returns the first bad field, or nothing
function check(form) {
  let first
  for (const input of $$('input[data-missing], select[data-missing]', form)) {
    if (input.closest('[hidden]')) continue
    input.value = input.value.trim()
    const bad = !input.value || (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value))
    input.setAttribute('aria-invalid', String(bad))
    $(`#${input.id}-err`).textContent = !bad ? '' : input.value ? input.dataset.wrong : input.dataset.missing
    if (bad) first ??= input
  }
  first?.focus()
  return first
}
function finish(form, text) {
  const done = form.nextElementSibling
  $('.done-text', done).textContent = text
  form.hidden = true
  done.hidden = false
  done.focus()
  $('button', done).onclick = () => { done.hidden = true; form.hidden = false; $('input, select', form).focus() }
}
const firstName = (form) => form.elements.name.value.split(/\s+/)[0]

// Viewing request on a property page
const book = $('.book-form')
if (book) book.onsubmit = (e) => {
  e.preventDefault()
  if (check(book)) return
  const { day, time } = book.elements
  finish(book, `Thanks, ${firstName(book)}. ${book.dataset.agent} will meet you at ${book.dataset.home} on ${day.value} at ${time.value}. In a real agency you would get a confirmation email within a working day.`)
}

// Contact page
const contact = $('#contact')
if (contact) {
  const { reason, home, agent } = contact.elements
  home.dataset.missing = 'Choose the home you would like to see.'
  const homes = [...home.options].map((o) => o.value)
  if (homes.includes(params.get('home'))) home.value = params.get('home')
  if (params.get('agent')) agent.value = params.get('agent')
  const sync = () => $$('[data-for=viewing]', contact).forEach((f) => { f.hidden = reason.value !== 'viewing' })
  contact.addEventListener('change', sync)
  sync()
  contact.onsubmit = (e) => {
    e.preventDefault()
    if (check(contact)) return
    const who = agent.value ? agent.selectedOptions[0].text.split(' ')[0] : 'The right agent'
    const what = { viewing: `a viewing of ${home.value} on ${contact.elements.day.value}`, question: 'your question', valuation: 'a valuation of your home' }[reason.value]
    finish(contact, `Thanks, ${firstName(contact)}. ${who} will reply about ${what} within a working day. This demo sent nothing.`)
  }
}
