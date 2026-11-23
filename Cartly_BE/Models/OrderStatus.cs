// Order lifecycle: awaiting payment, packaged after payment, shipped after seller confirmations, then delivered after buyer receipt.

namespace Cartly_BE.Models
{
    public enum OrderStatus
    {
        AWAITING_PAYMENT,
        PACKAGED,
        SHIPPED,
        DELIVERED,
        CANCELLED
    }
}
