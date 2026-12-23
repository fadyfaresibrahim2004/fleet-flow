using FleetFlow.API.DTOs;
using FleetFlow.API.Entities;
using FleetFlow.API.Enums;
using FleetFlow.API.Repositories;

namespace FleetFlow.API.Services;

public class InventoryService
{
    private readonly InventoryRepository _repository;

    public InventoryService(InventoryRepository repository)
    {
        _repository = repository;
    }

    public StockCheckStatus CheckStock(
        Inventory inventory,
        ShipmentItem shipmentItem)
    {
        if (inventory.Quantity >= shipmentItem.Quantity)
        {
            return StockCheckStatus.Done;
        }

        return StockCheckStatus.StockIsNotEnough;
    }

    public StockCheckStatus CheckProductStock(
        int productId,
        decimal requestedQuantity)
    {
        var inventory = _repository.GetByProductId(productId);

        if (inventory is null)
        {
            return StockCheckStatus.StockIsNotEnough;
        }

        if (inventory.Quantity >= requestedQuantity)
        {
            return StockCheckStatus.Done;
        }

        return StockCheckStatus.StockIsNotEnough;
    }

    public async Task<Product> CreateProductAsync(CreateProductDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name))
        {
            throw new ArgumentException("Product name is required.");
        }

        if (string.IsNullOrWhiteSpace(dto.Unit))
        {
            throw new ArgumentException("Product unit is required.");
        }

        if (dto.InitialQuantity < 0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(dto.InitialQuantity),
                "Initial quantity cannot be negative.");
        }

        return await _repository.CreateProductAsync(
            dto.Name,
            dto.Unit,
            dto.InitialQuantity);
    }
}