using Cartly_BE.Models;
using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{
    // Aturan membership bersama untuk profil, keranjang, checkout, dan pembaruan setelah pembayaran berhasil.
    public class MembershipService
    {
        // Batas maksimal diskon per checkout dalam rupiah, terlepas dari persentase diskon tier.
        public const decimal DiscountLimit = 150000m;

       

        // Menyusun informasi diskon dan progres ke tier berikutnya dari tier serta total belanja yang tersimpan.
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

        // Batas belanja: Bronze di bawah Rp10 juta, Silver mulai Rp10 juta, Gold Rp50 juta, dan Platinum Rp100 juta.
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

        // Menentukan ulang tier setelah total belanja berubah; dipanggil PaymentService setelah pembayaran berhasil.
        public void UpgradeTier(User user)
        {
            MembershipTier newTier = EvaluateTier(user.YearlySpending);

            if (newTier != user.MembershipTier)
            {
                user.MembershipTier = newTier;
            }
        }

        // Persentase disimpan sebagai pecahan: Bronze 0%, Silver 5%, Gold 15%, dan Platinum 20%.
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

        // Menghitung diskon persentase lalu menerapkan batas maksimal. Platinum untuk Rp1 juta mendapat Rp150.000, bukan Rp200.000.
        public decimal CalculateDiscount(decimal subTotal, MembershipTier tier)
        {
            return Math.Min(subTotal * GetDiscount(tier), DiscountLimit);
        }

        // Mereset total belanja dan tier saat dipanggil; fungsi ini tidak menjadwalkan reset tahunan secara otomatis.
        public void ResetYearlySpending(User user)
        {
            user.YearlySpending = 0;
            user.MembershipTier = MembershipTier.BRONZE;
        }
    }
}
