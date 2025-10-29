"use client";

import { useEffect, useState } from "react";
import { MdAdd, MdInbox, MdSend, MdDrafts, MdClose } from "react-icons/md";
import dynamic from "next/dynamic";
import { apiFetch } from "@/lib/fetchWithAuth";
import Swal from "sweetalert2";

const RedactarCorreo = dynamic(() => import("./enviar/page"), {
  ssr: false,
});

interface Correo {
  from: string;
  to?: string;
  subject: string;
  date: string;
  text: string;
  html?: string;
  snippet?: string;
  adjuntoNombre?: string;
  adjuntoRuta?: string;
}

export default function CorreoPage() {
  // Protección client-side: si no está logueado, redirige
  useEffect(() => {
    const token = localStorage.getItem('token');
    const hasCookie = document.cookie.includes('authToken=');
    if (!token && !hasCookie) {
      window.location.href = '/';
    }
  }, []);
  const [vista, setVista] = useState("recibidos");
  const [mostrarRedactar, setMostrarRedactar] = useState(false);
  const [correos, setCorreos] = useState<Correo[]>([]);
  const [correoSeleccionado, setCorreoSeleccionado] = useState<Correo | null>(
    null
  );

  const [loading, setLoading] = useState(false);

  const obtenerTipoArchivo = (nombre: string) => {
    const extension = nombre.split(".").pop()?.toLowerCase();
    if (!extension) return "otro";

    const tiposImagen = ["jpg", "jpeg", "png", "gif", "webp"];
    const tiposPDF = ["pdf"];
    const tiposWord = ["doc", "docx"];
    const tiposExcel = ["xls", "xlsx"];
    const tiposTexto = ["txt"];

    if (tiposImagen.includes(extension)) return "imagen";
    if (tiposPDF.includes(extension)) return "pdf";
    if (tiposWord.includes(extension)) return "word";
    if (tiposExcel.includes(extension)) return "excel";
    if (tiposTexto.includes(extension)) return "texto";

    return "otro";
  };

useEffect(() => {
  const empresaId = localStorage.getItem("username");
  if (!empresaId) return;

  setLoading(true);

  const url =
    vista === "recibidos"
      ? `/api/correos/recibidos`
      : vista === "enviados"
      ? `/api/correos/enviados`
      : null;

  if (!url) return;

  apiFetch(url)
    .then(async (res) => {
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType?.includes("application/json")) {
        throw new Error("Respuesta inválida");
      }
      return res.json();
    })
    .then((data) => {
      if (data.error) {
        Swal.fire({
          icon: "warning",
          title: "Configuración de correo faltante",
          text: "Debes configurar tu cuenta de correo (IMAP/SMTP) para usar esta función.",
        });
        setCorreos([]);
      } else {
        setCorreos(data);
      }
    })
    .catch(() => {
      // ❌ no hacemos console.error aquí
      Swal.fire({
        icon: "error",
        title: "No se pudo conectar",
        text: "Verifica tu configuración de correo o la conexión al servidor.",
      });
      setCorreos([]); // prevenir render vacío
    })
    .finally(() => {
      setLoading(false);
    });
}, [vista]);



  return (
    <div className="flex flex-row h-full gap-5">
      <aside className="w-[300px] bg-[#171f2f] text-white border border-r border-gray-700 p-4 space-y-4 rounded-2xl">
        <button
          onClick={() => setMostrarRedactar(true)}
          className="bg-indigo-600 hover:bg-indigo-700 w-full py-2 rounded-lg flex items-center justify-center gap-2 font-semibold"
        >
          <MdAdd /> Redactar
        </button>

        <ul className="space-y-2 text-sm">
          <li
            className={`cursor-pointer flex items-center gap-2 p-2 rounded hover:bg-gray-700 ${
              vista === "recibidos" ? "bg-gray-700" : ""
            }`}
            onClick={() => {
              setVista("recibidos");
              setCorreoSeleccionado(null);
            }}
          >
            <MdInbox /> Recibidos
          </li>
          <li
            className={`cursor-pointer flex items-center gap-2 p-2 rounded hover:bg-gray-700 ${
              vista === "enviados" ? "bg-gray-700" : ""
            }`}
            onClick={() => {
              setVista("enviados");
              setCorreoSeleccionado(null);
            }}
          >
            <MdSend /> Enviados
          </li>
          <li
            className={`cursor-pointer flex items-center gap-2 p-2 rounded hover:bg-gray-700 ${
              vista === "borradores" ? "bg-gray-700" : ""
            }`}
            onClick={() => {
              setVista("borradores");
              setCorreoSeleccionado(null);
            }}
          >
            <MdDrafts /> Borradores
          </li>
        </ul>
      </aside>

      <main className="p-4 flex-1 overflow-hidden flex flex-col bg-[#171f2f] rounded-2xl border border-gray-700">
        {vista === "recibidos" && (
          <>
            <div className="pb-4 border-b border-gray-600">
              <h2 className="text-xl font-semibold">Correos Recibidos</h2>
            </div>

            <div className="flex flex-1 gap-4 overflow-hidden mt-4">
              <div className="w-1/2 overflow-y-auto scroll-transparent pr-2">
                {loading ? (
                  <p className="text-gray-400">Cargando correos...</p>
                ) : correos.length === 0 ? (
                  <p className="text-gray-500">No hay correos disponibles.</p>
                ) : (
                  <ul className="space-y-4">
                    {correos.map((correo, index) => (
                      <li
                        key={index}
                        onClick={() => setCorreoSeleccionado(correo)}
                        className="bg-[#1e293b] p-4 rounded-lg shadow border border-gray-700 hover:bg-gray-800 transition cursor-pointer"
                      >
                        <p className="text-sm text-gray-400">
                          {new Date(correo.date).toLocaleString()}
                        </p>
                        <p className="text-white font-semibold">
                          {correo.subject || "(Sin asunto)"}
                        </p>
                        <p className="text-indigo-400 text-sm">{correo.from}</p>
                        <p className="text-gray-300 mt-1 text-sm line-clamp-2">
                          {correo.text?.slice(0, 150) || "Sin contenido"}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="w-1/2 overflow-y-auto scroll-transparent bg-[#1e293b] rounded-lg border border-gray-700 p-6">
                {!correoSeleccionado ? (
                  <p className="text-gray-500">
                    Selecciona un correo para ver el contenido
                  </p>
                ) : (
                  <>
                    <p className="text-sm text-gray-400">
                      {new Date(correoSeleccionado.date).toLocaleString()}
                    </p>
                    <h3 className="text-xl font-bold text-white mt-2">
                      {correoSeleccionado.subject || "(Sin asunto)"}
                    </h3>
                    <p className="text-sm text-indigo-400 mt-1">
                      {correoSeleccionado.from}
                    </p>
                    <hr className="my-4 border-gray-700" />
                    <div className="text-gray-300 whitespace-pre-wrap text-sm">
                      {correoSeleccionado.html ? (
                        <div
                          className="prose prose-invert max-w-full"
                          dangerouslySetInnerHTML={{
                            __html: correoSeleccionado.html,
                          }}
                        />
                      ) : (
                        correoSeleccionado.text || "Sin contenido"
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}

        {vista === "enviados" && (
          <>
            <div className="pb-4 border-b border-gray-600">
              <h2 className="text-xl font-semibold">Correos Enviados</h2>
            </div>

            <div className="flex flex-1 gap-4 overflow-hidden mt-4">
              <div className="w-1/2 overflow-y-auto scroll-transparent pr-2">
                {loading ? (
                  <p className="text-gray-400">Cargando correos enviados...</p>
                ) : correos.length === 0 ? (
                  <p className="text-gray-500">No hay correos enviados.</p>
                ) : (
                  <ul className="space-y-4">
                    {correos.map((correo, index) => (
                      <li
                        key={index}
                        onClick={() => setCorreoSeleccionado(correo)}
                        className={`cursor-pointer bg-[#1e293b] p-4 rounded-lg shadow border border-gray-700 hover:bg-gray-800 transition ${
                          correoSeleccionado === correo
                            ? "border-indigo-500"
                            : ""
                        }`}
                      >
                        <p className="text-sm text-gray-400">
                          {new Date(correo.date).toLocaleString()}
                        </p>
                        <p className="text-white font-semibold">
                          {correo.subject || "(Sin asunto)"}
                        </p>
                        <p className="text-indigo-400 text-sm">
                          Para: {correo.to}
                        </p>
                        <p className="text-gray-300 mt-1 text-sm line-clamp-2">
                          {correo.text?.slice(0, 150) || "Sin contenido"}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="w-1/2 overflow-y-auto scroll-transparent bg-[#1e293b] rounded-lg border border-gray-700 p-6">
                {!correoSeleccionado ? (
                  <p className="text-gray-500">
                    Selecciona un correo enviado para ver el contenido
                  </p>
                ) : (
                  <>
                    <p className="text-sm text-gray-400">
                      {new Date(correoSeleccionado.date).toLocaleString()}
                    </p>
                    <h3 className="text-xl font-bold text-white mt-2">
                      {correoSeleccionado.subject || "(Sin asunto)"}
                    </h3>
                    <p className="text-sm text-indigo-400 mt-1">
                      Para: {correoSeleccionado.to}
                    </p>
                    {correoSeleccionado.adjuntoNombre && (
                      <>
                        <a
                          href={`${process.env.NEXT_PUBLIC_API_URL}/${correoSeleccionado.adjuntoRuta}`}
                          download={correoSeleccionado.adjuntoNombre}
                          target="_blank"
                          className="text-indigo-400 hover:underline block mb-2"
                        >
                          📎 Descargar: {correoSeleccionado.adjuntoNombre}
                        </a>

                        {(() => {
                          const tipo = obtenerTipoArchivo(
                            correoSeleccionado.adjuntoNombre
                          );
                          const url = `${process.env.NEXT_PUBLIC_API_URL}/${correoSeleccionado.adjuntoRuta}`;

                          switch (tipo) {
                            case "imagen":
                              return (
                                <img
                                  src={url}
                                  alt="Vista previa"
                                  className="max-w-full h-auto rounded border border-gray-600 mt-2"
                                />
                              );
                            case "pdf":
                              return (
                                <iframe
                                  src={url}
                                  className="w-full h-64 mt-2 border border-gray-600 rounded"
                                  title="PDF Preview"
                                />
                              );
                            case "texto":
                              return (
                                <iframe
                                  src={url}
                                  className="w-full h-48 mt-2 border border-gray-600 rounded"
                                  title="Texto"
                                />
                              );
                            case "word":
                            case "excel":
                            case "otro":
                            default:
                              return (
                                <p className="text-sm text-gray-400 mt-2">
                                  Vista previa no disponible para este tipo de
                                  archivo.
                                </p>
                              );
                          }
                        })()}
                      </>
                    )}

                    <hr className="my-4 border-gray-700" />
                    <div className="text-gray-300 whitespace-pre-wrap text-sm">
                      {correoSeleccionado.html ? (
                        <div
                          className="prose prose-invert max-w-full"
                          dangerouslySetInnerHTML={{
                            __html: correoSeleccionado.html,
                          }}
                        />
                      ) : (
                        correoSeleccionado.text || "Sin contenido"
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}

        {vista === "borradores" && (
          <p className="text-xl font-semibold">Borradores</p>
        )}
      </main>

      {mostrarRedactar && (
        <div className="fixed bottom-4 right-4 z-50 w-full max-w-3xl bg-[#171f2f] border border-gray-700 rounded-lg shadow-xl">
          <div className="flex justify-between items-center px-4 py-2 border-b border-gray-600 bg-[#1e293b] rounded-t-lg">
            <h2 className="text-white text-sm font-medium">Redactar correo</h2>
            <button
              onClick={() => setMostrarRedactar(false)}
              className="text-gray-400 hover:text-white"
            >
              <MdClose size={20} />
            </button>
          </div>
          <div className="max-h-[80vh] overflow-y-auto p-4">
            <RedactarCorreo />
          </div>
        </div>
      )}
    </div>
  );
}
