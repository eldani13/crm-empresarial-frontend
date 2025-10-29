
"use client";

import { useEffect, useState, useRef } from "react";
import { FiSearch, FiSend, FiMic, FiPhone, FiVideo } from "react-icons/fi";
import { BsThreeDotsVertical } from "react-icons/bs";
import clsx from "clsx";
import Image from "next/image";
import { QRCodeCanvas } from "qrcode.react";
import { io } from "socket.io-client";
import { MdCampaign } from "react-icons/md";



interface Contacto {
  nombre: string;
  numero: string;
  foto: string;
  loaded?: boolean; // Para saber si ya se consultó el perfil
}

type Mensaje = {
  id: any;
  from: string;
  to?: string;
  text: string;
  time: string;
  esCampana?: boolean;
  usuarioId?: string;
};

export default function WhatsAppPage() {
    // Protección client-side: si no está logueado, redirige
  useEffect(() => {
    const token = localStorage.getItem('token');
    const hasCookie = document.cookie.includes('authToken=');
    if (!token && !hasCookie) {
      window.location.href = '/';
    }
  }, []);

  // Estado para el perfil de WhatsApp del usuario autenticado
  const [miPerfil, setMiPerfil] = useState<{ nombre: string; foto: string }>({ nombre: '', foto: '' });

  // Obtener perfil de WhatsApp al cargar
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/whatsapp/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (data && data.nombre) setMiPerfil(data);
      });
  }, []);
  const [contactosDB, setContactosDB] = useState<Contacto[]>([]);
  const [contactProfiles, setContactProfiles] = useState<Record<string, { nombre: string; foto: string }>>({});
  const loadingContacts = useRef<Record<string, boolean>>({});
  const [selectedChat, setSelectedChat] = useState<any | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [typingStatus, setTypingStatus] = useState<Record<string, string>>({});

  const [liveMessages, setLiveMessages] = useState<
    {
      id?: any;
      from: string;
      to?: string;
      text: string;
      time: string;
      esCampana?: boolean;
      usuarioId?: string;
    }[]
  >([]);
  const selectedNumero = selectedChat?.numero?.replace("@s.whatsapp.net", "");

  const [input, setInput] = useState("");
  // Estado para el texto de búsqueda
  const [searchText, setSearchText] = useState("");

  // Función helper para crear headers con autenticación
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token"); // O donde tengas guardado el token
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const authenticatedFetch = async (url: string, options: RequestInit = {}) => {
    const headers = getAuthHeaders();

    const response = await fetch(url, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    if (response.status === 401) {
      // Token expirado o inválido - redirigir a inicio
      localStorage.removeItem("token");
      window.location.href = "/";
      return null;
    }

    return response;
  };

  useEffect(() => {
    // Cargar contactos con autenticación
    authenticatedFetch("http://localhost:3000/api/contactos")
      .then((res) => {
        if (res?.ok) {
          return res.json();
        }
        throw new Error("Error cargando contactos");
      })
      .then((data) => setContactosDB(data))
      .catch((err) => console.error("Error cargando contactos:", err));
  }, []);

  // Consultar perfil de cada contacto (nombre y foto reales)
  useEffect(() => {
    const token = localStorage.getItem('token');
    const usuarioId = localStorage.getItem('usuarioId');
    if (!token || !usuarioId) return;
    // Buscar todos los números únicos de chats
    const numeros = Array.from(new Set(
      liveMessages
        .filter((msg) => {
          const numero = msg.from === "yo" || msg.from === "me" ? msg.to : msg.from;
          return numero && !numero.includes("@g.us") && !numero.includes("@newsletter");
        })
        .map((msg) => {
          let numero = msg.from === "yo" || msg.from === "me" ? msg.to : msg.from;
          return numero?.replace(/[^0-9]/g, "");
        })
    ));
    numeros.forEach((numero) => {
      if (!numero || loadingContacts.current[numero]) return;
      loadingContacts.current[numero] = true;
      // Formatear número internacional y agregar sufijo
      let numeroJid = numero.replace(/[^0-9]/g, "") + "@s.whatsapp.net";
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/whatsapp/contact-profile?userId=${usuarioId}&numero=${numeroJid}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => res.ok ? res.json() : null)
        .then((data) => {
          setContactProfiles((prev) => ({
            ...prev,
            [numero]: {
              nombre: (data && data.nombre && data.nombre !== numero) ? data.nombre : numero,
              foto: data?.foto || ""
            }
          }));
        })
        .finally(() => {
          loadingContacts.current[numero] = false;
        });
    });
  }, [liveMessages, contactosDB]);

