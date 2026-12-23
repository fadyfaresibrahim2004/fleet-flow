using FleetFlow.API.Data;
using FleetFlow.API.Entities;
using FleetFlow.API.Enums;
using Microsoft.EntityFrameworkCore;

namespace FleetFlow.API.Repositories;

public class InventoryRepository
{
    private readonly FleetFlowDbContext _context;

    public InventoryRepository(FleetFlowDbContext context)
    {
        _context = context;
    }

    public Inventory? GetByProductId(int productId)
    {
        return _context.Inventories
            .Include(i => i.Product)
            .FirstOrDefault(i => i.Product.Id == productId);
    }

    public async Task<Product> CreateProductAsync(
        string name,
        string unit,
        decimal initialQuantity)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        var product = new Product
        {
            Name = name.Trim(),
            Unit = unit.Trim()
        };

        var inventory = new Inventory
        {
            Product = product,
            Quantity = initialQuantity
        };

        var movement = new InventoryTransaction
        {
            Inventory = inventory,
            MovementType = InventoryMovementType.Inbound,
            Quantity = initialQuantity,
            QuantityBefore = 0,
            QuantityAfter = initialQuantity,
            Reason = "Initial stock"
        };

        _context.Products.Add(product);
        _context.Inventories.Add(inventory);
        _context.InventoryTransactions.Add(movement);

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return product;
    }
}