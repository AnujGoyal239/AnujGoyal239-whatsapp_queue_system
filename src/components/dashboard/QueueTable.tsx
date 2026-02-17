"use client";

import { useState } from "react";
import { AppointmentStatus } from "@prisma/client";
import { AppointmentWithRelations } from "@/types/appointment";
import { StatusBadge } from "./StatusBadge";
import { Button } from "@/components/ui/Button";

interface QueueTableProps {
  appointments: AppointmentWithRelations[];
  onStatusUpdate: (id: string, status: AppointmentStatus) => Promise<void>;
}

export function QueueTable({ appointments, onStatusUpdate }: QueueTableProps) {
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleStatusUpdate = async (id: string, status: AppointmentStatus) => {
    try {
      setBusyId(id);
      await onStatusUpdate(id, status);
    } finally {
      setBusyId(null);
    }
  };

  const statusOptions: AppointmentStatus[] = [
    "CHECKED_IN",
    "IN_PROGRESS", 
    "COMPLETED",
    "NO_SHOW",
    "CANCELLED"
  ];

  return (
    <div className="overflow-x-auto rounded border">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50">
          <tr className="text-left">
            <th className="p-3 font-medium">Token</th>
            <th className="p-3 font-medium">Patient</th>
            <th className="p-3 font-medium">Doctor</th>
            <th className="p-3 font-medium">Time</th>
            <th className="p-3 font-medium">Status</th>
            <th className="p-3 font-medium">Symptoms</th>
            <th className="p-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((appointment) => (
            <tr key={appointment.id} className="border-t hover:bg-gray-50">
              <td className="p-3 font-medium">#{appointment.tokenNumber}</td>
              <td className="p-3">
                <div>
                  <div className="font-medium">{appointment.whatsappUser.phoneNumber}</div>
                  {appointment.whatsappUser.name && (
                    <div className="text-gray-500 text-xs">{appointment.whatsappUser.name}</div>
                  )}
                </div>
              </td>
              <td className="p-3">{appointment.doctor.name}</td>
              <td className="p-3">{appointment.timeSlot}</td>
              <td className="p-3">
                <StatusBadge status={appointment.status} />
              </td>
              <td className="p-3 max-w-xs">
                <div className="truncate" title={appointment.symptomsText}>
                  {appointment.symptomsText}
                </div>
                {appointment.isVoiceBooking && (
                  <div className="text-xs text-blue-600 mt-1">🎤 Voice booking</div>
                )}
              </td>
              <td className="p-3">
                <div className="flex flex-wrap gap-1">
                  {statusOptions.map((status) => (
                    <Button
                      key={status}
                      size="sm"
                      variant="ghost"
                      loading={busyId === appointment.id}
                      disabled={busyId === appointment.id || appointment.status === status}
                      onClick={() => handleStatusUpdate(appointment.id, status)}
                      className="text-xs"
                    >
                      {status.replace("_", " ")}
                    </Button>
                  ))}
                </div>
              </td>
            </tr>
          ))}
          {appointments.length === 0 && (
            <tr>
              <td className="p-8 text-center text-gray-500" colSpan={7}>
                No appointments today.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}