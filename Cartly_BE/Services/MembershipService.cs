using Cartly_BE.Models;
using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{
    // Shared membership rules used by profile, cart, checkout, and successful payment processing.
    public class MembershipService
    {
        // Maximum discount per checkout in rupiah, regardless of the percentage earned by the tier.
        public const decimal DiscountLimit = 150000m;

       

        // Build the profile progress bar and discount information from the stored tier and spending total.
        public MembershipResponse GetSummary(User user)
        {
            var (start, next, minimum) = user.MembershipTier switch
            {
                MembershipTier.BRONZE => (0m, (string?)"SILVER", (decimal?)10_000_000m),
                MembershipTier.SILVER => (10_000_000m, (string?)"GOLD", (decimal?)50_000_000m),
                MembershipTier.GOLD => (50_000_000m, (string?)"PLATINUM", (decimal?)100_000_000m),
                _ => (100_000_000m, (string?)null, (decimal?)null)
            };
            return new MembershipResponse
            {
                tier = user.MembershipTier.ToString(),
                spending = user.YearlySpending,
                discountRate = GetDiscount(user.MembershipTier),
                discountLimit = DiscountLimit,
                nextTier = next,
                nextTierMinimum = minimum,
                remaining = minimum.HasValue ? Math.Max(0, minimum.Value - user.YearlySpending) : 0,
                progress = minimum.HasValue
                    ? Math.Clamp((user.YearlySpending - start) / (minimum.Value - start) * 100, 0, 100)
                    : 100
            };
        }

        // Spending thresholds: Bronze below Rp10m, Silver from Rp10m, Gold from Rp50m, Platinum from Rp100m.
        public MembershipTier EvaluateTier(decimal yearlySpending)
        {
            if (yearlySpending >= 100_000_000)
                return MembershipTier.PLATINUM;

            if (yearlySpending >= 50_000_000)
                return MembershipTier.GOLD;

            if (yearlySpending >= 10_000_000)
                return MembershipTier.SILVER;

            return MembershipTier.BRONZE;
        }

        // Re-evaluate membership after spending changes; PaymentService calls this after successful payment.
        public void UpgradeTier(User user)
        {
            MembershipTier newTier = EvaluateTier(user.YearlySpending);

            if (newTier != user.MembershipTier)
            {
                user.MembershipTier = newTier;
            }
        }

        // Rates are decimal fractions: Bronze 0%, Silver 5%, Gold 15%, and Platinum 20%.
        public decimal GetDiscount(MembershipTier tier)
        {
            return tier switch
            {
                MembershipTier.SILVER => 0.05m,
                MembershipTier.GOLD => 0.15m,
                MembershipTier.PLATINUM => 0.20m,
                _ => 0m
            };
        }

        // Apply the percentage first, then cap it: Platinum on Rp1m gives Rp150,000 rather than Rp200,000.
        public decimal CalculateDiscount(decimal subTotal, MembershipTier tier)
        {
            return Math.Min(subTotal * GetDiscount(tier), DiscountLimit);
        }

        // Reset spending and tier when explicitly called. This method itself does not schedule an annual reset.
        public void ResetYearlySpending(User user)
        {
            user.YearlySpending = 0;
            user.MembershipTier = MembershipTier.BRONZE;
        }
    }
}
