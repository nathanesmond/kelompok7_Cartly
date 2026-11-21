using Cartly_BE.Data;
using Cartly_BE.DTOs;
using Cartly_BE.Exceptions;
using Cartly_BE.Models;
using Microsoft.EntityFrameworkCore;

namespace Cartly_BE.Services
{
    public class PaymentService : IPaymentService
    {
        private readonly CartlyDbContext _context;
        private readonly MembershipService _membershipService;

        private void ValidatePaymentOwnership(Payment payment, long userId)
        {
            if (payment.Order == null || payment.Order.userId != userId)
            {
                throw new NotFoundException("Payment not found.");
            }
        }

        private void ValidatePaymentStatus(Payment payment)
        {
            if (payment.status != PaymentStatus.PENDING)
            {
                throw new ConflictException("Payment is not pending.");
            }

            if (payment.Order!.status != OrderStatus.AWAITING_PAYMENT)
            {
                throw new ConflictException("Order is not awaiting payment.");
            }
        }

        private void ValidateStock(Order order)
        {
            foreach (var item in order.OrderItems)
            {
                if (item.Product == null)
                {
                    throw new NotFoundException(
                        $"Product with ID {item.productId} not found.");
                }

                if (!item.Product.status)
                {
                    throw new ConflictException(
                        $"Product {item.productName} is unavailable.");
                }

                if (item.Product.stock < item.quantity)
                {
                    throw new ConflictException(
                        $"Insufficient stock for product {item.productName}.");
                }
            }
        }

        public PaymentService(CartlyDbContext context, MembershipService membershipService)
        {
            _context = context;
            _membershipService = membershipService;
        }

        public async Task<PaymentDetailResponse> GetPaymentDetailAsync(
            long userId,
            long paymentId)
        {
            var payment = await _context.Payments
                .Include(p => p.Order)
                    .ThenInclude(o => o!.OrderItems)
                .Include(p => p.Order)
                    .ThenInclude(o => o!.User)
                .FirstOrDefaultAsync(p => p.paymentId == paymentId);

            if (payment == null || payment.Order == null)
            {
                throw new NotFoundException("Payment not found.");
            }

            if (payment.Order.userId != userId)
            {
                throw new NotFoundException("Payment not found.");
            }

            var order = payment.Order;
            var user = order.User;

            if (user == null)
            {
                throw new NotFoundException("User not found.");
            }

            return new PaymentDetailResponse
            {
                paymentId = payment.paymentId,

                orderId = order.orderId,
                orderNumber = order.orderNumber,
                orderDate = order.orderDate,

                membershipTier = user.MembershipTier.ToString(),

                subTotal = order.subTotal,
                discount = order.discount,
                totalAmount = order.totalAmount,

                orderStatus = order.status.ToString(),

                paymentMethod = payment.paymentMethod,
                paymentAmount = payment.amount,
                paymentDate = payment.paymentDate,
                paymentStatus = payment.status.ToString(),

                items = order.OrderItems.Select(item => new PaymentItemResponse
                {
                    productId = item.productId,
                    productName = item.productName,
                    price = item.price,
                    quantity = item.quantity,
                    subTotal = item.subTotal
                }).ToList()
            };
        }

        public async Task<bool> ConfirmPaymentAsync(long userId, long paymentId)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var payment = await _context.Payments
                    .Include(p => p.Order)
                        .ThenInclude(o => o!.OrderItems)
                            .ThenInclude(oi => oi.Product)
                    .Include(p => p.Order)
                        .ThenInclude(o => o!.User)
                    .FirstOrDefaultAsync(p => p.paymentId == paymentId);

                if(payment == null)
                {
                    throw new NotFoundException("Payment not found.");
                }

                ValidatePaymentOwnership(payment, userId);
                ValidatePaymentStatus(payment);

                var order = payment.Order!;
                var user = order.User;

                if (user == null)
                {
                    throw new NotFoundException("User not found.");
                }

                ValidateStock(order);

                foreach (var item in order.OrderItems)
                {
                    item.Product!.stock -= item.quantity;
                }

                payment.status = PaymentStatus.SUCCESS;
                payment.paymentDate = DateTime.Now;

                order.status = OrderStatus.PACKAGED;

                user.YearlySpending += order.totalAmount;
                _membershipService.UpgradeTier(user);

                var cart = await _context.Carts.Include(c => c.CartItems).FirstOrDefaultAsync(c => c.userId == userId);

                if(cart != null)
                {
                    foreach (var item in cart.CartItems)
                    {
                        var purchasedQuantity = order.OrderItems
                            .Where(oi => oi.productId == item.productId).Sum(oi => oi.quantity);
                        if (purchasedQuantity == 0) continue;
                        item.quantity = Math.Max(0, item.quantity - purchasedQuantity);
                        if (item.quantity == 0) _context.CartItems.Remove(item);
                    }
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return true;
            } catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<bool> CancelPaymentAsync(long userId, long paymentId)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var payment = await _context.Payments
                    .Include(p => p.Order)
                    .FirstOrDefaultAsync(p => p.paymentId == paymentId);

                if(payment == null)
                {
                    throw new NotFoundException("Payment not found.");
                }

                ValidatePaymentOwnership(payment, userId);
                ValidatePaymentStatus(payment);

                payment.status = PaymentStatus.CANCELLED;
                payment.Order!.status = OrderStatus.CANCELLED;
                payment.paymentDate = DateTime.Now;

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return true;
            } catch
            {
                await transaction.RollbackAsync(); 
                throw;
            }
        }
    }
}
