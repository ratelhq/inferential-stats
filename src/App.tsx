import { useEffect, useMemo, useRef, useState } from 'react'
import chapters from './chapters.json'

type Video = { n: number; id: string; title: string; channel: string; lang: string; topic: string; note?: string }
type Chapter = { n: number; title: string; desc: string; videos: Video[] }
const CH = chapters as Chapter[]
const VIDEOS: Video[] = CH.flatMap((c) => c.videos)
const PDF = 'guide-examen-statistique-inferentielle.pdf'
const TABLES = 'tables-statistiques-bd2c.pdf'
const COURSE_PDFS = [
  { file: 'cours-probabilites-statistique-2026-2027.pdf', dl: 'Cours_Probabilites_Statistique_Moussaten_2026-2027.pdf', title: 'Probabilités & Statistique · Cours et exercices', sub: 'S. Moussaten · FSAC · 2026-2027 · 72 pages' },
  { file: 'cours-statistique-inferentielle-BD2C.pdf', dl: 'Cours_Statistique_Inferentielle_BD2C_Moussaten.pdf', title: 'Statistique inférentielle · Cours et exercices', sub: 'S. Moussaten · Master BD2C · 93 pages' },
]
const SESSIONS = [
  { n: 1, id: 'PYmJ378AJ78' },
  { n: 2, id: 'PD94nw5cKuI' },
  { n: 3, id: 'B4auv0EQZ2Y' },
]
const YT = (id: string) => `https://www.youtube.com/watch?v=${id}`
const YT_HOST = (() => { try { const q = new URLSearchParams(location.search).get('player'); if (q === 'youtube') localStorage.setItem('stats:player', 'youtube'); if (q === 'private') localStorage.removeItem('stats:player'); return localStorage.getItem('stats:player') === 'youtube' ? 'https://www.youtube.com' : 'https://www.youtube-nocookie.com' } catch { return 'https://www.youtube-nocookie.com' } })()
const KEY = 'stats:v3'
const OLD_KEY = 'stats:v2'
const KNOWN = new Set(VIDEOS.map((v) => v.id))
const LEGACY = ["razAek6dRlc", "_ip2dV_BUTM", "ZQ4F7LfSCWg", "GysL1Qpp1ZA", "SWmkdKxXf_I", "Pc5kJBkPDbo", "JP1QKbDUCUc", "0F7P75zXIVE", "67CihQ5qRGQ", "zktT6VbQ74w", "xMmfPUoBTtM", "1gMq2TJwSh0", "TPYwJGf_vZg", "obbgLyTmgsY", "4mIUw7b324Y", "T0sZmZ75qG8", "2aphaT3zbk8", "8P0f6d0mx2M", "CCxayNWjAjc", "J0rLwkU0b6Y", "FxREenh3fgE", "34pLkrfq1qc", "1R6CiXwEOKs", "7XtpTEW7AP8", "lumk-ZyfXyE", "1_c3DIqRpIs", "DgRgIJrd7UQ", "qWxJkq7QFWY", "YJonxf9r5iQ", "7dH9y2hNWIY", "oeyU5Ui5lQw", "f7gfCutYXbU", "-Xn1nmHjnHU", "cVpo6yuesuw", "UOcPyVSiEpk", "reo8fj8bwzM", "6rTUKQf3nrY", "6ATLYI2X_78"]
const asset = (p: string) => import.meta.env.BASE_URL + p

const load = (): string[] => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '')
    if (Array.isArray(s)) return s.filter((x) => typeof x === 'string' && KNOWN.has(x))
  } catch { /* fall through */ }
  try {
    const o = JSON.parse(localStorage.getItem(OLD_KEY) || '')
    if (Array.isArray(o)) return o.map((n) => LEGACY[Number(n) - 1]).filter(Boolean)
  } catch { /* ignore */ }
  return []
}

