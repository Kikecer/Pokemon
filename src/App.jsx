import { useEffect, useState } from "react";
import "./App.css";

// Componente PopUp lateral (ventana que se desliza desde la derecha)
const PopUpLateral = ({ mensaje, visible, onClose }) => {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => onClose(), 4000);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && visible) onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div className="popup-lateral-overlay" onClick={onClose}>
      <div className="popup-lateral" onClick={(e) => e.stopPropagation()}>
        <button className="popup-lateral-close" onClick={onClose}>×</button>
        <div className="popup-lateral-contenido">
          <p>{mensaje}</p>
        </div>
      </div>
    </div>
  );
};

function App() {
  const [pokemones, setPokemones] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [popUp, setPopUp] = useState({ mensaje: "", visible: false });

  useEffect(() => {
    const abortController = new AbortController();

    const obtenerPokemones = async () => {
      try {
        setCargando(true);
        setPopUp({ mensaje: "", visible: false });

        const respuesta = await fetch(
          "https://pokeapi.co/api/v2/pokemon?limit=20",
          { signal: abortController.signal }
        );

        if (!respuesta.ok) {
          throw new Error("Error al obtener los Pokémon");
        }

        const data = await respuesta.json();

        // Obtener detalles con Promise.allSettled para mayor robustez
        const resultados = await Promise.allSettled(
          data.results.map(async (pokemon) => {
            const res = await fetch(pokemon.url, { signal: abortController.signal });
            if (!res.ok) throw new Error(`Error al cargar ${pokemon.name}`);
            return await res.json();
          })
        );

        const detallesExitosos = resultados
          .filter(r => r.status === "fulfilled")
          .map(r => r.value);

        if (detallesExitosos.length === 0) {
          throw new Error("No se pudo cargar ningún Pokémon");
        }

        setPokemones(detallesExitosos);
      } catch (err) {
        if (err.name !== "AbortError") {
          setPopUp({ mensaje: err.message, visible: true });
        }
      } finally {
        setCargando(false);
      }
    };

    obtenerPokemones();
    return () => abortController.abort();
  }, []);

  const pokemonFiltrados = pokemones.filter((pokemon) =>
    pokemon.name.toLowerCase().includes(busqueda.toLowerCase())
  );

  const cerrarPopUp = () => setPopUp({ mensaje: "", visible: false });

  return (
    <div className="container">
      <h1>Pokédex</h1>

      {/* PopUp lateral */}
      <PopUpLateral mensaje={popUp.mensaje} visible={popUp.visible} onClose={cerrarPopUp} />

      <input
        type="text"
        placeholder="Buscar Pokémon..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        disabled={cargando}
      />

      {cargando && <h2>Cargando Pokémon...</h2>}

      <div className="lista-pokemon">
        {!cargando &&
          pokemonFiltrados.map((pokemon) => (
            <div
              key={pokemon.id}
              className="card"
              onClick={() => setSeleccionado(pokemon)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && setSeleccionado(pokemon)}
            >
              <h3>{pokemon.name}</h3>
              <img src={pokemon.sprites.front_default} alt={pokemon.name} />
              <p>#{pokemon.id}</p>
              <p>
                Tipo: {pokemon.types.map((tipo) => tipo.type.name).join(", ")}
              </p>
            </div>
          ))}
      </div>

      {!cargando && pokemonFiltrados.length === 0 && (
        <h2>No se encontraron Pokémon con ese nombre.</h2>
      )}

      {seleccionado && (
        <div className="detalle-overlay" onClick={() => setSeleccionado(null)}>
          <div className="detalle" onClick={(e) => e.stopPropagation()}>
            <button className="cerrar-detalle" onClick={() => setSeleccionado(null)}>✕</button>
            <h2>{seleccionado.name}</h2>
            <img
              src={seleccionado.sprites.other["official-artwork"].front_default}
              alt={seleccionado.name}
              width="200"
            />
            <p>Número: #{seleccionado.id}</p>
            <p>Altura: {seleccionado.height}</p>
            <p>Peso: {seleccionado.weight}</p>
            <p>
              Tipo:{" "}
              {seleccionado.types.map((tipo) => tipo.type.name).join(", ")}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;