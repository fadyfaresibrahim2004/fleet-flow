
using FleetFlow.API.Enums;

namespace FleetFlow.API.Permissions;

public static class DefaultPermissionProvider
{
    public static IReadOnlySet<string> GetFor(
        AccountType accountType,
        JobRole jobRole)
    {
        if (accountType == AccountType.Manager)
        {
            return new HashSet<string>(FleetFlowPermissionCatalog.All);
        }

        var permissions = new HashSet<string>();

        if (accountType == AccountType.DeputyManager)
        {
            permissions.UnionWith(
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
                FleetFlowPermissions.Reports.ViewProfitAndLoss
            ]);

            return permissions;
        }

        switch (jobRole)
        {
            case JobRole.Supervisor:
                permissions.UnionWith(
                [
                    FleetFlowPermissions.Tickets.View,
                    FleetFlowPermissions.Tickets.ViewDetails,
                    FleetFlowPermissions.Tickets.Review,

                    FleetFlowPermissions.Vehicles.View,
                    FleetFlowPermissions.Vehicles.ViewDetails,

                    FleetFlowPermissions.Drivers.View,
                    FleetFlowPermissions.Drivers.ViewDetails,

                    FleetFlowPermissions.Employees.View,
                    FleetFlowPermissions.Employees.ViewDetails,
                    FleetFlowPermissions.Employees.ChangeWorkStatus,

                    FleetFlowPermissions.Reports.ViewOperational
                ]);
                break;

            case JobRole.DispatchEmployee:
                permissions.UnionWith(
                [
                    FleetFlowPermissions.Tickets.View,
                    FleetFlowPermissions.Tickets.ViewDetails,
                    FleetFlowPermissions.Tickets.Create,

                    FleetFlowPermissions.Vehicles.View,
                    FleetFlowPermissions.Vehicles.ViewDetails,

                    FleetFlowPermissions.Drivers.View,
                    FleetFlowPermissions.Drivers.ViewDetails,

                    FleetFlowPermissions.Shipments.View,
                    FleetFlowPermissions.Shipments.ViewDetails,
                    FleetFlowPermissions.Shipments.Create
                ]);
                break;

            case JobRole.FleetResponsible:
                permissions.UnionWith(
                [
                    FleetFlowPermissions.Vehicles.View,
                    FleetFlowPermissions.Vehicles.ViewDetails,
                    FleetFlowPermissions.Vehicles.Update,

                    FleetFlowPermissions.Drivers.View,
                    FleetFlowPermissions.Drivers.ViewDetails
                ]);
                break;

            case JobRole.InventoryResponsible:
                permissions.UnionWith(
                [
                    FleetFlowPermissions.Inventory.ViewProducts,
                    FleetFlowPermissions.Inventory.CreateProduct,
                    FleetFlowPermissions.Inventory.UpdateProduct,
                    FleetFlowPermissions.Inventory.ViewTransactions,
                    FleetFlowPermissions.Inventory.ManageTransactions
                ]);
                break;
        }

        return permissions;
    }
}
