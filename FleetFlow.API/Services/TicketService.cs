
using FleetFlow.API.DTOs;
using FleetFlow.API.Entities;
using FleetFlow.API.Enums;
using FleetFlow.API.Repositories;

namespace FleetFlow.API.Services;

public class TicketService
{
    private readonly TicketRepository _repository;

    public TicketService(TicketRepository repository)
    {
        _repository = repository;
    }

    public Task<List<Ticket>> GetAllAsync()
    {
        return _repository.GetAllAsync();
    }

    public Task<Ticket?> GetByIdAsync(int id)
    {
        return _repository.GetByIdAsync(id);
    }

    public async Task<Ticket> CreateAsync(CreateTicketDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.ShipmentType))
        {
            throw new InvalidOperationException(
                "Shipment type is required.");
        }

        if (string.IsNullOrWhiteSpace(dto.Destination))
        {
            throw new InvalidOperationException(
                "Destination is required.");
        }

        if (dto.Weight <= 0)
        {
            throw new InvalidOperationException(
                "Weight must be greater than zero.");
        }

        var vehicle = await _repository.GetVehicleByIdAsync(dto.VehicleId);

        if (vehicle is null)
        {
            throw new InvalidOperationException("Vehicle not found.");
        }

        if (vehicle.Status != VehicleStatus.Available)
        {
            throw new InvalidOperationException(
                "The selected vehicle is not available.");
        }

        var driver = await _repository.GetDriverByIdAsync(dto.DriverId);

        if (driver is null)
        {
            throw new InvalidOperationException("Driver not found.");
        }

        if (driver.Status != DriverStatus.Available)
        {
            throw new InvalidOperationException(
                "The selected driver is not available.");
        }

        var ticket = new Ticket
        {
            ShipmentType = dto.ShipmentType.Trim(),
            Destination = dto.Destination.Trim(),
            Weight = dto.Weight,
            VehicleId = dto.VehicleId,
            DriverId = dto.DriverId,
            Status = TicketStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        return await _repository.CreateAsync(ticket);
    }

    public async Task<bool> UpdateStatusAsync(
        int id,
        UpdateTicketStatusDto dto)
    {
        if (!Enum.IsDefined(typeof(TicketStatus), dto.Status))
        {
            throw new InvalidOperationException(
                "Invalid ticket status.");
        }

        var ticket = await _repository.GetByIdAsync(id);

        if (ticket is null)
        {
            return false;
        }

        if (ticket.Status is TicketStatus.Completed or TicketStatus.Rejected)
        {
            throw new InvalidOperationException(
                "This ticket has already been finalized.");
        }

        if (dto.Status == TicketStatus.Completed &&
            ticket.Status != TicketStatus.Accepted)
        {
            throw new InvalidOperationException(
                "Only an accepted ticket can be completed.");
        }

        if (ticket.Status == TicketStatus.Accepted &&
            dto.Status != TicketStatus.Completed)
        {
            throw new InvalidOperationException(
                "An accepted ticket can only be completed.");
        }

        if (dto.Status == TicketStatus.Rejected &&
            string.IsNullOrWhiteSpace(dto.RejectionReason))
        {
            throw new InvalidOperationException(
                "A rejection reason is required.");
        }

        if (dto.Status == TicketStatus.Accepted &&
            dto.ApprovedDepartureTime is null)
        {
            throw new InvalidOperationException(
                "An approved departure time is required.");
        }

        if (dto.Status != TicketStatus.Accepted &&
            dto.ApprovedDepartureTime.HasValue)
        {
            throw new InvalidOperationException(
                "Departure time can only be set when accepting a ticket.");
        }

        if (dto.Status != TicketStatus.Rejected &&
            !string.IsNullOrWhiteSpace(dto.RejectionReason))
        {
            throw new InvalidOperationException(
                "A rejection reason can only be set when rejecting a ticket.");
        }

        if (dto.ApprovedDepartureTime.HasValue &&
            dto.ApprovedDepartureTime.Value < DateTime.UtcNow)
        {
            throw new InvalidOperationException(
                "Departure time cannot be in the past.");
        }

        return await _repository.UpdateStatusAsync(
            id,
            dto.Status,
            dto.Status == TicketStatus.Rejected
                ? dto.RejectionReason!.Trim()
                : null,
            dto.Status == TicketStatus.Accepted
                ? dto.ApprovedDepartureTime
                : null);
    }
}
