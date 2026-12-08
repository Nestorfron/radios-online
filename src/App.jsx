
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Radio, Search, Heart, Play, Pause, Volume2, VolumeX,
  Globe2, Headphones, LoaderCircle, RadioTower, Music2, AlertCircle
} from 'lucide-react'
import { categories, categoryFor } from './data/categories'

// Servidores alternativos de Radio Browser
const API_SERVERS = [
  'https://de1.api.radio-browser.info/json/stations',
  'https://de2.api.radio-browser.info/json/stations',
  'https://nl1.api.radio-browser.info/json/stations'
]

const CACHE_KEY = 'onda-stations-cache'

// Radios de respaldo
const FALLBACK = [
  {
    stationuuid: 'demo-1',
    name: 'Radio Paradise',
    country: 'United States',
    countrycode: 'US',
    tags: 'rock pop eclectic',
    favicon: '',
    url_resolved: 'https://stream.radioparadise.com/mp3-128',
    bitrate: 128
  },
  {
    stationuuid: 'demo-2',
    name: 'SomaFM Groove Salad',
    country: 'United States',
    countrycode: 'US',
    tags: 'electronic ambient chillout',
    favicon: '',
    url_resolved: 'https://ice.somafm.com/groovesalad',
    bitrate: 128
  },
  {
    stationuuid: 'demo-3',
    name: 'SomaFM Indie Pop Rocks',
    country: 'United States',
    countrycode: 'US',
    tags: 'indie pop rock',
    favicon: '',
    url_resolved: 'https://ice.somafm.com/indiepop',
    bitrate: 128
  }
]

// Radios uruguayas incorporadas directamente
const URUGUAY_DIRECT = [
  {
    stationuuid: 'uy-azul-fm',
    name: 'Azul FM 101.9',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'pop hits música',
    favicon: '',
    url: 'https://azul-2.nty.uy/',
    bitrate: 128
  },
  {
    stationuuid: 'uy-metropolis',
    name: 'Metrópolis 104.9',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'música pop',
    favicon: '',
    url: 'https://metropolis-web-1.nty.uy/',
    bitrate: 128
  },
  {
    stationuuid: 'uy-oceano',
    name: 'Océano FM',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'rock pop música',
    favicon: '',
    url: 'https://oceano-2.nty.uy/',
    bitrate: 128
  },
  {
    stationuuid: 'uy-inolvidable',
    name: 'Inolvidable 93.1',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'clásicos música',
    favicon: '',
    url: 'https://inolvidable-2.nty.uy/',
    bitrate: 128
  },
  {
    stationuuid: 'uy-universal',
    name: '970 Universal',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'noticias deportes actualidad',
    favicon: '',
    url: 'https://970universal-3.nty.uy/',
    bitrate: 128
  },
  {
    stationuuid: 'uy-sarandi',
    name: 'Radio Sarandí 690',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'noticias actualidad',
    favicon: '',
    url: 'https://radiolatina.live:10977/sarandi',
    bitrate: 0
  },
  {
    stationuuid: 'uy-babel',
    name: 'Babel FM 97.1',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'jazz clásica música',
    favicon: '',
    url: 'https://radios.iwstreaming.uy/8030/stream',
    bitrate: 128
  },
  {
    stationuuid: 'uy-clasica',
    name: 'Clásica 650 AM',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'clásica instrumental',
    favicon: '',
    url: 'https://radios.iwstreaming.uy/8032/stream',
    bitrate: 128
  },
  {
    stationuuid: 'uy-futura',
    name: 'Radio Futura 91.1',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'rock alternativa música',
    favicon: '',
    url: 'https://radiolatina.live:10849/',
    bitrate: 0
  },
  ]
export const uruguayRadiosRetro = [
  {
    stationuuid: 'uy-fm-hit',
    name: 'FM HIT 90.3',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'rock clásico 80s oldies pop',
    favicon: '',
    url: 'https://hit-1.nty.uy/stream',
    bitrate: 128
  },
  {
    stationuuid: 'uy-retro-music',
    name: 'Retro Music Uruguay',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'retro 70s 80s 90s clásicos pop rock',
    favicon: '',
    url: 'https://retroleo-zikoxweb.radioca.st/',
    bitrate: 128
  },
  {
    stationuuid: 'uy-nostalgie',
    name: 'Nostalgie Radio Show',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'nostalgia clásicos 70s 80s 90s rock pop',
    favicon: '',
    url: 'http://opportunity.shoutca.st:8175/;',
    bitrate: 128
  },
  {
    stationuuid: 'uy-radio-norte',
    name: 'Radio Norte Uy',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'rock español brasileño 80s 90s retro',
    favicon: '',
    url: 'https://s2.servicioderadio.com/8580/stream',
    bitrate: 128
  },
  {
    stationuuid: 'uy-planeta',
    name: 'Radio Planeta UY',
    country: 'Uruguay',
    countrycode: 'UY',
    tags: 'retro 80s 90s dance pop rock',
    favicon: '',
    url: 'https://stream.zeno.fm/9y3dskfdwnhvv',
    bitrate: 128
  }
];

