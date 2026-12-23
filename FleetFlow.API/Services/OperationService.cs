
using FleetFlow.API.DTOs;
using FleetFlow.API.Repositories;

namespace FleetFlow.API.Services;

public class OperationService
{
    private readonly OperationRepository _repository;

    public OperationService(OperationRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<OperationResponseDto>> GetAllAsync()
    {
        var operations = await _repository.GetAllAsync();

        return operations.Select(Map).ToList();
    }

    public async Task<OperationResponseDto?> GetByIdAsync(int id)
    {
        var operation = await _repository.GetByIdAsync(id);

        return operation is null ? null : Map(operation);
    }

    public Task<bool> StartAsync(int id)
    {
        return _repository.StartAsync(id);
    }

    public Task<bool> CompleteAsync(int id)
    {
        return _repository.CompleteAsync(id);
    }

    public Task<bool> ReturnAsync(int id)
    {
        return _repository.ReturnAsync(id);
    }

    private static OperationResponseDto Map(
        FleetFlow.API.Entities.Operation operation)
    {
        var ticket = operation.Ticket;

        return new OperationResponseDto
        {
            Id = operation.Id,
            TicketId = operation.TicketId,
            Status = operation.Status.ToString(),
            CreatedAt = operation.CreatedAt,
            StartedAt = operation.StartedAt,
            CompletedAt = operation.CompletedAt,
            Notes = operation.Notes,

            ShipmentType = ticket.ShipmentType,
            Destination = ticket.Destination,
            Weight = ticket.Weight,

            VehicleId = ticket.VehicleId,
            VehiclePlateNumber = ticket.Vehicle.PlateNumber,
            VehicleModel = ticket.Vehicle.Model,

            DriverId = ticket.DriverId,
            DriverName = $"Driver #{ticket.DriverId}",

            ApprovedDepartureTime = ticket.ApprovedDepartureTime
        };
    }
}
