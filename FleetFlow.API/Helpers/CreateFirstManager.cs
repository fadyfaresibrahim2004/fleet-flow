using FleetFlow.API.Data;
using FleetFlow.API.Entities;
using FleetFlow.API.Enums;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace FleetFlow.API.Helpers;

public static class CreateFirstManager
{
    public static async Task CreateAsync(
        IServiceProvider services,
        IConfiguration configuration)
    {
        using var scope = services.CreateScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<FleetFlowDbContext>();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        if (await userManager.Users.AnyAsync())
        {
            return;
        }

        var fullName = configuration["InitialManager:FullName"];
        var password = configuration["InitialManager:Password"];

        if (string.IsNullOrWhiteSpace(fullName) ||
            string.IsNullOrWhiteSpace(password))
        {
            return;
        }

     var employee = new Employee
{
    EmployeeCode = $"T{Guid.NewGuid():N}"[..20],
    FullName = fullName.Trim(),
    JobTitle = "Manager",
    IsActive = true
};

        dbContext.Employees.Add(employee);
        await dbContext.SaveChangesAsync();

        employee.EmployeeCode = $"FF-EMP-{employee.Id:D6}";
        await dbContext.SaveChangesAsync();

        var user = new ApplicationUser
        {
            UserName = employee.EmployeeCode,
            EmployeeId = employee.Id,
            AccountType = AccountType.Manager,
            JobRole = JobRole.None,
            IsActive = true
        };

        var result = await userManager.CreateAsync(user, password);

        if (!result.Succeeded)
        {
            dbContext.Employees.Remove(employee);
            await dbContext.SaveChangesAsync();

            var errors = string.Join(
                "; ",
                result.Errors.Select(error => error.Description));

            throw new InvalidOperationException(
                $"Failed to create the initial manager: {errors}");
        }
    }
}