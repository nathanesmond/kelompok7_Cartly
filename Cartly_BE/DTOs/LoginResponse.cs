using Cartly_BE.Models;

namespace Cartly_BE.DTOs
{
    public class LoginResponse
    {
        public string Status { get; set; } = "success";
        public string Token { get; set; } = string.Empty;
        public UserSummary User { get; set; } = new();
    }

    public class UserSummary
    {
        public long userId { get; set; }
        public string name { get; set; } = string.Empty;
        public string email { get; set; } = string.Empty;
    }
}
