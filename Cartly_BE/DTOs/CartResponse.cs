namespace Cartly_BE.DTOs
{
    public class CartResponse
    {
        public long cartId {  get; set; }
        public List<CartItemResponse> items { get; set; } = new List<CartItemResponse>();
        public int totalItems { get; set; }
        public decimal totalPrice { get; set; }
    }
}
