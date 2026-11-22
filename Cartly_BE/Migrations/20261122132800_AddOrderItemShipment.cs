using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Cartly_BE.Migrations
{
    /// <inheritdoc />
    public partial class AddOrderItemShipment : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "isShipped",
                table: "OrderItems",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            // Preserve shipment state for orders completed before this column existed.
            migrationBuilder.Sql("""
                UPDATE "OrderItems" AS item
                SET "isShipped" = TRUE
                FROM "Orders" AS orders
                WHERE item."orderId" = orders."orderId" AND orders."status" IN (2, 3);
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "isShipped",
                table: "OrderItems");
        }
    }
}