// RADIO BOB! - Alemania - Emisoras de rock
const RADIO_BOB = [
  {
    stationuuid: 'bob-national',
    name: 'RADIO BOB! Nacional',
    country: 'Alemania',
    countrycode: 'DE',
    tags: 'rock classic rock hard rock',
    favicon: '',
    url: 'https://streams.radiobob.de/bob-national/mp3-192/mediaplayer',
    bitrate: 192
  },
  {
    stationuuid: 'bob-classic',
    name: 'RADIO BOB! Classic Rock',
    country: 'Alemania',
    countrycode: 'DE',
    tags: 'classic rock clásicos',
    favicon: '',
    url: 'https://streams.radiobob.de/bob-classicrock/mp3-192/mediaplayer',
    bitrate: 192
  },
  {
    stationuuid: 'bob-best',
    name: 'RADIO BOB! Best of Rock',
    country: 'Alemania',
    countrycode: 'DE',
    tags: 'rock best of rock',
    favicon: '',
    url: 'https://streams.radiobob.de/bob-bestofrock/mp3-192/mediaplayer',
    bitrate: 192
  },
  {
    stationuuid: 'bob-hard',
    name: 'RADIO BOB! Hard Rock',
    country: 'Alemania',
    countrycode: 'DE',
    tags: 'hard rock',
    favicon: '',
    url: 'https://streams.radiobob.de/bob-hardrock/mp3-192/mediaplayer',
    bitrate: 192
  },
  {
    stationuuid: 'bob-metal',
    name: 'RADIO BOB! Metal',
    country: 'Alemania',
    countrycode: 'DE',
    tags: 'heavy metal metal',
    favicon: '',
    url: 'https://streams.radiobob.de/bob-metal/mp3-192/mediaplayer',
    bitrate: 192
  },
  {
    stationuuid: 'bob-grunge',
    name: 'RADIO BOB! Grunge',
    country: 'Alemania',
    countrycode: 'DE',
    tags: 'grunge alternative rock',
    favicon: '',
    url: 'https://streams.radiobob.de/bob-grunge/mp3-192/mediaplayer',
    bitrate: 192
  },
  {
    stationuuid: 'bob-80s',
    name: 'RADIO BOB! 80s Rock',
    country: 'Alemania',
    countrycode: 'DE',
    tags: '80s rock classic rock',
    favicon: '',
    url: 'https://streams.radiobob.de/bob-80srock/mp3-192/mediaplayer',
    bitrate: 192
  },
  {
    stationuuid: 'bob-90s',
    name: 'RADIO BOB! 90s Rock',
    country: 'Alemania',
    countrycode: 'DE',
    tags: '90s rock alternative',
    favicon: '',
    url: 'https://streams.radiobob.de/bob-90srock/mp3-192/mediaplayer',
    bitrate: 192
  },
  {
    stationuuid: 'bob-punk',
    name: 'RADIO BOB! Punk',
    country: 'Alemania',
    countrycode: 'DE',
    tags: 'punk rock',
    favicon: '',
    url: 'https://streams.radiobob.de/bob-punk/mp3-192/mediaplayer',
    bitrate: 192
  }
]


function normalize(station) {
  return {
    ...station,
    category: categoryFor(station.tags, station.name),
    stream: station.url_resolved || station.url
  }
}

function initials(name = '') {
  return name.trim().slice(0, 2).toUpperCase()
}

// Leer emisoras guardadas
function readStationCache() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(CACHE_KEY) || 'null'
    )

    return Array.isArray(saved?.stations)
      ? saved.stations
      : []
  } catch {
    return []
  }
}

// Combinar emisoras sin duplicarlas
function mergeStations(...groups) {
  const unique = new Map()

  groups.flat().forEach(station => {
    if (!station) return

    const item = normalize(station)
    const key = item.stationuuid || item.stream

    if (item.stream && key && !unique.has(key)) {
      unique.set(key, item)
    }
  })

  return [...unique.values()]
}

