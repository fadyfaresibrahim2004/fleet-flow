
namespace FleetFlow.API.Entities;

public class Shipment
{
    public int Id { get; set; }

    public int TicketId { get; set; }
    public required Ticket Ticket { get; set; }

    public int? TripId { get; set; }
    public Trip? Trip { get; set; }

    public int? OperationId { get; set; }
    public Operation? Operation { get; set; }

    public DateTime DepartureDate { get; set; }

    public List<ShipmentItem> ShipmentItems { get; set; } = new();
}
