const $ = (s) => document.querySelector(s)
const money = (n) => '$' + n.toLocaleString('en-US')

// name, base price, blade length in mm
const SHAPES = { chef: ["Chef's knife", 320, 220], cleaver: ['Vegetable cleaver', 290, 175], field: ['Field knife', 240, 125], carver: ['Carving knife', 340, 260] }
// name, extra price, weeks
const STEELS = { carbon: ['forge-black carbon steel', 0, 8], pattern: ['pattern-welded steel', 180, 12] }
const HANDLES = { walnut: ['walnut', 0], bogoak: ['bog oak', 40], ash: ['ash', 0] }

const form = $('#order')
const layers = document.querySelectorAll('[data-layer]')

function choice() {
  const data = new FormData(form)
  const [shape, steel, handle] = ['shape', 'steel', 'handle'].map((k) => data.get(k))
  const [shapeName, base, length] = SHAPES[shape]
  const [steelName, steelExtra, weeks] = STEELS[steel]
  const [handleName, handleExtra] = HANDLES[handle]
  return { shape, steel, handle, shapeName, steelName, handleName, length, weeks, price: base + steelExtra + handleExtra }
}

function update() {
  const c = choice()
  const on = [`blade-${c.shape}-${c.steel}`, `handle-${c.handle}`]
  layers.forEach((img) => img.classList.toggle('on', on.includes(img.dataset.layer)))
  $('#preview').setAttribute('aria-label', `${c.shapeName} in ${c.steelName} with a ${c.handleName} handle`)
  $('#price').textContent = money(c.price)
  $('#weeks').textContent = `${c.weeks} weeks`
  $('#length').textContent = `${c.length} mm`
}
form.addEventListener('change', update)

// A shape tile starts the commission with that shape picked.
document.querySelectorAll('.tile[data-shape]').forEach((tile) => tile.addEventListener('click', () => {
  form.elements.shape.value = tile.dataset.shape
  update()
}))

form.onsubmit = (event) => {
  event.preventDefault()
  let first
  for (const input of form.querySelectorAll('.field input')) {
    input.value = input.value.trim()
    const bad = !input.value || (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value))
    input.setAttribute('aria-invalid', String(bad))
    $(`#${input.id}-err`).textContent = !bad ? '' : input.value ? input.dataset.wrong : input.dataset.missing
    if (bad) first ??= input
  }
  if (first) return first.focus()
  const c = choice()
  $('#done-title').textContent = `Drawing requested, ${$('#name').value.split(/\s+/)[0]}.`
  $('#done-text').textContent = `${c.shapeName}, ${c.length} mm, in ${c.steelName} with a ${c.handleName} handle: about ${money(c.price)} and ${c.weeks} weeks. In a real workshop the smith would email you a sketch within a week. This demo sent nothing.`
  form.hidden = true
  $('#done').hidden = false
  $('#done').focus()
}

$('#change').onclick = () => {
  $('#done').hidden = true
  form.hidden = false
  form.querySelector('input:checked').focus()
}

update()
