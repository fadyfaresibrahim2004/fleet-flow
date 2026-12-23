
using FleetFlow.API.Data;
using FleetFlow.API.Entities;
using FleetFlow.API.Enums;
using Microsoft.EntityFrameworkCore;

namespace FleetFlow.API.Repositories;

public class TicketRepository
{
    private readonly FleetFlowDbContext _context;

    public TicketRepository(FleetFlowDbContext context)
    {
        _context = context;
    }

    public async Task<List<Ticket>> GetAllAsync()
    {
        return await _context.Tickets
            .AsNoTracking()
            .Include(ticket => ticket.Vehicle)
            .Include(ticket => ticket.Driver)
            .OrderByDescending(ticket => ticket.CreatedAt)
            .ToListAsync();
    }

    public async Task<Ticket?> GetByIdAsync(int id)
    {
        return await _context.Tickets
            .Include(ticket => ticket.Vehicle)
            .Include(ticket => ticket.Driver)
            .FirstOrDefaultAsync(ticket => ticket.Id == id);
    }

    public Task<Vehicle?> GetVehicleByIdAsync(int id)
    {
        return _context.Vehicles
            .FirstOrDefaultAsync(vehicle => vehicle.Id == id);
    }

    public Task<Driver?> GetDriverByIdAsync(int id)
    {
        return _context.Drivers
            .FirstOrDefaultAsync(driver => driver.Id == id);
    }

    public async Task<Ticket> CreateAsync(Ticket ticket)
    {
        await _context.Tickets.AddAsync(ticket);
        await _context.SaveChangesAsync();

        return ticket;
    }

    public async Task<bool> UpdateStatusAsync(
        int id,
        TicketStatus status,
        string? rejectionReason,
        DateTime? approvedDepartureTime)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        var ticket = await _context.Tickets
            .Include(ticket => ticket.Vehicle)
            .Include(ticket => ticket.Driver)
            .FirstOrDefaultAsync(ticket => ticket.Id == id);

        if (ticket is null)
        {
            return false;
        }

        if (ticket.Status is TicketStatus.Completed or TicketStatus.Rejected)
        {
            throw new InvalidOperationException(
                "This ticket has already been finalized.");
        }

        if (status == TicketStatus.Completed)
        {
            throw new InvalidOperationException(
                "Complete the operation from the Operations page.");
        }

        if (ticket.Status == TicketStatus.Accepted)
        {
            throw new InvalidOperationException(
                "An accepted ticket cannot be reviewed again.");
        }

        if (status == TicketStatus.Accepted)
        {
            var vehicleIsAlreadyAssigned =
                await _context.Tickets.AnyAsync(other =>
                    other.Id != id &&
                    other.VehicleId == ticket.VehicleId &&
                    other.Status == TicketStatus.Accepted &&
                    !_context.Operations.Any(operation =>
                        operation.TicketId == other.Id &&
                        (operation.Status == OperationStatus.Completed ||
                         operation.Status == OperationStatus.Returned)));

            if (vehicleIsAlreadyAssigned)
            {
                throw new InvalidOperationException(
                    "This vehicle is already assigned to an accepted ticket.");
            }

            var driverIsAlreadyAssigned =
                await _context.Tickets.AnyAsync(other =>
                    other.Id != id &&
                    other.DriverId == ticket.DriverId &&
                    other.Status == TicketStatus.Accepted &&
                    !_context.Operations.Any(operation =>
                        operation.TicketId == other.Id &&
                        (operation.Status == OperationStatus.Completed ||
                         operation.Status == OperationStatus.Returned)));

            if (driverIsAlreadyAssigned)
            {
                throw new InvalidOperationException(
                    "This driver is already assigned to an accepted ticket.");
            }

            var vehicle = ticket.Vehicle;

            if (vehicle is null ||
                vehicle.Status != VehicleStatus.Available)
            {
                throw new InvalidOperationException(
                    "The selected vehicle is no longer available.");
            }

            var driver = ticket.Driver;

            if (driver is null ||
                driver.Status != DriverStatus.Available)
            {
                throw new InvalidOperationException(
                    "The selected driver is no longer available.");
            }

            var operationExists = await _context.Operations
                .AnyAsync(operation => operation.TicketId == ticket.Id);

            if (operationExists)
            {
                throw new InvalidOperationException(
                    "An operation already exists for this ticket.");
            }

            vehicle.Status = VehicleStatus.Unavailable;
            driver.Status = DriverStatus.Unavailable;

            var operation = new Operation
            {
                TicketId = ticket.Id,
                Ticket = ticket,
                Status = OperationStatus.Ready,
                CreatedAt = DateTime.UtcNow
            };

            await _context.Operations.AddAsync(operation);
        }

        ticket.Status = status;
        ticket.RejectionReason = rejectionReason;
        ticket.ApprovedDepartureTime = approvedDepartureTime;

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return true;
    }
}
