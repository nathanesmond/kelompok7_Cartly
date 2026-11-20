using System.ComponentModel.DataAnnotations.Schema;

namespace Cartly_BE.Models
{
    public class Product
    {
        public long productId { get; set; }

        [ForeignKey(nameof(Category))]
        public long categoryId { get; set; }
        public Category? Category { get; set; }

        [ForeignKey(nameof(User))]
        public long userId { get; set; }
        public User? User { get; set; }

        public string name { get; set; } = string.Empty;
        public decimal price { get; set; }
        public decimal weight { get; set; }
        public string description { get; set; } = string.Empty;
        public int stock { get; set; }
        public bool status { get; set; }
        public string image { get; set; } = string.Empty;
        public DateTime createdAt { get; set; } = DateTime.Now;     

        public ICollection<CartItem> CartItems { get; set; } = new List<CartItem>();
        public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();

    }
}
