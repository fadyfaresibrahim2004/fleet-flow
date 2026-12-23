
using FleetFlow.API.DTOs;
using FleetFlow.API.Permissions;
using FleetFlow.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FleetFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TicketsController : ControllerBase
{
    private readonly TicketService _service;
    private readonly ILogger<TicketsController> _logger;

    public TicketsController(
        TicketService service,
        ILogger<TicketsController> logger)
    {
        _service = service;
        _logger = logger;
    }

    [HttpGet]
    [Authorize(Policy = FleetFlowPermissions.Tickets.View)]
    public async Task<IActionResult> GetAll()
    {
        return Ok(await _service.GetAllAsync());
    }

    [HttpGet("{id:int}")]
    [Authorize(Policy = FleetFlowPermissions.Tickets.ViewDetails)]
    public async Task<IActionResult> GetById(int id)
    {
        var ticket = await _service.GetByIdAsync(id);

        if (ticket is null)
        {
            return NotFound(new
            {
                message = "Ticket not found."
            });
        }

        return Ok(ticket);
    }

    [HttpPost]
    [Authorize(Policy = FleetFlowPermissions.Tickets.Create)]
    public async Task<IActionResult> Create(CreateTicketDto dto)
    {
        try
        {
            var ticket = await _service.CreateAsync(dto);

            return CreatedAtAction(
                nameof(GetById),
                new { id = ticket.Id },
                ticket);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "An unexpected error occurred while creating a ticket.");

            return Problem(
                title: "Ticket creation failed.",
                detail: "An unexpected error occurred. Please try again later.",
                statusCode: StatusCodes.Status500InternalServerError);
        }
    }

    [HttpPatch("{id:int}/status")]
    [Authorize(Policy = FleetFlowPermissions.Tickets.Review)]
    public async Task<IActionResult> UpdateStatus(
        int id,
        UpdateTicketStatusDto dto)
    {
        try
        {
            var updated = await _service.UpdateStatusAsync(id, dto);

            if (!updated)
            {
                return NotFound(new
                {
                    message = "Ticket not found."
                });
            }

            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "An unexpected error occurred while updating ticket {TicketId}.",
                id);

            return Problem(
                title: "Ticket update failed.",
                detail: "An unexpected error occurred. Please try again later.",
                statusCode: StatusCodes.Status500InternalServerError);
        }
    }
}
