using Cartly_BE.Models;

namespace Cartly_BE.DTOs
{
    public class UserResponse
    {
        public MembershipResponse membership { get; set; } = new();
        public long userId { get; set; }
        public string name { get; set; } = string.Empty;
        public string email { get; set; } = string.Empty;
        public string address { get; set; } = string.Empty;
        public string phone { get; set; } = string.Empty;
        public DateOnly birthDate { get; set; }
        public MembershipTier membershipTier { get; set; }
        public decimal yearlySpending { get; set; }
    }
}
