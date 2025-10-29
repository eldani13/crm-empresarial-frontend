"use client";

import { useEffect, useState } from "react";
import {
  MdEmail,
  MdSend,
  MdAttachFile,
  MdSubject,
  MdTextFields,
  MdCode,
} from "react-icons/md";
import { apiFetch } from "@/lib/fetchWithAuth";
import Swal from "sweetalert2";

interface FormData {
  email: string;
  to: string;
  subject: string;
  text: string;
  html: string;
  adjunto: File | null;
}

export default function EnviarCorreo() {
  const [smtpDisponible, setSmtpDisponible] = useState(false);
  const [form, setForm] = useState<FormData>({
    email: "",
    to: "",
    subject: "",
    text: "",
    html: "",
    adjunto: null,
  });



useEffect(() => {
  const usuarioId = localStorage.getItem("usuarioId") || "";

  if (!usuarioId) {
    setSmtpDisponible(false);
    return;
  }

  const verificarSMTP = async () => {
    try {
      const res = await apiFetch(`/api/correo-config`);
      const contentType = res.headers.get("content-type");

      if (!res.ok || !contentType?.includes("application/json")) {
        throw new Error("Respuesta inválida del servidor");
      }

      const config = await res.json();
      const smtpUser = config?.smtp?.auth?.user;

      if (smtpUser) {
        setForm((prev) => ({ ...prev, email: smtpUser }));
        setSmtpDisponible(true);
      } else {
        setSmtpDisponible(false);
        Swal.fire({
          icon: "warning",
          title: "SMTP no configurado",
          text: "Debes configurar tu correo saliente (SMTP) antes de enviar mensajes.",
        });
      }
    } catch (err) {
      setSmtpDisponible(false);
      Swal.fire({
        icon: "error",
        title: "Error al verificar configuración",
        text: "No se pudo contactar al servidor. Verifica tu conexión.",
      });
    }
  };

  verificarSMTP();
}, []);




const enviarCorreo = async () => {
  try {
    if (!smtpDisponible) {
      Swal.fire({
        icon: "warning",
        title: "SMTP no disponible",
        text: "Configura tu correo antes de enviar.",
      });
      return;
    }

    const empresaId = localStorage.getItem("username") || "";

    if (!empresaId) {
      Swal.fire({
        icon: "error",
        title: "Sesión inválida",
        text: "No se encontró el usuario. Vuelve a iniciar sesión.",
      });
      return;
    }

    const formData = new FormData();
    formData.append("email", form.email);
    formData.append("to", form.to);
    formData.append("subject", form.subject);
    formData.append("text", form.text);
    formData.append("html", form.html);
    formData.append("empresaId", empresaId);

    if (form.adjunto) {
      formData.append("adjunto", form.adjunto);
    }

    const res = await apiFetch(`/api/enviar-correo`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error al enviar el correo");

    Swal.fire({
      icon: "success",
      title: "Correo enviado",
      text: "Tu mensaje fue enviado correctamente.",
    });

    setForm((prev) => ({
      ...prev,
      to: "",
      subject: "",
      text: "",
      html: "",
      adjunto: null,
    }));
  } catch (error: any) {
    Swal.fire({
      icon: "error",
      title: "Error al enviar",
      text: error.message || "Error inesperado",
    });
  }
};

  const verificarSMTP = async () => {
    try {
      const res = await apiFetch(`/api/correo-config`);
      if (!res.ok) return;

      const config = await res.json();
      const smtpUser = config?.smtp?.auth?.user;

      if (smtpUser) {
        setForm((prev) => ({ ...prev, email: smtpUser }));
        setSmtpDisponible(true);
      } else {
        setSmtpDisponible(false);
      }
    } catch (error) {
      console.error("Error verificando SMTP:", error);
      setSmtpDisponible(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 text-white">
      <div className="bg-[#171f2f] rounded-xl shadow-xl p-8 space-y-6 border border-gray-700">
        <h1 className="text-3xl font-semibold border-b border-gray-600 pb-4 flex items-center gap-2">
          <MdEmail className="text-indigo-400" />
          Nuevo Correo
        </h1>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <MdEmail />
            <input
              type="email"
              value={form.email}
              readOnly
              // onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Desde: tu-correo@ejemplo.com"
              className="w-full bg-transparent text-sm border-b border-gray-600 p-2 focus:outline-none focus:border-indigo-500 placeholder-gray-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <MdEmail />
            <input
              type="email"
              value={form.to}
              onChange={(e) => setForm({ ...form, to: e.target.value })}
              placeholder="Para: destinatario@ejemplo.com"
              className="w-full bg-transparent text-sm border-b border-gray-600 p-2 focus:outline-none focus:border-indigo-500 placeholder-gray-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <MdSubject />
            <input
              type="text"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Asunto"
              className="w-full bg-transparent text-sm border-b border-gray-600 p-2 focus:outline-none focus:border-indigo-500 placeholder-gray-400"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm mb-1 text-gray-300">
              <MdTextFields />
              Texto plano
            </label>
            <textarea
              value={form.text}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
              placeholder="Mensaje en texto plano"
              rows={6}
              className="w-full bg-gray-800 text-sm p-3 rounded-lg border border-gray-600 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm mb-1 text-gray-300">
              <MdCode />
              HTML (opcional)
            </label>
            <textarea
              value={form.html}
              onChange={(e) => setForm({ ...form, html: e.target.value })}
              placeholder="<p>Mensaje en HTML</p>"
              rows={4}
              className="w-full font-mono bg-gray-800 text-sm p-3 rounded-lg border border-gray-600 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer hover:text-white">
            <MdAttachFile />
            Adjuntar archivo
            <input
              type="file"
              onChange={(e) =>
                setForm({ ...form, adjunto: e.target.files?.[0] || null })
              }
              className="hidden"
            />
            {form.adjunto && (
              <span className="ml-2 text-xs text-indigo-400 truncate max-w-[200px]">
                {form.adjunto.name}
              </span>
            )}
          </label>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="button"
            onClick={enviarCorreo}
            disabled={!smtpDisponible}
            className={`bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition ${
              !smtpDisponible && "opacity-50 cursor-not-allowed"
            }`}
          >
            <MdSend />
            Enviar
          </button>
        </div>
        {!smtpDisponible && (
          <div className="text-red-400 text-sm mt-4 flex justify-between items-center">
            ⚠️ Debes configurar primero el correo en la sección SMTP.
            <button
              onClick={verificarSMTP}
              className="ml-4 text-indigo-400 hover:underline text-sm"
            >
              Reintentar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
