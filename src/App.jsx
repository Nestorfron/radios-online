import { useEffect, useMemo, useRef, useState } from 'react'
import { Radio, Search, Heart, Play, Pause, Volume2, VolumeX, Globe2, Headphones, LoaderCircle, RadioTower, Music2, AlertCircle } from 'lucide-react'
import { categories, categoryFor } from './data/categories'

const API = 'https://de1.api.radio-browser.info/json/stations'
const FALLBACK = [
  { stationuuid: 'demo-1', name: 'Radio Paradise', country: 'United States', countrycode: 'US', tags: 'rock pop eclectic', favicon: '', url_resolved: 'https://stream.radioparadise.com/mp3-128', bitrate: 128 },
  { stationuuid: 'demo-2', name: 'SomaFM Groove Salad', country: 'United States', countrycode: 'US', tags: 'electronic ambient chillout', favicon: '', url_resolved: 'https://ice.somafm.com/groovesalad', bitrate: 128 },
  { stationuuid: 'demo-3', name: 'SomaFM Indie Pop Rocks', country: 'United States', countrycode: 'US', tags: 'indie pop rock', favicon: '', url_resolved: 'https://ice.somafm.com/indiepop', bitrate: 128 }
]

function normalize(station) {
  return { ...station, category: categoryFor(station.tags, station.name), stream: station.url_resolved || station.url }
}
function initials(name = '') { return name.trim().slice(0, 2).toUpperCase() }

