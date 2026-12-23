
using System.ComponentModel.DataAnnotations;

namespace FleetFlow.API.DTOs;

public class SetAccountPermissionDto
{
    [Required]
    [MaxLength(100)]
    public string PermissionCode { get; set; } = string.Empty;

    public bool IsGranted { get; set; }
}
