// Alur pesanan: menunggu pembayaran, dikemas setelah dibayar, dikirim setelah konfirmasi penjual, lalu diterima setelah konfirmasi pembeli.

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
