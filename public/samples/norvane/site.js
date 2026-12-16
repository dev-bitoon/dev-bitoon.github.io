const $ = (s) => document.querySelector(s)
const money = (n) => '$' + n.toLocaleString('en-US')

// Progress slider
const MONTHS = [
  'Front teeth overlap and two have turned.',
  'The first aligners start to make room.',
  'Turned teeth begin to rotate back.',
  'The overlap is about half gone.',
  'The front edges come into line.',
  'Small corrections to the last two teeth.',
  'The row is straight. Time for a retainer.',
]
const month = $('#month')
const frames = document.querySelectorAll('.frames img')
function showMonth() {
  const n = Number(month.value)
  const name = n ? `Month ${n}` : 'Start'
  frames.forEach((img, i) => img.classList.toggle('on', i === n))
  month.style.setProperty('--at', n / 6)
  month.setAttribute('aria-valuetext', `${name}. ${MONTHS[n]}`)
  $('#month-name').textContent = name
  $('#month-text').textContent = MONTHS[n]
}
month.addEventListener('input', showMonth)
showMonth()

// Play the plan through once when it comes into view. Any touch of the slider stops it.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let timer
  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    seen.disconnect()
    timer = setInterval(() => {
      month.value = Number(month.value) + 1
      showMonth()
      if (month.value === '6') clearInterval(timer)
    }, 650)
  }, { threshold: .6 })
  seen.observe($('.frames'))
  for (const type of ['pointerdown', 'keydown', 'focus']) month.addEventListener(type, () => { seen.disconnect(); clearInterval(timer) })
}

// Price plan
const STARTS = { two: ['A crooked tooth or two', 1900], gaps: ['Gaps', 2700], crowded: ['Crowding', 3900] }
const EXTRAS = { whitening: ['whitening kit', 180], spare: ['spare retainer', 120], wire: ['retainer wire', 150] }
const plan = $('#plan')
const note = $('#plan-note')
function estimate() {
  const data = new FormData(plan)
  const [name, base] = STARTS[data.get('start')]
  const extras = data.getAll('extra').map((key) => EXTRAS[key])
  const label = [name, ...extras.map(([extra]) => extra)].join(' + ')
  const total = money(extras.reduce((sum, [, price]) => sum + price, base))
  $('#total-label').textContent = label
  $('#total').textContent = total
  note.textContent = `Your plan: ${label}, about ${total}. We check it against your scan.`
}
plan.addEventListener('change', estimate)
$('#use-plan').onclick = () => { note.hidden = false }
estimate()

// Booking
const form = $('#booking')
const day = $('#visit-day')
for (let date = new Date(), left = 8; left;) {
  date.setDate(date.getDate() + 1)
  if (date.getDay() % 6 === 0) continue
  day.append(new Option(date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })))
  left--
}
form.onsubmit = (event) => {
  event.preventDefault()
  let first
  for (const input of form.querySelectorAll('input')) {
    input.value = input.value.trim()
    const bad = !input.value || (input.type === 'tel' && input.value.replace(/\D/g, '').length < 7)
    input.setAttribute('aria-invalid', String(bad))
    $(`#${input.id}-err`).textContent = !bad ? '' : input.value ? input.dataset.wrong : input.dataset.missing
    if (bad) first ??= input
  }
  if (first) return first.focus()
  $('#done-title').textContent = `See you soon, ${$('#name').value.split(/\s+/)[0]}.`
  $('#done-when').textContent = `${day.value} at ${$('#time').value}`
  form.hidden = true
  $('#done').hidden = false
  $('#done').focus()
}
$('#change').onclick = () => {
  $('#done').hidden = true
  form.hidden = false
  day.focus()
}
