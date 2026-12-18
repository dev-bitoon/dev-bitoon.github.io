export type FunnelTag = 'Lead Capture' | 'Booking' | 'Checkout' | 'Website'

export type Funnel = {
  file: string
  label: string
  tag: FunnelTag
  desc: string
  /** Public subfolder the HTML + thumbnail live under. Default 'funnels'. */
  dir?: 'funnels' | 'samples'
}

/**
 * Full websites appear first, then the original template samples.
 *
 * To add your own: drop the page's HTML in public/funnels/ (single pages) or
 * public/samples/ (full websites), add an entry here, then run
 * `node scripts/make-thumbs.mjs` to render its thumbnails.
 */

const funnel = (n: string, tag: FunnelTag): Funnel => ({
  file: `placeholder-funnel-${n}.html`,
  label: `Placeholder Funnel ${n}`,
  tag,
  desc: 'PLACEHOLDER - tell me what to put here: who this page was for and what it does.',
})

const site = (n: string): Funnel => ({
  file: `placeholder-site-${n}.html`,
  label: `Placeholder Website ${n}`,
  tag: 'Website',
  desc: 'PLACEHOLDER - tell me what to put here: the client, the industry, and what the site had to do.',
  dir: 'samples',
})

export const bookingFunnel: Funnel[] = [
  funnel('04', 'Booking'),
  funnel('05', 'Booking'),
  funnel('06', 'Booking'),
]

export const featuredSites: Funnel[] = [
  {
    file: 'shadeform/index.html',
    label: 'Shadeform — Window Tinting',
    tag: 'Website',
    desc: 'Compare window films, preview tint by vehicle and calculate an installation quote.',
    dir: 'samples',
  },
  {
    file: 'velmora/index.html',
    label: 'Velmora Motors',
    tag: 'Website',
    desc: 'Browse luxury cars by category and prepare a private viewing request.',
    dir: 'samples',
  },
  {
    file: 'pangasinan-heritage/index.html',
    label: 'Pangasinan Heritage',
    tag: 'Website',
    desc: 'Explore destinations, festivals, crafts and food through an interactive guide to Pangasinan.',
    dir: 'samples',
  },
  {
    file: 'halfpast/index.html',
    label: 'Halfpast — Fitness Gym',
    tag: 'Website',
    desc: 'See how a one-hour session runs, plan a training week and book a free visit.',
    dir: 'samples',
  },
  {
    file: 'rigvanta/index.html',
    label: 'Rigvanta — PC Parts & Custom Builds',
    tag: 'Website',
    desc: 'Self-initiated PC storefront with searchable components, custom build configurations, and a saved demo cart.',
    dir: 'samples',
  },
  {
    file: 'norvane/index.html',
    label: 'Norvane — Clear Aligners',
    tag: 'Website',
    desc: 'Drag through a six-month straightening plan, price it and book a free scan.',
    dir: 'samples',
  },
  {
    file: 'tarnhald/index.html',
    label: 'Tarnhald — Hand-Forged Knives',
    tag: 'Website',
    desc: 'Pick a blade shape, steel and handle, see the knife and its price change, then request a drawing.',
    dir: 'samples',
  },
  {
    file: 'aubrell/index.html',
    label: 'Aubrell — Real Estate',
    tag: 'Website',
    desc: 'A 20-page estate agency site: filter homes to buy or rent, browse each home\'s photos and book a viewing.',
    dir: 'samples',
  },
  {
    file: 'ostrand/index.html',
    label: 'Ostrand — Home Furniture Shop',
    tag: 'Website',
    desc: 'A 17-page furniture shop with a spinning 3D chair: filter 13 pieces, add them to a cart and try the demo checkout.',
    dir: 'samples',
  },
  {
    file: 'promptyard/index.html',
    label: 'Promptyard — AI Prompt Library (SaaS)',
    tag: 'Website',
    desc: 'A 16-page SaaS site: search 12 tested prompts, fill in their blanks and copy the prompt or its Python and JavaScript code.',
    dir: 'samples',
  },
  {
    file: 'spindle/index.html',
    label: 'Spindle & Sleeve — Vinyl Record Store',
    tag: 'Website',
    desc: 'A 31-page record shop: spin the cover wheel, filter graded records, play generated previews on a turntable and try the demo crate checkout.',
    dir: 'samples',
  },
  {
    file: 'mossgate/index.html',
    label: 'Mossgate Cat House — Cat Rescue',
    tag: 'Website',
    desc: 'A 16-page cat rescue: scroll through a new cat\'s first week, filter twelve cats by temperament and book a demo visit.',
    dir: 'samples',
  },
  {
    file: 'brackwell/index.html',
    label: 'Brackwell — Workwear Shop',
    tag: 'Website',
    desc: 'A 14-page workwear shop: swap jackets in the hero as the page takes on each colour, filter ten pieces and check out with a demo bag.',
    dir: 'samples',
  },
]

export const websiteFunnel = [...featuredSites, ...['01', '02'].map(site)]

/**
 * Tag -> color map. Brand-external colors that identify the page type, passed
 * to CSS via an inline --tag-color custom property.
 */
export const tagColors: Record<FunnelTag, string> = {
  'Lead Capture': '#8b5cf6',
  Booking: '#ec4899',
  Checkout: '#f59e0b',
  Website: '#FF7A1A',
}
