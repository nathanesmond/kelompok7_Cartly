// Database cart belonging to a user; its CartItems hold product references and quantities.

using System.ComponentModel.DataAnnotations.Schema;

namespace Cartly_BE.Models
{
    public class Cart
    {
        public long cartId { get; set; }

        [ForeignKey(nameof(User))]
        public long userId { get; set; }
        public User? User { get; set; }

        public ICollection<CartItem> CartItems { get; set; } = new List<CartItem>();

        
    }
}
