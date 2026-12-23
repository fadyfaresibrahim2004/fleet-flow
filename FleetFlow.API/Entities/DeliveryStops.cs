
namespace FleetFlow.API.Entities;

public class DeliveryStop
{
    public int Id { get; set; }

    public int TripId { get; set; }
    public required Trip Trip { get; set; }

    public int Sequence { get; set; }

    public string Address { get; set; } = string.Empty;

    public List<ShipmentItem> ShipmentItems { get; set; } = new();
}
