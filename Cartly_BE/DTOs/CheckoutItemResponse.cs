namespace Cartly_BE.DTOs
{
    public class CheckoutItemResponse
    {
        public long productId { get; set; }
        public string productName { get; set; } = string.Empty;
        public decimal price { get; set; }
        public int quantity { get; set; }
        public decimal subTotal { get; set; }
        public string image { get; set; } = string.Empty;
    }
}
