# Fleet Flow

A fleet and logistics operations system: drivers and vehicles are assigned to shipment tickets, a reviewer approves or rejects each ticket, and only approved tickets go out. Inventory, operations and the people the business deals with are tracked alongside.

Built as a .NET 10 Web API with a React front end.

## The workflow it models

1. **Create a ticket** — shipment type, destination, weight, the driver and the vehicle.
2. **Review** — someone with the review permission approves or rejects it. A rejection carries a reason.
3. **Dispatch** — an approved ticket records its departure time and becomes the operation for the day.
4. **Complete** — the operation is started and completed, and the vehicle and driver return to the pool.

The approval step is the centre of the system, not a field on a form: nothing leaves without a reviewer's decision.

## Features

- **Permission-based authorization.** Rather than role checks scattered through controllers, permissions are named per resource (`Tickets.Review`, `Operations.Complete`, `Vehicles.Create`, …) and stored per account. A custom `IAuthorizationHandler` resolves them on every request.
- **Accounts and employees.** ASP.NET Core Identity with JWT bearer tokens, a lockout policy, and employee records linked to accounts.
- **Tickets.** Create, list, review, approve, reject with a reason, and record departure.
- **Operations.** Start and complete a dispatch, with its own permission set.
- **Vehicles and drivers.** Status tracked, licence numbers held, both assigned per ticket.
- **Inventory.** Products, stock and movement transactions.
- **Stakeholders.** The suppliers and parties the operation deals with, typed by relationship.

## Architecture

```
FleetFlow.API/
  Controllers/     thin HTTP layer
  Services/        business rules
  Repositories/    data access
  Entities/        domain model
  DTOs/            request and response shapes
  Enums/           ticket, vehicle, driver, operation status
  Permissions/     permission catalog, requirement, handler, provider
  Migrations/      nine EF Core migrations, schema written by hand
  Data/            DbContext

FleetFlow.Web/     React + Vite front end
  src/components/  Accounts, Dashboard, Drivers, Inventory,
                   Operations, Stakeholders, Tickets, Vehicles
  src/api/         fetch wrapper that attaches the JWT
```

Controllers stay thin, the rules sit in services, and data access sits behind repositories.

## Stack

.NET 10 · ASP.NET Core · EF Core 10 · SQL Server · ASP.NET Core Identity · JWT bearer · React · Vite

## Running it

The API expects SQL Server and a JWT signing key.

```bash
cd FleetFlow.API
dotnet user-secrets set "Jwt:Key" "<a long random string>"
dotnet ef database update
dotnet run
```

The connection string lives in `appsettings.json` and points at `localhost\SQLEXPRESS` by default. The signing key is deliberately kept in user secrets, not in the repository.

```bash
cd FleetFlow.Web
npm install
npm run dev
```

## Notes

The first account created becomes the manager, seeded by `Helpers/CreateFirstManager.cs`, so there is a way in before any permissions exist.
