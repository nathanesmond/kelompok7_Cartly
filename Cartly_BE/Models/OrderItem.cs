// Salinan nama, harga, dan jumlah produk yang dibeli; isShipped mencatat pengiriman per barang untuk pesanan beberapa penjual.

using System.ComponentModel.DataAnnotations.Schema;

namespace Cartly_BE.Models
{
    public class OrderItem
    {
        public long orderItemId { get; set; }

        [ForeignKey(nameof(Order))]
        public long orderId { get; set; }
        public Order? Order { get; set; }

        [ForeignKey(nameof(Product))]
        public long productId { get; set; }
        public Product? Product { get; set; }

        public string productName   { get; set; } = string.Empty;
        public decimal price { get; set; }
        public int quantity { get; set; }   
        public decimal subTotal { get; set; }
        public bool isShipped { get; set; }
        public DateTime createdAt { get; set; }
    }
}
