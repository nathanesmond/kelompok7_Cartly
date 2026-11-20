using Cartly_BE.Data;
using Cartly_BE.DTOs;
using Cartly_BE.Exceptions;
using Cartly_BE.Models;
using Microsoft.EntityFrameworkCore;

namespace Cartly_BE.Services
{
    public class CheckoutService : ICheckoutService
    {
        private readonly CartlyDbContext _context;
        private readonly MembershipService _membershipService;

        public CheckoutService(
            CartlyDbContext context,
            MembershipService membershipService)
        {
            _context = context;
            _membershipService = membershipService;
        }

        public async Task<CheckoutResponse> CheckoutAsync(long userId, CheckoutRequest request)
        {
            var allowedPaymentsMethods = new[]
            {
                "CASH",
                "TRANSFER",
                "E_WALLET"
            };

            if(string.IsNullOrWhiteSpace(request.paymentMethod) || !allowedPaymentsMethods.Contains(request.paymentMethod.Trim().ToUpperInvariant()))
            {
                throw new BadRequestException("Invalid payment method.");
            }

            var hasPendingPayment = await _context.Payments
                .AnyAsync(p =>
                    p.Order != null && 
                    p.Order.userId == userId && 
                    p.Order.status == OrderStatus.AWAITING_PAYMENT 
                    && p.status == PaymentStatus.PENDING);

            if (hasPendingPayment)
            {
                throw new ConflictException("You Still have an unpaid order. Please complete or cancel your previos payment.");
            }
            var cart = await _context.Carts.Include(ci => ci.CartItems).ThenInclude(ci => ci.Product).FirstOrDefaultAsync(c => c.userId == userId);

            if (cart == null || !cart.CartItems.Any())
            {
                throw new Exception("Cart is empty.");
            }

            foreach (var item in cart.CartItems)
            {
                if (item.Product == null || !item.Product.status)
                {
                    throw new ConflictException($"Product with ID {item.productId} is unavailable");
                } 

                if (item.quantity > item.Product.stock)
                {
                    throw new ConflictException($"Insufficient stock for product {item.Product.name}.");
                }
            }
            decimal subTotal = cart.CartItems.Sum(item => item.Product!.price * item.quantity);
            var user = await _context.Users.FirstOrDefaultAsync(u => u.userId == userId);

            if (user == null)
            {
                throw new Exception("User not found.");
            }

            var membershipTier = user.MembershipTier;
            decimal discountRate = _membershipService.GetDiscount(membershipTier);
            decimal discount = Math.Min(subTotal * discountRate, 150000m);
            decimal totalAmount = subTotal - discount;
            

            var order = new Order
            {
                userId = userId,
                orderDate = DateTime.Now,
                subTotal = subTotal,
                discount = discount,
                totalAmount = totalAmount,
                status = OrderStatus.AWAITING_PAYMENT,
            };
            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                order.orderNumber = checked((int)(100000 + order.orderId));
                await _context.SaveChangesAsync();

                var orderItems = cart.CartItems.Select(item => new OrderItem
                {
                    orderId = order.orderId,
                    productId = item.productId,
                    productName = item.Product!.name,
                    price = item.Product.price,
                    quantity = item.quantity,
                    subTotal = item.Product.price * item.quantity,
                    createdAt = DateTime.Now
                }).ToList();

                _context.OrderItems.AddRange(orderItems);
                await _context.SaveChangesAsync();

                var payment = new Payment
                {
                    orderId = order.orderId,
                    paymentMethod = request.paymentMethod,
                    amount = totalAmount,
                    paymentDate = null,
                    status = PaymentStatus.PENDING,
                    createdAt = DateTime.Now
                };

                _context.Payments.Add(payment);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                return new CheckoutResponse
                {
                    orderId = order.orderId,
                    orderNumber = order.orderNumber,
                    orderDate = order.orderDate,

                    membershipTier = membershipTier.ToString(),
                    subTotal = subTotal,
                    discountRate = discountRate,
                    discount = discount,
                    totalAmount = totalAmount,

                    orderStatus = order.status.ToString(),
                    paymentId = payment.paymentId,
                    paymentStatus = payment.status.ToString(),
                    paymentMethod = payment.paymentMethod,

                    items = cart.CartItems.Select(item => new CheckoutItemResponse
                    {
                        productId = item.productId,
                        productName = item.Product!.name,
                        price = item.Product.price,
                        quantity = item.quantity,
                        subTotal = item.Product.price * item.quantity,
                        image = item.Product.image
                    }).ToList()
                };
                } catch
            {
                await transaction.RollbackAsync();
                throw;
            };
        }
    }
}
