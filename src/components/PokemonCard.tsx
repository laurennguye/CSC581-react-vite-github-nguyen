export type PokemonData = {
  id: number
  name: string
  sprite: string
  types: string[]
  height: number
  weight: number
  abilities: string[]
}

export default function PokemonCard({ data }: { data: PokemonData }) {
  return (
    <div className="panel">
      <h3 style={{ marginTop: 0 }}>
        #{data.id} {capitalize(data.name)}
      </h3>
      {data.sprite ? (
        <img className="art" src={data.sprite} alt={data.name} />
      ) : (
        <div className="panel soft">No image found.</div>
      )}
      <p className="muted" style={{ marginTop: 8 }}>
        “A wild {capitalize(data.name)} appears!”
      </p>
    </div>
  )
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
