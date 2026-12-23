using System.ComponentModel.DataAnnotations;
using FleetFlow.API.Enums;

namespace FleetFlow.API.Entities;

public class Driver
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    public string LicenseNumber { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string PhoneNumber { get; set; } = string.Empty;

    public DriverStatus Status { get; set; } = DriverStatus.Available;
}