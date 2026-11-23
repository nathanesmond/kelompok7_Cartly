// Payment state is separate from order fulfillment: a successful payment can belong to an order still being packaged.

namespace Cartly_BE.Models
{
    public enum PaymentStatus
    {
        SUCCESS,
        PENDING,
        CANCELLED
    }
}
