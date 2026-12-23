
using System.ComponentModel.DataAnnotations;

namespace FleetFlow.API.Entities;

public class AccountPermission
{
    public int Id { get; set; }

    public int ApplicationUserId { get; set; }

    public ApplicationUser ApplicationUser { get; set; } = null!;

    [Required]
    [MaxLength(100)]
    public string PermissionCode { get; set; } = string.Empty;

    public bool IsGranted { get; set; }
}
