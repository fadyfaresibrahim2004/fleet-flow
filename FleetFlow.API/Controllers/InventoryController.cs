
using FleetFlow.API.Data;
using FleetFlow.API.DTOs;
using FleetFlow.API.Permissions;
using FleetFlow.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FleetFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InventoryController : ControllerBase
{
    private readonly FleetFlowDbContext _context;
    private readonly InventoryService _inventoryService;

    public InventoryController(
        FleetFlowDbContext context,
        InventoryService inventoryService)
    {
        _context = context;
        _inventoryService = inventoryService;
    }

    [Authorize(Policy = FleetFlowPermissions.Inventory.ViewProducts)]
    [HttpGet("products")]
    public async Task<IActionResult> GetProducts()
    {
        var products = await _context.Products
            .Select(product => new
            {
                product.Id,
                product.Name,
                product.Unit,
                Quantity = _context.Inventories
                    .Where(inventory =>
                        inventory.Product.Id == product.Id)
                    .Select(inventory => (decimal?)inventory.Quantity)
                    .FirstOrDefault() ?? 0
            })
            .ToListAsync();

        return Ok(products);
    }

    [Authorize(Policy = FleetFlowPermissions.Inventory.CreateProduct)]
    [HttpPost("products")]
    public async Task<IActionResult> CreateProduct(
        [FromBody] CreateProductDto dto)
    {
        try
        {
            var product =
                await _inventoryService.CreateProductAsync(dto);

            return Created(
                $"/api/inventory/products/{product.Id}",
                new
                {
                    product.Id,
                    product.Name,
                    product.Unit,
                    Quantity = dto.InitialQuantity
                });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
