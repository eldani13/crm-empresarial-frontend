"use client";

import { useEffect, useState } from "react";
import {
  MdDns,
  MdMarkEmailRead,
  MdVpnKey,
  MdSave,
  MdSettingsEthernet,
  MdVisibility,
  MdVisibilityOff,
} from "react-icons/md";
import IMAPConfig from "../imap/page";
import Swal from "sweetalert2";
import { apiFetch } from "@/lib/fetchWithAuth";

export default function SMTPConfig() {
  const [form, setForm] = useState({
    host: "",
    port: "",
    user: "",
    pass: "",
  });

  const [mostrarConfig, setMostrarConfig] = useState(false);
  const [empresaId, setEmpresaId] = useState("");

const guardarConfiguracion = async () => {
  try {
    const resActual = await apiFetch(`/api/correo-config`);
    const contentType = resActual.headers.get("content-type");
    const configActual = contentType?.includes("application/json")
      ? await resActual.json()
      : {};

    const nuevaConfig = {
      ...configActual,
      smtp: {
        host: form.host,
        port: parseInt(form.port),
        auth: {
          user: form.user,
          pass: form.pass,
        },
      },
    };

    const res = await apiFetch(`/api/correo-config`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(nuevaConfig),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error guardando configuración");

    Swal.fire({
      icon: "success",
      title: "SMTP guardado",
      text: "Configuración guardada correctamente",
    });
  } catch (error: any) {
    Swal.fire({
      icon: "error",
      title: "Error al guardar",
      text: error.message || "No se pudo guardar la configuración.",
    });
  }
};


  useEffect(() => {
    const storedUser = localStorage.getItem("username");
    if (storedUser) setEmpresaId(storedUser);
  }, []);

useEffect(() => {
  const obtenerConfig = async () => {
    try {
      const res = await apiFetch(`/api/correo-config`);
      const contentType = res.headers.get("content-type");

      if (!res.ok || !contentType?.includes("application/json")) {
        throw new Error("Respuesta inválida del servidor");
      }

      const data = await res.json();
      const smtp = data.smtp || {};

      setForm({
        host: smtp.host || "",
        port: smtp.port?.toString() || "",
        user: smtp.auth?.user || "",
        pass: smtp.auth?.pass || "",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error al cargar configuración",
        text: "No se pudo obtener la configuración SMTP.",
      });
    }
  };

  obtenerConfig();
}, []);


  return (
    <div className="max-w-7xl mx-auto p-6 text-white flex flex-wrap gap-6">
      <div className="bg-[#171f2f] p-8 rounded-xl shadow-xl border border-gray-700 w-full lg:w-[48%]">
        <h1 className="text-3xl font-semibold mb-6 flex items-center gap-2 border-b border-gray-600 pb-4">
          <MdSettingsEthernet className="text-indigo-400" />
          Configuración SMTP
        </h1>

        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <MdDns />
            <input
              type="text"
              placeholder="Host: smtp.ejemplo.com"
              value={mostrarConfig ? form.host : "•".repeat(form.host.length)}
              onChange={(e) => setForm({ ...form, host: e.target.value })}
              className="w-full bg-transparent text-sm border-b border-gray-600 p-2 focus:outline-none focus:border-indigo-500 placeholder-gray-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <MdSettingsEthernet />
            <input
              type="number"
              placeholder="Puerto: 587"
              value={mostrarConfig ? form.port : "•".repeat(form.port.length)}
              onChange={(e) => setForm({ ...form, port: e.target.value })}
              className="w-full bg-transparent text-sm border-b border-gray-600 p-2 focus:outline-none focus:border-indigo-500 placeholder-gray-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <MdMarkEmailRead />
            <input
              type="email"
              placeholder="Usuario: correo@ejemplo.com"
              value={mostrarConfig ? form.user : "•".repeat(form.user.length)}
              onChange={(e) => setForm({ ...form, user: e.target.value })}
              className="w-full bg-transparent text-sm border-b border-gray-600 p-2 focus:outline-none focus:border-indigo-500 placeholder-gray-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <MdVpnKey />
            <input
              type="password"
              placeholder="Contraseña"
              value={mostrarConfig ? form.pass : "•".repeat(form.pass.length)}
              onChange={(e) => setForm({ ...form, pass: e.target.value })}
              className="w-full bg-transparent text-sm border-b border-gray-600 p-2 focus:outline-none focus:border-indigo-500 placeholder-gray-400"
            />
          </div>

          <div className="pt-4 flex justify-end gap-4">
            <button
              type="button"
              onClick={() => setMostrarConfig(!mostrarConfig)}
              className="text-sm text-indigo-400 hover:underline flex items-center gap-1"
            >
              {mostrarConfig ? (
                <>
                  <MdVisibilityOff /> Ocultar
                </>
              ) : (
                <>
                  <MdVisibility /> Ver
                </>
              )}
            </button>
            <button
              onClick={guardarConfiguracion}
              className="bg-indigo-600 hover:bg-indigo-700 transition-colors text-white font-semibold px-6 py-2 rounded-lg flex items-center gap-2 shadow"
            >
              <MdSave />
              Guardar configuración
            </button>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-[48%]">
        <IMAPConfig />
      </div>
    </div>
  );
}
