
namespace FleetFlow.API.Entities;

public class Trip
{
    public int Id { get; set; }

    public int VehicleId { get; set; }
    public required Vehicle Vehicle { get; set; }

    public int DriverId { get; set; }
    public required Driver Driver { get; set; }

    public List<Shipment> Shipments { get; set; } = new();

    public List<DeliveryStop> DeliveryStops { get; set; } = new();
}
