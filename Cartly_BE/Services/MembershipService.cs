using Cartly_BE.Models;

namespace Cartly_BE.Services
{
    public class MembershipService
    {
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
            var newTier = EvaluateTier(user.YearlySpending);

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
                _ => 0m
            };
        }

        public void ResetYearlySpending(User user)
        {
            user.YearlySpending = 0;
            user.MembershipTier = MembershipTier.BRONZE;
        }
    }
}
