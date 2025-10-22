import { useEffect, useMemo, useState } from 'react'
import PokemonCard from './components/PokemonCard'
import type { PokemonData } from './components/PokemonCard'
import TypeBadge from './components/TypeBadge'


const METANG_ID = 375
const EEVEE_ID = 133
const MAX_ID = 1025
const BOX_KEY = 'poke_box_v1'
type Theme = 'light' | 'dark'

function randomId() {
  return 1 + Math.floor(Math.random() * MAX_ID)
}

async function fetchPokemon(input: number | string): Promise<PokemonData> {
  const slug = typeof input === 'number' ? String(input) : input.toLowerCase().trim()
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${slug}`)
  if (!res.ok) throw new Error(`Failed to load Pokémon "${slug}"`)
  const p = await res.json()
  const art =
    p.sprites?.other?.['official-artwork']?.front_default ??
    p.sprites?.front_default ??
    ''
  return {
    id: p.id,
    name: p.name,
    height: p.height,
    weight: p.weight,
    types: p.types?.map((t: any) => t.type.name) ?? [],
    abilities: p.abilities?.map((a: any) => a.ability.name) ?? [],
    sprite: art,
  }
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(
    (localStorage.getItem('theme') as Theme) || 'light'
  )
  const [current, setCurrent] = useState<PokemonData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [box, setBox] = useState<PokemonData[]>(
    () => JSON.parse(localStorage.getItem(BOX_KEY) || '[]')
  )
  const [query, setQuery] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem(BOX_KEY, JSON.stringify(box))
  }, [box])

  useEffect(() => {
    load(METANG_ID)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const canCatch = useMemo(
    () => !!current && box.length < 6 && !box.find(b => b.id === current.id),
    [box, current]
  )

  async function load(idOrName: number | string) {
    setError(null)
    setLoading(true)
    try {
      const p = await fetchPokemon(idOrName)
      setCurrent(p)
    } catch (e: any) {
      setError(e?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  async function spinForRandom() {
    await load(randomId())
  }

  function catchCurrent() {
    if (!current) return
    if (box.length >= 6) return
    if (box.find(b => b.id === current.id)) return
    setBox(b => [...b, current])
  }

  function releaseFromBox(id: number) {
    setBox(b => b.filter(x => x.id !== id))
  }

  return (
    <div className="container">
      <header className="row">
        <div className="pokeball" aria-hidden="true" />
        <div>
          <h1>Poké Lab</h1>
          <p className="muted">Metang bias detected. Eevee is always welcome.</p>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <button onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}>
            Toggle {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>

      <section className="panel">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>Wild Encounter</h2>
          <div className="row">
            <button onClick={() => load(METANG_ID)}>Summon Metang 💙</button>
            <button onClick={() => load(EEVEE_ID)}>I’m Feeling Eevee 🧡</button>
            <button onClick={spinForRandom} disabled={loading}>Random</button>
            <button onClick={catchCurrent} disabled={!canCatch}>
              {box.length >= 6 ? 'Box Full' : current && box.find(b => b.id === current.id) ? 'Already Caught' : 'Catch'}
            </button>
          </div>
        </div>

        <div className="row" style={{ marginTop: 12 }}>
          <input
            placeholder="Search by name or id… (e.g., metang, 375, eevee, 133)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && query.trim()) load(query) }}
          />
          <button onClick={() => query.trim() && load(query)}>Search</button>
        </div>

        {error && <p className="error">{error}</p>}
        {loading && <p className="muted">Consulting Professor Oak…</p>}
        {!loading && current && (
          <div className="grid two">
            <PokemonCard data={current} />
            <div className="panel soft">
              <h3 style={{ marginTop: 0 }}>Type & Stats</h3>
              <div className="row" style={{ gap: 8 }}>
                {current.types.map(t => <TypeBadge key={t} type={t} />)}
              </div>
              <ul style={{ marginTop: 12 }}>
                <li><strong>Height:</strong> {current.height / 10} m</li>
                <li><strong>Weight:</strong> {current.weight / 10} kg</li>
              </ul>
              <h4>Abilities</h4>
              <ul>
                {current.abilities.map(a => <li key={a}>{a}</li>)}
              </ul>
            </div>
          </div>
        )}
      </section>

      <section>
        <h2>Your Box ({box.length}/6)</h2>
        <p className="muted" style={{ marginTop: -6 }}>
          Caught mons are saved locally—safe between refreshes.
        </p>
        <div className="grid three">
          {box.map(mon => (
            <div key={mon.id} className="panel">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <h3 style={{ marginTop: 0 }}>#{mon.id} {mon.name}</h3>
                <button onClick={() => releaseFromBox(mon.id)}>Release</button>
              </div>
              <img src={mon.sprite} alt={mon.name} className="art" />
              <div className="row" style={{ gap: 8 }}>
                {mon.types.map(t => <TypeBadge key={t} type={t} />)}
              </div>
            </div>
          ))}
          {box.length === 0 && <div className="panel soft">No Pokémon yet—go catch something adorable.</div>}
        </div>
      </section>

      <footer className="muted">
        <small>
          Data from <a href="https://pokeapi.co/" target="_blank" rel="noreferrer">PokeAPI</a>. Built with React + Vite. Deployed on GitHub Pages.
        </small>
      </footer>
    </div>
  )
}
