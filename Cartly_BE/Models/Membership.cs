// Membership definition model. Current runtime rates/thresholds live in MembershipService; this model is not a DbSet in CartlyDbContext.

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
