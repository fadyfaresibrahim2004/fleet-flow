
using System.ComponentModel.DataAnnotations;
using FleetFlow.API.Enums;

namespace FleetFlow.API.DTOs;

public class UpdateTicketStatusDto
{
    public TicketStatus Status { get; set; }

    [MaxLength(500)]
    public string? RejectionReason { get; set; }

    public DateTime? ApprovedDepartureTime { get; set; }
}
