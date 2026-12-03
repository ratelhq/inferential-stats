import { useEffect, useMemo, useRef, useState } from 'react'
import chapters from './chapters.json'

type Video = { n: number; id: string; title: string; channel: string; lang: string; topic: string }
type Chapter = { n: number; title: string; desc: string; videos: Video[] }
const CH = chapters as Chapter[]
const VIDEOS: Video[] = CH.flatMap((c) => c.videos)
const PDF = 'guide-examen-v5.3.pdf'
const KEY = 'stats:v3'
const OLD_KEY = 'stats:v2'
const LEGACY = ["razAek6dRlc", "_ip2dV_BUTM", "ZQ4F7LfSCWg", "GysL1Qpp1ZA", "SWmkdKxXf_I", "Pc5kJBkPDbo", "JP1QKbDUCUc", "0F7P75zXIVE", "67CihQ5qRGQ", "zktT6VbQ74w", "xMmfPUoBTtM", "1gMq2TJwSh0", "TPYwJGf_vZg", "obbgLyTmgsY", "4mIUw7b324Y", "T0sZmZ75qG8", "2aphaT3zbk8", "8P0f6d0mx2M", "CCxayNWjAjc", "J0rLwkU0b6Y", "FxREenh3fgE", "34pLkrfq1qc", "1R6CiXwEOKs", "7XtpTEW7AP8", "lumk-ZyfXyE", "1_c3DIqRpIs", "DgRgIJrd7UQ", "qWxJkq7QFWY", "YJonxf9r5iQ", "7dH9y2hNWIY", "oeyU5Ui5lQw", "f7gfCutYXbU", "-Xn1nmHjnHU", "cVpo6yuesuw", "UOcPyVSiEpk", "reo8fj8bwzM", "6rTUKQf3nrY", "6ATLYI2X_78"]
const asset = (p: string) => import.meta.env.BASE_URL + p

