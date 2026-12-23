
using FleetFlow.API.Enums;

namespace FleetFlow.API.DTOs;

public class CreateVehicleDto
{
    public string PlateNumber { get; set; } = string.Empty;

    public string Model { get; set; } = string.Empty;

    public VehicleStatus Status { get; set; }
}

