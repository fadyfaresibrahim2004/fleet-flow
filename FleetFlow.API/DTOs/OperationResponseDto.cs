
namespace FleetFlow.API.DTOs;

public class OperationResponseDto
{
    public int Id { get; set; }
    public int TicketId { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? StartedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string? Notes { get; set; }

    public string ShipmentType { get; set; } = string.Empty;
    public string Destination { get; set; } = string.Empty;
    public decimal Weight { get; set; }

    public int VehicleId { get; set; }
    public string VehiclePlateNumber { get; set; } = string.Empty;
    public string VehicleModel { get; set; } = string.Empty;

    public int DriverId { get; set; }
    public string DriverName { get; set; } = string.Empty;

    public DateTime? ApprovedDepartureTime { get; set; }
}
