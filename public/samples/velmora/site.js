const menu = document.querySelector('.menu')
const navigation = document.querySelector('#navigation')
function openMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  navigation.classList.toggle('open', open)
}
menu.onclick = () => openMenu(!navigation.classList.contains('open'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) openMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    openMenu(false)
    menu.focus()
  }
})
document.querySelector('header').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) openMenu(false)
})

const cars = [
  ['coupe','Porsche 911 Carrera','Performance','Flat-six · Coupé','138,500'],
  ['hero','Lamborghini Huracán','Performance','V10 · Coupé','289,000'],
  ['porsche','Porsche Panamera','Luxury','Four doors · Automatic','119,500'],
  ['tesla','Tesla Model Y','SUVs Electric','Electric · Crossover','47,500'],
  ['amg','Mercedes-AMG GT','Performance','V8 · Coupé','157,000'],
  ['bmw','BMW 5 Series','Luxury','Four doors · Saloon','64,500'],
  ['ferrari','Ferrari 458 Italia','Performance','V8 · Coupé','249,000']
]
const form = document.querySelector('form')
const output = form.querySelector('output')
const grid = document.querySelector('#cars')
const picker = document.querySelector('#model-picker')
const selected = document.querySelector('#selected')
function inspect(index) {
  picker.value = index
  const [image,name,,spec,price] = cars[index]
  for (const item of grid.children) item.setAttribute('aria-pressed',item.value === String(index))
  selected.innerHTML = `<img loading="lazy" src="${image}.webp" alt="${name}">
    <div class="price"><div><h3>${name}</h3><p>${spec} · $${price}</p></div>
    <a class="cta" href="#visit" data-car="${name}">Plan viewing <span>↘</span></a></div>`
}
cars.forEach(([,name,category],index) => {
  form.elements.car.add(new Option(name,name))
  const item = document.createElement('button')
  item.value = index
  item.dataset.category = category
  item.textContent = name
  item.onclick = () => inspect(index)
  grid.append(item)
  picker.add(new Option(name,index))
})
picker.onchange = () => inspect(picker.value)
inspect(0)
const filters = document.querySelectorAll('.filters button')
filters.forEach(button => button.onclick = () => {
  filters.forEach(item => item.setAttribute('aria-pressed',item === button))
  for (const item of grid.children) {
    item.hidden = button !== filters[0] && !item.dataset.category.split(' ').includes(button.textContent)
    picker.options[item.value].hidden = item.hidden
    picker.options[item.value].disabled = item.hidden
  }
  inspect(grid.querySelector('button:not([hidden])').value)
})
document.querySelector('#featured').onclick = () => filters[0].click()
document.addEventListener('click', event => {
  const link = event.target.closest('[data-car]')
  if (!link) return
  form.elements.car.value = link.dataset.car
  output.textContent = ''
})
const today = new Date()
form.elements.date.min = new Date(today - today.getTimezoneOffset()*60000).toISOString().slice(0,10)
form.oninput = () => { output.textContent = '' }
form.onsubmit = event => {
  event.preventDefault()
  const {car, date, visitor} = form.elements
  const request = `Private viewing request\n\nI would like to view the ${car.value} on ${date.value}. Please confirm availability.\n\n${visitor.value.trim()}\n`
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([request],{type:'text/plain'}))
  link.download = 'velmora-viewing.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),1000)
  output.textContent = 'Download started. Your request is ready to share. No booking has been made.'
}
