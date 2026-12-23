
using System.ComponentModel.DataAnnotations;
using FleetFlow.API.Enums;
namespace FleetFlow.API.Entities;

public class Ticket
{
    public int Id { get; set; }

    [Required]
    [MaxLength(20)]
    public string ShipmentType { get; set; } = "Shipment";

    [Required]
    [MaxLength(200)]
    public string Destination { get; set; } = string.Empty;

    [Range(0.01, double.MaxValue)]
    public decimal Weight { get; set; }

    public int VehicleId { get; set; }
    public Vehicle Vehicle { get; set; } = null!;

    public int DriverId { get; set; }
    public Driver Driver { get; set; } = null!;

    public TicketStatus Status { get; set; } = TicketStatus.Pending;

    public string? RejectionReason { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? ApprovedDepartureTime { get; set; }
}
