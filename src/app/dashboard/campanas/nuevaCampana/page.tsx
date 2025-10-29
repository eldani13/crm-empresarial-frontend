"use client";

import { useEffect, useState } from "react";
import { FaPaperPlane } from "react-icons/fa";

interface Plantilla {
  _id: string;
  nombre: string;
  mensaje: string;
  fechaCreacion: string;
}

type Variables = {
  [key: string]: string;
};

interface ResultadoEnvio {
  numero: string;
  status: "enviado" | "error";
  error?: string;
}

export default function NuevaCampanaPage() {
  const [mensaje, setMensaje] = useState("");
  const [numeros, setNumeros] = useState("");
  const [plantillas, setPlantillas] = useState<Plantilla[]>([]);
  const [plantillaSeleccionada, setPlantillaSeleccionada] = useState("");
  const [variables, setVariables] = useState<Variables>({});
  const [resultado, setResultado] = useState<any>(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [todosContactos, setTodosContactos] = useState<any[]>([]);
  const [contactosFiltrados, setContactosFiltrados] = useState<any[]>([]);
  const [seleccionados, setSeleccionados] = useState<string[]>([]);

  // Cargar plantillas
  useEffect(() => {
    const fetchPlantillas = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/plantillas", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        const data = await res.json();
        if (Array.isArray(data)) {
          setPlantillas(data);
        } else {
          setPlantillas([]);
        }
      } catch (error) {
        setPlantillas([]);
      }
    };

    fetchPlantillas();
  }, []);

  // Cuando el usuario selecciona una plantilla
  useEffect(() => {
    const plantilla = plantillas.find((p) => p._id === plantillaSeleccionada);
    if (plantilla) {
      setMensaje(plantilla.mensaje);

      const matches = plantilla.mensaje.match(/{{\s*(\w+)\s*}}/g);
      if (matches) {
        const vars: { [key: string]: string } = {};

        matches.forEach((v) => {
          const key = v.replace(/[{}]/g, "").trim();
          vars[key] = "";
        });
        setVariables(vars);
      } else {
        setVariables({});
      }
    }
  }, [plantillaSeleccionada]);

  const enviarCampana = async () => {
    const numerosArray = numeros
      .split("\n")
      .map((n) => n.trim())
      .filter((n) => n !== "");

    try {
      const token = localStorage.getItem('token');
      const res = await fetch("http://localhost:3000/api/campanas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mensaje,
          numeros: numerosArray,
          variables,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Error al enviar campaña:", text);
        alert("Error al enviar campaña: " + text);
        return;
      }

      const data = await res.json();
      setResultado(data);
    } catch (err) {
      console.error("Error en fetch:", err);
      alert("Error general al enviar campaña.");
    }

    setMensaje("");
    setNumeros("");
    setPlantillaSeleccionada("");
    setVariables({});
    setSeleccionados([]);

    setTimeout(() => setResultado(null), 10000);
  };

  const abrirModal = async () => {
    const token = localStorage.getItem('token');
    const res = await fetch("http://localhost:3000/api/contactos", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    setTodosContactos(Array.isArray(data) ? data : []);
    setMostrarModal(true);
  };

  return (
    <div className="p-6 space-y-8 bg-[#111827] min-h-screen text-white">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Nueva Campaña</h1>
        <p className="text-gray-400">
          Crea y envía mensajes masivos por WhatsApp.
        </p>
      </header>

      <section className="bg-[#1f2937] p-6 rounded-xl shadow-md space-y-6">
        {/* Seleccionar plantilla */}
        <div>
          <label className="block mb-1 text-sm font-medium text-gray-300">
            Plantilla
          </label>
          <select
            className="w-full bg-[#111827] border border-gray-600 text-white px-4 py-2 rounded-lg"
            value={plantillaSeleccionada}
            onChange={(e) => setPlantillaSeleccionada(e.target.value)}
          >
            <option value="">Selecciona una plantilla</option>
            {plantillas.map((p) => (
              <option key={p._id} value={p._id}>
                {p.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Variables dinámicas */}
        {Object.entries(variables).map(([key, value]) => (
          <div key={key}>
            <label className="block mb-1 text-sm font-medium text-gray-300">
              {key}
            </label>
            <input
              type="text"
              className="w-full bg-[#111827] border border-gray-600 text-white px-4 py-2 rounded-lg"
              value={value}
              onChange={(e) =>
                setVariables((prev) => ({ ...prev, [key]: e.target.value }))
              }
            />
          </div>
        ))}

        {/* Mensaje final */}
        <div>
          <label className="block mb-1 text-sm font-medium text-gray-300">
            Mensaje
          </label>
          <textarea
            rows={4}
            className="w-full bg-[#111827] border border-gray-600 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
          />
        </div>

        {/* Números */}
        <div>
          <label className="block mb-1 text-sm font-medium text-gray-300">
            Números (uno por línea)
          </label>
          <textarea
            rows={4}
            className="w-full bg-[#111827] border border-gray-600 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            placeholder="3001234567&#10;3119876543"
            value={numeros}
            onChange={(e) => setNumeros(e.target.value)}
          />
          <button
            className="mt-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-white text-sm"
            onClick={abrirModal}
          >
            Seleccionar desde contactos
          </button>
        </div>
        {mostrarModal && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
            <div className="bg-[#1f2937] rounded-xl w-full max-w-md p-6 shadow-2xl space-y-4 relative">
              <h2 className="text-2xl font-semibold text-white mb-2">
                Seleccionar contactos
              </h2>

              {/* Buscar */}
              <input
                type="text"
                placeholder="Buscar contacto..."
                className="w-full bg-[#111827] text-white border border-gray-600 rounded-lg px-4 py-2 mb-4 focus:ring-2 focus:ring-blue-600"
                onChange={(e) => {
                  const query = e.target.value.toLowerCase();
                  const filtrados = todosContactos.filter(
                    (c) =>
                      c.nombre.toLowerCase().includes(query) ||
                      c.numero.includes(query)
                  );
                  setContactosFiltrados(filtrados);
                }}
              />

              {/* Lista de contactos */}
              <div className="max-h-72 overflow-y-auto space-y-2 scrollbar-thin scrollbar-thumb-gray-700">
                {Array.isArray(contactosFiltrados) && contactosFiltrados.length > 0
                  ? contactosFiltrados.map((contacto, index) => (
                      <label
                        key={index}
                        className="flex items-center gap-3 p-2 rounded hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-full bg-gray-500 flex items-center justify-center text-white font-bold uppercase">
                          {contacto.nombre.slice(0, 1)}
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-medium">
                            {contacto.nombre}
                          </p>
                          <p className="text-gray-400 text-sm">
                            {contacto.estado || "Disponible"}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          className="w-5 h-5 text-blue-500 rounded border-gray-600 focus:ring-blue-500"
                          checked={seleccionados.includes(contacto.numero)}
                          onChange={() => {
                            if (seleccionados.includes(contacto.numero)) {
                              setSeleccionados(
                                seleccionados.filter((n) => n !== contacto.numero)
                              );
                            } else {
                              setSeleccionados([...seleccionados, contacto.numero]);
                            }
                          }}
                        />
                      </label>
                    ))
                  : Array.isArray(todosContactos)
                  ? todosContactos.map((contacto, index) => (
                      <label
                        key={index}
                        className="flex items-center gap-3 p-2 rounded hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-full bg-gray-500 flex items-center justify-center text-white font-bold uppercase">
                          {contacto.nombre.slice(0, 1)}
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-medium">
                            {contacto.nombre}
                          </p>
                          <p className="text-gray-400 text-sm">
                            {contacto.estado || "Disponible"}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          className="w-5 h-5 text-blue-500 rounded border-gray-600 focus:ring-blue-500"
                          checked={seleccionados.includes(contacto.numero)}
                          onChange={() => {
                            if (seleccionados.includes(contacto.numero)) {
                              setSeleccionados(
                                seleccionados.filter((n) => n !== contacto.numero)
                              );
                            } else {
                              setSeleccionados([...seleccionados, contacto.numero]);
                            }
                          }}
                        />
                      </label>
                    ))
                  : null}
              </div>

              {/* Botones */}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setMostrarModal(false)}
                  className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded text-white"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    const nuevos = seleccionados.filter(
                      (n) => !numeros.includes(n)
                    );
                    setNumeros((prev) =>
                      prev ? prev + "\n" + nuevos.join("\n") : nuevos.join("\n")
                    );
                    setMostrarModal(false);
                  }}
                  className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-white font-semibold"
                >
                  Aceptar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Botón */}
        <button
          onClick={enviarCampana}
          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold transition-colors"
        >
          <FaPaperPlane />
          Enviar Campaña
        </button>

        {/* Resultado */}
        {resultado && Array.isArray(resultado.resultados) && (
          <div className="mt-4 p-4 bg-[#0f172a] rounded-xl text-sm space-y-2">
            <p className="font-semibold text-green-400">
              Resultado de la campaña:
            </p>
            <ul className="list-disc list-inside">
              {resultado.resultados.map((r: ResultadoEnvio, i: number) => (
                <li key={i}>
                  {r.numero}: {r.status === "enviado" ? "✅ Enviado" : `❌ Error (${r.error})`}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
