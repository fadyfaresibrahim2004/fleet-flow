using System.ComponentModel.DataAnnotations;

namespace FleetFlow.API.DTOs;

public class CreateProductDto
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(30, MinimumLength = 1)]
    public string Unit { get; set; } = string.Empty;

    [Range(typeof(decimal), "0", "999999999999999")]
    public decimal InitialQuantity { get; set; }
}
