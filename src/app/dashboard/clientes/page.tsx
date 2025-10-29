"use client";

import { FaTrashAlt } from "react-icons/fa";
import { FiDownload } from "react-icons/fi";
import { useEffect, useState } from "react";
import { socket } from "@/lib/socket";
import { apiFetch } from "@/lib/fetchWithAuth";

type Contacto = {
  nombre: string;
  numero: string;
};

export default function ClientesPage() {
  const [nombre, setNombre] = useState("");
  const [numero, setNumero] = useState("");
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [errorContactos, setErrorContactos] = useState<string>("");
  const [mensaje, setMensaje] = useState(
    "Hola, te hemos registrado como contacto en nuestra agencia. ¡Gracias por confiar en nosotros! 😊"
  );
  // El usuario se identifica por el token JWT, no por email

  useEffect(() => {
    fetchContactos();
  }, []);

  const fetchContactos = async () => {
    try {
      const res = await apiFetch("/api/contactos");
      const data = await res.json();
      if (Array.isArray(data)) {
        setContactos(data);
        setErrorContactos("");
      } else {
        setContactos([]);
        setErrorContactos("La respuesta de contactos no es válida.");
      }
    } catch (err) {
      setContactos([]);
      setErrorContactos("Error al obtener contactos.");
      console.error("❌ Error al obtener contactos:", err);
    }
  };

  const handleEliminar = async (index: number) => {
    const numero = contactos[index].numero;
    try {
      const res = await apiFetch(`/api/contactos/${numero}`, {
        method: "DELETE",
      });
      if (res.ok) {
        console.log("✅ Contacto eliminado:", numero);
        const nuevos = contactos.filter((_, i) => i !== index);
        setContactos(nuevos);
      } else {
        const error = await res.json();
        console.error("❌ No se pudo eliminar el contacto:", error.error);
      }
    } catch (err) {
      console.error("❌ Error al eliminar contacto:", err);
    }
  };

  const handleAgregarContacto = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeroWhatsApp = `${numero}@s.whatsapp.net`;
    try {
      await apiFetch("/api/contactos", {
        method: "POST",
        body: JSON.stringify({ numero, nombre }),
      });
      await apiFetch("/api/contactos/enviar-mensaje", {
        method: "POST",
        body: JSON.stringify({
          numero: numeroWhatsApp,
          mensaje,
        }),
      });
      socket.emit("nuevo-mensaje", {
        from: "yo",
        to: numeroWhatsApp,
        text: mensaje,
        time: new Date().toISOString(),
      });
      setNombre("");
      setNumero("");
      setMensaje(
        "Hola, te hemos registrado como contacto en nuestra agencia. ¡Gracias por confiar en nosotros! 😊"
      );
      fetchContactos();
    } catch (error) {
      console.error("❌ Error agregando contacto:", error);
    }
  };

  return (
    <div className=" bg-[#101828] text-white flex">
      <main className="bg-[#171f2f] flex-1 p-6 lg:p-10 rounded-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form
            onSubmit={handleAgregarContacto}
            className="flex flex-col bg-[#101828] p-6 rounded-2xl shadow-lg space-y-6"
          >
            <h2 className="text-2xl font-bold">Agregar nuevo contacto</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex flex-col">
                <label className="text-sm text-gray-300 mb-2 font-medium">
                  Nombre
                </label>
                <input
                  type="text"
                  placeholder="Ej: Juan Pérez"
                  className="bg-[#111827] text-white border border-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-600 rounded-xl px-4 py-3 transition-all placeholder-gray-500"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                />
              </div>
              <div className="flex flex-col">
                <label className="text-sm text-gray-300 mb-2 font-medium">
                  Número
                </label>
                <input
                  type="text"
                  placeholder="Ej: 573001234567"
                  className="bg-[#111827] text-white border border-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-600 rounded-xl px-4 py-3 transition-all placeholder-gray-500"
                  value={numero}
                  onChange={(e) => setNumero(e.target.value)}
                />
              </div>
              <div className="flex flex-col sm:col-span-2">
                <label className="text-sm text-gray-300 mb-2 font-medium">
                  Mensaje inicial
                </label>
                <textarea
                  rows={3}
                  className="bg-[#111827] text-white border border-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-600 rounded-xl px-4 py-3 transition-all placeholder-gray-500"
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  placeholder="Mensaje que se enviará automáticamente al nuevo contacto"
                />
              </div>
            </div>
            <div className="mt-4 flex justify-between items-stretch gap-4">
              <div className="flex items-start gap-2 bg-yellow-100 text-yellow-800 text-sm p-4 rounded-lg shadow-sm max-w-2xl w-full">
                <span className="text-xl mt-1">⚠️</span>
                <div>
                  <p>
                    Introduce el número{" "}
                    <strong>incluyendo el código de país</strong> (por ejemplo:{" "}
                    <strong>57XXXXXXXXXX</strong>).
                    <br />
                    No uses espacios ni símbolos.
                  </p>
                  <p className="mt-1">
                    <strong>Nota:</strong> No se puede editar después de
                    guardar. Si te equivocas, debes eliminar y volver a crear el
                    contacto.
                  </p>
                </div>
              </div>

              <div className="flex items-center">
                <button
                  type="submit"
                  className="h-full bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all text-white font-semibold rounded-xl px-6 py-3 shadow-md"
                >
                  Guardar contacto
                </button>
              </div>
            </div>
          </form>

          <div className="flex flex-col bg-[#101828] rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-6">Lista de contactos</h2>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-white">
                <thead>
                  <tr className="bg-[#111827] text-gray-400 uppercase text-xs tracking-wider border-b border-gray-700">
                    <th className="py-3 px-4 text-left">Nombre</th>
                    <th className="py-3 px-4 text-left">Número</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
              </table>

              <div className="max-h-[300px] overflow-y-auto">
                <table className="w-full text-sm text-white">
                  <tbody>
                    {Array.isArray(contactos) && contactos.map((contact, index) => (
                      <tr
                        key={index}
                        className="hover:bg-white/5 transition-colors border-b border-gray-800"
                      >
                        <td className="py-4 px-4 font-medium">
                          {contact.nombre}
                        </td>
                        <td className="py-4 px-4 text-gray-300">
                          {contact.numero}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            onClick={() => handleEliminar(index)}
                            className="text-red-500 hover:text-red-600 transition-all p-2 rounded-full hover:bg-red-500/10"
                            title="Eliminar contacto"
                          >
                            <FaTrashAlt className="text-base" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {errorContactos && (
                      <tr>
                        <td colSpan={3} className="text-center py-6 text-red-400">
                          {errorContactos}
                        </td>
                      </tr>
                    )}

                    {contactos.length === 0 && (
                      <tr>
                        <td
                          colSpan={3}
                          className="text-center py-6 text-gray-400"
                        >
                          No hay contactos guardados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="bg-[#101828] rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">Información adicional</h2>
            <p className="text-sm text-gray-400 mb-4">
              Añade notas personalizadas, seguimiento o cualquier otra
              información relevante del cliente.
            </p>
            <textarea
              placeholder="Ej: Cliente interesado en planes empresariales, seguimiento mensual los días 10..."
              rows={6}
              className="bg-[#171f2f] text-white border border-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-600 rounded-xl px-4 py-3 w-full resize-none placeholder-gray-500"
            ></textarea>
          </div>

          <div className="bg-[#101828] rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">Historial</h2>
            <p className="text-sm text-gray-400">
              Aquí podrás ver actividades futuras relacionadas con este
              contacto.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