// Consultar servidores alternativos
async function fetchFromRadioBrowser(path) {
  let lastError

  for (const base of API_SERVERS) {
    const controller = new AbortController()

    const timeout = setTimeout(
      () => controller.abort(),
      9000
    )

    try {
      const response = await fetch(`${base}${path}`, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'OndaRadio/1.0'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const data = await response.json()

      if (!Array.isArray(data)) {
        throw new Error('Respuesta inválida')
      }

      return data

    } catch (error) {
      lastError = error
    } finally {
      clearTimeout(timeout)
    }
  }

  throw lastError || new Error('Servidores no disponibles')
}

export default function App() {
  const [stations, setStations] = useState(() =>
    mergeStations(
  readStationCache(),
  URUGUAY_DIRECT,
  uruguayRadiosRetro,
  RADIO_BOB,
  FALLBACK
)
  )

  const [loading ] = useState(false)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [country, setCountry] = useState('all')
  const [category, setCategory] = useState('Todas')
  const [view, setView] = useState('discover')

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('onda-favorites') || '[]'
      )
    } catch {
      return []
    }
  })

  const [current, setCurrent] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(0.8)
  const [muted, setMuted] = useState(false)
  const [audioError, setAudioError] = useState('')

  const audioRef = useRef(null)

  // Guardar favoritos
  useEffect(() => {
    localStorage.setItem(
      'onda-favorites',
      JSON.stringify(favorites)
    )
  }, [favorites])

  // Cargar catálogo sin perder las emisoras existentes
  useEffect(() => {
    let cancelled = false

    async function load() {
      const requests = [
        fetchFromRadioBrowser(
          '/search?countrycode=UY&hidebroken=true&order=clickcount&reverse=true&limit=150'
        ),
        fetchFromRadioBrowser(
          '/search?countrycode=AR&hidebroken=true&order=clickcount&reverse=true&limit=150'
        ),
        fetchFromRadioBrowser(
          '/search?language=english&hidebroken=true&order=clickcount&reverse=true&limit=100'
        )
      ]

      const results = await Promise.allSettled(requests)

      if (cancelled) return

      const downloaded = results
        .filter(result => result.status === 'fulfilled')
        .map(result => result.value)

      const combined = mergeStations(
  ...downloaded,
  readStationCache(),
  URUGUAY_DIRECT,
  uruguayRadiosRetro,
  RADIO_BOB,
  FALLBACK
)

      if (combined.length > 0) {
        setStations(combined)

        // Guardar catálogo para próximas visitas
        try {
          const cacheData = combined.map(station => ({
            stationuuid: station.stationuuid,
            name: station.name,
            country: station.country,
            countrycode: station.countrycode,
            tags: station.tags,
            favicon: station.favicon,
            url: station.stream,
            url_resolved: station.stream,
            bitrate: station.bitrate
          }))

          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({
              savedAt: Date.now(),
              stations: cacheData
            })
          )
        } catch {
          console.warn('No se pudo guardar el catálogo local')
        }
      }

      const failed = results.filter(
        result => result.status === 'rejected'
      ).length

      if (failed === requests.length) {
        setError(
          'No se pudo actualizar el catálogo. Mostramos las radios guardadas y las emisoras de respaldo.'
        )
      } else if (failed > 0) {
        setError(
          'Algunas fuentes no respondieron. Se combinaron los resultados disponibles con las radios guardadas.'
        )
      } else {
        setError('')
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [])

  // Control de volumen
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume
    }
  }, [volume, muted])

  // Eventos del reproductor
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const onError = () => {
      setPlaying(false)
      setAudioError(
        'No se pudo reproducir este stream. Probá otra emisora.'
      )
    }

    const onPlaying = () => {
      setPlaying(true)
      setAudioError('')
    }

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

  // Filtros
  const visibleStations = useMemo(() => {
    let list = view === 'favorites'
      ? stations.filter(s =>
          favorites.includes(s.stationuuid)
        )
      : stations

    if (country !== 'all' && view !== 'favorites') {
      list = list.filter(
        s => s.countrycode === country
      )
    }

    if (category !== 'Todas') {
      list = list.filter(
        s => s.category === category
      )
    }

    if (query.trim()) {
      const q = query.toLowerCase()

      list = list.filter(s =>
        `${s.name} ${s.country} ${s.tags}`
          .toLowerCase()
          .includes(q)
      )
    }

    return list
  }, [
    stations,
    favorites,
    view,
    country,
    category,
    query
  ])

  // Reproducir emisora
  async function playStation(station) {
    const audio = audioRef.current
    if (!audio) return

    setAudioError('')

    if (
      current?.stationuuid === station.stationuuid &&
      playing
    ) {
      audio.pause()
      return
    }

    setCurrent(station)
    audio.src = station.stream
    audio.load()

    try {
      await audio.play()
      setPlaying(true)
    } catch {
      setPlaying(false)
      setAudioError(
        'El navegador no pudo iniciar la reproducción. Tocá reproducir nuevamente o elegí otra radio.'
      )
    }
  }

  // Favoritos
  function toggleFavorite(station) {
    setFavorites(prev =>
      prev.includes(station.stationuuid)
        ? prev.filter(id => id !== station.stationuuid)
        : [...prev, station.stationuuid]
    )
  }

  return (
    <div className="app-shell">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Radio size={22}/>
          </div>
          <span>onda<span className="brand-dot">.</span></span>
        </div>

        <div className="side-label">MENÚ</div>

        <button
          className={`nav-item ${view === 'discover' ? 'active' : ''}`}
          onClick={() => setView('discover')}
        >
          <Globe2 size={18}/> Explorar
        </button>

        <button
          className={`nav-item ${view === 'favorites' ? 'active' : ''}`}
          onClick={() => setView('favorites')}
        >
          <Heart size={18}/>
          Favoritos
          <span className="nav-count">
            {favorites.length}
          </span>
        </button>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <Headphones size={18}/>
            <p>
              Tu música,<br/>
              <strong>sin fronteras.</strong>
            </p>
          </div>
          <span className="side-foot">
            RADIO ONLINE · 2026
          </span>
        </div>
      </aside>

      <nav className="mobile-nav">
        <button
          className={view === 'discover' ? 'active' : ''}
          onClick={() => setView('discover')}
        >
          <Globe2 size={20}/>
          <span>Explorar</span>
        </button>

        <button
          className={view === 'favorites' ? 'active' : ''}
          onClick={() => setView('favorites')}
        >
          <Heart size={20}/>
          <span>Favoritos</span>
          {favorites.length > 0 && (
            <small>{favorites.length}</small>
          )}
        </button>
      </nav>

      <main className="main-content">

        <header className="topbar">
          <div className="mobile-brand">
            <Radio size={20}/>
            onda<span>.</span>
          </div>

          <div className="topbar-right">
            <span className="live-dot"></span>
            <span>EN VIVO</span>
            <span className="top-divider"></span>
            <span className="top-caption">
              Conectate con el mundo
            </span>
          </div>
        </header>

        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-line"></span>
              SONIDOS DEL MUNDO
            </div>

            <h1>
              Encontrá tu<br/>
              <em>próxima</em> frecuencia.
            </h1>

            <p>
              Explorá emisoras de Uruguay, Argentina y todo el mundo.
              <br className="desktop-break"/>
              Un universo de sonidos a un clic de distancia.
            </p>
          </div>

          <div className="hero-art">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>
            <div className="orbit orbit-three"></div>

            <div className="art-center">
              <RadioTower size={54} strokeWidth={1.1}/>
            </div>

            <span className="art-spark spark-one">✳</span>
            <span className="art-spark spark-two">✦</span>
          </div>
        </section>

        <section className="browse-section">

          <div className="section-heading">
            <div>
              <div className="eyebrow">
                {view === 'favorites'
                  ? 'TU COLECCIÓN'
                  : 'DESCUBRÍ EMISORAS'}
              </div>

              <h2>
                {view === 'favorites'
                  ? 'Tus favoritas'
                  : 'Explorar radios'}
              </h2>
            </div>

            <div className="station-total">
              <span>{visibleStations.length}</span> emisoras
            </div>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Search size={18}/>

              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Buscar radio, país o género..."
                aria-label="Buscar emisoras"
              />

              {query && (
                <button
                  className="clear-search"
                  onClick={() => setQuery('')}
                >
                  ×
                </button>
              )}
            </div>

           <select
  value={country}
  onChange={e => setCountry(e.target.value)}
  aria-label="Filtrar por país"
>
  <option value="all">Todos los países</option>
  <option value="UY">Uruguay</option>
  <option value="AR">Argentina</option>
  <option value="DE">Alemania</option>
</select>
          </div>

          <div className="category-row">
            {categories.map(c => (
              <button
                key={c}
                className={`category-chip ${category === c ? 'selected' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>

          {error && (
            <div className="notice">
              <AlertCircle size={16}/>
              {error}
            </div>
          )}

          {audioError && (
            <div className="notice error-notice">
              <AlertCircle size={16}/>
              {audioError}
            </div>
          )}

          {loading ? (
            <div className="loading-state">
              <LoaderCircle className="spinner" size={28}/>
              <span>Buscando frecuencias...</span>
            </div>
          ) : visibleStations.length ? (
            <div className="station-grid">
              {visibleStations.map(station => (
                <article
                  className={`station-card ${current?.stationuuid === station.stationuuid ? 'is-current' : ''}`}
                  key={station.stationuuid}
                >
                  <div className="card-top">
                    <div className="station-logo">
                      {station.favicon ? (
                        <img
                          src={station.favicon}
                          alt=""
                          onError={e => {
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                      ) : (
                        <span>{initials(station.name)}</span>
                      )}
                    </div>

                    <button
                      className={`favorite-btn ${favorites.includes(station.stationuuid) ? 'favorited' : ''}`}
                      onClick={() => toggleFavorite(station)}
                      aria-label="Agregar o quitar de favoritos"
                    >
                      <Heart
                        size={17}
                        fill={
                          favorites.includes(station.stationuuid)
                            ? 'currentColor'
                            : 'none'
                        }
                      />
                    </button>
                  </div>

                  <div className="station-info">
                    <h3 title={station.name}>
                      {station.name}
                    </h3>
                    <p>
                      {station.country || 'Internacional'}
                      <span> · </span>
                      {station.category}
                    </p>
                  </div>

                  <div className="card-bottom">
                    <span className="quality">
                      {station.bitrate
                        ? `${station.bitrate} kbps`
                        : 'RADIO ONLINE'}
                    </span>

                    <button
                      className={`play-btn ${current?.stationuuid === station.stationuuid && playing ? 'playing' : ''}`}
                      onClick={() => playStation(station)}
                      aria-label={
                        current?.stationuuid === station.stationuuid && playing
                          ? 'Pausar'
                          : 'Reproducir'
                      }
                    >
                      {current?.stationuuid === station.stationuuid && playing
                        ? <Pause size={16} fill="currentColor"/>
                        : <Play size={16} fill="currentColor"/>
                      }
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Music2 size={30}/>
              <h3>No encontramos emisoras</h3>
              <p>Probá cambiar la búsqueda o los filtros.</p>

              <button
                onClick={() => {
                  setQuery('')
                  setCategory('Todas')
                  setCountry('all')
                  setView('discover')
                }}
              >
                Limpiar filtros
              </button>
            </div>
          )}

        </section>

        <footer className="page-footer">
          Hecho para descubrir música
          <span>✳</span>
          Los streams pertenecen a sus respectivas emisoras.
        </footer>

      </main>

      <div className={`player-bar ${current ? 'has-station' : ''}`}>

        <audio
          ref={audioRef}
          preload="none"
        />

        <div className="now-playing">
          <div className="mini-cover">
            {current
              ? initials(current.name)
              : <Radio size={20}/>
            }
          </div>

          <div className="now-text">
            <strong>
              {current?.name || 'Elegí una emisora'}
            </strong>

            <span>
              {current
                ? (current.country || 'Radio online')
                : 'Tu próxima radio te espera'}
            </span>
          </div>
        </div>

        <div className="player-controls">
          <button
            className="main-play"
            disabled={!current}
            onClick={() =>
              playing
                ? audioRef.current?.pause()
                : audioRef.current?.play().catch(() =>
                    setAudioError('No se pudo iniciar la reproducción.')
                  )
            }
          >
            {playing
              ? <Pause size={19} fill="currentColor"/>
              : <Play size={19} fill="currentColor"/>
            }
          </button>

          <div className={`equalizer ${playing ? 'active' : ''}`}>
            <i></i>
            <i></i>
            <i></i>
            <i></i>
            <i></i>
          </div>
        </div>

        <div className="volume-control">
          <button
            onClick={() => setMuted(!muted)}
            aria-label="Silenciar"
          >
            {muted || volume === 0
              ? <VolumeX size={18}/>
              : <Volume2 size={18}/>
            }
          </button>

          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={muted ? 0 : volume}
            onChange={e => {
              setVolume(Number(e.target.value))
              setMuted(false)
            }}
            aria-label="Volumen"
          />
        </div>

      </div>

    </div>
  )
}
