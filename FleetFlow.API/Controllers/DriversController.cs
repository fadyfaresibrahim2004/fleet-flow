
using FleetFlow.API.DTOs;
using FleetFlow.API.Enums;
using FleetFlow.API.Permissions;
using FleetFlow.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FleetFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DriversController : ControllerBase
{
    private readonly DriverService _service;

    public DriversController(DriverService service)
    {
        _service = service;
    }

    [Authorize(Policy = FleetFlowPermissions.Drivers.View)]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var drivers = await _service.GetAllAsync();
        return Ok(drivers);
    }

    [Authorize(Policy = FleetFlowPermissions.Drivers.ViewDetails)]
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        if (id <= 0)
        {
            return BadRequest(new { message = "Invalid driver ID." });
        }

        var driver = await _service.GetByIdAsync(id);

        if (driver is null)
        {
            return NotFound(new { message = "Driver not found." });
        }

        return Ok(driver);
    }

    [Authorize(Policy = FleetFlowPermissions.Drivers.Create)]
    [HttpPost]
    public async Task<IActionResult> Create(CreateDriverDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.FullName) ||
            string.IsNullOrWhiteSpace(dto.PhoneNumber))
        {
            return BadRequest(new
            {
                message = "Driver name and phone number are required."
            });
        }

        if (!DriverService.IsValidStatus(dto.Status))
        {
            return BadRequest(new { message = "Invalid driver status." });
        }

        var driver = await _service.CreateAsync(dto);

        return CreatedAtAction(
            nameof(GetById),
            new { id = driver.Id },
            driver);
    }

    [Authorize(Policy = FleetFlowPermissions.Drivers.Update)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, UpdateDriverDto dto)
    {
        if (id <= 0)
        {
            return BadRequest(new { message = "Invalid driver ID." });
        }

        if (string.IsNullOrWhiteSpace(dto.FullName) ||
            string.IsNullOrWhiteSpace(dto.PhoneNumber))
        {
            return BadRequest(new
            {
                message = "Driver name and phone number are required."
            });
        }

        if (!DriverService.IsValidStatus(dto.Status))
        {
            return BadRequest(new { message = "Invalid driver status." });
        }

        var updated = await _service.UpdateAsync(id, dto);

        if (!updated)
        {
            return NotFound(new { message = "Driver not found." });
        }

        return NoContent();
    }
}
