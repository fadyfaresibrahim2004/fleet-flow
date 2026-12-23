using FleetFlow.API.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace FleetFlow.API.Data;

public class FleetFlowDbContext
    : IdentityDbContext<ApplicationUser, IdentityRole<int>, int>
{
    public FleetFlowDbContext(
        DbContextOptions<FleetFlowDbContext> options)
        : base(options)
    {
    }

    public DbSet<Vehicle> Vehicles { get; set; }
    public DbSet<Trip> Trips { get; set; }
    public DbSet<Driver> Drivers { get; set; }
    public DbSet<Stakeholder> Stakeholders { get; set; }
    public DbSet<Product> Products { get; set; }
    public DbSet<Inventory> Inventories { get; set; }
    public DbSet<InventoryTransaction> InventoryTransactions { get; set; }
    public DbSet<ShipmentItem> ShipmentItems { get; set; }
    public DbSet<Shipment> Shipments { get; set; }
    public DbSet<DeliveryStop> DeliveryStops { get; set; }
    public DbSet<Ticket> Tickets { get; set; }
    public DbSet<Operation> Operations { get; set; }
    public DbSet<Employee> Employees { get; set; }
    
    public DbSet<AccountPermission> AccountPermissions { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.Entity<AccountPermission>()
    .HasOne(permission => permission.ApplicationUser)
    .WithMany(user => user.Permissions)
    .HasForeignKey(permission => permission.ApplicationUserId)
    .OnDelete(DeleteBehavior.Cascade);

modelBuilder.Entity<AccountPermission>()
    .HasIndex(permission => new
    {
        permission.ApplicationUserId,
        permission.PermissionCode
    })
    .IsUnique();

        modelBuilder.Entity<Inventory>()
            .Property(x => x.Quantity)
            .HasPrecision(18, 3);

        modelBuilder.Entity<ShipmentItem>()
            .Property(x => x.Quantity)
            .HasPrecision(18, 3);

        modelBuilder.Entity<Ticket>()
            .Property(x => x.Weight)
            .HasPrecision(18, 3);

        modelBuilder.Entity<Shipment>()
            .HasOne(shipment => shipment.Ticket)
            .WithOne()
            .HasForeignKey<Shipment>(shipment => shipment.TicketId)
            .IsRequired();

        modelBuilder.Entity<InventoryTransaction>()
            .Property(x => x.Quantity)
            .HasPrecision(18, 3);

        modelBuilder.Entity<InventoryTransaction>()
            .Property(x => x.QuantityBefore)
            .HasPrecision(18, 3);

        modelBuilder.Entity<InventoryTransaction>()
            .Property(x => x.QuantityAfter)
            .HasPrecision(18, 3);

        modelBuilder.Entity<Inventory>()
            .HasOne(inventory => inventory.Product)
            .WithOne()
            .HasForeignKey<Inventory>("ProductId")
            .IsRequired();

        modelBuilder.Entity<Driver>()
            .HasIndex(driver => driver.LicenseNumber)
            .IsUnique();

        modelBuilder.Entity<Ticket>()
            .HasOne(ticket => ticket.Driver)
            .WithMany()
            .HasForeignKey(ticket => ticket.DriverId)
            .OnDelete(DeleteBehavior.NoAction);

        modelBuilder.Entity<Ticket>()
            .HasOne(ticket => ticket.Vehicle)
            .WithMany()
            .HasForeignKey(ticket => ticket.VehicleId)
            .OnDelete(DeleteBehavior.NoAction);

        modelBuilder.Entity<Employee>()
            .HasIndex(employee => employee.EmployeeCode)
            .IsUnique();

    
    
modelBuilder.Entity<Operation>()
    .HasOne(operation => operation.Ticket)
    .WithOne()
    .HasForeignKey<Operation>(operation => operation.TicketId)
    .OnDelete(DeleteBehavior.Restrict);

modelBuilder.Entity<Operation>()
    .HasIndex(operation => operation.TicketId)
    .IsUnique();

    }
}