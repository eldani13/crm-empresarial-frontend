// Protección client-side: si no está logueado, redirige

"use client";
import { Calendar, momentLocalizer } from "react-big-calendar";
import type { View } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useState, useEffect } from "react";
import moment from "moment";

const localizer = momentLocalizer(moment);

const events = [
  {
    title: "Event Conf.",
    start: new Date(2025, 5, 27, 10),
    end: new Date(2025, 5, 27, 12),
    color: "bg-red-100 text-red-600",
  },
  {
    title: "Meeting",
    start: new Date(2025, 5, 28, 14),
    end: new Date(2025, 5, 28, 15),
    color: "bg-green-100 text-green-600",
  },
];

export default function AgendaPage() {
  useEffect(() => {
    const token = localStorage.getItem("token");
    const hasCookie = document.cookie.includes("authToken=");
    if (!token && !hasCookie) {
      window.location.href = "/";
    }
  }, []);

  const [view, setView] = useState<View>("month");

  const eventStyleGetter = (event: any) => {
    return {
      className: `rounded-lg px-2 py-1 text-sm ${event.color} border-l-4 border-current`,
    };
  };

  return (
    <div className="p-6 text-white rounded-2xl bg-[#171f2f]">
      <h1 className="text-3xl font-semibold mb-6">Calendar</h1>

      <div className="bg-[#171f2f] rounded-2xl shadow-xl p-4">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: "75vh" }}
          views={["month", "week", "day"]}
          defaultView={view}
          onView={(v) => setView(v)}
          eventPropGetter={eventStyleGetter}
          className="rbc-calendar text-gray-100"
        />
      </div>
    </div>
  );
}
