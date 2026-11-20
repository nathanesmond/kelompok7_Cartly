namespace Cartly_BE.DTOs
{
    public class UserResponse
    {
        public long userId { get; set; }
        public string name { get; set; } = string.Empty;
        public string email { get; set; } = string.Empty;
        public string address { get; set; } = string.Empty;
        public string phone { get; set; } = string.Empty;
        public decimal totalPurchased { get; set; }
        public DateOnly birthDate { get; set; }
    }
}
