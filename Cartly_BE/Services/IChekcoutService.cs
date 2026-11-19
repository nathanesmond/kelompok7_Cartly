using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{
    public interface IChekcoutService
    {
        Task<CheckoutItemResponse> CheckoutAsync(long userId, CheckoutRequest request);
    }
}
