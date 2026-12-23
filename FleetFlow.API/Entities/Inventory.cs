namespace FleetFlow.API.Entities;

public class Inventory
{
    public int Id { get; set; }

    public required Product Product { get; set; }

    public decimal Quantity { get; set; }
}