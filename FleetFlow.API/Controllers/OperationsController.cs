
using FleetFlow.API.Permissions;
using FleetFlow.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FleetFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OperationsController : ControllerBase
{
    private readonly OperationService _service;
    private readonly ILogger<OperationsController> _logger;

    public OperationsController(
        OperationService service,
        ILogger<OperationsController> logger)
    {
        _service = service;
        _logger = logger;
    }

    [HttpGet]
    [Authorize(Policy = FleetFlowPermissions.Operations.View)]
    public async Task<IActionResult> GetAll()
    {
        return Ok(await _service.GetAllAsync());
    }

    [HttpGet("{id:int}")]
    [Authorize(Policy = FleetFlowPermissions.Operations.ViewDetails)]
    public async Task<IActionResult> GetById(int id)
    {
        var operation = await _service.GetByIdAsync(id);

        if (operation is null)
        {
            return NotFound(new
            {
                message = "Operation not found."
            });
        }

        return Ok(operation);
    }

    [HttpPatch("{id:int}/start")]
    [Authorize(Policy = FleetFlowPermissions.Operations.Start)]
    public async Task<IActionResult> Start(int id)
    {
        try
        {
            var updated = await _service.StartAsync(id);

            if (!updated)
            {
                return NotFound(new
                {
                    message = "Operation not found."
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
                "Failed to start operation {OperationId}.",
                id);

            return Problem(
                title: "Operation start failed.",
                statusCode: StatusCodes.Status500InternalServerError);
        }
    }

    [HttpPatch("{id:int}/complete")]
    [Authorize(Policy = FleetFlowPermissions.Operations.Complete)]
    public async Task<IActionResult> Complete(int id)
    {
        try
        {
            var updated = await _service.CompleteAsync(id);

            if (!updated)
            {
                return NotFound(new
                {
                    message = "Operation not found."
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
                "Failed to complete operation {OperationId}.",
                id);

            return Problem(
                title: "Operation completion failed.",
                statusCode: StatusCodes.Status500InternalServerError);
        }
    }

    [HttpPatch("{id:int}/return")]
    [Authorize(Policy = FleetFlowPermissions.Operations.Complete)]
    public async Task<IActionResult> Return(int id)
    {
        try
        {
            var updated = await _service.ReturnAsync(id);

            if (!updated)
            {
                return NotFound(new
                {
                    message = "Operation not found."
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
                "Failed to return operation {OperationId}.",
                id);

            return Problem(
                title: "Operation return failed.",
                statusCode: StatusCodes.Status500InternalServerError);
        }
    }
}
