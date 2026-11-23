// Data akun dan kontak untuk fitur pembelian/penjualan; tier dan total belanja membership disimpan pada entity ini.

using System.ComponentModel.DataAnnotations;

namespace Cartly_BE.Models
{
    public class User
    {
        public long userId {  get; set; }

        [Required]
        public string name {  get; set; } = string.Empty;

        [Required]
        public string email { get; set; } = string.Empty;

        [Required]
        public string password { get; set; } = string.Empty;

        public string phone { get; set; } = string.Empty;

        public string address { get; set; } = string.Empty;

        public decimal totalPurchased { get; set; }

        public DateOnly birthDate { get; set; }

        public DateTime createdAt { get; set; }

        public MembershipTier MembershipTier { get; set; } = MembershipTier.BRONZE;
        public decimal YearlySpending { get; set; } = 0;

        public ICollection<Cart> Carts { get; set; } = new List<Cart>();
        public ICollection<Order> Orders { get; set; } = new List<Order>();
        public ICollection<Product> Products { get; set; } = new List<Product>();


    }
}