const load = (): string[] => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '')
    if (Array.isArray(s)) return s.filter((x) => typeof x === 'string')
  } catch { /* fall through */ }
  try {
    const o = JSON.parse(localStorage.getItem(OLD_KEY) || '')
    if (Array.isArray(o)) return o.map((n) => LEGACY[Number(n) - 1]).filter(Boolean)
  } catch { /* ignore */ }
  return []
}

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
  const toggle = (id: string) => setDone((p) => { const s = new Set(p); s.has(id) ? s.delete(id) : s.add(id); return s })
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
    const fallback = () => {
      host.innerHTML = ''
      const f = document.createElement('iframe')
      f.src = `https://www.youtube-nocookie.com/embed/${ytVid.current}?autoplay=1&rel=0&modestbranding=1&playsinline=1`
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      f.allowFullscreen = true
      f.title = 'Vidéo'
      host.appendChild(f)
    }
    const make = () => {
      if (dead) return
      const el = document.createElement('div')
      host.innerHTML = ''
      host.appendChild(el)
      ytRef.current = new w.YT.Player(el, {
        host: 'https://www.youtube-nocookie.com',
        videoId: start,
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, fs: 1 },
        events: {
          onReady: (e: any) => {
            const f = e.target.getIframe?.() as HTMLIFrameElement | undefined
            if (f) { f.allowFullscreen = true; f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen'); f.setAttribute('allowfullscreen', '') }
          },
          onStateChange: (e: any) => { if (e.data === 0) nextRef.current() },
        },
      })
    }
    if (w.YT && w.YT.Player) make()
    else {
      const prevCb = w.onYouTubeIframeAPIReady
      w.onYouTubeIframeAPIReady = () => { prevCb?.(); make() }
      if (!document.getElementById('yt-api')) {
        const sc = document.createElement('script')
        sc.id = 'yt-api'
        sc.src = 'https://www.youtube.com/iframe_api'
        sc.onerror = fallback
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
      if (ytRef.current?.loadVideoById) ytRef.current.loadVideoById(id)
      else { const f = ytHost.current?.querySelector('iframe'); if (f) f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1` }
    }
  }, [watch])

  return (
    <>
    <div className="topbar" lang="fr">
      <div className="topbar-in">
        <div className="brand">
          <img src={asset(theme === 'dark' ? 'wordmark-dark.svg' : 'wordmark-light.svg')} alt="Inferential Statistics" />
        </div>
        <button type="button" className="theme" onClick={flip} aria-label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'} title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}>
          {theme === 'dark' ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>
          )}
        </button>
      </div>
    </div>
    <main className="card" lang="fr">
      <header className="header">
        <h1 className="title">Réviser Probas &amp; Stats en vidéo</h1>
        <p className="fact">{total} vidéos, dans l'ordre du cours · {done.size} sur {total} vues</p>
        <div className="pbar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progression"><i style={{ width: `${pct}%` }} /></div>
        <p className="intro">
          Une playlist YouTube qui suit chapitre par chapitre le cours de Probabilités &amp; Statistique (Master BD2C M2). Toutes les vidéos sont en français ou en darija. Regarde-les dans l'ordre, du chapitre 1 au chapitre 4.
        </p>
      </header>

      <img className="photo" src={asset('illustration.jpg')} alt="Illustration : courbe en cloche, nuage de points avec droite de régression et trois dés" />
      <div className="caption">Illustration générée pour cette page.</div>

      <aside className="bar">
        <span className="strong">Comment l'utiliser</span>
        <span>
          Les numéros suivent l'ordre du cours. Pour chaque vidéo : la chaîne, la langue et la section du cours qu'elle couvre. Clique sur le titre pour la regarder ici, puis coche-la quand elle est vue. Les TD de faculté marocaine (LangAdvance) sont au niveau licence, les vidéos de lycée (Yvan Monka, Les Bons Profs) reprennent les bases.
        </span>
      </aside>

      {CH.map((c) => (
        <section className="group" key={c.n}>
          <hgroup className="ghead">
            <p className="glabel">Chapitre {c.n} du cours</p>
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
                  </div>
                  <button type="button" className={'chk' + (d ? ' on' : '')} aria-pressed={d} aria-label={d ? `Marquer la vidéo ${v.n} comme non vue` : `Marquer la vidéo ${v.n} comme vue`} title={d ? 'Vue' : 'Marquer comme vue'} onClick={() => toggle(v.id)}>
                    <Tick />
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
          Guide d'examen de Statistique inférentielle (BD2C), version 5.3. Les vidéos couvrent le cours, mais pas les tables statistiques (loi normale, Student, khi-deux, Fisher). Vérifie si les tables sont fournies à l'examen, sinon imprime-les.
        </p>
        <div className="exam-links">
          <a href={asset(PDF)} target="_blank" rel="noopener noreferrer">Ouvrir le guide (PDF)</a>
          <a href={asset(PDF)} download="Guide_Examen_Statistique_Inferentielle_BD2C_v5.3.pdf">Télécharger</a>
        </div>
      </section>

      {cur && (
        <div className="scrim" onClick={() => setWatch(null)}>
          <div className="player" ref={closeRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={cur.title} onClick={(e) => e.stopPropagation()}>
            <div className="grab" {...drag} aria-hidden="true"><i /></div>
            <div className="ptop" {...drag}>
              <span className="pcount">Vidéo {cur.n} sur {total}</span>
              <button type="button" className="x" aria-label="Fermer la vidéo" title="Fermer (Échap)" onClick={() => setWatch(null)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></svg>
                <span className="xt">Fermer</span>
              </button>
            </div>
            <div className="frame" ref={ytHost} />
            <div className="ptitle" {...drag}>
              <span className="num">{cur.n}</span>
              <div><b>{cur.title}</b><small>{cur.channel} · {cur.lang}</small></div>
            </div>
            <div className="pacts">
              <button type="button" className="btn" disabled={!prev} onClick={() => prev && setWatch(prev.id)}>Précédente</button>
              <button type="button" className="btn" disabled={!next} onClick={() => next && setWatch(next.id)}>Suivante</button>
              <button type="button" className={'btn' + (done.has(cur.id) ? ' on' : '')} aria-pressed={done.has(cur.id)} onClick={() => toggle(cur.id)}>
                <Tick />{done.has(cur.id) ? 'Vue' : 'Marquer comme vue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
    </>
  )
}
