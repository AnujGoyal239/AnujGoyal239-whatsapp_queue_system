"use client";

import { useAppointments } from "@/hooks/useAppointments";
import { Header } from "@/components/layout/Header";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { AppointmentWithRelations } from "@/types/appointment";

export default function AppointmentsPage() {
  const { data, isLoading, error } = useAppointments();

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  const formatSpecialty = (specialty: string) => {
    return specialty.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="p-6 space-y-6">
      <Header 
        title="All Appointments" 
        subtitle="View and manage appointment history"
      />

      {isLoading && (
        <div className="space-y-4">
          <Skeleton height="40px" />
          <div className="space-y-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} height="80px" />
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-800">Failed to load appointments: {error.message}</div>
        </div>
      )}

      {data && !isLoading && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Token
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Doctor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Symptoms
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.map((appointment: AppointmentWithRelations) => (
                  <tr key={appointment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        #{appointment.tokenNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {appointment.whatsappUser.phoneNumber}
                      </div>
                      {appointment.whatsappUser.name && (
                        <div className="text-sm text-gray-500">
                          {appointment.whatsappUser.name}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {appointment.doctor.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatSpecialty(appointment.doctor.specialty)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDate(appointment.date)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {appointment.timeSlot}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={appointment.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate" title={appointment.symptomsText}>
                        {appointment.symptomsText}
                      </div>
                      {appointment.isVoiceBooking && (
                        <div className="text-xs text-blue-600 mt-1">🎤 Voice booking</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {appointment.doctorNotes ? (
                        <div className="text-sm text-gray-900 max-w-xs truncate" title={appointment.doctorNotes}>
                          {appointment.doctorNotes}
                        </div>
                      ) : (
                        <div className="text-sm text-gray-400">No notes</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {data.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-500">No appointments found</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}