// Ringkasan membership untuk profil/keranjang: manfaat tier, batas diskon, dan progres menuju batas belanja berikutnya.

namespace Cartly_BE.DTOs
{
    public class MembershipResponse
    {
        public string tier { get; set; } = string.Empty;
        public decimal spending { get; set; }
        public decimal discountRate { get; set; }
        public decimal discountLimit { get; set; }
        public string? nextTier { get; set; }
        public decimal? nextTierMinimum { get; set; }
        public decimal remaining { get; set; }
        public decimal progress { get; set; }
    }
}
