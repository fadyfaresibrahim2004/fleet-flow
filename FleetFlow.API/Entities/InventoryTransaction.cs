using FleetFlow.API.Enums;
namespace FleetFlow.API.Entities;

public class InventoryTransaction
{
    public int Id { get; set; }

    public int InventoryId { get; set; }
    public required Inventory Inventory { get; set; }

    public InventoryMovementType MovementType { get; set; }

    public decimal Quantity { get; set; }

    public decimal QuantityBefore { get; set; }

    public decimal QuantityAfter { get; set; }

    public string Reason { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
