using FleetFlow.API.DTOs;
using FleetFlow.API.Entities;
using FleetFlow.API.Enums;
using FleetFlow.API.Repositories;

namespace FleetFlow.API.Services;

public class DriverService
{
    private readonly DriverRepository _repository;

    public DriverService(DriverRepository repository)
    {
        _repository = repository;
    }

    public Task<List<Driver>> GetAllAsync()
    {
        return _repository.GetAllAsync();
    }

    public Task<Driver?> GetByIdAsync(int id)
    {
        return _repository.GetByIdAsync(id);
    }

    public async Task<Driver> CreateAsync(CreateDriverDto dto)
    {
    var driver = new Driver
{
    FullName = dto.FullName.Trim(),
    LicenseNumber = dto.LicenseNumber.Trim(),
    PhoneNumber = dto.PhoneNumber.Trim(),
    Status = dto.Status
};
        
        await _repository.AddAsync(driver);

        return driver;
    }

    public async Task<bool> UpdateAsync(int id, UpdateDriverDto dto)
    {
      var driver = new Driver
{
    Id = id,
    FullName = dto.FullName.Trim(),
    LicenseNumber = dto.LicenseNumber.Trim(),
    PhoneNumber = dto.PhoneNumber.Trim(),
    Status = dto.Status
};

        return await _repository.UpdateAsync(driver);
    }

    public static bool IsValidStatus(DriverStatus status)
    {
        return Enum.IsDefined(typeof(DriverStatus), status);
    }
}