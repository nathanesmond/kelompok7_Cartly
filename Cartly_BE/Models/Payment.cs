// Simulated payment record for an order: selected method, amount, status, and optional completion date.

using System.ComponentModel.DataAnnotations.Schema;

namespace Cartly_BE.Models
{
    public class Payment
    {
        public long paymentId {  get; set; }

        [ForeignKey(nameof(Order))]
        public long orderId { get; set; }
        public Order? Order { get; set; }

        public string paymentMethod { get; set; } = string.Empty;
        public decimal amount { get; set;}
        public DateTime? paymentDate { get; set; }
        public PaymentStatus status { get; set; } = PaymentStatus.PENDING;
        public DateTime createdAt { get; set; }
    }
}
