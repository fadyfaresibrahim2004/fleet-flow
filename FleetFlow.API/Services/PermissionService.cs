
using FleetFlow.API.Data;
using FleetFlow.API.Permissions;
using Microsoft.EntityFrameworkCore;

namespace FleetFlow.API.Services;

public class PermissionService
{
    private readonly FleetFlowDbContext _dbContext;

    public PermissionService(FleetFlowDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlySet<string>> GetPermissionsAsync(
        int applicationUserId)
    {
        var user = await _dbContext.Users
            .AsNoTracking()
            .Where(user => user.Id == applicationUserId)
            .Select(user => new
            {
                user.Id,
                user.AccountType,
                user.JobRole,
                user.IsActive,
                EmployeeIsActive = user.Employee.IsActive
            })
            .SingleOrDefaultAsync();

        if (user is null || !user.IsActive || !user.EmployeeIsActive)
        {
            return new HashSet<string>();
        }

        var permissions = new HashSet<string>(
            DefaultPermissionProvider.GetFor(
                user.AccountType,
                user.JobRole));

        var overrides = await _dbContext.AccountPermissions
            .AsNoTracking()
            .Where(permission =>
                permission.ApplicationUserId == applicationUserId &&
                FleetFlowPermissionCatalog.All.Contains(
                    permission.PermissionCode))
            .Select(permission => new
            {
                permission.PermissionCode,
                permission.IsGranted
            })
            .ToListAsync();

        foreach (var permission in overrides)
        {
            if (permission.IsGranted)
            {
                permissions.Add(permission.PermissionCode);
            }
            else
            {
                permissions.Remove(permission.PermissionCode);
            }
        }

        return permissions;
    }

    public async Task<bool> HasPermissionAsync(
        int applicationUserId,
        string permissionCode)
    {
        if (!FleetFlowPermissionCatalog.All.Contains(permissionCode))
        {
            return false;
        }

        var permissions = await GetPermissionsAsync(applicationUserId);

        return permissions.Contains(permissionCode);
    }
}
