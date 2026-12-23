using System.ComponentModel.DataAnnotations;
using FleetFlow.API.Enums;

namespace FleetFlow.API.Entities;

public class Employee
{
    public int Id { get; set; }

    [Required]
    [MaxLength(20)]
    public string EmployeeCode { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    public string FullName { get; set; } = string.Empty;

    [MaxLength(100)]
    public string JobTitle { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;

    public EmployeeWorkStatus WorkStatus { get; set; }
        = EmployeeWorkStatus.Available;

    public ApplicationUser? UserAccount { get; set; }
}