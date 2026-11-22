using System.Reflection;
using Cartly_BE.Data;
using Cartly_BE.DTOs;
using Cartly_BE.Exceptions;
using Cartly_BE.Models;
using Cartly_BE.Services;
using Microsoft.EntityFrameworkCore;

using var context = new CartlyDbContext(new DbContextOptionsBuilder<CartlyDbContext>()
    .UseNpgsql("Host=localhost;Database=query_checks;Username=unused;Password=unused").Options);
var service = new CheckoutService(context, null!);
var method = typeof(CheckoutService).GetMethod("ApplyOrderFilters", BindingFlags.NonPublic | BindingFlags.Instance)!;
IQueryable<Order> Apply(OrderSearchRequest request, long? sellerId = null) =>
    (IQueryable<Order>)method.Invoke(service, new object?[] {
        context.Orders.Where(o => o.userId == 10), request, sellerId
    })!;

foreach (long? sellerId in new long?[] { null, 20 })
{
    var sql = Apply(new OrderSearchRequest {
        keyword = "Desk%_!", categoryId = 3, status = OrderStatus.SHIPPED,
        startDate = new DateOnly(2026, 1, 1), endDate = new DateOnly(2026, 1, 31)
    }, sellerId).ToQueryString();
    if (!sql.Contains("ILIKE") || !sql.Contains("EXISTS") || !sql.Contains("categoryId") ||
        !sql.Contains("status") || !sql.Contains("orderDate") || !sql.Contains("!%"))
        throw new Exception("Combined filters were not translated to SQL.");
    Console.WriteLine(sellerId.HasValue ? "PASS seller combined filters" : "PASS buyer combined filters");
}
_ = Apply(new OrderSearchRequest()).ToQueryString();
_ = Apply(new OrderSearchRequest { categoryId = 3 }).ToQueryString();
Console.WriteLine("PASS empty and category-only filters");
foreach (var request in new[] {
    new OrderSearchRequest { startDate = new DateOnly(2026, 2, 1), endDate = new DateOnly(2026, 1, 1) },
    new OrderSearchRequest { status = (OrderStatus)99 }
})
{
    try { Apply(request); throw new Exception("Invalid filters were accepted."); }
    catch (TargetInvocationException ex) when (ex.InnerException is BadRequestException) { }
}
Console.WriteLine("PASS invalid date range and status rejected");

var membership = new MembershipService();
foreach (var (spending, tier) in new[] {
    (9_999_999m, MembershipTier.BRONZE), (10_000_000m, MembershipTier.SILVER),
    (50_000_000m, MembershipTier.GOLD), (100_000_000m, MembershipTier.PLATINUM)
})
{
    if (membership.EvaluateTier(spending) != tier) throw new Exception("Tier boundary failed.");
    var user = new User { YearlySpending = spending };
    membership.UpgradeTier(user);
    var summary = membership.GetSummary(user);
    if (summary.tier != tier.ToString() || summary.progress < 0 || summary.progress > 100)
        throw new Exception("Membership summary failed.");
}
if (membership.CalculateDiscount(10_000_000m, MembershipTier.GOLD) != 150_000m ||
    membership.CalculateDiscount(1_000_000m, MembershipTier.SILVER) != 50_000m ||
    membership.CalculateDiscount(1_000_000m, MembershipTier.BRONZE) != 0m)
    throw new Exception("Membership discount or cap failed.");
Console.WriteLine("PASS membership boundaries, summary and discount cap");

var platinumSummary = membership.GetSummary(new User
{
    MembershipTier = MembershipTier.PLATINUM,
    YearlySpending = 100_000_000m
});
if (platinumSummary.discountRate != 0.20m || platinumSummary.discountLimit != 150_000m ||
    membership.CalculateDiscount(500_000m, MembershipTier.PLATINUM) != 100_000m ||
    membership.CalculateDiscount(750_000m, MembershipTier.PLATINUM) != 150_000m ||
    membership.CalculateDiscount(2_000_000m, MembershipTier.PLATINUM) != 150_000m)
    throw new Exception("Platinum 20% discount, API summary or cap failed.");
Console.WriteLine("PASS Platinum 20% summary and discounts below, at and above the cap");

if (args.Length == 2 && args[0] == "--shipment-checks")
    await ShipmentChecks.RunAsync(args[1]);
