'use client'
import {
  FaUsers,
  FaTags,
  FaPaperPlane,
  FaEnvelope,
  FaFolderOpen,
  FaCalendarAlt,
  FaWhatsapp,
} from 'react-icons/fa'

import { useEffect, useState } from 'react';

type Contacto = {
  nombre: string;
  numero: string;
};

type Etiqueta = {
  _id?: string;
  nombre: string;
};

type Campana = {
  _id?: string;
  mensaje: string;
  numeros: string[];
  fecha?: string;
  nombrePlantilla?: string;
  usuarioId?: string;
};

type Correo = {
  _id?: string;
  subject: string;
  to: string;
};

type Archivo = {
  _id?: string;
  nombre?: string;
  adjuntoNombre?: string;
};

type EventoAgenda = {
  _id?: string;
  mensaje: string;
  fecha: string;
};

type WhatsAppSession = {
  nombre?: string;
};

export default function DashboardPage() {
  // Protección client-side: si no está logueado, redirige
  useEffect(() => {
    const token = localStorage.getItem('token');
    const hasCookie = document.cookie.includes('authToken=');
    if (!token && !hasCookie) {
      window.location.href = '/';
    }
  }, []);
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [etiquetas, setEtiquetas] = useState<Etiqueta[]>([]);
  const [campanas, setCampanas] = useState<Campana[]>([]);
  const [correos, setCorreos] = useState<Correo[]>([]);
  const [archivos, setArchivos] = useState<Archivo[]>([]);
  const [agenda, setAgenda] = useState<EventoAgenda[]>([]);
  const [whatsapp, setWhatsapp] = useState<WhatsAppSession | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const fetchAll = async () => {
      const headers = { Authorization: `Bearer ${token}` };
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
      try {
        const [contactosRes, etiquetasRes, campanasRes, correosRes, agendaRes, whatsappRes] = await Promise.all([
          fetch(`${apiUrl}/api/contactos`, { headers }),
          fetch(`${apiUrl}/api/etiquetas`, { headers }),
          fetch(`${apiUrl}/api/campanas`, { headers }),
          fetch(`${apiUrl}/api/correos/enviados`, { headers }),
          fetch(`${apiUrl}/api/agenda`, { headers }),
          fetch(`${apiUrl}/api/whatsapp/profile`, { headers }),
        ]);
        setContactos(contactosRes.ok ? await contactosRes.json() : []);
        setEtiquetas(etiquetasRes.ok ? await etiquetasRes.json() : []);
        setCampanas(campanasRes.ok ? await campanasRes.json() : []);
        setCorreos(correosRes.ok ? await correosRes.json() : []);
        setAgenda(agendaRes.ok ? await agendaRes.json() : []);
        setWhatsapp(whatsappRes.ok ? await whatsappRes.json() : null);
      } catch (err) {
        // Manejo de errores: muestra notificación y limpia los estados
        console.error('Error al cargar datos:', err);
        setContactos([]);
        setEtiquetas([]);
        setCampanas([]);
        setCorreos([]);
        setAgenda([]);
        setWhatsapp(null);
      }
      // Archivos enviados (si tienes endpoint, si no, dejar vacío)
      try {
        const archivosRes = await fetch(`${apiUrl}/api/multimedia/enviados`, { headers });
        setArchivos(archivosRes.ok ? await archivosRes.json() : []);
      } catch {
        setArchivos([]);
      }
    };
    fetchAll();
  }, []);

  return (
    <div className="p-6 space-y-8 text-white">
      <h1 className="text-3xl font-bold">Bienvenido al CRM de WhatsApp</h1>
      <p className="text-gray-400">Resumen general de tu actividad</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-[#1f2937] p-6 rounded-xl shadow-md flex items-center gap-4">
          <FaUsers className="text-3xl text-blue-400" />
          <div>
            <h2 className="text-lg font-semibold">Contactos</h2>
            <p className="text-gray-400 text-sm">{contactos.length} registrados</p>
          </div>
        </div>

        <div className="bg-[#1f2937] p-6 rounded-xl shadow-md flex items-center gap-4">
          <FaTags className="text-3xl text-green-400" />
          <div>
            <h2 className="text-lg font-semibold">Etiquetas</h2>
            <p className="text-gray-400 text-sm">{etiquetas.length} activas</p>
          </div>
        </div>

        <div className="bg-[#1f2937] p-6 rounded-xl shadow-md flex items-center gap-4">
          <FaPaperPlane className="text-3xl text-purple-400" />
          <div>
            <h2 className="text-lg font-semibold">Campañas</h2>
            <p className="text-gray-400 text-sm">{campanas.length} enviadas</p>
          </div>
        </div>

        <div className="bg-[#1f2937] p-6 rounded-xl shadow-md flex items-center gap-4">
          <FaEnvelope className="text-3xl text-yellow-400" />
          <div>
            <h2 className="text-lg font-semibold">Correos</h2>
            <p className="text-gray-400 text-sm">{correos.length} enviados</p>
          </div>
        </div>

        <div className="bg-[#1f2937] p-6 rounded-xl shadow-md flex items-center gap-4">
          <FaFolderOpen className="text-3xl text-pink-400" />
          <div>
            <h2 className="text-lg font-semibold">Archivos</h2>
            <p className="text-gray-400 text-sm">{archivos.length} enviados</p>
          </div>
        </div>

        <div className="bg-[#1f2937] p-6 rounded-xl shadow-md flex items-center gap-4">
          <FaCalendarAlt className="text-3xl text-teal-400" />
          <div>
            <h2 className="text-lg font-semibold">Agenda</h2>
            <p className="text-gray-400 text-sm">{agenda.length} eventos</p>
          </div>
        </div>

        <div className="bg-[#1f2937] p-6 rounded-xl shadow-md flex items-center gap-4">
          <FaWhatsapp className="text-3xl text-lime-400" />
          <div>
            <h2 className="text-lg font-semibold">WhatsApp</h2>
            <p className="text-gray-400 text-sm">{whatsapp && whatsapp.nombre ? 1 : 0} sesión activa</p>
          </div>
        </div>
      </div>

      <div className="bg-[#1f2937] p-6 rounded-xl shadow-md">
        <h2 className="text-xl font-semibold mb-4">Últimas campañas</h2>
        <ul className="divide-y divide-gray-700 text-sm">
          {campanas.length > 0 ? (
            campanas.slice(0, 5).map(c => (
              <li key={c._id || c.mensaje} className="py-2">{c.mensaje?.slice(0, 80)}...</li>
            ))
          ) : (
            <li className="py-2 text-gray-500 text-center">Sin campañas registradas</li>
          )}
        </ul>
      </div>
    </div>
  );
}
