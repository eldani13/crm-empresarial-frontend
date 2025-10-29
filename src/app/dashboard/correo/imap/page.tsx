"use client";

import { useEffect, useState } from "react";
import {
  MdDns,
  MdVpnKey,
  MdSave,
  MdSettingsEthernet,
  MdVisibility,
  MdVisibilityOff,
  MdMarkEmailRead,
} from "react-icons/md";
import { apiFetch } from "@/lib/fetchWithAuth";
import Swal from "sweetalert2";

export default function IMAPConfig() {
  const [form, setForm] = useState({
    host: "",
    port: "",
    user: "",
    pass: "",
  });

  const [empresaId, setEmpresaId] = useState("");
  const [mostrarConfig, setMostrarConfig] = useState(false);

  const guardarConfiguracion = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      Swal.fire({
        icon: "warning",
        title: "Sin sesión",
        text: "⚠️ No hay sesión activa. Por favor inicia sesión.",
      });
      return;
    }

    try {
      const nuevaConfig = {
        imap: {
          host: form.host,
          port: parseInt(form.port),
          secure: true,
          auth: {
            user: form.user,
            pass: form.pass,
          },
        },
      };

      await apiFetch("/api/correo-config", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevaConfig),
      });

      Swal.fire({
        icon: "success",
        title: "IMAP guardado",
        text: "Configuración guardada correctamente",
      });
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "❌ " + error.message,
      });
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("username");
    if (storedUser) {
      setEmpresaId(storedUser);

      apiFetch(`/api/correo-config?id=${storedUser}`)
        .then(async (res) => {
          const data = await res.json();

          if (data.error === "Configuración IMAP no encontrada") {
            setForm({
              host: "",
              port: "",
              user: "",
              pass: "",
            });
          } else {
            const imap = data.imap || {};
            setForm({
              host: imap.host || "",
              port: imap.port?.toString() || "",
              user: imap.auth?.user || "",
              pass: imap.auth?.pass || "",
            });
          }
        })
        .catch((err) => {
          console.error("❌ Error obteniendo configuración IMAP:", err);
          Swal.fire({
            icon: "error",
            title: "Error al obtener configuración",
            text: "No se pudo cargar la configuración IMAP.",
          });
        });
    }
  }, []);

  // ✅ ESTE return DEBE ESTAR AQUÍ DENTRO
  return (
    <div className="bg-[#171f2f] p-8 rounded-xl shadow-xl border border-gray-700 text-white">
      <h1 className="text-3xl font-semibold mb-6 flex items-center gap-2 border-b border-gray-600 pb-4">
        <MdSettingsEthernet className="text-indigo-400" />
        Configuración IMAP
      </h1>

      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <MdDns />
          <input
            type="text"
            placeholder="Host: imap.ejemplo.com"
            value={mostrarConfig ? form.host : "•".repeat(form.host.length)}
            onChange={(e) => setForm({ ...form, host: e.target.value })}
            className="w-full bg-transparent text-sm border-b border-gray-600 p-2 focus:outline-none focus:border-indigo-500 placeholder-gray-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <MdSettingsEthernet />
          <input
            type="number"
            placeholder="Puerto: 993"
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
            Guardar IMAP
          </button>
        </div>
      </div>
    </div>
  );
}
