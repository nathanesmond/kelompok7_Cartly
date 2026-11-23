// Catatan pembelian berisi nominal saat checkout, salinan detail barang, dan record pembayaran.

using System.ComponentModel.DataAnnotations.Schema;

namespace Cartly_BE.Models
{
    public class Order
    {
        public long orderId {  get; set; }

        [ForeignKey(nameof(User))]
        public long userId { get; set; }
        public User? User { get; set; }

        public int orderNumber { get; set; }
        public DateTime orderDate { get; set; }
        public decimal subTotal { get; set; }
        public decimal discount { get; set; }
        public decimal totalAmount { get; set; }
        public OrderStatus status { get; set; } = OrderStatus.AWAITING_PAYMENT;

        public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
        public ICollection<Payment> Payments { get; set; } = new List<Payment>();


    }
}
