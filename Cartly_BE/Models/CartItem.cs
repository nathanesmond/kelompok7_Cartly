// A product and quantity in a cart. Prices are read from the current product when calculating the cart.

using System.ComponentModel.DataAnnotations.Schema;

namespace Cartly_BE.Models
{
    public class CartItem
    {
        public long cartItemId {  get; set; }


        [ForeignKey(nameof(Cart))]
        public long cartId { get; set; }
        public Cart? Cart { get; set; }

        [ForeignKey(nameof(Product))]
        public long productId { get; set; }
        public Product? Product { get; set; }

        public int quantity { get; set; }
        public DateTime createdAt { get; set; }



    }
}
