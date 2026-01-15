export function statusLabel(status) {
  switch (status) {
    case "IN_SERVICE":
      return "En service";
    case "IN_MAINTENANCE":
      return "Maintenance";
    case "OUT_OF_SERVICE":
      return "Hors service";
    case "LOST":
      return "Perdu";
    default:
      return status || "—";
  }
}

export function statusBadgeClass(status) {
  switch (status) {
    case "IN_SERVICE":
      return "text-bg-success";
    case "IN_MAINTENANCE":
      return "text-bg-warning";
    case "OUT_OF_SERVICE":
      return "text-bg-dark";
    case "LOST":
      return "text-bg-danger";
    default:
      return "text-bg-secondary";
  }
}
