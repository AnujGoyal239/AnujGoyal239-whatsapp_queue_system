import { Doctor } from "@/types/doctor";
import { Badge } from "@/components/ui/Badge";

interface DoctorCardProps {
  doctor: Doctor;
  appointmentCount?: number;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function DoctorCard({ doctor, appointmentCount, onEdit, onDelete }: DoctorCardProps) {
  const formatDays = (days: number[]) => {
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return days.map(day => dayNames[day]).join(", ");
  };

  const formatSpecialty = (specialty: string) => {
    return specialty.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-semibold text-lg">{doctor.name}</h3>
            <Badge variant={doctor.isActive ? "success" : "default"}>
              {doctor.isActive ? "Active" : "Inactive"}
            </Badge>
          </div>
          
          <div className="space-y-1 text-sm text-gray-600">
            <div>
              <span className="font-medium">Specialty:</span> {formatSpecialty(doctor.specialty)}
            </div>
            <div>
              <span className="font-medium">Schedule:</span> {doctor.startTime} - {doctor.endTime}
            </div>
            <div>
              <span className="font-medium">Slot Duration:</span> {doctor.slotDurationMinutes} minutes
            </div>
            <div>
              <span className="font-medium">Available Days:</span> {formatDays(doctor.availableDays)}
            </div>
            {appointmentCount !== undefined && (
              <div>
                <span className="font-medium">Today&apos;s Appointments:</span> {appointmentCount}
              </div>
            )}
          </div>
        </div>
        
        {(onEdit || onDelete) && (
          <div className="flex gap-2 ml-4">
            {onEdit && (
              <button
                onClick={onEdit}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                onClick={onDelete}
                className="text-red-600 hover:text-red-800 text-sm"
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}