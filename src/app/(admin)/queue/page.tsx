"use client";

import { useQueue } from "@/hooks/useQueue";
import { QueueTable } from "@/components/dashboard/QueueTable";
import { Header } from "@/components/layout/Header";
import { Skeleton } from "@/components/ui/Skeleton";
import { useUI } from "@/context/UIContext";
import { AppointmentStatus } from "@prisma/client";

export default function QueuePage() {
  const { data, isLoading, error, mutate } = useQueue();
  const { showToast } = useUI();

  const handleStatusUpdate = async (id: string, status: AppointmentStatus) => {
    try {
      const res = await fetch(`/api/appointments/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      
      if (!res.ok) {
        throw new Error(await res.text());
      }
      
      await mutate();
      showToast(`Appointment status updated to ${status}`, "success");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      showToast(`Failed to update status: ${errorMessage}`, "error");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <Header 
        title="Today&apos;s Queue" 
        subtitle="Manage today&apos;s appointments and patient flow"
      />

      {isLoading && (
        <div className="space-y-4">
          <Skeleton height="40px" />
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} height="60px" />
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-800">Failed to load queue: {error.message}</div>
        </div>
      )}

      {data && !isLoading && (
        <QueueTable 
          appointments={data} 
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </div>
  );
}