useEffect(() => {
  const usuarioId = localStorage.getItem("usuarioId");
  const socket = io("http://localhost:3000");

  // 👉 Unirse al room usando usuarioId
  if (usuarioId) {
    socket.emit("join-room", usuarioId);
  }

  // 📥 Escuchar nuevos mensajes
  socket.on("message", (newMessage) => {
    console.log("📥 Mensaje recibido por socket:", newMessage);

    if (newMessage.usuarioId === usuarioId) {
      setLiveMessages((prev) => {
        const exists = prev.some((msg) => msg.id === newMessage.id);
        if (!exists) {
          return [...prev, newMessage];
        }
        return prev;
      });
    }
  });

  // ✍️ Escuchar estados de escritura
  socket.on("user-typing", (data: { from: string; to: string; status: string }) => {
    setTypingStatus((prev) => ({
      ...prev,
      [data.from]: data.status,
    }));
  });

  // 📨 Cargar mensajes iniciales del usuario
  const fetchConversacion = async () => {
    try {
      const res = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/conversacion`
      );

      if (res?.ok) {
        const data: Mensaje[] = await res.json();
        setLiveMessages((prev) => {
          const filtered = data.filter((msg) => msg.usuarioId === usuarioId);
          const unique = filtered.filter(
            (msg) => !prev.some((m) => m.id === msg.id)
          );
          return [...prev, ...unique];
        });
      } else if (res) {
        console.error("❌ Error al cargar historial:", await res.text());
      }
    } catch (err) {
      console.error("❌ Error al cargar historial:", err);
    }
  };

  fetchConversacion();

  // 🔄 Estado de conexión
  const checkStatus = async () => {
    try {
      const res = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/whatsapp/status`
      );

      if (res?.ok) {
        const data = await res.json();
        setIsConnected(data.connected);
        if (!data.connected && !qrCode) fetchQr();
      }
    } catch (error) {
      console.error("Error al verificar estado:", error);
    }
  };

  // 📷 Obtener QR si es necesario
  const fetchQr = async () => {
    try {
      const res = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/whatsapp/qr`
      );

      if (res?.status === 200) {
        const data = await res.json();
        setQrCode(data.qr);
      }
    } catch (error) {
      console.error("Error al obtener QR:", error);
    }
  };

  checkStatus().finally(() => setLoading(false));

  const interval = setInterval(checkStatus, 3000);

  return () => {
    socket.disconnect();
    clearInterval(interval);
  };
}, []);


  if (!isConnected) {
    if (loading) {
      return (
        <div className="text-white text-center mt-10">
          Cargando estado de conexión...
        </div>
      );
    }
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#0F172A] text-white">
        <h1 className="text-2xl font-semibold mb-4">Escanea el código QR</h1>
        {qrCode ? (
          <QRCodeCanvas
            value={qrCode}
            size={250}
            fgColor="#22c55e"
            bgColor="#0F172A"
          />
        ) : (
          <p className="text-gray-400">Esperando QR...</p>
        )}
        <p className="mt-4 text-sm text-gray-400">
          Abre WhatsApp &gt; Dispositivos vinculados
        </p>
      </div>
    );
  }

  const token = localStorage.getItem("token");
  const handleSend = async () => {
    if (!input.trim()) return;

    const nuevoMensaje = {
      from: "yo",
      to: selectedChat.numero,
      text: input.trim(),
      time: new Date().toISOString(),
    };


  setInput("");

    try {
      const numero = selectedChat.numero;

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/enviar`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          numero,
          mensaje: nuevoMensaje.text,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("❌ Error al enviar mensaje:", data.error);
      } else {
        console.log("✅ Mensaje enviado:", data);
      }
    } catch (error) {
      console.error("❌ Error en la petición:", error);
    }
  };

  const bgColors = [
    "#F59E0B",
    "#10B981",
    "#3B82F6",
    "#6366F1",
    "#EC4899",
    "#F43F5E",
    "#8B5CF6",
    "#14B8A6",
  ];

  const getRandomColor = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % bgColors.length;
    return bgColors[index];
  };

  const formatTime = (timestamp: any) => {
    const fecha = new Date(timestamp);

    if (isNaN(fecha.getTime())) {
      return "—";
    }

    return fecha.toLocaleTimeString("es-CO", {
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: true,
    });
  };


  const usuarioId = localStorage.getItem("usuarioId");
  const chats = Object.values(
    liveMessages
      .filter((msg) => {
        // Filtrar mensajes de grupos y newsletter/canales
        const numero = msg.from === "yo" || msg.from === "me" ? msg.to : msg.from;
        if (!numero) return false;
        return (
          !numero.includes("@g.us") &&
          !numero.includes("@newsletter")
        );
      })
      .reduce((acc, msg) => {
        let numero = msg.from === "yo" || msg.from === "me" ? msg.to : msg.from;
        // Normalizar número para buscar en contactosDB
        numero = numero?.replace("@s.whatsapp.net", "").replace(/[^0-9]/g, "");

        if (!numero) return acc;

        // Buscar contacto por número normalizado
        const contacto = contactosDB.find(
          (c) => c.numero.replace(/[^0-9]/g, "") === numero
        );
        // Usar nombre y foto reales si existen en contactProfiles
        const perfil = contactProfiles[numero];
        const nombre = perfil?.nombre || contacto?.nombre || numero;
        let avatar;
        if (perfil?.foto) {
          avatar = perfil.foto;
        } else if (contacto?.foto && contacto.foto !== "") {
          avatar = contacto.foto;
        } else {
          const inicial = nombre.charAt(0).toUpperCase();
          const color = getRandomColor(nombre);
          avatar = { inicial, color };
        }

        // Guardar timestamp real para ordenar
        if (!acc[numero]) {
          acc[numero] = {
            id: numero,
            name: nombre,
            numero,
            avatar,
            lastMessage: msg.text,
            lastSender: msg.from === "yo" ? "yo" : "el",
            time: formatTime(msg.time),
            timestamp: new Date(msg.time).getTime(),
          };
        } else {
          acc[numero].lastMessage = msg.text;
          acc[numero].lastSender = msg.from === "yo" ? "yo" : "el";
          acc[numero].time = formatTime(msg.time);
          acc[numero].timestamp = new Date(msg.time).getTime();
        }

        return acc;
      }, {} as Record<string, any>)
  )
    // Ordenar por timestamp descendente (más reciente primero)
    .sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="flex h-full flex-row gap-5 overflow-hidden">
      <aside className="w-[300px] flex flex-col bg-[#171f2f] rounded-2xl border border-gray-700">
        {/* Perfil de WhatsApp del usuario */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-700">
          {miPerfil.foto ? (
            <Image
              src={miPerfil.foto}
              alt={miPerfil.nombre}
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg"
              style={{ backgroundColor: '#6366F1' }}
            >
              {miPerfil.nombre.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex flex-col">
            <span className="text-white font-semibold leading-tight">{miPerfil.nombre}</span>
            <span className="text-xs text-gray-400">Mi perfil de WhatsApp</span>
          </div>
        </div>
        <div className="px-6 py-2 text-xl font-bold">Chats</div>

        <div className="px-4 mb-4">
          <div className="relative">
            <FiSearch className="absolute top-2.5 left-3 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar mensaje o contacto..."
              className="w-full bg-[#0F172A] text-sm text-white rounded-md pl-10 pr-4 py-2 outline-none"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto scroll-transparent">
          {/* Mostrar contactos guardados que coincidan con la búsqueda */}
          {searchText && contactosDB.filter(c =>
            c.nombre?.toLowerCase().includes(searchText.toLowerCase()) ||
            c.numero?.toLowerCase().includes(searchText.toLowerCase())
          ).map((contacto, idx) => (
            <div
              key={"contacto-" + contacto.numero + idx}
              className="flex items-center px-4 py-3 cursor-pointer hover:bg-gray-700 transition border-b border-gray-800"
              onClick={() => setSelectedChat({
                id: contacto.numero,
                name: contacto.nombre,
                numero: contacto.numero,
                avatar: contacto.foto ? { inicial: contacto.nombre?.charAt(0).toUpperCase(), color: '#6366F1' } : { inicial: contacto.nombre?.charAt(0).toUpperCase(), color: '#6366F1' },
                lastMessage: '',
                lastSender: '',
                time: '',
                timestamp: 0,
              })}
            >
              {contacto.foto ? (
                <Image
                  src={contacto.foto}
                  alt={contacto.nombre}
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg"
                  style={{ backgroundColor: '#6366F1' }}
                >
                  {contacto.nombre?.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="ml-3">
                <div className="text-sm font-semibold">{contacto.nombre}</div>
                <div className="text-xs text-gray-400">{contacto.numero}</div>
              </div>
            </div>
          ))}

          {/* Mostrar chats y mensajes que coincidan con la búsqueda */}
          {chats
            .filter((chat) => {
              const numeroChat = chat.numero?.replace(/[^0-9]/g, "");
              const contactoChat = contactosDB.find(
                (c) => c.numero.replace(/[^0-9]/g, "") === numeroChat
              );
              const perfilChat = contactProfiles[numeroChat];
              // Buscar en nombre, número o último mensaje
              const searchLower = searchText.toLowerCase();
              return (
                !searchText ||
                (perfilChat?.nombre && perfilChat.nombre.toLowerCase().includes(searchLower)) ||
                (contactoChat?.nombre && contactoChat.nombre.toLowerCase().includes(searchLower)) ||
                chat.numero.toLowerCase().includes(searchLower) ||
                (chat.lastMessage && chat.lastMessage.toLowerCase().includes(searchLower))
              );
            })
            .map((chat) => {
              const numeroChat = chat.numero?.replace(/[^0-9]/g, "");
              const contactoChat = contactosDB.find(
                (c) => c.numero.replace(/[^0-9]/g, "") === numeroChat
              );
              const perfilChat = contactProfiles[numeroChat];
              const fotoChat = perfilChat?.foto || (contactoChat?.foto && contactoChat.foto !== "" ? contactoChat.foto : null);
              return (
                <div
                  key={chat.id}
                  onClick={() => setSelectedChat(chat)}
                  className={clsx(
                    "flex items-center px-4 py-3 cursor-pointer hover:bg-gray-700 transition",
                    selectedChat?.id === chat.id && "bg-gray-700"
                  )}
                >
                  {fotoChat ? (
                    <Image
                      src={fotoChat}
                      alt={perfilChat?.nombre || contactoChat?.nombre || chat.name || chat.numero}
                      width={40}
                      height={40}
                      className="w-10 h-10 rounded-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  ) : (
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg"
                      style={{ backgroundColor: chat.avatar.color }}
                    >
                      {chat.avatar.inicial}
                    </div>
                  )}
                  <div className="ml-3">
                    <div className="text-sm font-semibold">
                      {perfilChat?.nombre && perfilChat?.nombre !== chat.numero && perfilChat?.nombre !== "" ? perfilChat.nombre : (contactoChat?.nombre && contactoChat?.nombre !== "" && contactoChat?.nombre !== "Sin nombre" ? contactoChat.nombre : (contactoChat?.nombre === "Sin nombre" ? "Sin nombre" : chat.numero))}
                    </div>
                    <div className="text-xs text-gray-400 max-w-[130px] truncate whitespace-nowrap overflow-hidden">
                      {typingStatus[chat.numero] &&
                      typingStatus[chat.numero] !== "none" ? (
                        <span className="italic text-green-400">
                          {typingStatus[chat.numero] === "escribiendo" &&
                            "Escribiendo..."}
                          {typingStatus[chat.numero] === "grabando" &&
                            "Grabando audio..."}
                          {typingStatus[chat.numero] === "enviando" &&
                            "Enviando archivo..."}
                        </span>
                      ) : (
                        <>
                          {chat.lastSender === "yo" ? "Tú: " : "Él: "}
                          {chat.lastMessage}
                        </>
                      )}
                    </div>
                    <div className="text-xs text-gray-400">{chat.role || ""}</div>
                  </div>
                  <div className="ml-auto text-xs text-gray-400">{chat.time}</div>
                </div>
              );
            })}
        </div>
      </aside>

      {selectedChat ? (
        <div className="flex-1 flex flex-col bg-[#171f2f] rounded-2xl border border-gray-700">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
            <div className="flex items-center gap-3">
              {(() => {
                // Buscar contacto por número normalizado
                const numeroSel = selectedChat.numero?.replace(/[^0-9]/g, "");
                const contactoSel = contactosDB.find(
                  (c) => c.numero.replace(/[^0-9]/g, "") === numeroSel
                );
                const perfilSel = contactProfiles[numeroSel];
                const fotoSel = perfilSel?.foto || (contactoSel?.foto && contactoSel.foto !== "" ? contactoSel.foto : null);
                if (fotoSel) {
                  return (
                    <Image
                      src={fotoSel}
                      width={40}
                      height={40}
                      className="w-10 h-10 rounded-full object-cover"
                      alt="Avatar"
                    />
                  );
                } else if (typeof selectedChat.avatar === "string") {
                  return (
                    <Image
                      src={selectedChat.avatar || "/images/perfil.jpg"}
                      width={40}
                      height={40}
                      className="w-10 h-10 rounded-full object-cover"
                      alt="Avatar"
                    />
                  );
                } else {
                  return (
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg"
                      style={{ backgroundColor: selectedChat.avatar.color }}
                    >
                      {selectedChat.avatar.inicial}
                    </div>
                  );
                }
              })()}

              <div>
                <div className="font-semibold">
                  {(() => {
                    const numeroSel = selectedChat.numero?.replace(/[^0-9]/g, "");
                    const contactoSel = contactosDB.find(
                      (c) => c.numero.replace(/[^0-9]/g, "") === numeroSel
                    );
                    const perfilSel = contactProfiles[numeroSel];
                    return (perfilSel?.nombre && perfilSel?.nombre !== selectedChat.numero && perfilSel?.nombre !== "") ? perfilSel.nombre : (contactoSel?.nombre && contactoSel?.nombre !== "" && contactoSel?.nombre !== "Sin nombre" ? contactoSel.nombre : (contactoSel?.nombre === "Sin nombre" ? "Sin nombre" : selectedChat.numero));
                  })()}
                </div>
                <div className="text-xs text-green-400">Online</div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-gray-400">
              <FiPhone />
              <FiVideo />
              <BsThreeDotsVertical />
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-4 scroll-transparent">
            {liveMessages
              .filter((msg) => {
                // Filtrar mensajes de grupos y newsletter/canales
                const toNumero = msg.to?.includes("@s.whatsapp.net")
                  ? msg.to.replace("@s.whatsapp.net", "")
                  : msg.to;
                const fromNumero = msg.from?.includes("@s.whatsapp.net")
                  ? msg.from.replace("@s.whatsapp.net", "")
                  : msg.from;
                const rawNumero = msg.from === "yo" ? msg.to : msg.from;
                if (rawNumero && (rawNumero.includes("@g.us") || rawNumero.includes("@newsletter"))) return false;

                // Mostrar todos los mensajes del chat seleccionado, sin filtrar por usuarioId
                if (msg.from === "yo") {
                  return toNumero === selectedNumero;
                }
                return fromNumero === selectedNumero;
              })
              .map((msg, i) => (
                <div
                  key={i}
                  className={clsx(
                    "max-w-xs px-4 py-2 rounded-xl text-sm",
                    msg.from === "yo"
                      ? "ml-auto bg-blue-600 text-white"
                      : "bg-[#1E293B] text-gray-200"
                  )}
                >
                  {msg.esCampana && (
                    <div className="flex items-center gap-1 text-yellow-400 text-xs font-semibold mb-1">
                      <MdCampaign className="text-sm" />
                      <span>Mensaje de campaña</span>
                    </div>
                  )}
                  <div>{msg.text}</div>
                  <div className="text-[10px] text-gray-400 mt-1 text-right">
                    {formatTime(msg.time)}
                  </div>
                </div>
              ))}
          </div>

          <div className="p-4 border-t border-gray-700">
            <div className="flex items-center bg-[#1E293B] rounded-full px-4 py-2">
              <input
                type="text"
                placeholder="Type a message"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                className="flex-1 bg-transparent text-sm text-white placeholder-gray-400 outline-none"
              />
              <FiMic className="ml-4 text-gray-400 cursor-pointer" />
              <FiSend
                className="ml-4 text-blue-500 cursor-pointer"
                onClick={handleSend}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400">
          Selecciona un chat para comenzar
        </div>
      )}
    </div>
  );
}
