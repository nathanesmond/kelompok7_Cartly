// Status pembayaran terpisah dari pengiriman; pembayaran SUCCESS dapat memiliki pesanan yang masih dikemas.

namespace Cartly_BE.Models
{
    public enum PaymentStatus
    {
        SUCCESS,
        PENDING,
        CANCELLED
    }
}
