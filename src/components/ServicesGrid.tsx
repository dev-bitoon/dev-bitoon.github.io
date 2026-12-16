import { Link } from 'react-router-dom'
import { ArrowUpRight, CheckCircle } from '@/components/slab'
import { services } from '@/data/services'

export default function ServicesGrid() {
  return (
    <section className="pgrid sgrid" aria-labelledby="services-title">
      <header className="pgrid__head">
        <span className="pgrid__eyebrow">Services</span>
        <h1 className="pgrid__title" id="services-title">Websites and apps</h1>
      </header>
      <div className="home__glass">
        <ul className="bento sgrid__services" role="list">
          {services.map(({ title, Icon, description, examples }) => (
            <li className="bento__card sgrid__service" key={title}>
              <span className="bento__icon"><Icon size={21} weight="fill" aria-hidden="true" /></span>
              <h2 className="bento__title">{title}</h2>
              <p>{description}</p>
              <ul className="sgrid__examples" role="list">
                {examples.map(example => (
                  <li key={example}>
                    <CheckCircle size={19} weight="duotone" aria-hidden="true" />
                    {example}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
      <Link to="/contact" className="home__cta">Get in touch <ArrowUpRight size={16} weight="bold" aria-hidden="true" /></Link>
    </section>
  )
}
