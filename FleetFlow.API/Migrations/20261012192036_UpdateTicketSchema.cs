using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FleetFlow.API.Migrations
{
    /// <inheritdoc />
    public partial class UpdateTicketSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Tickets_Stakeholders_StakeholderId",
                table: "Tickets");

            migrationBuilder.DropColumn(
                name: "PostponementReason",
                table: "Tickets");

            migrationBuilder.RenameColumn(
                name: "StakeholderId",
                table: "Tickets",
                newName: "VehicleId");

            migrationBuilder.RenameIndex(
                name: "IX_Tickets_StakeholderId",
                table: "Tickets",
                newName: "IX_Tickets_VehicleId");

            migrationBuilder.AlterColumn<string>(
                name: "ShipmentType",
                table: "Tickets",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<DateTime>(
                name: "ApprovedDepartureTime",
                table: "Tickets",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "Tickets",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<string>(
                name: "Destination",
                table: "Tickets",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "DriverId",
                table: "Tickets",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_Tickets_DriverId",
                table: "Tickets",
                column: "DriverId");

            migrationBuilder.AddForeignKey(
                name: "FK_Tickets_Drivers_DriverId",
                table: "Tickets",
                column: "DriverId",
                principalTable: "Drivers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Tickets_Vehicles_VehicleId",
                table: "Tickets",
                column: "VehicleId",
                principalTable: "Vehicles",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Tickets_Drivers_DriverId",
                table: "Tickets");

            migrationBuilder.DropForeignKey(
                name: "FK_Tickets_Vehicles_VehicleId",
                table: "Tickets");

            migrationBuilder.DropIndex(
                name: "IX_Tickets_DriverId",
                table: "Tickets");

            migrationBuilder.DropColumn(
                name: "ApprovedDepartureTime",
                table: "Tickets");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "Tickets");

            migrationBuilder.DropColumn(
                name: "Destination",
                table: "Tickets");

            migrationBuilder.DropColumn(
                name: "DriverId",
                table: "Tickets");

            migrationBuilder.RenameColumn(
                name: "VehicleId",
                table: "Tickets",
                newName: "StakeholderId");

            migrationBuilder.RenameIndex(
                name: "IX_Tickets_VehicleId",
                table: "Tickets",
                newName: "IX_Tickets_StakeholderId");

            migrationBuilder.AlterColumn<int>(
                name: "ShipmentType",
                table: "Tickets",
                type: "int",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AddColumn<string>(
                name: "PostponementReason",
                table: "Tickets",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Tickets_Stakeholders_StakeholderId",
                table: "Tickets",
                column: "StakeholderId",
                principalTable: "Stakeholders",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
