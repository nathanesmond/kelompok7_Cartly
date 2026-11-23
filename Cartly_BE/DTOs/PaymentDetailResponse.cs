// Payment details with order amounts and purchased item snapshots for the owning buyer.

namespace Cartly_BE.DTOs
{
    public class PaymentDetailResponse
    {
        public long paymentId { get; set; }

        public long orderId { get; set; }
        public int orderNumber { get; set; }
        public DateTime orderDate { get; set; }

        public string membershipTier { get; set; } = string.Empty;

        public decimal subTotal { get; set; }
        public decimal discount { get; set; }
        public decimal totalAmount { get; set; }

        public string orderStatus { get; set; } = string.Empty;

        public string paymentMethod { get; set; } = string.Empty;
        public decimal paymentAmount { get; set; }
        public DateTime? paymentDate { get; set; }
        public string paymentStatus { get; set; } = string.Empty;

        public List<PaymentItemResponse> items { get; set; } = new();
    }

    public class PaymentItemResponse
    {
        public long productId { get; set; }
        public string productName { get; set; } = string.Empty;
        public decimal price { get; set; }
        public int quantity { get; set; }
        public decimal subTotal { get; set; }
    }
}