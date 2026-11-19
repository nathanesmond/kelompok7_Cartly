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

//public long userId { get; set; }

//public string name { get; set; }

//public string email { get; set; }

//public string password { get; set; }

//public string phone { get; set; }

//public string address { get; set; }

//public DateTime birthDate { get; set; }

//public DateTime createdBy { get; set; }

//public ICollection<Cart> Carts { get; set; } = new List<Cart>();
//public ICollection<Order> Orders { get; set; } = new List<Order>();
