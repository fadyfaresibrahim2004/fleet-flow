
using System.Security.Claims;
using FleetFlow.API.Data;
using FleetFlow.API.DTOs;
using FleetFlow.API.Entities;
using FleetFlow.API.Enums;
using FleetFlow.API.Permissions;
using FleetFlow.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FleetFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AccountsController : ControllerBase
{
    private readonly FleetFlowDbContext _dbContext;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly PermissionService _permissionService;

    public AccountsController(
        FleetFlowDbContext dbContext,
        UserManager<ApplicationUser> userManager,
        PermissionService permissionService)
    {
        _dbContext = dbContext;
        _userManager = userManager;
        _permissionService = permissionService;
    }

    private async Task<ApplicationUser?> GetCurrentUserAsync()
    {
        var userIdValue = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(userIdValue, out var userId))
            return null;

        return await _userManager.Users
            .SingleOrDefaultAsync(user => user.Id == userId);
    }

    [HttpGet]
    [Authorize(Policy = FleetFlowPermissions.Accounts.View)]
    public async Task<IActionResult> GetAll()
    {
        var accounts = await _userManager.Users
            .AsNoTracking()
            .OrderBy(user => user.Employee.FullName)
            .Select(user => new
            {
                user.Id,
                user.Employee.EmployeeCode,
                user.Employee.FullName,
                user.Employee.JobTitle,
                EmployeeIsActive = user.Employee.IsActive,
                user.Employee.WorkStatus,
                user.AccountType,
                user.JobRole,
                AccountIsActive = user.IsActive
            })
            .ToListAsync();

        return Ok(accounts);
    }

    [HttpGet("{userId:int}")]
    [Authorize(Policy = FleetFlowPermissions.Accounts.View)]
    public async Task<IActionResult> GetById(int userId)
    {
        var account = await _userManager.Users
            .AsNoTracking()
            .Where(user => user.Id == userId)
            .Select(user => new
            {
                user.Id,
                user.Employee.EmployeeCode,
                user.Employee.FullName,
                user.Employee.JobTitle,
                EmployeeIsActive = user.Employee.IsActive,
                user.Employee.WorkStatus,
                user.AccountType,
                user.JobRole,
                AccountIsActive = user.IsActive
            })
            .SingleOrDefaultAsync();

        if (account is null)
        {
            return NotFound(new
            {
                message = "Account not found."
            });
        }

        return Ok(account);
    }

    [HttpPost]
    [Authorize(Policy = FleetFlowPermissions.Accounts.Create)]
    public async Task<IActionResult> Create(CreateAccountDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.FullName) ||
            string.IsNullOrWhiteSpace(dto.Password))
        {
            return BadRequest(new
            {
                message = "Full name and password are required."
            });
        }

        if (!Enum.IsDefined(dto.AccountType) ||
            !Enum.IsDefined(dto.JobRole))
        {
            return BadRequest(new
            {
                message = "Invalid account type or job role."
            });
        }

        if (dto.AccountType != AccountType.Employee &&
            dto.JobRole != JobRole.None)
        {
            return BadRequest(new
            {
                message = "Manager and DeputyManager accounts must use JobRole.None."
            });
        }

        if (dto.AccountType == AccountType.Employee &&
            dto.JobRole == JobRole.None)
        {
            return BadRequest(new
            {
                message = "Employee accounts must have a job role."
            });
        }

        var currentUser = await GetCurrentUserAsync();

        if (currentUser is null)
            return Unauthorized();

        if (currentUser.AccountType != AccountType.Manager &&
            dto.AccountType != AccountType.Employee)
        {
            return Forbid();
        }

        var employee = new Employee
        {
            // Keep the temporary code within EmployeeCode's 20-character limit.
            EmployeeCode = $"TMP-{Guid.NewGuid():N}"[..16],
            FullName = dto.FullName.Trim(),
            JobTitle = dto.JobTitle?.Trim() ?? string.Empty,
            IsActive = true,
            WorkStatus = EmployeeWorkStatus.Available
        };

        await using var transaction =
            await _dbContext.Database.BeginTransactionAsync();

        _dbContext.Employees.Add(employee);
        await _dbContext.SaveChangesAsync();

        employee.EmployeeCode = $"FF-EMP-{employee.Id:D6}";
        await _dbContext.SaveChangesAsync();

        var user = new ApplicationUser
        {
            UserName = employee.EmployeeCode,
            EmployeeId = employee.Id,
            AccountType = dto.AccountType,
            JobRole = dto.JobRole,
            IsActive = true
        };

        var result = await _userManager.CreateAsync(
            user,
            dto.Password);

        if (!result.Succeeded)
        {
            await transaction.RollbackAsync();

            return BadRequest(new
            {
                message = "Account creation failed.",
                errors = result.Errors.Select(
                    error => error.Description)
            });
        }

        await transaction.CommitAsync();

        return Created(
            $"/api/accounts/{user.Id}",
            new
            {
                user.Id,
                employee.EmployeeCode,
                employee.FullName,
                employee.JobTitle,
                user.AccountType,
                user.JobRole,
                user.IsActive
            });
    }

    [HttpPut("{userId:int}")]
    [Authorize(Policy = FleetFlowPermissions.Accounts.Update)]
    public async Task<IActionResult> Update(
        int userId,
        UpdateAccountDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.FullName))
        {
            return BadRequest(new
            {
                message = "Full name is required."
            });
        }

        if (!Enum.IsDefined(dto.AccountType) ||
            !Enum.IsDefined(dto.JobRole))
        {
            return BadRequest(new
            {
                message = "Invalid account type or job role."
            });
        }

        if (dto.AccountType != AccountType.Employee &&
            dto.JobRole != JobRole.None)
        {
            return BadRequest(new
            {
                message = "Manager and DeputyManager accounts must use JobRole.None."
            });
        }

        if (dto.AccountType == AccountType.Employee &&
            dto.JobRole == JobRole.None)
        {
            return BadRequest(new
            {
                message = "Employee accounts must have a job role."
            });
        }

        var currentUser = await GetCurrentUserAsync();

        if (currentUser is null)
            return Unauthorized();

        var targetUser = await _userManager.Users
            .Include(user => user.Employee)
            .SingleOrDefaultAsync(user => user.Id == userId);

        if (targetUser is null)
        {
            return NotFound(new
            {
                message = "Account not found."
            });
        }

        if (currentUser.Id == targetUser.Id ||
            targetUser.AccountType == AccountType.Manager)
        {
            return Forbid();
        }

        if (currentUser.AccountType != AccountType.Manager)
        {
            return Forbid();
        }

        var roleChanged =
            targetUser.AccountType != dto.AccountType ||
            targetUser.JobRole != dto.JobRole;

        targetUser.Employee.FullName = dto.FullName.Trim();
        targetUser.Employee.JobTitle =
            dto.JobTitle?.Trim() ?? string.Empty;

        targetUser.AccountType = dto.AccountType;
        targetUser.JobRole = dto.JobRole;

        if (roleChanged)
        {
            var oldOverrides = await _dbContext.AccountPermissions
                .Where(permission =>
                    permission.ApplicationUserId == targetUser.Id)
                .ToListAsync();

            _dbContext.AccountPermissions.RemoveRange(oldOverrides);
        }

        var result = await _userManager.UpdateAsync(targetUser);

        if (!result.Succeeded)
        {
            return BadRequest(new
            {
                message = "Account update failed.",
                errors = result.Errors.Select(
                    error => error.Description)
            });
        }

        await _dbContext.SaveChangesAsync();

        return Ok(new
        {
            targetUser.Id,
            targetUser.Employee.EmployeeCode,
            targetUser.Employee.FullName,
            targetUser.Employee.JobTitle,
            targetUser.AccountType,
            targetUser.JobRole,
            targetUser.IsActive
        });
    }

    [HttpPatch("{userId:int}/active-status")]
    [Authorize(Policy = FleetFlowPermissions.Accounts.Update)]
    public async Task<IActionResult> SetActiveStatus(
        int userId,
        [FromBody] bool isActive)
    {
        var currentUser = await GetCurrentUserAsync();

        if (currentUser is null)
            return Unauthorized();

        var targetUser = await _userManager.Users
            .SingleOrDefaultAsync(user => user.Id == userId);

        if (targetUser is null)
        {
            return NotFound(new
            {
                message = "Account not found."
            });
        }

        if (currentUser.Id == targetUser.Id ||
            targetUser.AccountType == AccountType.Manager)
        {
            return Forbid();
        }

        if (currentUser.AccountType != AccountType.Manager)
        {
            return Forbid();
        }

        targetUser.IsActive = isActive;

        var result = await _userManager.UpdateAsync(targetUser);

        if (!result.Succeeded)
        {
            return BadRequest(new
            {
                message = "Could not update account status.",
                errors = result.Errors.Select(
                    error => error.Description)
            });
        }

        return Ok(new
        {
            targetUser.Id,
            targetUser.IsActive
        });
    }

    [HttpGet("{userId:int}/permissions")]
    [Authorize(Policy = FleetFlowPermissions.Accounts.ManagePermissions)]
    public async Task<IActionResult> GetPermissions(int userId)
    {
        var targetUser = await _userManager.Users
            .AsNoTracking()
            .Where(user => user.Id == userId)
            .Select(user => new
            {
                user.Id,
                user.AccountType,
                user.JobRole
            })
            .SingleOrDefaultAsync();

        if (targetUser is null)
        {
            return NotFound(new
            {
                message = "Account not found."
            });
        }

        var effectivePermissions =
            await _permissionService.GetPermissionsAsync(userId);

        var overrides = await _dbContext.AccountPermissions
            .AsNoTracking()
            .Where(permission =>
                permission.ApplicationUserId == userId)
            .Select(permission => new
            {
                permission.PermissionCode,
                permission.IsGranted
            })
            .ToListAsync();

        return Ok(new
        {
            targetUser.Id,
            targetUser.AccountType,
            targetUser.JobRole,
            effectivePermissions,
            overrides
        });
    }

    [HttpPut("{userId:int}/permissions")]
    [Authorize(Policy = FleetFlowPermissions.Accounts.ManagePermissions)]
    public async Task<IActionResult> SetPermission(
        int userId,
        SetAccountPermissionDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.PermissionCode) ||
            !FleetFlowPermissionCatalog.All.Contains(
                dto.PermissionCode))
        {
            return BadRequest(new
            {
                message = "Unknown permission code."
            });
        }

        var currentUser = await GetCurrentUserAsync();

        if (currentUser is null)
            return Unauthorized();

        var targetUser = await _userManager.Users
            .SingleOrDefaultAsync(user => user.Id == userId);

        if (targetUser is null)
        {
            return NotFound(new
            {
                message = "Account not found."
            });
        }

        if (currentUser.Id == targetUser.Id ||
            targetUser.AccountType == AccountType.Manager)
        {
            return Forbid();
        }

        if (currentUser.AccountType != AccountType.Manager)
        {
            if (targetUser.AccountType != AccountType.Employee ||
                dto.PermissionCode.StartsWith(
                    "Accounts.",
                    StringComparison.Ordinal))
            {
                return Forbid();
            }

            var currentPermissions =
                await _permissionService.GetPermissionsAsync(
                    currentUser.Id);

            if (!currentPermissions.Contains(dto.PermissionCode))
                return Forbid();
        }

        var overrideRecord =
            await _dbContext.AccountPermissions
                .SingleOrDefaultAsync(permission =>
                    permission.ApplicationUserId == userId &&
                    permission.PermissionCode == dto.PermissionCode);

        if (overrideRecord is null)
        {
            _dbContext.AccountPermissions.Add(
                new AccountPermission
                {
                    ApplicationUserId = userId,
                    PermissionCode = dto.PermissionCode,
                    IsGranted = dto.IsGranted
                });
        }
        else
        {
            overrideRecord.IsGranted = dto.IsGranted;
        }

        await _dbContext.SaveChangesAsync();

        return Ok(new
        {
            targetUser.Id,
            dto.PermissionCode,
            dto.IsGranted
        });
    }

    [HttpDelete("{userId:int}/permissions/{permissionCode}")]
    [Authorize(Policy = FleetFlowPermissions.Accounts.ManagePermissions)]
    public async Task<IActionResult> RemovePermissionOverride(
        int userId,
        string permissionCode)
    {
        if (!FleetFlowPermissionCatalog.All.Contains(permissionCode))
        {
            return BadRequest(new
            {
                message = "Unknown permission code."
            });
        }

        var currentUser = await GetCurrentUserAsync();

        if (currentUser is null)
            return Unauthorized();

        var targetUser = await _userManager.Users
            .SingleOrDefaultAsync(user => user.Id == userId);

        if (targetUser is null)
        {
            return NotFound(new
            {
                message = "Account not found."
            });
        }

        if (currentUser.Id == targetUser.Id ||
            targetUser.AccountType == AccountType.Manager)
        {
            return Forbid();
        }

        if (currentUser.AccountType != AccountType.Manager)
        {
            if (targetUser.AccountType != AccountType.Employee ||
                permissionCode.StartsWith(
                    "Accounts.",
                    StringComparison.Ordinal))
            {
                return Forbid();
            }

            var currentPermissions =
                await _permissionService.GetPermissionsAsync(
                    currentUser.Id);

            if (!currentPermissions.Contains(permissionCode))
                return Forbid();
        }

        var overrideRecord =
            await _dbContext.AccountPermissions
                .SingleOrDefaultAsync(permission =>
                    permission.ApplicationUserId == userId &&
                    permission.PermissionCode == permissionCode);

        if (overrideRecord is null)
        {
            return NotFound(new
            {
                message = "Permission override not found."
            });
        }

        _dbContext.AccountPermissions.Remove(overrideRecord);
        await _dbContext.SaveChangesAsync();

        return NoContent();
    }
}
