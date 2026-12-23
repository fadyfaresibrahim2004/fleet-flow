
namespace FleetFlow.API.Entities;

using FleetFlow.API.Enums;

public class Vehicle
{
    public int Id { get; set; }

    public string PlateNumber { get; set; } = string.Empty;

    public string Model { get; set; } = string.Empty;

    public VehicleStatus Status { get; set; }
}
