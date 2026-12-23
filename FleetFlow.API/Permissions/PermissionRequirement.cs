
using Microsoft.AspNetCore.Authorization;

namespace FleetFlow.API.Permissions;

public sealed class PermissionRequirement(string permissionCode)
    : IAuthorizationRequirement
{
    public string PermissionCode { get; } = permissionCode;
}
