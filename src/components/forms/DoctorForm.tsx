"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { DoctorSpecialty } from "@prisma/client";
import { CreateDoctorRequest } from "@/types/doctor";
import { Button } from "@/components/ui/Button";

interface DoctorFormProps {
  onSubmit: (data: CreateDoctorRequest) => Promise<void>;
  onCancel?: () => void;
  initialData?: Partial<CreateDoctorRequest>;
  isEditing?: boolean;
}

const specialties: { value: DoctorSpecialty; label: string }[] = [
  { value: "GENERAL_MEDICINE", label: "General Medicine" },
  { value: "GASTROENTEROLOGY", label: "Gastroenterology" },
  { value: "CARDIOLOGY", label: "Cardiology" },
  { value: "DERMATOLOGY", label: "Dermatology" },
  { value: "ORTHOPAEDICS", label: "Orthopaedics" },
  { value: "PAEDIATRICS", label: "Paediatrics" },
  { value: "GYNAECOLOGY", label: "Gynaecology" },
  { value: "ENT", label: "ENT" }
];

const dayOptions = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" }
];

export function DoctorForm({ onSubmit, onCancel, initialData, isEditing }: DoctorFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm<CreateDoctorRequest>({
    defaultValues: {
      name: initialData?.name || "",
      specialty: initialData?.specialty || "GENERAL_MEDICINE",
      slotDurationMinutes: initialData?.slotDurationMinutes || 15,
      startTime: initialData?.startTime || "09:00",
      endTime: initialData?.endTime || "17:00",
      availableDays: initialData?.availableDays || [1, 2, 3, 4, 5],
      isActive: initialData?.isActive ?? true
    }
  });

  const availableDays = watch("availableDays");

  const handleDayToggle = (day: number) => {
    const current = availableDays || [];
    const updated = current.includes(day)
      ? current.filter(d => d !== day)
      : [...current, day].sort();
    setValue("availableDays", updated);
  };

  const handleFormSubmit = async (data: CreateDoctorRequest) => {
    try {
      setIsSubmitting(true);
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Name *
        </label>
        <input
          {...register("name", { required: "Name is required" })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Dr. John Doe"
        />
        {errors.name && (
          <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Specialty *
        </label>
        <select
          {...register("specialty", { required: "Specialty is required" })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {specialties.map(specialty => (
            <option key={specialty.value} value={specialty.value}>
              {specialty.label}
            </option>
          ))}
        </select>
        {errors.specialty && (
          <p className="text-red-600 text-sm mt-1">{errors.specialty.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Slot Duration (minutes) *
          </label>
          <input
            type="number"
            min="10"
            max="60"
            {...register("slotDurationMinutes", { 
              required: "Slot duration is required",
              min: { value: 10, message: "Minimum 10 minutes" },
              max: { value: 60, message: "Maximum 60 minutes" }
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.slotDurationMinutes && (
            <p className="text-red-600 text-sm mt-1">{errors.slotDurationMinutes.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Time *
          </label>
          <input
            type="time"
            {...register("startTime", { required: "Start time is required" })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.startTime && (
            <p className="text-red-600 text-sm mt-1">{errors.startTime.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Time *
          </label>
          <input
            type="time"
            {...register("endTime", { required: "End time is required" })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.endTime && (
            <p className="text-red-600 text-sm mt-1">{errors.endTime.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Available Days *
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {dayOptions.map(day => (
            <label key={day.value} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={availableDays?.includes(day.value) || false}
                onChange={() => handleDayToggle(day.value)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm">{day.label}</span>
            </label>
          ))}
        </div>
        {(!availableDays || availableDays.length === 0) && (
          <p className="text-red-600 text-sm mt-1">Select at least one day</p>
        )}
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          {...register("isActive")}
          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        <label className="text-sm font-medium text-gray-700">
          Active (available for appointments)
        </label>
      </div>

      <div className="flex gap-3 pt-4">
        <Button
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting}
        >
          {isEditing ? "Update Doctor" : "Add Doctor"}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}