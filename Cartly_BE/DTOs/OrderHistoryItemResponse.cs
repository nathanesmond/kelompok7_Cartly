// Detail barang yang dibeli untuk riwayat, termasuk status pengiriman tiap barang.


namespace Cartly_BE.DTOs
{
    public class OrderHistoryItemResponse
    {
        public bool isShipped { get; set; }
        public long orderItemId { get; set; }
        public long orderId { get; set; }
        public long productId { get; set; }

        public string productName { get; set; } = string.Empty;
        public string sellerName { get; set; } = string.Empty;
        public string image { get; set; } = string.Empty;

        public decimal price { get; set; }
        public int quantity { get; set; }
        public decimal subTotal { get; set; }
    }
}
