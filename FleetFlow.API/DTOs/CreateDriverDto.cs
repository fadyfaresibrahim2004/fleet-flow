using FleetFlow.API.Enums;
using System.ComponentModel.DataAnnotations;

namespace FleetFlow.API.DTOs;

public class CreateDriverDto
{
    [Required]
    [MaxLength(100)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string PhoneNumber { get; set; } = string.Empty;

[Required]
[MaxLength(30)]
public string LicenseNumber { get; set; } = string.Empty;
    public DriverStatus Status { get; set; } = DriverStatus.Available;
}