using Cartly_BE.Models;
using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{
    public class MembershipService
    {
        public const decimal DiscountLimit = 150000m;

       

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

        public void UpgradeTier(User user)
        {
            MembershipTier newTier = EvaluateTier(user.YearlySpending);

            if (newTier != user.MembershipTier)
            {
                user.MembershipTier = newTier;
            }
        }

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

        public decimal CalculateDiscount(decimal subTotal, MembershipTier tier)
        {
            return Math.Min(subTotal * GetDiscount(tier), DiscountLimit);
        }

        public void ResetYearlySpending(User user)
        {
            user.YearlySpending = 0;
            user.MembershipTier = MembershipTier.BRONZE;
        }
    }
}
