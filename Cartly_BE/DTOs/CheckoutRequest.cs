// Input checkout hanya berisi metode simulasi pembayaran; nominal serta identitas pembeli ditentukan backend.

namespace Cartly_BE.DTOs
{
    public class CheckoutRequest
    {
        public string paymentMethod { get; set; } = string.Empty;
    }
}