export default function App() {
  const [stations, setStations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [country, setCountry] = useState('all')
  const [category, setCategory] = useState('Todas')
  const [view, setView] = useState('discover')
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('onda-favorites') || '[]') } catch { return [] }
  })
  const [current, setCurrent] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(0.8)
  const [muted, setMuted] = useState(false)
  const [audioError, setAudioError] = useState('')
  const audioRef = useRef(null)

  useEffect(() => { localStorage.setItem('onda-favorites', JSON.stringify(favorites)) }, [favorites])
  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true); setError('')
      try {
        const [uy, ar] = await Promise.all(['UY', 'AR'].map(async code => {
          const res = await fetch(`${API}/search?countrycode=${code}&hidebroken=true&order=clickcount&reverse=true&limit=100`, {
            headers: { 'User-Agent': 'OndaRadio/1.0' }
          })
          if (!res.ok) throw new Error('No se pudo consultar el catálogo')
          return res.json()
        }))
        const worldRes = await fetch(`${API}/search?language=english&hidebroken=true&order=clickcount&reverse=true&limit=60`)
        const world = worldRes.ok ? await worldRes.json() : []
        const unique = new Map()
        ;[...uy, ...ar, ...world].forEach(s => {
          const item = normalize(s)
          if (item.stream && !unique.has(item.stationuuid)) unique.set(item.stationuuid, item)
        })
        if (!cancelled) setStations([...unique.values()])
      } catch {
        if (!cancelled) {
          setStations(FALLBACK.map(normalize))
          setError('No pudimos conectar con el catálogo de radios. Mostramos algunas emisoras de respaldo.')
        }
      } finally { if (!cancelled) setLoading(false) }
    }
    load()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume
    }
  }, [volume, muted])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const onError = () => { setPlaying(false); setAudioError('No se pudo reproducir este stream. Probá otra emisora.') }
    const onPlaying = () => { setPlaying(true); setAudioError('') }
    const onPause = () => setPlaying(false)
    audio.addEventListener('error', onError)
    audio.addEventListener('playing', onPlaying)
    audio.addEventListener('pause', onPause)
    return () => {
      audio.removeEventListener('error', onError)
      audio.removeEventListener('playing', onPlaying)
      audio.removeEventListener('pause', onPause)
    }
  }, [])

  const visibleStations = useMemo(() => {
    let list = view === 'favorites'
      ? stations.filter(s => favorites.includes(s.stationuuid))
      : stations
    if (country !== 'all' && view !== 'favorites') list = list.filter(s => s.countrycode === country)
    if (category !== 'Todas') list = list.filter(s => s.category === category)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(s => `${s.name} ${s.country} ${s.tags}`.toLowerCase().includes(q))
    }
    return list
  }, [stations, favorites, view, country, category, query])

  async function playStation(station) {
    const audio = audioRef.current
    if (!audio) return
    setAudioError('')
    if (current?.stationuuid === station.stationuuid && playing) {
      audio.pause(); return
    }
    setCurrent(station)
    audio.src = station.stream
    audio.load()
    try { await audio.play(); setPlaying(true) }
    catch { setPlaying(false); setAudioError('El navegador no pudo iniciar la reproducción. Tocá reproducir nuevamente o elegí otra radio.') }
  }
  function toggleFavorite(station) {
    setFavorites(prev => prev.includes(station.stationuuid)
      ? prev.filter(id => id !== station.stationuuid)
      : [...prev, station.stationuuid])
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Radio size={22}/></div><span>onda<span className="brand-dot">.</span></span></div>
      <div className="side-label">MENÚ</div>
      <button className={`nav-item ${view === 'discover' ? 'active' : ''}`} onClick={() => setView('discover')}><Globe2 size={18}/> Explorar</button>
      <button className={`nav-item ${view === 'favorites' ? 'active' : ''}`} onClick={() => setView('favorites')}><Heart size={18}/> Favoritos <span className="nav-count">{favorites.length}</span></button>
      <div className="sidebar-bottom"><div className="sidebar-note"><Headphones size={18}/><p>Tu música,<br/><strong>sin fronteras.</strong></p></div><span className="side-foot">RADIO ONLINE · 2026</span></div>
    </aside>


<nav className="mobile-nav">
  <button
    className={view === 'discover' ? 'active' : ''}
    onClick={() => setView('discover')}
  >
    <Globe2 size={20} />
    <span>Explorar</span>
  </button>

  <button
    className={view === 'favorites' ? 'active' : ''}
    onClick={() => setView('favorites')}
  >
    <Heart size={20} />
    <span>Favoritos</span>
    {favorites.length > 0 && (
      <small>{favorites.length}</small>
    )}
  </button>
</nav>


    <main className="main-content">
      <header className="topbar">
        <div className="mobile-brand"><Radio size={20}/> onda<span>.</span></div>
        <div className="topbar-right"><span className="live-dot"></span><span>EN VIVO</span><span className="top-divider"></span><span className="top-caption">Conectate con el mundo</span></div>
      </header>

      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"></span> SONIDOS DEL MUNDO</div>
          <h1>Encontrá tu<br/><em>próxima</em> frecuencia.</h1>
          <p>Explorá emisoras de Uruguay, Argentina y todo el mundo.<br className="desktop-break"/> Un universo de sonidos a un clic de distancia.</p>
        </div>
        <div className="hero-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="orbit orbit-three"></div><div className="art-center"><RadioTower size={54} strokeWidth={1.1}/></div><span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✦</span></div>
      </section>

      <section className="browse-section">
        <div className="section-heading"><div><div className="eyebrow">{view === 'favorites' ? 'TU COLECCIÓN' : 'DESCUBRÍ EMISORAS'}</div><h2>{view === 'favorites' ? 'Tus favoritas' : 'Explorar radios'}</h2></div><div className="station-total"><span>{visibleStations.length}</span> emisoras</div></div>
        <div className="toolbar">
          <div className="search-box"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar radio, país o género..." aria-label="Buscar emisoras"/>{query && <button className="clear-search" onClick={() => setQuery('')}>×</button>}</div>
          <select value={country} onChange={e => setCountry(e.target.value)} aria-label="Filtrar por país"><option value="all">Todos los países</option><option value="UY">Uruguay</option><option value="AR">Argentina</option></select>
        </div>
        <div className="category-row">{categories.map(c => <button key={c} className={`category-chip ${category === c ? 'selected' : ''}`} onClick={() => setCategory(c)}>{c}</button>)}</div>
        {error && <div className="notice"><AlertCircle size={16}/>{error}</div>}
        {audioError && <div className="notice error-notice"><AlertCircle size={16}/>{audioError}</div>}
        {loading ? <div className="loading-state"><LoaderCircle className="spinner" size={28}/><span>Buscando frecuencias...</span></div>
          : visibleStations.length ? <div className="station-grid">{visibleStations.map(station => <article className={`station-card ${current?.stationuuid === station.stationuuid ? 'is-current' : ''}`} key={station.stationuuid}>
              <div className="card-top"><div className="station-logo">{station.favicon ? <img src={station.favicon} alt="" onError={e => { e.currentTarget.style.display = 'none' }}/> : <span>{initials(station.name)}</span>}</div><button className={`favorite-btn ${favorites.includes(station.stationuuid) ? 'favorited' : ''}`} onClick={() => toggleFavorite(station)} aria-label="Agregar o quitar de favoritos"><Heart size={17} fill={favorites.includes(station.stationuuid) ? 'currentColor' : 'none'}/></button></div>
              <div className="station-info"><h3 title={station.name}>{station.name}</h3><p>{station.country || 'Internacional'} <span>·</span> {station.category}</p></div>
              <div className="card-bottom"><span className="quality">{station.bitrate ? `${station.bitrate} kbps` : 'RADIO ONLINE'}</span><button className={`play-btn ${current?.stationuuid === station.stationuuid && playing ? 'playing' : ''}`} onClick={() => playStation(station)} aria-label={current?.stationuuid === station.stationuuid && playing ? 'Pausar' : 'Reproducir'}>{current?.stationuuid === station.stationuuid && playing ? <Pause size={16} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}</button></div>
            </article>)}</div>
          : <div className="empty-state"><Music2 size={30}/><h3>No encontramos emisoras</h3><p>Probá cambiar la búsqueda o los filtros.</p><button onClick={() => {setQuery('');setCategory('Todas');setCountry('all');setView('discover')}}>Limpiar filtros</button></div>}
      </section>
      <footer className="page-footer">Hecho para descubrir música <span>✳</span> Los streams pertenecen a sus respectivas emisoras.</footer>
    </main>

    <div className={`player-bar ${current ? 'has-station' : ''}`}>
      <audio ref={audioRef} preload="none"/>
      <div className="now-playing">
        <div className="mini-cover">{current ? initials(current.name) : <Radio size={20}/>}</div>
        <div className="now-text"><strong>{current?.name || 'Elegí una emisora'}</strong><span>{current ? (current.country || 'Radio online') : 'Tu próxima radio te espera'}</span></div>
      </div>
      <div className="player-controls"><button className="main-play" disabled={!current} onClick={() => playing ? audioRef.current?.pause() : audioRef.current?.play().catch(() => setAudioError('No se pudo iniciar la reproducción.'))}>{playing ? <Pause size={19} fill="currentColor"/> : <Play size={19} fill="currentColor"/>}</button><div className={`equalizer ${playing ? 'active' : ''}`}><i></i><i></i><i></i><i></i><i></i></div></div>
      <div className="volume-control"><button onClick={() => setMuted(!muted)} aria-label="Silenciar">{muted || volume === 0 ? <VolumeX size={18}/> : <Volume2 size={18}/>}</button><input type="range" min="0" max="1" step="0.01" value={muted ? 0 : volume} onChange={e => {setVolume(Number(e.target.value));setMuted(false)}} aria-label="Volumen"/></div>
    </div>
  </div>
}