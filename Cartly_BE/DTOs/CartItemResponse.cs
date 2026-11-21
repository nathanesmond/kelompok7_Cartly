namespace Cartly_BE.DTOs
{
    public class CartItemResponse
    {
        public int stock { get; set; }
        public bool status { get; set; }
        public long cartItemId {  get; set; }
        public long productId { get; set; }
        public string productName { get; set; } = string.Empty;
        public decimal price { get; set; }
        public string image { get; set; } = string.Empty;
        public int quantity { get; set; }
        public decimal subtotal { get; set; }
    }
}
