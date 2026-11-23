// Model definisi membership. Aturan aktif berada di MembershipService; model ini tidak didaftarkan sebagai DbSet di CartlyDbContext.

namespace Cartly_BE.Models
{
    public class Membership
    {
        public long MembershipId { get; set; }
        public MembershipTier Tier { get; set; }
        public decimal Threshold { get; set; }
        public decimal DiscountPercentage { get; set; }
    }
}
