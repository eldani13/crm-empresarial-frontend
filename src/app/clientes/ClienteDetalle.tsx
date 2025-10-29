import { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function ClienteDetalle({ clienteId }: { clienteId: string }) {
  const [cliente, setCliente] = useState<any>(null);
  const [actividades, setActividades] = useState<any[]>([]);
  const [nuevaActividad, setNuevaActividad] = useState("");
  const [tipoActividad, setTipoActividad] = useState("Nota");

  useEffect(() => {
    // Obtener datos del cliente
    fetch(`http://localhost:3000/api/clientes/${clienteId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then(setCliente)
      .catch(() =>
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "No se pudo cargar el cliente.",
        })
      );
    // Obtener actividades
    fetch(`http://localhost:3000/api/actividades/${clienteId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setActividades(Array.isArray(data) ? data : []))
      .catch(() =>
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "No se pudo cargar el historial de actividades.",
        })
      );
  }, [clienteId]);

  const handleAgregarActividad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaActividad) {
      Swal.fire({
        icon: "warning",
        title: "Campo vacío",
        text: "Escribe el contenido de la actividad.",
      });
      return;
    }
    const res = await fetch(`http://localhost:3000/api/actividades/${clienteId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ tipo: tipoActividad, contenido: nuevaActividad }),
    });
    if (res.ok) {
      Swal.fire({
        icon: "success",
        title: "Actividad agregada",
        text: "La actividad fue registrada correctamente.",
      });
      setNuevaActividad("");
      // Recargar actividades
      fetch(`http://localhost:3000/api/actividades/${clienteId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
        .then((res) => res.json())
        .then((data) => setActividades(Array.isArray(data) ? data : []));
    } else {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo agregar la actividad.",
      });
    }
  };

  if (!cliente) return <div className="p-8">Cargando cliente...</div>;

  return (
    <div className="p-8 space-y-8 bg-[#f5f6fa] min-h-screen text-gray-900">
      <header className="flex items-center gap-6">
        <img
          src={cliente.foto || "/images/perfil.jpg"}
          alt={cliente.nombre}
          className="w-24 h-24 rounded-full object-cover border"
        />
        <div>
          <h1 className="text-3xl font-bold">{cliente.nombre}</h1>
          <p className="text-gray-500">{cliente.cargo}</p>
          <p className="text-gray-500">{cliente.empresa}</p>
          <p className="text-gray-500">{cliente.email}</p>
          <p className="text-gray-500">{cliente.telefono}</p>
        </div>
      </header>

      <section className="bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-xl font-semibold mb-4">Agregar actividad</h2>
        <form onSubmit={handleAgregarActividad} className="flex flex-col sm:flex-row gap-4 items-end">
          <select
            value={tipoActividad}
            onChange={(e) => setTipoActividad(e.target.value)}
            className="bg-gray-100 border border-gray-300 rounded-lg px-4 py-2"
          >
            <option>Nota</option>
            <option>Correo</option>
            <option>Llamada</option>
            <option>Tarea</option>
            <option>Reunión</option>
          </select>
          <input
            type="text"
            value={nuevaActividad}
            onChange={(e) => setNuevaActividad(e.target.value)}
            placeholder="Describe la actividad..."
            className="flex-1 bg-gray-100 border border-gray-300 rounded-lg px-4 py-2"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold"
          >
            Agregar
          </button>
        </form>
      </section>

      <section className="bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-xl font-semibold mb-4">Historial de actividades</h2>
        <div className="space-y-4">
          {actividades.length === 0 ? (
            <div className="text-gray-400">No hay actividades registradas.</div>
          ) : (
            actividades.map((act, idx) => (
              <div key={idx} className="border-b pb-4">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-blue-600">{act.tipo}</span>
                  <span className="text-gray-500 text-xs">{new Date(act.fecha).toLocaleString()}</span>
                </div>
                <div className="mt-2 text-gray-800">{act.contenido}</div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
