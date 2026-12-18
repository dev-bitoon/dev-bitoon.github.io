(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  // Menu: close after picking a link (same-page anchors would leave it open).
  document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => a.closest('details').open = false))

  // Story photo: opens once, like a blind going up.
  const blinds = document.querySelectorAll('.blind')
  if (blinds.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.querySelector('.blind').classList.add('open'); io.unobserve(e.target) }
    }), {threshold: .2})
    // Watch the parent: a fully clipped element never counts as visible.
    blinds.forEach(b => io.observe(b.parentElement))
  } else blinds.forEach(b => b.classList.add('open'))

  // The first week: pinned, scroll picks the day. Without motion it stays a plain grid.
  const week = document.querySelector('.week')
  if (week && !calm) {
    week.classList.add('live')
    const track = week.querySelector('.week-track')
    const steps = [...week.querySelectorAll('.week-steps li')]
    const num = week.querySelector('.bigday b')
    const ticks = [...week.querySelectorAll('.bar7 i')]
    let shown = -1, queued = false
    const update = () => {
      queued = false
      const r = track.getBoundingClientRect()
      const p = Math.min(Math.max(-r.top / (r.height - innerHeight), 0), 1)
      const i = Math.min(steps.length - 1, Math.floor(p * steps.length))
      if (i === shown) return
      shown = i
      steps.forEach((li, k) => li.classList.toggle('on', k === i))
      const day = +steps[i].dataset.day
      num.textContent = day
      num.classList.remove('tick'); void num.offsetWidth; num.classList.add('tick')
      ticks.forEach((t, k) => t.classList.toggle('lit', k < day))
    }
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update) } }
    addEventListener('scroll', ask, {passive: true})
    addEventListener('resize', ask)
    update()
  }

  // Cat list filters.
  const filters = document.querySelector('.filters')
  if (filters) {
    const cards = [...document.querySelectorAll('.grid-cats > li')]
    const count = document.querySelector('.count')
    const empty = document.querySelector('.empty')
    const q = new URLSearchParams(location.search)
    for (const name of ['type', 'age']) {
      const box = filters.querySelector(`input[name=${name}][value="${q.get(name)}"]`)
      if (box) box.checked = true
    }
    if (q.get('first') === '1') filters.first.checked = true
    const apply = () => {
      const type = filters.type.value, age = filters.age.value, first = filters.first.checked
      let n = 0
      for (const li of cards) {
        const ok = (type === 'all' || li.dataset.type === type) && (age === 'all' || li.dataset.age === age) && (!first || li.dataset.first === '1')
        li.hidden = !ok
        if (ok) n++
      }
      count.textContent = `Showing ${n} of ${cards.length} cats`
      empty.hidden = n > 0
      const p = new URLSearchParams()
      if (type !== 'all') p.set('type', type)
      if (age !== 'all') p.set('age', age)
      if (first) p.set('first', '1')
      history.replaceState(null, '', p.size ? '?' + p : location.pathname)
    }
    filters.addEventListener('change', apply)
    document.querySelector('.reset').addEventListener('click', () => { filters.reset(); apply(); filters.querySelector('input').focus() })
    apply()
  }

  // Visit form: demo only, nothing leaves the page.
  const form = document.querySelector('#visit-form')
  if (form) {
    const cat = new URLSearchParams(location.search).get('cat')
    if (cat && form.cat.querySelector(`option[value="${cat}"]`)) form.cat.value = cat
    const say = (field, msg) => {
      const err = document.getElementById('e-' + field)
      err.textContent = msg
      const el = form.elements[field]
      const els = el instanceof RadioNodeList ? [...el] : [el]
      els.forEach(x => x.setAttribute('aria-invalid', msg ? 'true' : 'false'))
      return !msg
    }
    const check = {
      cat: () => say('cat', form.cat.value ? '' : 'Pick a cat, or choose "Not sure yet".'),
      slot: () => say('slot', form.slot.value ? '' : 'Pick a time for the visit.'),
      person: () => say('person', form.person.value.trim() ? '' : 'Tell us your name so we know who to expect.'),
      email: () => say('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value.trim()) ? '' : 'Enter an email like name@example.com.')
    }
    // Re-check while typing, so a fixed error clears before the visitor reaches the button.
    const recheck = e => { if (check[e.target.name] && e.target.getAttribute('aria-invalid') === 'true') check[e.target.name]() }
    form.addEventListener('input', recheck)
    form.addEventListener('change', recheck)
    form.addEventListener('submit', e => {
      e.preventDefault()
      const bad = Object.keys(check).filter(k => !check[k]())
      if (bad.length) { const el = form.elements[bad[0]]; (el instanceof RadioNodeList ? el[0] : el).focus(); return }
      const who = form.cat.value === 'suggest' ? 'two cats we pick for you' : form.cat.selectedOptions[0].text
      const done = document.querySelector('.done')
      done.querySelector('.who').textContent = who
      done.querySelector('.when').textContent = form.querySelector('input[name=slot]:checked').value
      form.hidden = true
      done.hidden = false
      done.querySelector('h2').focus()
    })
  }
})()
