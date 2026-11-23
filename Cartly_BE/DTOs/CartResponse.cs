// Cart response combines item details with backend-calculated subtotal, capped discount, and final amount.

namespace Cartly_BE.DTOs
{
    public class CartResponse
    {
        public MembershipResponse membership { get; set; } = new();
        public decimal discount { get; set; }
        public decimal totalAmount { get; set; }
        public long cartId {  get; set; }
        public List<CartItemResponse> items { get; set; } = new List<CartItemResponse>();
        public int totalItems { get; set; }
        public decimal totalPrice { get; set; }
    }
}
