
using FleetFlow.API.Data;
using FleetFlow.API.Entities;
using FleetFlow.API.Enums;
using Microsoft.EntityFrameworkCore;

namespace FleetFlow.API.Repositories;

public class OperationRepository
{
    private readonly FleetFlowDbContext _context;

    public OperationRepository(FleetFlowDbContext context)
    {
        _context = context;
    }

    public async Task<List<Operation>> GetAllAsync()
    {
        return await _context.Operations
            .AsNoTracking()
            .Include(operation => operation.Ticket)
                .ThenInclude(ticket => ticket.Vehicle)
            .Include(operation => operation.Ticket)
                .ThenInclude(ticket => ticket.Driver)
            .OrderByDescending(operation => operation.CreatedAt)
            .ToListAsync();
    }

    public async Task<Operation?> GetByIdAsync(int id)
    {
        return await _context.Operations
            .AsNoTracking()
            .Include(operation => operation.Ticket)
                .ThenInclude(ticket => ticket.Vehicle)
            .Include(operation => operation.Ticket)
                .ThenInclude(ticket => ticket.Driver)
            .FirstOrDefaultAsync(operation => operation.Id == id);
    }

    public async Task<bool> StartAsync(int id)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        var operation = await _context.Operations
            .Include(item => item.Ticket)
                .ThenInclude(ticket => ticket.Vehicle)
            .Include(item => item.Ticket)
                .ThenInclude(ticket => ticket.Driver)
            .FirstOrDefaultAsync(item => item.Id == id);

        if (operation is null)
        {
            return false;
        }

        if (operation.Status != OperationStatus.Ready)
        {
            throw new InvalidOperationException(
                "Only a ready operation can be started.");
        }

        if (operation.Ticket.Status != TicketStatus.Accepted)
        {
            throw new InvalidOperationException(
                "The operation's ticket must be accepted.");
        }

        if (operation.Ticket.Vehicle.Status != VehicleStatus.Unavailable ||
            operation.Ticket.Driver.Status != DriverStatus.Unavailable)
        {
            throw new InvalidOperationException(
                "The assigned vehicle and driver are not reserved for this operation.");
        }

        operation.Status = OperationStatus.InProgress;
        operation.StartedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return true;
    }

    public async Task<bool> CompleteAsync(int id)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        var operation = await _context.Operations
            .Include(item => item.Ticket)
                .ThenInclude(ticket => ticket.Vehicle)
            .Include(item => item.Ticket)
                .ThenInclude(ticket => ticket.Driver)
            .FirstOrDefaultAsync(item => item.Id == id);

        if (operation is null)
        {
            return false;
        }

        if (operation.Status != OperationStatus.InProgress)
        {
            throw new InvalidOperationException(
                "Only an in-progress operation can be completed.");
        }

        var ticket = operation.Ticket;

        if (ticket.Status != TicketStatus.Accepted)
        {
            throw new InvalidOperationException(
                "The operation's ticket is not in an accepted state.");
        }

        operation.Status = OperationStatus.Completed;
        operation.CompletedAt = DateTime.UtcNow;

        ticket.Status = TicketStatus.Completed;

        ticket.Vehicle.Status = VehicleStatus.Available;
        ticket.Driver.Status = DriverStatus.Available;

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return true;
    }

    public async Task<bool> ReturnAsync(int id)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        var operation = await _context.Operations
            .Include(item => item.Ticket)
                .ThenInclude(ticket => ticket.Vehicle)
            .Include(item => item.Ticket)
                .ThenInclude(ticket => ticket.Driver)
            .FirstOrDefaultAsync(item => item.Id == id);

        if (operation is null)
        {
            return false;
        }

        if (operation.Status != OperationStatus.InProgress)
        {
            throw new InvalidOperationException(
                "Only an in-progress operation can be returned.");
        }

        var ticket = operation.Ticket;

        if (ticket.Status != TicketStatus.Accepted)
        {
            throw new InvalidOperationException(
                "The operation's ticket is not in an accepted state.");
        }

        operation.Status = OperationStatus.Returned;
        operation.CompletedAt = DateTime.UtcNow;

        ticket.Vehicle.Status = VehicleStatus.Available;
        ticket.Driver.Status = DriverStatus.Available;

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return true;
    }
}
