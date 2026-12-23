
using System.ComponentModel.DataAnnotations;

namespace FleetFlow.API.DTOs;

public class UpdateEmployeeDto
{
    [Required]
    [MaxLength(150)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string JobTitle { get; set; } = string.Empty;
}
