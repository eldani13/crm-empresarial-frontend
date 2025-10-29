'use client'

import { useEffect, useState } from 'react'

interface Plantilla {
  _id: string
  nombre: string
  mensaje: string
  fechaCreacion: string
}

export default function PlantillasPage() {
  const [plantillas, setPlantillas] = useState<Plantilla[]>([])
  const [nombre, setNombre] = useState("")
  const [mensaje, setMensaje] = useState("")
  const [error, setError] = useState("")
  const [cargando, setCargando] = useState(false)

  // Obtener plantillas existentes
  const cargarPlantillas = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/plantillas")
      const data = await res.json()
      setPlantillas(data)
    } catch (err) {
      setError("Error al cargar las plantillas")
    }
  }

  useEffect(() => {
    cargarPlantillas()
  }, [])

  // Crear nueva plantilla
  const crearPlantilla = async () => {
    if (!nombre || !mensaje) {
      setError("Debes completar ambos campos")
      return
    }

    setCargando(true)
    setError("")

    try {
      const res = await fetch("http://localhost:3000/api/plantillas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, mensaje }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Error al guardar")
      }

      const nueva = await res.json()
      setPlantillas([nueva, ...plantillas])
      setNombre("")
      setMensaje("")
    } catch (err: any) {
      setError(err.message || "Error desconocido")
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="p-6 bg-[#111827] text-white min-h-screen space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Plantillas de Campaña</h1>
        <p className="text-gray-400">Crea y administra los mensajes que puedes reutilizar en tus campañas.</p>
      </header>

      {/* Formulario nueva plantilla */}
      <section className="bg-[#1f2937] p-6 rounded-xl space-y-4 shadow-md">
        <h2 className="text-xl font-semibold">Crear nueva plantilla</h2>
        {error && <p className="text-red-400">{error}</p>}

        <div>
          <label className="block text-sm text-gray-300 mb-1">Nombre de la plantilla</label>
          <input
            className="w-full bg-[#111827] border border-gray-600 text-white rounded-lg px-4 py-2"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Invitación evento"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">Mensaje</label>
          <textarea
            className="w-full bg-[#111827] border border-gray-600 text-white rounded-lg px-4 py-2"
            rows={4}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            placeholder="Ej: Hola {{nombre}}, te esperamos en {{evento}} el {{fecha}}"
          />
        </div>

        <button
          onClick={crearPlantilla}
          className="bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-lg font-semibold transition-colors"
          disabled={cargando}
        >
          {cargando ? "Guardando..." : "Guardar Plantilla"}
        </button>
      </section>

      {/* Lista de plantillas */}
      <section className="bg-[#1f2937] p-6 rounded-xl space-y-4 shadow-md">
        <h2 className="text-xl font-semibold">Plantillas guardadas</h2>
        {plantillas.length === 0 ? (
          <p className="text-gray-400">No hay plantillas aún.</p>
        ) : (
          <ul className="space-y-4">
            {plantillas.map((p) => (
              <li key={p._id} className="border-b border-gray-700 pb-2">
                <div className="text-lg font-medium">{p.nombre}</div>
                <div className="text-sm text-gray-400">{p.mensaje}</div>
                <div className="text-xs text-gray-500">
                  Creado el: {new Date(p.fechaCreacion).toLocaleString("es-CO")}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
