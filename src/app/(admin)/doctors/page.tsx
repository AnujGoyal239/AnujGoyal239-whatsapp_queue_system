"use client";

import { useState } from "react";
import { useDoctors } from "@/hooks/useDoctors";
import { DoctorForm } from "@/components/forms/DoctorForm";
import { DoctorCard } from "@/components/dashboard/DoctorCard";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { useUI } from "@/context/UIContext";
import { CreateDoctorRequest } from "@/types/doctor";

export default function DoctorsPage() {
  const { data, isLoading, error, mutate } = useDoctors();
  const { showToast } = useUI();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const handleCreateDoctor = async (doctorData: CreateDoctorRequest) => {
    try {
      const res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(doctorData),
      });
      
      if (!res.ok) {
        throw new Error(await res.text());
      }
      
      await mutate();
      setShowCreateModal(false);
      showToast("Doctor created successfully", "success");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      showToast(`Failed to create doctor: ${errorMessage}`, "error");
      throw error;
    }
  };

  const handleDeleteDoctor = async (id: string) => {
    if (!confirm("Are you sure you want to delete this doctor?")) {
      return;
    }

    try {
      const res = await fetch(`/api/doctors/${id}`, { method: "DELETE" });
      
      if (!res.ok) {
        throw new Error(await res.text());
      }
      
      await mutate();
      showToast("Doctor deleted successfully", "success");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      showToast(`Failed to delete doctor: ${errorMessage}`, "error");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <Header 
          title="Doctors" 
          subtitle="Manage doctors and their schedules"
        />
        <Button onClick={() => setShowCreateModal(true)}>
          Add Doctor
        </Button>
      </div>

      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} height="200px" />
          ))}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-800">Failed to load doctors: {error.message}</div>
        </div>
      )}

      {data && !isLoading && (
        <>
          {data.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500 mb-4">No doctors found</div>
              <Button onClick={() => setShowCreateModal(true)}>
                Add Your First Doctor
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.map((doctor) => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  onDelete={() => handleDeleteDoctor(doctor.id)}
                />
              ))}
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Add New Doctor"
        size="lg"
      >
        <DoctorForm
          onSubmit={handleCreateDoctor}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>
    </div>
  );
}

