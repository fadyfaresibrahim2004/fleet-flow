
using System.ComponentModel.DataAnnotations;
using FleetFlow.API.Enums;

namespace FleetFlow.API.DTOs;

public class CreateAccountDto
{
    [Required]
    [MaxLength(150)]
    public string FullName { get; set; } = string.Empty;

    [MaxLength(100)]
    public string JobTitle { get; set; } = string.Empty;

    public AccountType AccountType { get; set; } = AccountType.Employee;

    public JobRole JobRole { get; set; } = JobRole.None;

    [Required]
    [MinLength(8)]
    public string Password { get; set; } = string.Empty;
}