const SEAL = 'M22.90 12.00 L22.85 12.43 L22.70 12.84 L22.46 13.24 L22.15 13.61 L21.81 13.95 L21.45 14.27 L21.12 14.57 L20.82 14.87 L20.58 15.16 L20.41 15.48 L20.30 15.83 L20.26 16.21 L20.26 16.63 L20.29 17.08 L20.31 17.56 L20.32 18.04 L20.27 18.52 L20.16 18.97 L19.97 19.37 L19.71 19.71 L19.37 19.97 L18.97 20.16 L18.52 20.27 L18.04 20.32 L17.56 20.31 L17.08 20.29 L16.63 20.26 L16.21 20.26 L15.83 20.30 L15.48 20.41 L15.16 20.58 L14.87 20.82 L14.57 21.12 L14.27 21.45 L13.95 21.81 L13.61 22.15 L13.24 22.46 L12.84 22.70 L12.43 22.85 L12.00 22.90 L11.57 22.85 L11.16 22.70 L10.76 22.46 L10.39 22.15 L10.05 21.81 L9.73 21.45 L9.43 21.12 L9.13 20.82 L8.84 20.58 L8.52 20.41 L8.17 20.30 L7.79 20.26 L7.37 20.26 L6.92 20.29 L6.44 20.31 L5.96 20.32 L5.48 20.27 L5.03 20.16 L4.63 19.97 L4.29 19.71 L4.03 19.37 L3.84 18.97 L3.73 18.52 L3.68 18.04 L3.69 17.56 L3.71 17.08 L3.74 16.63 L3.74 16.21 L3.70 15.83 L3.59 15.48 L3.42 15.16 L3.18 14.87 L2.88 14.57 L2.55 14.27 L2.19 13.95 L1.85 13.61 L1.54 13.24 L1.30 12.84 L1.15 12.43 L1.10 12.00 L1.15 11.57 L1.30 11.16 L1.54 10.76 L1.85 10.39 L2.19 10.05 L2.55 9.73 L2.88 9.43 L3.18 9.13 L3.42 8.84 L3.59 8.52 L3.70 8.17 L3.74 7.79 L3.74 7.37 L3.71 6.92 L3.69 6.44 L3.68 5.96 L3.73 5.48 L3.84 5.03 L4.03 4.63 L4.29 4.29 L4.63 4.03 L5.03 3.84 L5.48 3.73 L5.96 3.68 L6.44 3.69 L6.92 3.71 L7.37 3.74 L7.79 3.74 L8.17 3.70 L8.52 3.59 L8.84 3.42 L9.13 3.18 L9.43 2.88 L9.73 2.55 L10.05 2.19 L10.39 1.85 L10.76 1.54 L11.16 1.30 L11.57 1.15 L12.00 1.10 L12.43 1.15 L12.84 1.30 L13.24 1.54 L13.61 1.85 L13.95 2.19 L14.27 2.55 L14.57 2.88 L14.87 3.18 L15.16 3.42 L15.48 3.59 L15.83 3.70 L16.21 3.74 L16.63 3.74 L17.08 3.71 L17.56 3.69 L18.04 3.68 L18.52 3.73 L18.97 3.84 L19.37 4.03 L19.71 4.29 L19.97 4.63 L20.16 5.03 L20.27 5.48 L20.32 5.96 L20.31 6.44 L20.29 6.92 L20.26 7.37 L20.26 7.79 L20.30 8.17 L20.41 8.52 L20.58 8.84 L20.82 9.13 L21.12 9.43 L21.45 9.73 L21.81 10.05 L22.15 10.39 L22.46 10.76 L22.70 11.16 L22.85 11.57Z'
const Seal = () => (
  <svg className="seal" viewBox="0 0 24 24" aria-hidden="true">
    <path className="seal-bg" d={SEAL} />
    <path className="seal-ck" d="m7.6 12.4 3 3 5.9-6.2" />
  </svg>
)
const ArrowL = () => (
  <svg className="ar al" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path className="ar-t" d="M19 12H6" /><path d="m11 6-6 6 6 6" /></svg>
)
const ArrowR = () => (
  <svg className="ar arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path className="ar-t" d="M5 12h13" /><path d="m13 6 6 6-6 6" /></svg>
)
const Tick = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)

