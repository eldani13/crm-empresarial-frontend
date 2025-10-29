"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { FaTag, FaPlusCircle, FaTrashAlt } from "react-icons/fa";

export default function EtiquetasPage() {
  // Protección client-side: si no está logueado, redirige
  useEffect(() => {
    const token = localStorage.getItem("token");
    const hasCookie = document.cookie.includes("authToken=");
    if (!token && !hasCookie) {
      window.location.href = "/";
    }
  }, []);
  const [etiquetas, setEtiquetas] = useState<any[]>([]);
  const [contactos, setContactos] = useState<any[]>([]);
  const [etiquetaSeleccionada, setEtiquetaSeleccionada] = useState<
    string | null
  >(null);
  const [numero, setNumero] = useState("");
  const [nuevaEtiqueta, setNuevaEtiqueta] = useState("");
  const [nombre, setNombre] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [todosLosContactos, setTodosLosContactos] = useState<any[]>([]);

  useEffect(() => {
    fetch("http://localhost:3000/api/contactos", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setTodosLosContactos(Array.isArray(data) ? data : []))
      .catch((err) =>
        console.error("Error al cargar todos los contactos:", err)
      );
  }, []);

  // Cargar etiquetas
  const cargarEtiquetas = () => {
    fetch("http://localhost:3000/api/etiquetas", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("Etiquetas:", data);
        setEtiquetas(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error("Error al cargar etiquetas:", err));
  };

  // Cargar contactos por etiqueta seleccionada
  const cargarContactos = (nombreEtiqueta: string) => {
    fetch(`http://localhost:3000/api/etiquetas/${nombreEtiqueta}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((numeros: any) => {
        if (!Array.isArray(numeros)) {
          setContactos([]);
          return;
        }
        const contactosFormateados = numeros.map((numero: string) => {
          const encontrado = todosLosContactos.find((c) => c.numero === numero);
          return {
            numero,
            nombre: encontrado?.nombre || "Sin nombre",
          };
        });
        setContactos(contactosFormateados);
      })
      .catch((err) => console.error("Error al cargar contactos:", err));
  };

  useEffect(() => {
    cargarEtiquetas();
  }, []);

  useEffect(() => {
    if (etiquetaSeleccionada) {
      cargarContactos(etiquetaSeleccionada);
    }
  }, [etiquetaSeleccionada]);

  // Asignar etiqueta
  const handleAsignarEtiqueta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!numero || !nuevaEtiqueta) {
      Swal.fire({
        icon: "warning",
        title: "Campos incompletos",
        text: "Completa todos los campos",
      });
      return;
    }

    const res = await fetch(`http://localhost:3000/api/etiquetas/${numero}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ etiqueta: nuevaEtiqueta }),
    });

    if (res.ok) {
      Swal.fire({
        icon: "success",
        title: "Etiqueta asignada",
        text: "La etiqueta fue asignada con éxito.",
      });
      setNumero("");
      setNuevaEtiqueta("");
      cargarEtiquetas();
      setEtiquetaSeleccionada(nuevaEtiqueta);
    } else {
      const error = await res.json();
      Swal.fire({
        icon: "error",
        title: "Error al asignar etiqueta",
        text: error.error || "No se pudo asignar la etiqueta.",
      });
    }
  };

  // Quitar etiqueta
  const handleQuitarEtiqueta = async (numero: string, etiqueta: string) => {
    const res = await fetch(
      `http://localhost:3000/api/etiquetas/${numero}/${etiqueta}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    if (res.ok) {
      Swal.fire({
        icon: "success",
        title: "Etiqueta eliminada",
        text: "La etiqueta fue eliminada del contacto.",
      });
      cargarContactos(etiqueta);
      cargarEtiquetas();
    } else {
      Swal.fire({
        icon: "error",
        title: "Error al quitar etiqueta",
        text: "No se pudo quitar la etiqueta.",
      });
    }
  };

  const stringToColor = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 60%, 50%)`;
  };

  const handleSeleccionarContacto = (contacto: any) => {
    setNumero(contacto.numero);
    setNombre(contacto.nombre); // asegúrate de tener setNombre definido
    setIsModalOpen(false);
  };

  return (
    <div className="p-6 space-y-8 bg-[#111827] min-h-screen text-white">
      <header>
        <h1 className="text-3xl font-bold">Gestión de Etiquetas</h1>
        <p className="text-gray-400 mt-1">
          Organiza tus contactos por etiquetas personalizadas.
        </p>
      </header>

      <section className="bg-[#1f2937] p-6 rounded-xl shadow-md space-y-4">
        <h2 className="text-xl font-semibold mb-2">Etiquetas disponibles</h2>
        <div className="flex flex-wrap gap-3">
          {etiquetas.map((etq, index) => (
            <button
              key={index}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                etiquetaSeleccionada === etq.nombre
                  ? "bg-blue-600 border-blue-600"
                  : "bg-[#111827] border-gray-600 hover:border-blue-500"
              }`}
              onClick={() => setEtiquetaSeleccionada(etq.nombre)}
            >
              <FaTag />
              <span className="font-medium">{etq.nombre}</span>
              <span className="text-sm text-gray-400 ml-1">
                ({etq.cantidad})
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-[#1f2937] p-6 rounded-xl shadow-md text-white">
        <h2 className="text-xl font-semibold mb-4">
          Asignar etiqueta a contacto
        </h2>

        <form
          onSubmit={handleAsignarEtiqueta}
          className="flex flex-col sm:flex-row gap-4 items-end"
        >
          <div className="w-full relative">
            <label className="text-sm text-gray-300 mb-1 block">Contacto</label>
            <div
              className="w-full bg-[#111827] text-white border border-gray-600 rounded-lg px-4 py-2 cursor-pointer"
              onClick={() => setIsModalOpen(true)}
            >
              {nombre ? `${nombre} (${numero})` : "Seleccionar contacto"}
            </div>
          </div>

          <div className="w-full">
            <label className="text-sm text-gray-300 mb-1 block">Etiqueta</label>
            <input
              type="text"
              value={nuevaEtiqueta}
              onChange={(e) => setNuevaEtiqueta(e.target.value)}
              placeholder="Ej: Clientes"
              className="w-full bg-[#111827] text-white border border-gray-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold"
          >
            <FaPlusCircle />
            Asignar
          </button>
        </form>
      </section>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0  bg-opacity-50"
            onClick={() => setIsModalOpen(false)}
          />

          {/* Modal */}
          <div className="relative bg-[#1f2937] w-full max-w-md mx-auto p-6 rounded-xl shadow-lg z-10">
            <h2 className="text-lg font-bold mb-4 text-white">
              Seleccionar contacto
            </h2>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {todosLosContactos.map((c) => {
                const nombre = c.nombre || c.numero;
                const inicial = nombre.charAt(0).toUpperCase();
                const color = stringToColor(nombre);

                return (
                  <div
                    key={c.numero}
                    onClick={() => handleSeleccionarContacto(c)}
                    className="flex items-center gap-4 p-3 rounded-lg cursor-pointer hover:bg-[#111827] transition"
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg"
                      style={{ backgroundColor: color }}
                    >
                      {inicial}
                    </div>

                    <div className="flex-1">
                      <div className="text-sm font-semibold">{nombre}</div>
                      <div className="text-xs text-gray-400">{c.numero}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {etiquetaSeleccionada && (
        <section className="bg-[#1f2937] p-6 rounded-xl shadow-md">
          <h2 className="text-xl font-semibold mb-4">
            Contactos con etiqueta:{" "}
            <span className="text-blue-400">{etiquetaSeleccionada}</span>
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-300 border-b border-gray-600">
                <tr>
                  <th className="px-4 py-2">Nombre</th>
                  <th className="px-4 py-2">Número</th>
                  <th className="px-4 py-2 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {contactos.map((contacto, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3">{contacto.nombre}</td>
                    <td className="px-4 py-3">{contacto.numero}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        title="Quitar etiqueta"
                        onClick={() =>
                          handleQuitarEtiqueta(
                            contacto.numero,
                            etiquetaSeleccionada
                          )
                        }
                        className="text-red-500 hover:text-red-600 transition-colors"
                      >
                        <FaTrashAlt />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
