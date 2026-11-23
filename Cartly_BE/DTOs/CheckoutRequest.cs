// Checkout input contains only the simulated payment method; totals and buyer identity are not trusted from the browser.

namespace Cartly_BE.DTOs
{
    public class CheckoutRequest
    {
        public string paymentMethod { get; set; } = string.Empty;
    }
}
