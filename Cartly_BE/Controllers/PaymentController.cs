// Endpoint detail, konfirmasi, dan pembatalan pembayaran menggunakan identitas pembeli dari JWT.
// Saat ini aksi cancel merujuk ke fungsi yang belum ada di IPaymentService/PaymentService.

using Cartly_BE.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cartly_BE.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PaymentController : ControllerBase
    {
        private readonly IPaymentService _paymentService;

        public PaymentController(IPaymentService paymentService)
        {
            _paymentService = paymentService;
        }

        [HttpGet("{paymentId:long}")]
        public async Task<IActionResult> GetPaymentDetail(long paymentId)
        {
            var userId = long.Parse(User.FindFirst("userId")!.Value);

            var result = await _paymentService.GetPaymentDetailAsync(userId, paymentId);

            return Ok(result);
        }

        [HttpPost("{paymentId:long}/confirm")]
        public async Task<IActionResult> ConfirmPayment(long paymentId)
        {
            var userId = long.Parse(User.FindFirst("userId")!.Value);

            var result = await _paymentService.ConfirmPaymentAsync(userId, paymentId);
            return Ok(new {
                message = "Payment confirmed successfully",
                success = result
            });
        }

        

        [HttpPost("{paymentId:long}/cancel")]
        public async Task<IActionResult> CancelPayment(long paymentId)
        {
            var userId = long.Parse(User.FindFirst("userId")!.Value);

            var result = await _paymentService.CancelPaymentAsync(userId, paymentId);
            return Ok(new
            {
                message = "Payment cancel successfully",
                success = result
            });
        }
    }
}
