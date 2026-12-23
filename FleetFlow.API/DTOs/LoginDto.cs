using System.ComponentModel.DataAnnotations;

namespace FleetFlow.API.DTOs;

public class LoginDto
{
    [Required]
    [MaxLength(20)]
    public string EmployeeCode { get; set; } = string.Empty;

    [Required]
    public string Password { get; set; } = string.Empty;
}