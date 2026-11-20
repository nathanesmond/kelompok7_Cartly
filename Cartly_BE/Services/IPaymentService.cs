using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{
    public interface IPaymentService
    {
        Task<PaymentDetailResponse> GetPaymentDetailAsync(long userId, long paymentId);
        Task<bool> ConfirmPaymentAsync(long userId, long paymentId);
        Task<bool> CancelPaymentAsync(long userId, long paymentId);

    }
}
