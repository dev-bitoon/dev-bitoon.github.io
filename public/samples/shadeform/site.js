const $ = selector => document.querySelector(selector)
const cars = {
  // Mirror the existing rear-window reflection into the remaining side glass.
  // Coordinates follow the 1122 × 701 comparison frame.
  sedan: {
    label: 'Sedan', base: 179,
    side: 'M367 314 Q481 227 615 226 L596 328 418 334 Q421 290 386 301Z',
    reflection: 'matrix(-1.68 0 0 1.28 1715 -78)',
    end: 'M291 327 Q402 256 464 232 L476 232 Q405 252 319 327Z'
  },
  suv: {
    label: 'SUV', base: 229,
    side: 'M498 196 Q497 180 511 180 L611 183 Q626 184 627 200 L631 289 Q632 304 618 304 L517 303 Q503 303 503 288Z M661 204 Q659 186 676 187 L742 189 Q755 189 764 205 L792 253 Q800 268 799 294 Q798 306 787 305 L687 304 Q673 304 672 290Z',
    reflection: 'matrix(-1.93 0 0 1.08 1384 -14)',
    end: 'M142 233 L154 186 Q155 178 164 177 L237 170 Q245 170 243 181 L225 286 Q224 295 217 295 L192 295 Q188 233 142 233Z'
  },
  truck: {
    label: 'Truck', base: 199,
    side: 'M380 252 Q435 207 465 197 Q489 189 539 187 L532 284 395 289 Q397 251 380 252Z',
    reflection: 'matrix(-1.25 0 0 1.16 1265 -34)',
    end: 'M304 271 Q378 218 440 187 L443 189 Q383 224 314 272Z'
  }
}
const price = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2})
const slider = $('#split')
const tabs = document.querySelectorAll('[data-car]')
let selected = 'sedan'
function compare() {
  $('.comparison').style.setProperty('--cut', slider.value + '%')
  slider.setAttribute('aria-valuetext', slider.value + '% before, ' + (100 - slider.value) + '% after')
}
slider.oninput = compare
compare()
function showCar(key) {
  selected = key
  const car = cars[key]
  for (const button of tabs) button.setAttribute('aria-pressed', String(button.dataset.car === key))
  $('.before img').src = key + '.webp'
  $('#tinted-car').setAttribute('href', key + '.webp')
  $('#side-glass path').setAttribute('d', car.side)
  $('.after use').setAttribute('transform', car.reflection)
  $('#end-glass').setAttribute('d', car.end)
  $('#vehicle-title').textContent = car.label
  $('#base').textContent = price.format(car.base)
  slider.setAttribute('aria-label', 'Compare all ' + car.label + ' windows before and after tinting')
}
for (const tab of tabs) tab.onclick = () => showCar(tab.dataset.car)
showCar(selected)

const form = $('.quote-form')
const {project,vehicle,film,remove,material,area} = form.elements
const result = $('#result')
const notice = $('#notice')
let quote = ''
function updateForm() {
  const auto = project.value === 'auto'
  $('#auto').hidden = $('#auto').disabled = !auto
  $('#building').hidden = $('#building').disabled = auto
  result.hidden = true
  notice.textContent = ''
}
form.addEventListener('input', updateForm)
for (const link of document.querySelectorAll('[data-service],#car-quote')) {
  link.onclick = () => {
    project.value = link.dataset.service || 'auto'
    if (link.id === 'car-quote') vehicle.value = selected
    updateForm()
  }
}
form.onsubmit = event => {
  event.preventDefault()
  let total, description
  if (project.value === 'auto') {
    const car = cars[vehicle.value]
    total = car.base + Number(film.value) + (remove.checked ? 75 : 0)
    const style = film.selectedOptions[0].text.split(' (')[0]
    description = car.label + ' · ' + style + ' · Rear side windows and back glass' + (remove.checked ? ' · Old film removal' : '')
  } else {
    total = Number(material.value) * area.valueAsNumber
    description = [project.selectedOptions[0].text,material.selectedOptions[0].text,area.valueAsNumber+' sq ft'].join(' · ')
  }
  $('#summary').textContent = description
  $('#price').textContent = price.format(total)
  quote = ['Shadeform — Window film quote', description, 'Estimated price: '+price.format(total),
    $('#result .fine').textContent, '28 Foundry Lane, Crestvale, CA · (209) 555-0148'].join('\n')
  $('#whatsapp').href = 'https://wa.me/?text=' + encodeURIComponent(quote)
  result.hidden = false
  result.focus({preventScroll:true})
  result.scrollIntoView({block:'nearest'})
}
$('#download').onclick = () => {
  const url = URL.createObjectURL(new Blob([quote], {type:'text/plain;charset=utf-8'}))
  const file = Object.assign(document.createElement('a'), { href:url, download:'shadeform-quote.txt' })
  file.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  notice.textContent = 'Your quote download has started.'
}
if (navigator.share) {
  $('#share').hidden = false
  $('#share').onclick = async () => {
    try { await navigator.share({title:'Shadeform quote', text:quote}) }
    catch (error) {
      if (error.name !== 'AbortError') notice.textContent = 'Sharing is unavailable here. Save the quote to share it as a file.'
    }
  }
}
updateForm()
form.hidden = false
