import type { CSSProperties } from 'react'
import { SquaresFour, Toolbox } from '@/components/slab'
import { orbitTools } from '@/data/tools'
import '@/styles/tools-orbit.css'

export default function ToolsOrbit() {
  return (
    <section className="bento__card tools-orbit" aria-labelledby="orbit-title">
      <div className="bento__label">
        <span className="bento__icon"><Toolbox size={20} weight="fill" aria-hidden="true" /></span>
        <h2 className="bento__title" id="orbit-title">Tools I mostly use</h2>
      </div>
      <div className="tools-orbit__stage">
        <span className="tools-orbit__hub" aria-hidden="true">
          <SquaresFour weight="fill" size="62%" />
        </span>
        <ul className="tools-orbit__ring" role="list">
          {orbitTools.map(({ name, iconPath }, i) => (
            <li
              key={name}
              className="tools-orbit__position"
              style={{ '--angle': (i * 360 / orbitTools.length - 90) + 'deg' } as CSSProperties}
            >
              <span className="tools-orbit__tile" title={name}>
                <img src={iconPath} alt={name} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
