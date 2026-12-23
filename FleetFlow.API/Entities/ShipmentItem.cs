
namespace FleetFlow.API.Entities;

public class ShipmentItem
{
    public int Id { get; set; }

    public int ProductId { get; set; }
    public required Product Product { get; set; }

    public decimal Quantity { get; set; }

    public int ShipmentId { get; set; }
    public required Shipment Shipment { get; set; }

    public int DeliveryStopId { get; set; }
    public required DeliveryStop DeliveryStop { get; set; }
}