export default function App() {
  const init = useMemo(load, [])
  const [done, setDone] = useState<Set<string>>(new Set(init))
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'))
  const flip = () => {
    const t = theme === 'dark' ? 'light' : 'dark'
    setTheme(t)
    document.documentElement.dataset.theme = t
    try { localStorage.setItem('stats:theme', t) } catch {}
  }
  const [watch, setWatch] = useState<string | null>(null)
  const ytHost = useRef<HTMLDivElement>(null)
  const ytRef = useRef<any>(null)
  const ytVid = useRef('')
  const nextRef = useRef<() => void>(() => {})
  const closeRef = useRef<HTMLDivElement>(null)

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify([...done])) }, [done])
  const [pop, setPop] = useState<string | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [showTop, setShowTop] = useState(false)
  useEffect(() => {
    const on = () => { const y = window.scrollY; setScrolled(y > 8); setShowTop(y > 700) }
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const goTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' })
  const [pw, setPw] = useState<number>(() => { const v = Number(localStorage.getItem('stats:pw')); return Number.isFinite(v) && v >= 560 && v <= 1400 ? v : 880 })
  const maxW = () => Math.max(560, Math.min(1400, window.innerWidth - 32, Math.floor((window.innerHeight - 32 - 190) * 16 / 9)))
  const rz = useRef<{ x: number; w: number } | null>(null)
  const rzDown = (e: React.PointerEvent) => { e.preventDefault(); (e.target as HTMLElement).setPointerCapture(e.pointerId); rz.current = { x: e.clientX, w: pw } }
  const pwRef = useRef(pw)
  const rzMove = (e: React.PointerEvent) => { const r = rz.current; if (!r) return; const w = Math.max(560, Math.min(maxW(), Math.round(r.w + (e.clientX - r.x) * 2))); pwRef.current = w; closeRef.current?.style.setProperty('--pw', w + 'px') }
  const rzUp = () => { if (rz.current) { rz.current = null; setPw(pwRef.current); try { localStorage.setItem('stats:pw', String(pwRef.current)) } catch { /* ignore */ } } }
  const rzReset = () => { pwRef.current = 880; setPw(880); try { localStorage.removeItem('stats:pw') } catch { /* ignore */ } }
  const [showProg, setShowProg] = useState(false)
  const sheetRef = useRef<HTMLDivElement | null>(null)
  const pdRef = useRef<number | null>(null)
  const pdDown = (e: React.PointerEvent) => { pdRef.current = e.clientY; (e.target as HTMLElement).setPointerCapture(e.pointerId) }
  const pdMove = (e: React.PointerEvent) => { if (pdRef.current === null) return; const dy = Math.max(0, e.clientY - pdRef.current); sheetRef.current?.style.setProperty('transform', `translateY(${dy}px)`) }
  const pdUp = (e: React.PointerEvent) => { if (pdRef.current === null) return; const dy = e.clientY - pdRef.current; pdRef.current = null; if (dy > 90) setShowProg(false); else sheetRef.current?.style.removeProperty('transform') }
  const pdrag = { onPointerDown: pdDown, onPointerMove: pdMove, onPointerUp: pdUp, onPointerCancel: pdUp }
  const toggle = (id: string) => { setPop(id); setDone((p) => { const s = new Set(p); s.has(id) ? s.delete(id) : s.add(id); return s }) }
  const total = VIDEOS.length
  const pct = Math.round((done.size / total) * 100)

  const idx = watch !== null ? VIDEOS.findIndex((v) => v.id === watch) : -1
  const cur = idx >= 0 ? VIDEOS[idx] : null
  const prev = idx > 0 ? VIDEOS[idx - 1] : null
  const next = idx >= 0 && idx < total - 1 ? VIDEOS[idx + 1] : null
  nextRef.current = () => {
    if (watch !== null) setDone((d) => (d.has(watch) ? d : new Set(d).add(watch)))
    if (next) setWatch(next.id)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setWatch(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const dragRef = useRef<{ y: number; t: number; dy: number } | null>(null)
  const sheet = () => closeRef.current
  const onDown = (e: React.PointerEvent) => {
    if (!window.matchMedia('(max-width:719px)').matches) return
    dragRef.current = { y: e.clientY, t: e.timeStamp, dy: 0 }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    const s = sheet(); if (s) s.style.transition = 'none'
  }
  const onMove = (e: React.PointerEvent) => {
    const d = dragRef.current; const s = sheet(); if (!d || !s) return
    d.dy = Math.max(0, e.clientY - d.y)
    s.style.transform = `translateY(${d.dy}px)`
    const sc = s.parentElement; if (sc) sc.style.background = `rgba(77,53,51,${0.4 * Math.max(0, 1 - d.dy / 500)})`
  }
  const onUp = (e: React.PointerEvent) => {
    const d = dragRef.current; const s = sheet(); dragRef.current = null
    if (!d || !s) return
    const v = d.dy / Math.max(1, e.timeStamp - d.t)
    s.style.transition = 'transform .22s ease'
    if (d.dy > 110 || (v > 0.6 && d.dy > 30)) {
      s.style.transform = 'translateY(105%)'
      window.setTimeout(() => setWatch(null), 200)
    } else {
      s.style.transform = ''
      const sc = s.parentElement; if (sc) sc.style.background = ''
    }
  }
  const drag = { onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp }

  const open = watch !== null
  const readyRef = useRef(false)
  const [vidErr, setVidErr] = useState(false)
  useEffect(() => { document.documentElement.classList.toggle('modal-open', open); return () => document.documentElement.classList.remove('modal-open') }, [open])
  useEffect(() => {
    if (!open) return
    const prevFocus = document.activeElement as HTMLElement | null
    const id = requestAnimationFrame(() => closeRef.current?.focus())
    document.documentElement.style.overflow = 'hidden'
    return () => { cancelAnimationFrame(id); document.documentElement.style.overflow = ''; prevFocus?.focus?.() }
  }, [open])
  useEffect(() => {
    if (!open || !ytHost.current) return
    const host = ytHost.current
    const start = watch || ''
    ytVid.current = start
    let dead = false
    const w = window as any
    const SANDBOX = 'allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox'
    const mkFrame = (js: boolean) => {
      const f = document.createElement('iframe')
      f.src = `${YT_HOST}/embed/${ytVid.current}?autoplay=1&rel=0&modestbranding=1&playsinline=1&fs=1${js ? '&enablejsapi=1&origin=' + encodeURIComponent(window.location.origin) : ''}`
      f.setAttribute('sandbox', SANDBOX)
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin')
      f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen')
      f.setAttribute('allowfullscreen', '')
      f.title = 'Vidéo'
      return f
    }
    readyRef.current = false
    setVidErr(false)
    // Start the video at once; attach the IFrame API in parallel so a slow
    // api script never delays the first frame.
    host.innerHTML = ''
    const f = mkFrame(true)
    host.appendChild(f)
    const attach = () => {
      if (dead || ytRef.current) return
      ytRef.current = new w.YT.Player(f, {
        events: {
          onReady: (e: any) => {
            readyRef.current = true
            try { e.target.playVideo() } catch { /* ignore */ }
          },
          onStateChange: (e: any) => { if (e.data === 0) nextRef.current(); if (e.data === 1 || e.data === 3) setVidErr(false) },
          onError: () => setVidErr(true),
        },
      })
    }
    if (w.YT && w.YT.Player) attach()
    else {
      const prevCb = w.onYouTubeIframeAPIReady
      w.onYouTubeIframeAPIReady = () => { prevCb?.(); attach() }
      if (!document.getElementById('yt-api')) {
        const sc = document.createElement('script')
        sc.id = 'yt-api'
        sc.src = 'https://www.youtube.com/iframe_api'
        document.head.appendChild(sc)
      }
    }
    return () => { dead = true; try { ytRef.current?.destroy?.() } catch { /* ignore */ } ytRef.current = null; host.innerHTML = '' }
  }, [open])
  useEffect(() => {
    if (watch === null) return
    const id = watch || ''
    if (id && id !== ytVid.current) {
      ytVid.current = id
      setVidErr(false)
      if (ytRef.current?.loadVideoById) ytRef.current.loadVideoById(id)
      else { const f = ytHost.current?.querySelector('iframe'); if (f) f.src = `${YT_HOST}/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1&fs=1` }
    }
  }, [watch])

  return (
    <>
    <div className={'topbar' + (scrolled ? ' scrolled' : '')} lang="fr">
      <div className="topbar-in">
        <button type="button" className="brand" onClick={goTop} aria-label="Retour en haut de la page" title="Haut de page">
          <img src={asset(theme === 'dark' ? 'wordmark-dark.svg' : 'wordmark-light.svg')} alt="Inferential Statistics" />
        </button>
        <div className="tprog" role="img" aria-label={`${done.size} sur ${total} vues`} title={`${done.size} sur ${total} vues`}>
          {VIDEOS.map((v) => <i key={v.id} className={done.has(v.id) ? 'f' : ''} />)}
        </div>
        <div className="tacts">
        <button type="button" className="pring" onClick={() => setShowProg(true)} aria-label={`Progression : ${done.size} sur ${total} vues`} title="Progression">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle className="pring-bg" cx="10" cy="10" r="8" />
            <circle className="pring-fg" cx="10" cy="10" r="8" style={{ strokeDashoffset: 50.27 * (1 - done.size / total) }} transform="rotate(-90 10 10)" />
          </svg>
          <span className="pring-n">{done.size}/{total}</span>
        </button>
        <button type="button" className="theme" onClick={flip} aria-label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'} title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}>
          {theme === 'dark' ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>
          )}
        </button>
        </div>
      </div>
    </div>
    <main className="card" lang="fr">
      <header className="header">
        <h1 className="title">Réviser Probas &amp; Stats en vidéo</h1>
        <p className="fact">{total} vidéos, dans l'ordre du cours<span className="mseen"> · {done.size} sur {total} vues</span></p>
        <div className="pbar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progression"><i style={{ width: `${pct}%` }} /></div>
        <p className="intro">
          Une playlist YouTube qui suit chapitre par chapitre le cours de Probabilités &amp; Statistique (Master BD2C M2). Toutes les vidéos sont en français ou en darija. Regarde-les dans l'ordre, du chapitre 1 au chapitre 4.
        </p>
      </header>

      <img className="photo" src={asset('illustration.jpg')} alt="Illustration : courbe en cloche, nuage de points avec droite de régression et trois dés" />

      <div className="caption">Illustration générée pour cette page.</div>

      <section className="group">
        <hgroup className="ghead">
          <p className="glabel">Ressources PDF</p>
          <h2 className="gheading">Cours du professeur</h2>
        </hgroup>
        <div className="pdfs">
          {COURSE_PDFS.map((d) => (
            <div className="pdfcard" key={d.file}>
              <span className="pdf-ic" aria-hidden="true">PDF</span>
              <span className="pdf-meta">
                <span className="pdf-title">{d.title}</span>
                <span className="pdf-sub">{d.sub}</span>
              </span>
              <span className="pdf-actions">
                <a href={asset(d.file)} target="_blank" rel="noopener noreferrer">Ouvrir</a>
                <a href={asset(d.file)} download={d.dl}>Télécharger</a>
              </span>
            </div>
          ))}
        </div>
      </section>

      <aside className="bar">
        <span className="strong">Comment l'utiliser</span>
        <span>
          Les numéros suivent l'ordre du cours. Pour chaque vidéo : la chaîne, la langue et la section du cours qu'elle couvre. Clique sur le titre pour la regarder ici, puis coche-la quand elle est vue. La flèche à côté ouvre la vidéo sur YouTube. Les TD de faculté marocaine (LangAdvance) sont au niveau licence, les vidéos de lycée (Yvan Monka, Les Bons Profs) reprennent les bases.
        </span>
      </aside>

      {CH.map((c) => (
        <section className="group" key={c.n}>
          <hgroup className="ghead">
            <p className="glabel">Chapitre {c.n} du cours{c.n !== 2 && <span className="prio"> · Prioritaire examen</span>}</p>
            <h2 className="gheading">{c.title}</h2>
          </hgroup>
          <p className="sub">{c.desc}</p>
          <div className="list">
            {c.videos.map((v) => {
              const d = done.has(v.id)
              return (
                <div className={'row' + (d ? ' done' : '')} key={v.n}>
                  <span className="num">{v.n}</span>
                  <div className="body">
                    <button type="button" className="link" onClick={() => setWatch(v.id)}>{v.title}</button>
                    <div className="meta">{v.channel} · {v.lang} · {v.topic}</div>
                    {v.note && <div className="vnote">{v.note}</div>}
                  </div>
                  <a className="ytl" href={YT(v.id)} target="_blank" rel="noopener noreferrer" aria-label={`Ouvrir la vidéo ${v.n} sur YouTube`} title="Ouvrir sur YouTube">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h6v6" /><path d="M20 4 10 14" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
                  </a>
                  <button type="button" className={'chk' + (d ? ' on' : '') + (pop === v.id ? ' pop' : '')} aria-pressed={d} aria-label={d ? `Marquer la vidéo ${v.n} comme non vue` : `Marquer la vidéo ${v.n} comme vue`} title={d ? 'Vue' : 'Marquer comme vue'} onClick={() => toggle(v.id)}>
                    <Seal />
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      ))}


      <section className="group">
        <hgroup className="ghead">
          <p className="glabel">Pour l'examen</p>
          <h2 className="gheading">Guide d'examen</h2>
        </hgroup>
        <p className="sub" style={{ margin: 0 }}>
          Guide d'examen de Statistique inférentielle (BD2C), conçu par Class d'après le cours du professeur. Les vidéos couvrent le cours, mais pas les tables statistiques (loi normale, Student, khi-deux, Fisher). Vérifie si les tables sont fournies à l'examen, sinon imprime-les.
        </p>
        <div className="pdfs">
          <div className="pdfcard">
            <span className="pdf-ic" aria-hidden="true">PDF</span>
            <span className="pdf-meta">
              <span className="pdf-title">Guide d'examen · Statistique inférentielle</span>
              <span className="pdf-sub">par Class · d'après le cours · 48 pages</span>
            </span>
            <span className="pdf-actions">
              <a href={asset(PDF)} target="_blank" rel="noopener noreferrer">Ouvrir</a>
              <a href={asset(PDF)} download="Guide_Examen_Statistique_Inferentielle_BD2C.pdf">Télécharger</a>
            </span>
          </div>
          <div className="pdfcard">
            <span className="pdf-ic" aria-hidden="true">PDF</span>
            <span className="pdf-meta">
              <span className="pdf-title">Tables statistiques · Normale, Student, χ², Fisher, Shapiro-Wilk</span>
              <span className="pdf-sub">valeurs calculées et vérifiées · 3 pages à imprimer</span>
            </span>
            <span className="pdf-actions">
              <a href={asset(TABLES)} target="_blank" rel="noopener noreferrer">Ouvrir</a>
              <a href={asset(TABLES)} download="Tables_Statistiques_BD2C.pdf">Télécharger</a>
            </span>
          </div>
        </div>
      </section>

      <section className="group">
        <hgroup className="ghead">
          <p className="glabel">Sources et références</p>
          <h2 className="gheading">D'où vient cette playlist</h2>
        </hgroup>
        <p className="sub" style={{ margin: 0 }}>
          La playlist suit le cours de Probabilités &amp; Statistique de S. Moussaten (Master BD2C, 2026-2027, PDF en haut de page) et les 3 sessions en ligne du professeur, publiées sur Class Organizer.
        </p>
        <div className="pdfs">
          {SESSIONS.map((s) => (
            <div className="pdfcard" key={s.id}>
              <span className="pdf-ic" aria-hidden="true">
                <svg className="play-ic" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
              </span>
              <span className="pdf-meta">
                <span className="pdf-title">Session {s.n} · Statistiques inférentielles</span>
                <span className="pdf-sub">Session en ligne du professeur · Class Organizer · YouTube</span>
              </span>
              <span className="pdf-actions">
                <a href={YT(s.id)} target="_blank" rel="noopener noreferrer">Ouvrir</a>
              </span>
            </div>
          ))}
        </div>
      </section>

      {showProg && (
        <div className="pscrim" onClick={() => setShowProg(false)}>
          <div className="psheet" ref={sheetRef} role="dialog" aria-modal="true" aria-label="Progression" onClick={(e) => e.stopPropagation()}>
            <div className="pgrab" {...pdrag} aria-hidden="true"><i /></div>
            <div className="psheet-head" {...pdrag}>
              <h2>Progression</h2>
              <span className="pbig">{done.size} sur {total} vues</span>
            </div>
            <div className="pticks">{VIDEOS.map((v) => <i key={v.id} className={done.has(v.id) ? 'f' : ''} />)}</div>
          </div>
        </div>
      )}

      <button type="button" className={'totop' + (showTop && !cur ? ' show' : '')} onClick={goTop} aria-label="Remonter en haut de la page" title="Haut de page" tabIndex={showTop && !cur ? 0 : -1}>
        <svg className="ttkey" viewBox="0 0 24 25.8" aria-hidden="true">
          <path className="tt-edge" d={SEAL} transform="translate(0 2.6)" />
          <g className="tt-face">
            <path className="tt-bg" d={SEAL} />
            <path className="tt-ar" d="M12 17.2V8.2" />
            <path className="tt-ar" d="m7.4 12.4 4.6-4.6 4.6 4.6" />
          </g>
        </svg>
      </button>

      {cur && (
        <div className="scrim" onClick={() => setWatch(null)}>
          <div className="player" style={{ ["--pw" as any]: pw + "px" }} ref={closeRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={cur.title} onClick={(e) => e.stopPropagation()}>
            <div className="grab" {...drag} aria-hidden="true"><i /></div>
            <div className="ptop" {...drag}>
              <span className="pcount">Vidéo {cur.n} sur {total}</span>
              <button type="button" className="x" aria-label="Fermer la vidéo" title="Fermer (Échap)" onClick={() => setWatch(null)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></svg>
                <span className="xt">Fermer</span>
              </button>
            </div>
            <div className="frame"><div className="yt" ref={ytHost} />{vidErr && cur && (<div className="verr"><p>Cette vidéo ne se lance pas ici.</p><a href={`https://www.youtube.com/watch?v=${cur.id}`} target="_blank" rel="noopener noreferrer">Ouvrir sur YouTube</a></div>)}</div>
            <div className="ptitle" {...drag}>
              <span className="num">{cur.n}</span>
              <div><b>{cur.title}</b><small>{cur.channel} · {cur.lang}</small></div>
            </div>
            <div className="rz" role="separator" aria-label="Redimensionner la vidéo (double-clic pour réinitialiser)" title="Glisser pour redimensionner · double-clic : taille par défaut" onPointerDown={rzDown} onPointerMove={rzMove} onPointerUp={rzUp} onPointerCancel={rzUp} onDoubleClick={rzReset}>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M14 6 6 14M14 10l-4 4"/></svg>
            </div>
            <div className="pacts">
              <button type="button" className="btn" disabled={!prev} onClick={() => prev && setWatch(prev.id)}><ArrowL />Précédente</button>
              <button type="button" className="btn" disabled={!next} onClick={() => next && setWatch(next.id)}>Suivante<ArrowR /></button>
              <button type="button" className={'btn mark' + (done.has(cur.id) ? ' on' : '') + (pop === cur.id ? ' pop' : '')} aria-pressed={done.has(cur.id)} onClick={() => toggle(cur.id)}>
                <Seal />{done.has(cur.id) ? 'Vue' : 'Marquer comme vue'}
              </button>
                          <a className="btn yt-open" href={`https://www.youtube.com/watch?v=${cur.id}`} target="_blank" rel="noopener noreferrer" title="Ouvrir sur YouTube (connecté, sans pubs avec Premium)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h6v6" /><path d="M20 4 10 14" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>YouTube
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
    </>
  )
}
