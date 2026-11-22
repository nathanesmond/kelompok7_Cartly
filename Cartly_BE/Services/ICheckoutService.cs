using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{
    public interface ICheckoutService
    {
        Task ConfirmShipmentAsync(long sellerId, long orderId);
        Task ConfirmReceivedAsync(long userId, long orderId);
        Task<CheckoutResponse> CheckoutAsync(long userId, CheckoutRequest request);
        Task<List<OrderHistoryResponse>> GetBuyerOrdersAsync(long userId, OrderSearchRequest request);
        Task<List<OrderHistoryResponse>> GetSellerOrdersAsync(long sellerId, OrderSearchRequest request);
    }
}
