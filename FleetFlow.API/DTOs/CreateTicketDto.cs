
using System.ComponentModel.DataAnnotations;

namespace FleetFlow.API.DTOs;

public class CreateTicketDto
{
    [Required]
    [RegularExpression("^(Shipment|Return)$")]
    public string ShipmentType { get; set; } = "Shipment";

    [Required]
    [MaxLength(200)]
    public string Destination { get; set; } = string.Empty;

    [Range(0.01, 999999999)]
    public decimal Weight { get; set; }

    [Range(1, int.MaxValue)]
    public int VehicleId { get; set; }

    [Range(1, int.MaxValue)]
    public int DriverId { get; set; }
}
