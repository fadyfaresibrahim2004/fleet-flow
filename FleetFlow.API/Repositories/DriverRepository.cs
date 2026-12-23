using FleetFlow.API.Data;
using FleetFlow.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace FleetFlow.API.Repositories;

public class DriverRepository
{
    private readonly FleetFlowDbContext _context;

    public DriverRepository(FleetFlowDbContext context)
    {
        _context = context;
    }

    public async Task<List<Driver>> GetAllAsync()
    {
        return await _context.Drivers
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Driver?> GetByIdAsync(int id)
    {
        return await _context.Drivers.FindAsync(id);
    }

    public async Task AddAsync(Driver driver)
    {
        await _context.Drivers.AddAsync(driver);
        await _context.SaveChangesAsync();
    }

    public async Task<bool> UpdateAsync(Driver driver)
    {
        var existingDriver = await _context.Drivers.FindAsync(driver.Id);

        if (existingDriver is null)
        {
            return false;
        }

        existingDriver.FullName = driver.FullName;
        existingDriver.PhoneNumber = driver.PhoneNumber;
        existingDriver.Status = driver.Status;
        existingDriver.LicenseNumber = driver.LicenseNumber;

        await _context.SaveChangesAsync();
        return true;
    }
}