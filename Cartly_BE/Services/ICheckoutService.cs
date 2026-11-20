using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{
    public interface ICheckoutService
    {
        Task<CheckoutResponse> CheckoutAsync(long userId, CheckoutRequest request);
    }
}
