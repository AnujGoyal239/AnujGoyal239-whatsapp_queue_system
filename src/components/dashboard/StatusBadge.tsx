import { AppointmentStatus } from "@prisma/client";
import { Badge } from "@/components/ui/Badge";

interface StatusBadgeProps {
  status: AppointmentStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const statusConfig = {
    BOOKED: { variant: "info" as const, label: "Booked" },
    CHECKED_IN: { variant: "warning" as const, label: "Checked In" },
    IN_PROGRESS: { variant: "info" as const, label: "In Progress" },
    COMPLETED: { variant: "success" as const, label: "Completed" },
    NO_SHOW: { variant: "danger" as const, label: "No Show" },
    CANCELLED: { variant: "default" as const, label: "Cancelled" }
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  );
}