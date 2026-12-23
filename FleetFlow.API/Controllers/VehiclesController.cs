
using FleetFlow.API.Data;
using FleetFlow.API.DTOs;
using FleetFlow.API.Entities;
using FleetFlow.API.Permissions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FleetFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class VehiclesController : ControllerBase
{
    private readonly FleetFlowDbContext _context;

    public VehiclesController(FleetFlowDbContext context)
    {
        _context = context;
    }

    [Authorize(Policy = FleetFlowPermissions.Vehicles.View)]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var vehicles = await _context.Vehicles
            .AsNoTracking()
            .ToListAsync();

        return Ok(vehicles);
    }

    [Authorize(Policy = FleetFlowPermissions.Vehicles.ViewDetails)]
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var vehicle = await _context.Vehicles.FindAsync(id);

        if (vehicle is null)
            return NotFound("Vehicle not found.");

        return Ok(vehicle);
    }

    [Authorize(Policy = FleetFlowPermissions.Vehicles.Create)]
    [HttpPost]
    public async Task<IActionResult> Create(CreateVehicleDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.PlateNumber) ||
            string.IsNullOrWhiteSpace(dto.Model))
        {
            return BadRequest("Plate number and model are required.");
        }

        if (!Enum.IsDefined(typeof(FleetFlow.API.Enums.VehicleStatus), dto.Status))
            return BadRequest("Invalid vehicle status.");

        var plateNumber = dto.PlateNumber.Trim();

        var plateExists = await _context.Vehicles
            .AnyAsync(v => v.PlateNumber == plateNumber);

        if (plateExists)
            return Conflict("This plate number already exists.");

        var vehicle = new Vehicle
        {
            PlateNumber = plateNumber,
            Model = dto.Model.Trim(),
            Status = dto.Status
        };

        _context.Vehicles.Add(vehicle);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = vehicle.Id },
            vehicle);
    }

    [Authorize(Policy = FleetFlowPermissions.Vehicles.Update)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, CreateVehicleDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.PlateNumber) ||
            string.IsNullOrWhiteSpace(dto.Model))
        {
            return BadRequest("Plate number and model are required.");
        }

        if (!Enum.IsDefined(typeof(FleetFlow.API.Enums.VehicleStatus), dto.Status))
            return BadRequest("Invalid vehicle status.");

        var vehicle = await _context.Vehicles.FindAsync(id);

        if (vehicle is null)
            return NotFound("Vehicle not found.");

        var plateNumber = dto.PlateNumber.Trim();

        var plateExists = await _context.Vehicles.AnyAsync(
            v => v.PlateNumber == plateNumber && v.Id != id);

        if (plateExists)
            return Conflict("This plate number already exists.");

        vehicle.PlateNumber = plateNumber;
        vehicle.Model = dto.Model.Trim();
        vehicle.Status = dto.Status;

        await _context.SaveChangesAsync();

        return Ok(vehicle);
    }
}
