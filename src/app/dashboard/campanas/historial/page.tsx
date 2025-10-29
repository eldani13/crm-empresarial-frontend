'use client'

import { useEffect, useState } from 'react'

interface Campana {
  mensaje: string
  numeros: string[]
  fecha: string
  nombrePlantilla?: string
}

export default function CampañasPage() {
  const [historial, setHistorial] = useState<Campana[]>([])
  const [error, setError] = useState("")

  useEffect(() => {
    const cargarHistorial = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/campanas/historial")
        if (!res.ok) throw new Error("No se pudo obtener el historial")
        const data = await res.json()
        setHistorial(data)
      } catch (err: any) {
        setError(err.message || "Error desconocido")
      }
    }

    cargarHistorial()
  }, [])

  return (
    <div className="p-6 space-y-8 bg-[#111827] min-h-screen text-white">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Historial de campañas</h1>
        <p className="text-gray-400">Envía mensajes por WhatsApp a múltiples contactos.</p>
      </header>

      <section className="bg-[#1f2937] p-6 rounded-xl shadow-md">
        <h2 className="text-xl font-semibold mb-4">Historial de campañas</h2>

        {error && <p className="text-red-400 mb-4">{error}</p>}

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-gray-300 border-b border-gray-600">
              <tr>
                <th className="px-4 py-2">Fecha</th>
                <th className="px-4 py-2">Plantilla</th>
                <th className="px-4 py-2">Mensaje</th>
                <th className="px-4 py-2">Total destinatarios</th>
              </tr>
            </thead>
            <tbody>
              {historial.map((campaña, index) => (
                <tr key={index} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3">
                    {new Date(campaña.fecha).toLocaleString("es-CO")}
                  </td>
                  <td className="px-4 py-3">{campaña.nombrePlantilla || "—"}</td>
                  <td className="px-4 py-3">{campaña.mensaje}</td>
                  <td className="px-4 py-3">{campaña.numeros.length}</td>
                </tr>
              ))}

              {historial.length === 0 && !error && (
                <tr>
                  <td colSpan={3} className="px-4 py-3 text-center text-gray-500">
                    No hay campañas registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
