
using FleetFlow.API.Enums;
using Microsoft.AspNetCore.Identity;

namespace FleetFlow.API.Entities;

public class ApplicationUser : IdentityUser<int>
{
    public int EmployeeId { get; set; }

    public Employee Employee { get; set; } = null!;

    public AccountType AccountType { get; set; } = AccountType.Employee;

    public JobRole JobRole { get; set; } = JobRole.None;

    public bool IsActive { get; set; } = true;
    
    public ICollection<AccountPermission> Permissions { get; set; }
    = new List<AccountPermission>();
}
