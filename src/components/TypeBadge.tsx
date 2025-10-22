const COLORS: Record<string, string> = {
  normal: '#A8A77A', fire: '#EE8130', water: '#6390F0', electric: '#F7D02C',
  grass: '#7AC74C', ice: '#96D9D6', fighting: '#C22E28', poison: '#A33EA1',
  ground: '#E2BF65', flying: '#A98FF3', psychic: '#F95587', bug: '#A6B91A',
  rock: '#B6A136', ghost: '#735797', dragon: '#6F35FC', dark: '#705746',
  steel: '#B7B7CE', fairy: '#D685AD'
}

export default function TypeBadge({ type }: { type: string }) {
  const key = type.toLowerCase()
  const bg = COLORS[key] ?? '#999'
  const style: React.CSSProperties = {
    background: bg,
    color: '#111',
    borderRadius: 999,
    padding: '4px 10px',
    fontSize: 12,
    fontWeight: 700,
    textTransform: 'uppercase',
    border: '1px solid rgba(0,0,0,.2)',
  }
  return <span style={style} title={key}>{key}</span>
}
