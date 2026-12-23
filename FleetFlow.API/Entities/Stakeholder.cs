using FleetFlow.API.Enums;

namespace FleetFlow.API.Entities;

public class Stakeholder
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public StakeholderType Type { get; set; }
}
