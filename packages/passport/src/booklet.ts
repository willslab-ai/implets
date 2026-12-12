import { cardFilename, downloadFile, exportShareCardPng } from './card.js'
import { mountImpletSvg } from '@implets/core'
import { createArt, escapeText, rotations } from './art.js'
import {
  covers,
  papers,
  signatures,
  paginateVisas,
  project,
  safeHref,
  type PassportPublic,
  type Styles
} from './model.js'

export interface BookletOptions {
  initialPage?: string
  owner?: boolean
  registryResolved?: boolean
  backCoverSlot?: HTMLElement | null
  studioHref?: string
  onPageChange?: (id: string) => void
  onShare?: (data: PassportPublic) => void
  onStyleChange?: (styles: Styles) => void
}
export function mountPassport(target: HTMLElement, input: unknown, options: BookletOptions = {}) {
  const doc = target.ownerDocument,
    win = doc.defaultView!
  let opts = { ...options },
    data = project(input, opts.registryResolved)
  const root = doc.createElement('section'),
    art = createArt()
  root.className = 'passport pp-reader'
  root.tabIndex = 0
  root.innerHTML =
    '<div class="desk"><div class="pp-stage"><div class="pp-spread" aria-label="Booklet pages"></div></div></div><nav aria-label="Booklet navigation"><button class="pp-prev">← Prev</button><div class="pp-jump"></div><button class="pp-next">Next →</button></nav><p class="pp-position" aria-live="polite"></p>'
  target.append(root)
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!
  const stage = $('.pp-stage'),
    spread = $('.pp-spread'),
    prev = $<HTMLButtonElement>('.pp-prev'),
    next = $<HTMLButtonElement>('.pp-next')
  const narrow = win.matchMedia('(orientation:portrait) and (max-width:640px)'),
    short = win.matchMedia('(orientation:landscape) and (max-height:500px)'),
    reduce = win.matchMedia('(prefers-reduced-motion:reduce)')
  const live: Array<() => void> = []
  const events = new AbortController(),
    listener = { signal: events.signal }
  let selected = opts.initialPage ?? 'cover',
    shift = 0,
    groupIndex = 0,
    groups: string[][] = [],
    finish: (() => void) | undefined
  function fit() {
    const width = narrow.matches ? 400 : 800
    const modal = root.closest('dialog')
    const available = modal
      ? modal.clientHeight - (stage.getBoundingClientRect().top - modal.getBoundingClientRect().top)
      : win.innerHeight - stage.getBoundingClientRect().top
    const height = short.matches ? Math.max(1, available - 40)
      : modal ? Math.max(220, available - $('nav').offsetHeight - $('.pp-position').offsetHeight - (narrow.matches ? 48 : 78)) : 568
    const scale = Math.min(1, stage.clientWidth / width, height / 568)
    spread.style.width = width + 'px'
    spread.style.transform = 'translateX(-50%) scale(' + scale + ') translateX(' + shift + 'px)'
    stage.style.height = 568 * scale + 'px'
  }
  function fitInterior() {
    const entries = spread.querySelector<HTMLElement>('.entries')
    if (entries) {
      const leaf = entries.closest<HTMLElement>('.leaf')!
      entries.style.fontSize = ''
      let size = parseFloat(win.getComputedStyle(entries).fontSize)
      while (leaf.scrollHeight > leaf.clientHeight && size > 4) {
        size -= 0.5
        entries.style.fontSize = size + 'px'
      }
    }
    const row = spread.querySelector<HTMLElement>('.pp-sigrow')
    const sig = row?.querySelector<HTMLElement>('.sig')
    if (row && sig) {
      sig.style.zoom = ''
      const width = sig.getBoundingClientRect().width
      if (width > row.getBoundingClientRect().width)
        sig.style.zoom = String(row.getBoundingClientRect().width / width)
    }
  }
  function select(key: keyof Styles, label: string, items: readonly string[]) {
    return (
      '<label>' +
      label +
      '<select aria-label="' +
      label +
      '" name="' +
      key +
      '">' +
      items.map(id => '<option' + (data[key] === id ? ' selected' : '') + '>' + id + '</option>').join('') +
      '</select></label>'
    )
  }
  function render() {
    finish?.()
    live.splice(0).forEach(release => release())
    const pages = paginateVisas(data.stamps),
      privatePage = opts.owner && opts.backCoverSlot
    const ids = [
      'cover',
      'notice',
      'bio',
      ...pages.map((_, i) => 'visas:' + (i + 1)),
      'records',
      ...(privatePage ? ['security'] : [])
    ]
    if (!ids.includes(selected))
      selected = /^visas:[1-9]\d*$/.test(selected)
        ? 'visas:' + pages.length
        : selected === 'security'
          ? 'records'
          : 'cover'
    groups = narrow.matches
      ? ids.map(id => [id])
      : [
          ['cover'],
          ...ids
            .slice(1)
            .filter((_, i) => i % 2 === 0)
            .map((_, i) => ids.slice(1 + 2 * i, 3 + 2 * i))
        ]
    groupIndex = groups.findIndex(g => g.includes(selected))
    const visible = groups[groupIndex],
      slots =
        narrow.matches || visible.length === 2
          ? visible
          : selected === 'cover'
            ? ['', 'cover']
            : [...visible, '']
    shift = slots[0] === '' ? -200 : slots[1] === '' ? 200 : 0
    function leaf(id: string) {
      if (!id) return '<div class="blank"></div>'
      if (id === 'cover') return art.coverHtml(data.coverStyle, { w: 400, h: 568, crestW: 190 })
      let body = ''
      if (id === 'notice') {
        const picker =
          opts.owner && opts.onStyleChange
            ? '<form class="styles">' +
              select('coverStyle', 'Cover', covers) +
              select('pageStyle', 'Interior', papers) +
              select('signatureStyle', 'Signature', signatures) +
              '<button disabled>Save style</button></form>'
            : ''
        body =
          '<h2>To all worlds<br>of the registry</h2><p class="proclamation">Grant this Implet safe passage, a little charging time, and room for one more adventure. May every world leave its mark.</p><div class="imprint">' +
          art.seal(52) +
          data.stampCount +
          ' STAMPS COLLECTED</div>' +
          picker +
          '<div class="actions"><button data-share>Share Passport card</button></div>'
      } else if (id === 'bio') body = art.bioHtml(data, !reduce.matches)
      else if (id.startsWith('visas:')) {
        body =
          (data.stampCount > data.stamps.length
            ? '<small>Partial collection · ' + data.stamps.length + ' of ' + data.stampCount + ' stamps</small>'
            : '') +
          '<div class="visas">' +
          pages[Number(id.slice(6)) - 1].map((s, i) => art.stampSvg(s, 149, rotations[i])).join('') +
          '</div>'
      } else if (id === 'records') {
        body =
          '<h2>World records</h2>' +
          (data.records.length
            ? '<dl class="entries" style="--rows:' +
              data.records.length +
              '">' +
              data.records
                .map(
                  r =>
                    '<div><dt>' +
                    escapeText(r.game) +
                    '</dt><dd>' +
                    escapeText(r.label) +
                    ' · <b>' +
                    escapeText(r.value) +
                    '</b> ' +
                    escapeText(r.detail ?? '') +
                    '</dd></div>'
                )
                .join('') +
              '</dl>'
            : '<p>No records yet.</p>')
      } else body = '<div data-private></div>'
      return (
        '<article data-leaf="' +
        id +
        '" class="leaf paper ip-' +
        data.pageStyle +
        (id === 'bio' ? ' data' : '') +
        '"><div class="head"><span>' +
        id.split(':')[0].toUpperCase() +
        '</span><span>S01</span></div>' +
        body +
        '<footer class="folio"><span>IMPLETS UNIVERSAL REGISTRY</span><span>PAGE ' +
        String(ids.indexOf(id) + 1).padStart(2, '0') +
        '</span></footer></article>'
      )
    }
    spread.innerHTML = slots.map(leaf).join('')
    const slot = $('[data-private]')
    if (slot && privatePage) slot.append(privatePage)
    const href = opts.owner && safeHref(opts.studioHref, doc.baseURI)
    if (href && $('.actions')) {
      const link = doc.createElement('a')
      link.href = href
      link.textContent = 'Customize in Implets Studio ↗'
      $('.actions').prepend(link)
    }
    const form = $<HTMLFormElement>('.styles')
    if (form) {
      const styles = () => Object.fromEntries(new FormData(form)) as unknown as Styles
      form.onchange = () => {
        form.querySelector('button')!.disabled = Object.entries(styles()).every(
          ([k, v]) => data[k as keyof Styles] === v
        )
      }
      form.onsubmit = e => {
        e.preventDefault()
        opts.onStyleChange?.(styles())
      }
    }
    const share = $<HTMLButtonElement>('[data-share]')
    if (share)
      share.onclick = async () => {
        if (opts.onShare) {
          opts.onShare(data)
          return
        }
        const source = data
        share.disabled = true
        const card = await exportShareCardPng(source, opts.registryResolved)
        if (!share.isConnected || data !== source) return
        share.disabled = false
        if (card.ok) downloadFile(card.value, cardFilename(source.displayName))
        else $('.pp-position').textContent = card.message
      }
    const jump = $('.pp-jump')
    jump.replaceChildren()
    for (const [id, label] of [
      ['cover', 'Cover'],
      ...(narrow.matches ? [['notice', 'Notice']] : []),
      ['bio', 'Bio'],
      ['visas:1', 'Visas'],
      ['records', 'Records'],
      ...(privatePage ? [['security', 'Security']] : [])
    ]) {
      const button = doc.createElement('button')
      button.textContent = label
      if (
        selected === id ||
        (!narrow.matches && id === 'bio' && selected === 'notice') ||
        (id === 'visas:1' && selected.startsWith('visas:'))
      )
        button.setAttribute('aria-current', 'page')
      button.onclick = () => goTo(id)
      jump.append(button)
    }
    prev.disabled = groupIndex === 0
    next.disabled = groupIndex === groups.length - 1
    $('.pp-position').textContent = visible
      .map(id =>
        id.startsWith('visas:')
          ? 'Visa ' + id.slice(6) + ' of ' + pages.length
          : id[0].toUpperCase() + id.slice(1)
      )
      .join(' / ')
    spread.querySelectorAll<SVGSVGElement>('[data-live] svg').forEach(svg => live.push(mountImpletSvg(svg)))
    fitInterior()
    fit()
  }
  function goTo(id: string) {
    finish?.()
    const old = Array.from(spread.children) as HTMLElement[],
      from = groupIndex
    selected = id
    render()
    opts.onPageChange?.(selected)
    if (from === groupIndex || reduce.matches) return
    const forward = groupIndex > from,
      single = narrow.matches,
      side = single ? 0 : forward ? 1 : 0
    const layer = doc.createElement('div'),
      flip = doc.createElement('div')
    layer.className = 'turn'
    layer.inert = true
    flip.className = 'flip'
    const turning = old[side],
      reveal = spread.children[single ? 0 : 1 - side] as HTMLElement
    const back = doc.createElement('div')
    back.className = 'back leaf paper ip-' + data.pageStyle
    // Move the real reveal page into the turning layer to keep all SVG IDs unique.
    const placeholder = doc.createElement('div')
    placeholder.className = 'blank'
    reveal.replaceWith(placeholder)
    if (!single) {
      old[1 - side].style.left = (1 - side) * 400 + 'px'
      layer.append(old[1 - side])
    }
    const front = single && !forward ? reveal : turning
    if (single && !forward) layer.append(turning)
    front.classList.add('front')
    if (!single) reveal.classList.add('back')
    flip.append(front, single ? back : reveal)
    if (single && forward) placeholder.append(reveal)
    layer.append(flip)
    spread.append(layer)
    flip.style.left = side * 400 + 'px'
    flip.style.transformOrigin = single || forward ? 'left center' : 'right center'
    const start = single && !forward ? -180 : 0,
      end = forward ? -180 : single ? 0 : 180
    const animation = flip.animate(
      [{ transform: 'rotateY(' + start + 'deg)' }, { transform: 'rotateY(' + end + 'deg)' }],
      { duration: 650, easing: 'cubic-bezier(.45,.05,.3,1)' }
    )
    finish = () => {
      animation.cancel()
      reveal.classList.remove('front', 'back')
      placeholder.replaceWith(reveal)
      layer.remove()
      finish = undefined
    }
    animation.onfinish = finish
  }
  prev.onclick = () => goTo(groups[groupIndex - 1][0])
  next.onclick = () => goTo(groups[groupIndex + 1][0])
  let swipe: [number, number] | undefined
  stage.onpointerdown = e => {
    if (e.pointerType !== 'mouse') swipe = [e.clientX, e.clientY]
  }
  stage.onpointercancel = () => {
    swipe = undefined
  }
  stage.onpointerup = e => {
    if (!swipe) return
    const dx = e.clientX - swipe[0],
      dy = e.clientY - swipe[1]
    swipe = undefined
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) (dx < 0 ? next : prev).click()
  }
  root.addEventListener(
    'keydown',
    e => {
      if ((e.target as Element).closest('input,select,textarea') || e.altKey || e.metaKey || e.ctrlKey) return
      if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault()
        ;(e.key === 'ArrowRight' ? next : prev).click()
      }
    },
    listener
  )
  const observer = new ResizeObserver(fit)
  observer.observe(target)
  const dialog = root.closest('dialog')
  if (dialog) observer.observe(dialog)
  doc.fonts?.addEventListener('loadingdone', fitInterior, listener)
  win.addEventListener('resize', fit, listener)
  for (const media of [narrow, reduce]) media.addEventListener('change', render, listener)
  render()
  return {
    goTo,
    update(nextData: unknown, nextOptions: Partial<BookletOptions> = {}) {
      opts = { ...opts, ...nextOptions }
      // Remove owner content even if projection of the replacement fails.
      finish?.()
      try {
        data = project(nextData, opts.registryResolved)
      } finally {
        render()
      }
    },
    destroy() {
      finish?.()
      live.splice(0).forEach(fn => fn())
      observer.disconnect()
      events.abort()
      root.remove()
    }
  }
}
