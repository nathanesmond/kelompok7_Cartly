// DTO tampilan riwayat; CheckoutService menyusun barang dan nominal berbeda untuk pembeli dan penjual.


namespace Cartly_BE.DTOs
{
    public class OrderHistoryResponse
    {
        public long? paymentId { get; set; }
        public long orderId { get; set; }
        public int orderNumber { get; set; }
        public DateTime orderDate { get; set; }

        public string status { get; set; } = string.Empty;
        public string? paymentStatus { get; set; }
        public string? paymentMethod { get; set; }

        public decimal subTotal { get; set; }
        public decimal? discount { get; set; }
        public decimal total { get; set; }

        public List<OrderHistoryItemResponse> items { get; set; } = new();
    }
}
