namespace Cartly_BE.DTOs
{
    public class CheckoutResponse
    {
        public long? paymentId { get; set; }
        public long orderId {  get; set; }
        public int orderNumber { get; set; }
        public DateTime orderDate { get; set; }

        public string membershipTier { get; set; } = string.Empty;
        public decimal subTotal { get; set; }
        public decimal discountRate { get; set; }
        public decimal discount { get; set; }
        public decimal totalAmount { get; set; }

        public string orderStatus { get; set; } = string.Empty;
        public string paymentStatus {  get; set; } = string.Empty;
        public string paymentMethod {  get; set; } = string.Empty;

        public List<CheckoutItemResponse> items { get; set; } = new();

    }
}
