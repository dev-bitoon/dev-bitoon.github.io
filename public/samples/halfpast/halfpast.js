// Halfpast: next session, week planner and free-visit form.
// Nothing is sent or stored. Connect the form to a booking system before real use.
const $ = (s) => document.querySelector(s)
const STARTS = [[5, 30], [6, 30], [12, 30], [17, 30], [18, 30]] // every day except Sunday
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const FULL = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' }
const WEEKS = {
  strong: { 2: { Mon: 'Strength', Thu: 'Strength' }, 3: { Mon: 'Strength', Wed: 'Engine', Fri: 'Strength' }, 4: { Mon: 'Strength', Tue: 'Reset', Thu: 'Strength', Sat: 'Engine' } },
  fit: { 2: { Tue: 'Engine', Fri: 'Strength' }, 3: { Mon: 'Engine', Wed: 'Strength', Fri: 'Engine' }, 4: { Mon: 'Engine', Tue: 'Strength', Thu: 'Engine', Sat: 'Reset' } },
  loose: { 2: { Tue: 'Reset', Fri: 'Strength' }, 3: { Mon: 'Reset', Wed: 'Strength', Fri: 'Reset' }, 4: { Mon: 'Reset', Tue: 'Strength', Thu: 'Reset', Sat: 'Engine' } },
}
const clock = (h, m) => `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
const longDate = (d) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
const list = (a) => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`

/** Open days from `offset` days ahead, Sundays skipped. */
function openDays(from, offset, count) {
  const out = []
  for (let n = offset; out.length < count; n++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + n)
    if (d.getDay() !== 0) out.push(d)
  }
  return out
}
function nextSession(now) {
  for (const day of openDays(now, 0, 2)) {
    for (const [h, m] of STARTS) {
      const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m)
      if (at <= now) continue
      const gap = Math.round((day - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5)
      return `${['Today', 'Tomorrow'][gap] ?? day.toLocaleDateString('en-US', { weekday: 'long' })} at ${clock(h, m)}`
    }
  }
}
$('#next-session').textContent = `Next session: ${nextSession(new Date())}`

const times = STARTS.map(([h, m]) => clock(h, m))
const planner = $('#planner')
let week
function plan() {
  const { goal, days, time } = Object.fromEntries(new FormData(planner))
  const chosen = WEEKS[goal][days]
  const [h, m] = STARTS[time]
  $('#days').replaceChildren(...DAYS.map((d) => {
    const li = document.createElement('li')
    li.className = chosen[d] ? 'on' : ''
    const [name, what, when] = ['b', 'span', 'span'].map((t) => document.createElement(t))
    name.textContent = d
    what.textContent = chosen[d] ?? 'Rest'
    when.textContent = chosen[d] ? times[time] : ''
    li.append(name, what, when)
    return li
  }))
  const names = list(Object.keys(chosen).map((d) => FULL[d]))
  $('#sum').textContent = `${names} at ${times[time]}, finished by ${clock(h + 1, m)}. ${days === '2' ? 'Eight sessions a month covers it for $72.' : 'Unlimited covers it for $104 a month.'}`
  week = { text: `Your week: ${list(Object.entries(chosen).map(([d, w]) => `${w} on ${FULL[d]}`))}. Your coach will talk it through with you.`, time }
}
planner.addEventListener('change', plan)
plan()

const form = $('#visit-form')
const visitDays = openDays(new Date(), 1, 6)
$('#day').append(...visitDays.map((d, i) => new Option(longDate(d), i)))
$('#time').append(...times.map((t, i) => new Option(t, i)))
$('#use-week').addEventListener('click', () => {
  $('#week-note').textContent = week.text
  $('#week-note').hidden = false
  $('#time').value = week.time
})

form.addEventListener('submit', (e) => {
  e.preventDefault()
  let first
  for (const input of form.querySelectorAll('input')) {
    input.value = input.value.trim()
    const bad = !input.validity.valid
    input.setAttribute('aria-invalid', bad)
    $(`#${input.id}-err`).textContent = !bad ? '' : input.validity.typeMismatch ? 'Check the email address. It should look like name@example.com.' : input.dataset.missing
    if (bad) first ??= input
  }
  if (first) return first.focus()
  $('#done-title').textContent = `You’re booked, ${$('#name').value.split(/\s+/)[0]}.`
  $('#done-when').textContent = `${longDate(visitDays[$('#day').value])} at ${times[$('#time').value]}`
  form.hidden = true
  $('#done').hidden = false
  $('#done').focus()
})
$('#change').addEventListener('click', () => {
  $('#done').hidden = true
  form.hidden = false
  $('#day').focus()
})
