'use strict'
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const live = $('#copy-live')

/* ---------- copy to clipboard ---------- */
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch {}
  const ta = document.createElement('textarea')
  ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0'
  document.body.append(ta); ta.select()
  let ok = false
  try { ok = document.execCommand('copy') } catch {}
  ta.remove()
  return ok
}
for (const b of $$('[data-copy]')) {
  const label = $('.lbl', b)
  b.dataset.label = label.textContent
  b.addEventListener('click', async () => {
    const target = b.dataset.copy === '@tab'
      ? $('[role=tabpanel]:not([hidden]) pre', b.closest('.code-card'))
      : document.getElementById(b.dataset.copy)
    const ok = await copyText(target.textContent)
    if (!ok && !target.hidden) getSelection().selectAllChildren(target)
    label.textContent = ok ? 'Copied' : 'Press Ctrl+C'
    b.classList.toggle('copied', ok)
    live.textContent = ok ? 'Copied to clipboard' : 'Copy did not work. The text is selected; press Ctrl+C.'
    clearTimeout(b.timer)
    b.timer = setTimeout(() => { label.textContent = b.dataset.label; b.classList.remove('copied') }, 1800)
  })
}

/* ---------- blanks: typing fills every copy of that blank on the page ---------- */
for (const input of $$('[data-var]')) {
  const key = input.dataset.var
  input.addEventListener('input', () => {
    const v = input.value.trim()
    for (const m of $$(`mark.v[data-v="${key}"]`)) {
      m.textContent = v || `{{${key}}}`
      m.classList.toggle('empty', !v)
      if (!still) { m.classList.remove('pulse'); void m.offsetWidth; m.classList.add('pulse') }
    }
  })
}

/* ---------- code tabs ---------- */
for (const list of $$('[role=tablist]')) {
  const tabs = $$('[role=tab]', list)
  const pick = (t, focus) => {
    for (const x of tabs) {
      const on = x === t
      x.setAttribute('aria-selected', String(on))
      x.tabIndex = on ? 0 : -1
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on
    }
    if (focus) t.focus()
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t))
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true) }
    })
  })
}

/* ---------- library: search and team filter ---------- */
const search = $('#search')
if (search) {
  const cards = $$('.lcard'), count = $('[data-count]'), empty = $('[data-empty]')
  let cat = 'all'
  const apply = () => {
    const q = search.value.trim().toLowerCase()
    let n = 0
    for (const c of cards) {
      const ok = (cat === 'all' || c.dataset.cat === cat) && (!q || c.textContent.toLowerCase().includes(q))
      c.hidden = !ok
      if (ok) n++
    }
    count.textContent = n === 1 ? 'Showing 1 prompt' : `Showing ${n} prompts`
    empty.hidden = n > 0
  }
  const pick = (f) => {
    cat = f
    for (const c of $$('.chip')) c.setAttribute('aria-pressed', String(c.dataset.filter === f))
    apply()
  }
  for (const c of $$('.chip')) c.addEventListener('click', () => pick(c.dataset.filter))
  search.addEventListener('input', apply)
  $('[data-show-all]').addEventListener('click', () => { search.value = ''; pick('all'); search.focus() })
}

/* ---------- demo sign-up: checks the email, sends nothing ---------- */
const form = $('[data-join]')
if (form) {
  const plan = new URLSearchParams(location.search).get('plan')
  const radio = plan && $(`input[name=plan][value="${CSS.escape(plan)}"]`, form)
  if (radio) radio.checked = true
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const email = form.elements.email, err = $('#f-email-err')
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())
    email.setAttribute('aria-invalid', String(!ok))
    err.hidden = ok
    if (!ok) { err.textContent = 'Enter an email address, like name@company.com.'; email.focus(); return }
    const done = $('[data-done]')
    $('[data-done-plan]', done).textContent = form.elements.plan.value === 'team' ? 'your team trial' : 'Pro'
    form.hidden = true; done.hidden = false; done.focus()
  })
}
