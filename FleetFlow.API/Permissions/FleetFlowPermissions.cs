
namespace FleetFlow.API.Permissions;

public static class FleetFlowPermissions
{
    public static class Tickets
    {
        public const string View = "Tickets.View";
        public const string ViewDetails = "Tickets.ViewDetails";
        public const string Create = "Tickets.Create";
        public const string Review = "Tickets.Review";
    }

    public static class Operations
    {
        public const string View = "Operations.View";
        public const string ViewDetails = "Operations.ViewDetails";
        public const string Start = "Operations.Start";
        public const string Complete = "Operations.Complete";
    }

    public static class Vehicles
    {
        public const string View = "Vehicles.View";
        public const string ViewDetails = "Vehicles.ViewDetails";
        public const string Create = "Vehicles.Create";
        public const string Update = "Vehicles.Update";
    }

    public static class Drivers
    {
        public const string View = "Drivers.View";
        public const string ViewDetails = "Drivers.ViewDetails";
        public const string Create = "Drivers.Create";
        public const string Update = "Drivers.Update";
    }

    public static class Employees
    {
        public const string View = "Employees.View";
        public const string ViewDetails = "Employees.ViewDetails";
        public const string Create = "Employees.Create";
        public const string Update = "Employees.Update";
        public const string ChangeWorkStatus = "Employees.ChangeWorkStatus";
    }

    public static class Inventory
    {
        public const string ViewProducts = "Inventory.ViewProducts";
        public const string CreateProduct = "Inventory.CreateProduct";
        public const string UpdateProduct = "Inventory.UpdateProduct";
        public const string ViewTransactions = "Inventory.ViewTransactions";
        public const string ManageTransactions = "Inventory.ManageTransactions";
    }

    public static class Shipments
    {
        public const string View = "Shipments.View";
        public const string ViewDetails = "Shipments.ViewDetails";
        public const string Create = "Shipments.Create";
        public const string Update = "Shipments.Update";
    }

    public static class Reports
    {
        public const string ViewOperational = "Reports.ViewOperational";
        public const string ViewFinancial = "Reports.ViewFinancial";
        public const string ViewCosts = "Reports.ViewCosts";
        public const string ViewProfitAndLoss = "Reports.ViewProfitAndLoss";
    }

    public static class Accounts
    {
        public const string View = "Accounts.View";
        public const string Create = "Accounts.Create";
        public const string Update = "Accounts.Update";
        public const string ManagePermissions = "Accounts.ManagePermissions";
    }
}
