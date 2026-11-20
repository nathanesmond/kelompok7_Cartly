namespace Cartly_BE.Services
{
    public interface IPaymentService
    {
        Task<bool> ConfirmPaymentAsync(long userId, long paymentId);
        Task<bool> CancelPaymentAsync(long userId, long paymentId);

    }
}
