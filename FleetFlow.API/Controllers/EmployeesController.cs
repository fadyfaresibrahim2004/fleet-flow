
using FleetFlow.API.Data;
using FleetFlow.API.DTOs;
using FleetFlow.API.Entities;
using FleetFlow.API.Enums;
using FleetFlow.API.Permissions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FleetFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EmployeesController : ControllerBase
{
    private readonly FleetFlowDbContext _dbContext;

    public EmployeesController(FleetFlowDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    [HttpGet]
    [Authorize(Policy = FleetFlowPermissions.Employees.View)]
    public async Task<IActionResult> GetAll()
    {
        var employees = await _dbContext.Employees
            .AsNoTracking()
            .OrderBy(employee => employee.FullName)
            .Select(employee => new
            {
                employee.Id,
                employee.EmployeeCode,
                employee.FullName,
                employee.JobTitle,
                employee.IsActive,
                employee.WorkStatus,
                HasAccount = employee.UserAccount != null
            })
            .ToListAsync();

        return Ok(employees);
    }

    [HttpGet("{id:int}")]
    [Authorize(Policy = FleetFlowPermissions.Employees.ViewDetails)]
    public async Task<IActionResult> GetById(int id)
    {
        var employee = await _dbContext.Employees
            .AsNoTracking()
            .Where(employee => employee.Id == id)
            .Select(employee => new
            {
                employee.Id,
                employee.EmployeeCode,
                employee.FullName,
                employee.JobTitle,
                employee.IsActive,
                employee.WorkStatus,
                HasAccount = employee.UserAccount != null
            })
            .SingleOrDefaultAsync();

        return employee is null ? NotFound() : Ok(employee);
    }

    [HttpPost]
    [Authorize(Policy = FleetFlowPermissions.Employees.Create)]
    public async Task<IActionResult> Create(CreateEmployeeDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.FullName) ||
            string.IsNullOrWhiteSpace(dto.JobTitle))
        {
            return BadRequest(new
            {
                message = "Full name and job title are required."
            });
        }

        var employee = new Employee
        {
            EmployeeCode = $"TMP-{Guid.NewGuid():N}",
            FullName = dto.FullName.Trim(),
            JobTitle = dto.JobTitle.Trim(),
            IsActive = true,
            WorkStatus = EmployeeWorkStatus.Available
        };

        _dbContext.Employees.Add(employee);
        await _dbContext.SaveChangesAsync();

        employee.EmployeeCode = $"FF-EMP-{employee.Id:D6}";
        await _dbContext.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = employee.Id },
            new
            {
                employee.Id,
                employee.EmployeeCode,
                employee.FullName,
                employee.JobTitle,
                employee.IsActive,
                employee.WorkStatus
            });
    }

    [HttpPut("{id:int}")]
    [Authorize(Policy = FleetFlowPermissions.Employees.Update)]
    public async Task<IActionResult> Update(
        int id,
        UpdateEmployeeDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.FullName) ||
            string.IsNullOrWhiteSpace(dto.JobTitle))
        {
            return BadRequest(new
            {
                message = "Full name and job title are required."
            });
        }

        var employee = await _dbContext.Employees
            .SingleOrDefaultAsync(employee => employee.Id == id);

        if (employee is null)
            return NotFound();

        employee.FullName = dto.FullName.Trim();
        employee.JobTitle = dto.JobTitle.Trim();

        await _dbContext.SaveChangesAsync();

        return Ok(new
        {
            employee.Id,
            employee.EmployeeCode,
            employee.FullName,
            employee.JobTitle,
            employee.IsActive,
            employee.WorkStatus
        });
    }

    [HttpPatch("{id:int}/work-status")]
    [Authorize(Policy = FleetFlowPermissions.Employees.ChangeWorkStatus)]
    public async Task<IActionResult> ChangeWorkStatus(
        int id,
        [FromBody] EmployeeWorkStatus workStatus)
    {
        if (!Enum.IsDefined(workStatus))
        {
            return BadRequest(new
            {
                message = "Invalid employee work status."
            });
        }

        var employee = await _dbContext.Employees
            .SingleOrDefaultAsync(employee => employee.Id == id);

        if (employee is null)
            return NotFound();

        employee.WorkStatus = workStatus;

        await _dbContext.SaveChangesAsync();

        return Ok(new
        {
            employee.Id,
            employee.EmployeeCode,
            employee.FullName,
            employee.WorkStatus
        });
    }

    [HttpPatch("{id:int}/active-status")]
    [Authorize(Policy = FleetFlowPermissions.Employees.Update)]
    public async Task<IActionResult> ChangeActiveStatus(
        int id,
        [FromBody] bool isActive)
    {
        var employee = await _dbContext.Employees
            .Include(employee => employee.UserAccount)
            .SingleOrDefaultAsync(employee => employee.Id == id);

        if (employee is null)
            return NotFound();

        employee.IsActive = isActive;

        if (employee.UserAccount is not null)
        {
            employee.UserAccount.IsActive = isActive;
        }

        await _dbContext.SaveChangesAsync();

        return Ok(new
        {
            employee.Id,
            employee.EmployeeCode,
            employee.IsActive,
            AccountIsActive = employee.UserAccount?.IsActive
        });
    }
}
