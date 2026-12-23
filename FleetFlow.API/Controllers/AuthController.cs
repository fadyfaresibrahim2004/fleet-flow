using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using FleetFlow.API.DTOs;
using FleetFlow.API.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace FleetFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly SignInManager<ApplicationUser> _signInManager;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AuthController> _logger;

    public AuthController(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        IConfiguration configuration,
        ILogger<AuthController> logger)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _configuration = configuration;
        _logger = logger;
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.EmployeeCode) ||
            string.IsNullOrWhiteSpace(dto.Password))
        {
            return Unauthorized(new
            {
                message = "Invalid employee code or password."
            });
        }

        var employeeCode = dto.EmployeeCode.Trim().ToUpperInvariant();

        var user = await _userManager.Users
            .Include(u => u.Employee)
            .FirstOrDefaultAsync(u =>
                u.Employee != null &&
                u.Employee.EmployeeCode == employeeCode);

        if (user is null)
        {
            _logger.LogWarning(
                "Login failed: no account found for employee code {EmployeeCode}.",
                employeeCode);

            return Unauthorized(new
            {
                message = "Invalid employee code or password."
            });
        }

        if (!user.IsActive ||
            user.Employee is null ||
            !user.Employee.IsActive)
        {
            _logger.LogWarning(
                "Login failed: account inactive for employee code {EmployeeCode}.",
                employeeCode);

            return Unauthorized(new
            {
                message = "Invalid employee code or password."
            });
        }

        var result = await _signInManager.CheckPasswordSignInAsync(
            user,
            dto.Password,
            lockoutOnFailure: true);

        if (!result.Succeeded)
        {
            if (result.IsLockedOut)
            {
                _logger.LogWarning(
                    "Login failed: account locked for employee code {EmployeeCode}.",
                    employeeCode);
            }
            else
            {
                _logger.LogWarning(
                    "Login failed: password verification failed for employee code {EmployeeCode}.",
                    employeeCode);
            }

            return Unauthorized(new
            {
                message = "Invalid employee code or password."
            });
        }

        var jwtKey = _configuration["Jwt:Key"];

        if (string.IsNullOrWhiteSpace(jwtKey))
        {
            _logger.LogError("JWT signing key is missing.");

            return StatusCode(500, new
            {
                message = "Authentication configuration is missing."
            });
        }

        var issuer = _configuration["Jwt:Issuer"]
            ?? "FleetFlow.API";

        var audience = _configuration["Jwt:Audience"]
            ?? "FleetFlow.Web";

        var claims = new List<Claim>
        {
            new(
                ClaimTypes.NameIdentifier,
                user.Id.ToString()),

            new(
                ClaimTypes.Name,
                user.Employee.FullName),

            new(
                "employee_id",
                user.EmployeeId.ToString()),

            new(
                "employee_code",
                user.Employee.EmployeeCode),

            new(
                "account_type",
                user.AccountType.ToString()),

            new(
                "job_role",
                user.JobRole.ToString())
        };

        if (!string.IsNullOrWhiteSpace(user.Email))
        {
            claims.Add(new Claim(ClaimTypes.Email, user.Email));
        }

        var roles = await _userManager.GetRolesAsync(user);

        foreach (var role in roles)
        {
            claims.Add(new Claim(ClaimTypes.Role, role));
        }

        var signingKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(jwtKey));

        var credentials = new SigningCredentials(
            signingKey,
            SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(60),
            signingCredentials: credentials);

        var tokenString = new JwtSecurityTokenHandler()
            .WriteToken(token);

        _logger.LogInformation(
            "Login successful for employee code {EmployeeCode}.",
            employeeCode);

        return Ok(new
        {
            token = tokenString,
            expiresAt = token.ValidTo,
            user = new
            {
                id = user.Id,
                employeeId = user.EmployeeId,
                employeeCode = user.Employee.EmployeeCode,
                fullName = user.Employee.FullName,
                email = user.Email,
                accountType = user.AccountType.ToString(),
                jobRole = user.JobRole.ToString()
            }
        });
    }
}
