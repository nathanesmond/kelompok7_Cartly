using Cartly_BE.Data;
using Cartly_BE.DTOs;
using Cartly_BE.Exceptions;
using Cartly_BE.Models;
using Cartly_BE.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Npgsql;

internal static class ShipmentChecks
{
    public static async Task RunAsync(string projectPath)
    {
        var config = new ConfigurationBuilder().SetBasePath(Path.GetFullPath(projectPath))
            .AddJsonFile("appsettings.json").AddJsonFile("appsettings.Development.json", optional: true).Build();
        await using var connection = new NpgsqlConnection(config.GetConnectionString("Cartly"));
        await connection.OpenAsync();
        // Session-local tables shadow real tables; no customer data is read or changed.
        await using (var command = connection.CreateCommand())
        {
            command.CommandText = """
                CREATE TEMP TABLE "Orders" (LIKE public."Orders" INCLUDING DEFAULTS);
                CREATE TEMP TABLE "OrderItems" (LIKE public."OrderItems" INCLUDING DEFAULTS);
                CREATE TEMP TABLE "Products" (LIKE public."Products" INCLUDING DEFAULTS);
                CREATE TEMP TABLE "Payments" (LIKE public."Payments" INCLUDING DEFAULTS);
                """;
            await command.ExecuteNonQueryAsync();
        }
        var options = new DbContextOptionsBuilder<CartlyDbContext>().UseNpgsql(connection).Options;
        await using var context = new CartlyDbContext(options);
        context.Products.AddRange(
            new Product { productId = -101, userId = 20, categoryId = 1, name = "Shipment test A", status = true, createdAt = DateTime.UtcNow },
            new Product { productId = -102, userId = 30, categoryId = 1, name = "Shipment test B", status = true, createdAt = DateTime.UtcNow });
        context.Orders.Add(new Order { orderId = -100, userId = 10, orderNumber = 100, orderDate = DateTime.UtcNow, status = OrderStatus.PACKAGED });
        context.OrderItems.AddRange(
            new OrderItem { orderItemId = -101, orderId = -100, productId = -101, productName = "A", quantity = 1, createdAt = DateTime.UtcNow },
            new OrderItem { orderItemId = -102, orderId = -100, productId = -102, productName = "B", quantity = 1, createdAt = DateTime.UtcNow });
        await context.SaveChangesAsync();
        var service = new CheckoutService(context, new MembershipService());

        async Task Reject<T>(Func<Task> action) where T : Exception
        {
            try { await action(); }
            catch (T) { context.ChangeTracker.Clear(); return; }
            throw new Exception("Expected " + typeof(T).Name);
        }
        await Reject<NotFoundException>(() => service.ConfirmShipmentAsync(99, -100));
        await Reject<NotFoundException>(() => service.ConfirmReceivedAsync(99, -100));
        await Reject<ConflictException>(() => service.ConfirmReceivedAsync(10, -100));
        await service.ConfirmShipmentAsync(20, -100);
        context.ChangeTracker.Clear();
        if (await context.Orders.Where(o => o.orderId == -100).Select(o => o.status).SingleAsync() != OrderStatus.PACKAGED)
            throw new Exception("First seller shipped another seller's items.");
        var sellerOrders = await service.GetSellerOrdersAsync(20, new OrderSearchRequest { status = OrderStatus.SHIPPED });
        if (sellerOrders.Count != 1 || sellerOrders[0].status != "SHIPPED")
            throw new Exception("Seller shipment filtering failed.");
        await Reject<ConflictException>(() => service.ConfirmShipmentAsync(20, -100));
        await Reject<ConflictException>(() => service.ConfirmReceivedAsync(10, -100));
        await service.ConfirmShipmentAsync(30, -100);
        context.ChangeTracker.Clear();
        if (await context.Orders.Select(o => o.status).SingleAsync() != OrderStatus.SHIPPED)
            throw new Exception("Final seller did not complete shipment.");
        await service.ConfirmReceivedAsync(10, -100);
        await Reject<ConflictException>(() => service.ConfirmReceivedAsync(10, -100));
        if (await context.Orders.Select(o => o.status).SingleAsync() != OrderStatus.DELIVERED)
            throw new Exception("Receipt confirmation failed.");
        Console.WriteLine("PASS shipment ownership, multi-seller status, filtering, receipt and duplicate guards");
    }
}
