// Authenticated buyer/seller history and shipment/receipt endpoints; CheckoutService checks ownership and order state.


using Cartly_BE.Services;
using Cartly_BE.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

// Add the namespace containing your checkout service interface.

namespace Cartly_BE.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/orders")]
    public class OrdersController : ControllerBase
    {
        private readonly ICheckoutService _checkoutService;

        public OrdersController(ICheckoutService checkoutService)
        {
            _checkoutService = checkoutService;
        }

        private long? GetCurrentUserId()
        {
            var claimValue =
                User.FindFirst("userId")?.Value
                ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            return long.TryParse(claimValue, out long userId)
                ? userId
                : null;
        }

        [HttpPost("{orderId:long}/ship")]
        public async Task<IActionResult> ConfirmShipment(long orderId)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            await _checkoutService.ConfirmShipmentAsync(userId.Value, orderId);
            return Ok(new { message = "Your items have been marked as shipped." });
        }

        [HttpPost("{orderId:long}/receive")]
        public async Task<IActionResult> ConfirmReceived(long orderId)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            await _checkoutService.ConfirmReceivedAsync(userId.Value, orderId);
            return Ok(new { message = "Order confirmed as received." });
        }

        [HttpGet("mine")]
        public async Task<IActionResult> GetBuyerOrders([FromQuery] OrderSearchRequest request)
        {
            var userId = GetCurrentUserId();

            if (userId == null)
                return Unauthorized();

            var orders = await _checkoutService
                .GetBuyerOrdersAsync(userId.Value, request);

            return Ok(orders);
        }

        [HttpGet("seller")]
        public async Task<IActionResult> GetSellerOrders([FromQuery] OrderSearchRequest request)
        {
            var userId = GetCurrentUserId();

            if (userId == null)
                return Unauthorized();

            var orders = await _checkoutService
                .GetSellerOrdersAsync(userId.Value, request);

            return Ok(orders);
        }
    }
}
