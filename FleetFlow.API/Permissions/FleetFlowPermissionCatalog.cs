
namespace FleetFlow.API.Permissions;

public static class FleetFlowPermissionCatalog
{
    public static IReadOnlyList<string> All { get; } =
    [
        FleetFlowPermissions.Tickets.View,
        FleetFlowPermissions.Tickets.ViewDetails,
        FleetFlowPermissions.Tickets.Create,
        FleetFlowPermissions.Tickets.Review,

        FleetFlowPermissions.Vehicles.View,
        FleetFlowPermissions.Vehicles.ViewDetails,
        FleetFlowPermissions.Vehicles.Create,
        FleetFlowPermissions.Vehicles.Update,

        FleetFlowPermissions.Drivers.View,
        FleetFlowPermissions.Drivers.ViewDetails,
        FleetFlowPermissions.Drivers.Create,
        FleetFlowPermissions.Drivers.Update,

        FleetFlowPermissions.Employees.View,
        FleetFlowPermissions.Employees.ViewDetails,
        FleetFlowPermissions.Employees.Create,
        FleetFlowPermissions.Employees.Update,
        FleetFlowPermissions.Employees.ChangeWorkStatus,

        FleetFlowPermissions.Inventory.ViewProducts,
        FleetFlowPermissions.Inventory.CreateProduct,
        FleetFlowPermissions.Inventory.UpdateProduct,
        FleetFlowPermissions.Inventory.ViewTransactions,
        FleetFlowPermissions.Inventory.ManageTransactions,

        FleetFlowPermissions.Shipments.View,
        FleetFlowPermissions.Shipments.ViewDetails,
        FleetFlowPermissions.Shipments.Create,
        FleetFlowPermissions.Shipments.Update,

        FleetFlowPermissions.Reports.ViewOperational,
        FleetFlowPermissions.Reports.ViewFinancial,
        FleetFlowPermissions.Reports.ViewCosts,
        FleetFlowPermissions.Reports.ViewProfitAndLoss,

        FleetFlowPermissions.Accounts.View,
        FleetFlowPermissions.Accounts.Create,
        FleetFlowPermissions.Accounts.Update,
        FleetFlowPermissions.Accounts.ManagePermissions,
        
        FleetFlowPermissions.Operations.View,
        FleetFlowPermissions.Operations.ViewDetails,
        FleetFlowPermissions.Operations.Start,
        FleetFlowPermissions.Operations.Complete,

    ];
}
