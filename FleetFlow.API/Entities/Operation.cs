
using System.ComponentModel.DataAnnotations;
using FleetFlow.API.Enums;

namespace FleetFlow.API.Entities;

public class Operation
{
    public int Id { get; set; }

    public int TicketId { get; set; }
    public required Ticket Ticket { get; set; }

    public OperationStatus Status { get; set; } = OperationStatus.Ready;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? StartedAt { get; set; }

    public DateTime? CompletedAt { get; set; }

    [MaxLength(1000)]
    public string? Notes { get; set; }
}

