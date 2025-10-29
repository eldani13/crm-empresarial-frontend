"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FaPlusCircle, FaTags, FaHistory, FaCog } from "react-icons/fa";

interface Campana {
  _id: string;
  mensaje: string;
  numeros: string[];
  fecha: string;
  nombrePlantilla?: string; // opcional, si a veces no se usa plantilla
}

export default function CampañasDashboard() {
  // Protección client-side: si no está logueado, redirige
  useEffect(() => {
    const token = localStorage.getItem("token");
    const hasCookie = document.cookie.includes("authToken=");
    if (!token && !hasCookie) {
      window.location.href = "/";
    }
  }, []);
  const [historialReciente, setHistorialReciente] = useState<Campana[]>([]);

  useEffect(() => {
    const cargarHistorial = async () => {
      try {
        const res = await fetch(
          "http://localhost:3000/api/campanas/historial",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        const data = await res.json();
        if (Array.isArray(data)) {
          setHistorialReciente(data.slice(0, 3));
        } else {
          setHistorialReciente([]);
        }
      } catch (error) {
        setHistorialReciente([]);
      }
    };

    cargarHistorial();
  }, []);

  return (
    <div className="p-6 space-y-8 bg-[#111827] min-h-screen text-white">
      {/* Título y descripción */}
      <header className="space-y-1">
        <h1 className="text-3xl font-bold">Panel de Campañas</h1>
        <p className="text-gray-400">
          Visualiza el estado actual de tus campañas masivas, su rendimiento y
          acciones rápidas.
        </p>
      </header>

      {/* Botón para nueva campaña */}
      <div>
        <Link href="/dashboard/campanas/nuevaCampana">
          <div className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold transition-colors cursor-pointer">
            <FaPlusCircle />
            Nueva Campaña
          </div>
        </Link>
      </div>

      {/* Métricas rápidas */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#1f2937] p-4 rounded-xl shadow-md">
          <p className="text-sm text-gray-400">Campañas Activas</p>
          <h2 className="text-2xl font-bold">3</h2>
        </div>
        <div className="bg-[#1f2937] p-4 rounded-xl shadow-md">
          <p className="text-sm text-gray-400">Campañas Programadas</p>
          <h2 className="text-2xl font-bold">5</h2>
        </div>
        <div className="bg-[#1f2937] p-4 rounded-xl shadow-md">
          <p className="text-sm text-gray-400">Campañas Finalizadas</p>
          <h2 className="text-2xl font-bold">12</h2>
        </div>
      </section>

      {/* Gráfica (ficticia) */}
      <section className="bg-[#1f2937] p-6 rounded-xl shadow-md">
        <h2 className="text-xl font-semibold mb-4">Rendimiento Reciente</h2>
        <div className="h-64 bg-gray-800 rounded-md flex items-center justify-center text-gray-400">
          Gráfica de envíos, entregas y clicks (placeholder)
        </div>
      </section>

      {/* Historial breve */}
      <section className="bg-[#1f2937] p-6 rounded-xl shadow-md">
        <h2 className="text-xl font-semibold mb-4">Historial Reciente</h2>
        <ul className="space-y-3 text-sm text-gray-300">
          {historialReciente.map((campaña, i) => (
            <li key={i} className="border-b border-gray-700 pb-2">
              [{new Date(campaña.fecha).toLocaleDateString("es-CO")}] Campaña “
              {campaña.nombrePlantilla || "Mensaje Personalizado"}” enviada a{" "}
              {campaña.numeros.length} contacto
              {campaña.numeros.length !== 1 ? "s" : ""}
            </li>
          ))}
          {historialReciente.length === 0 && (
            <li className="text-gray-500">No hay campañas recientes.</li>
          )}
        </ul>
      </section>

      {/* Enlaces rápidos */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/dashboard/campanas/historial">
          <div className="flex items-center gap-3 bg-[#1f2937] hover:bg-[#2a384b] transition-colors p-4 rounded-xl cursor-pointer">
            <FaHistory className="text-lg" />
            <span>Ver historial completo</span>
          </div>
        </Link>
        <Link href="/dashboard/campanas/etiquetas">
          <div className="flex items-center gap-3 bg-[#1f2937] hover:bg-[#2a384b] transition-colors p-4 rounded-xl cursor-pointer">
            <FaTags className="text-lg" />
            <span>Administrar etiquetas</span>
          </div>
        </Link>
        <Link href="/dashboard/campanas/plantillas">
          <div className="flex items-center gap-3 bg-[#1f2937] hover:bg-[#2a384b] transition-colors p-4 rounded-xl cursor-pointer">
            <FaCog className="text-lg" />
            <span>Plantillas de campañas</span>
          </div>
        </Link>
      </section>
    </div>
  );
}
