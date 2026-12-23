
using System.Security.Claims;
using FleetFlow.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FleetFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MyPermissionsController : ControllerBase
{
    private readonly PermissionService _permissionService;

    public MyPermissionsController(
        PermissionService permissionService)
    {
        _permissionService = permissionService;
    }

    [HttpGet]
    public async Task<IActionResult> GetMyPermissions()
    {
        var userIdValue = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(userIdValue, out var userId))
        {
            return Unauthorized();
        }

        var permissions =
            await _permissionService.GetPermissionsAsync(userId);

        return Ok(permissions.OrderBy(permission => permission));
    }
}
