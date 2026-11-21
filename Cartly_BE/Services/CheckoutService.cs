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


        public async Task<List<OrderHistoryResponse>> GetBuyerOrdersAsync(
            long userId)
        {
            var orders = await _context.Orders
                .AsNoTracking()
                .Where(o => o.userId == userId)
                .OrderByDescending(o => o.orderDate)
                .ThenByDescending(o => o.orderId)
                .ToListAsync();

            return await BuildOrderHistoryAsync(orders);
        }


        public async Task<List<OrderHistoryResponse>> GetSellerOrdersAsync(
            long sellerId)
        {
            var sellerOrderIds =
                from item in _context.OrderItems.AsNoTracking()
                join product in _context.Products.AsNoTracking()
                    on item.productId equals product.productId
                where product.userId == sellerId
                select item.orderId;

            var orders = await _context.Orders
                .AsNoTracking()
                .Where(o => sellerOrderIds.Contains(o.orderId))
                .OrderByDescending(o => o.orderDate)
                .ThenByDescending(o => o.orderId)
                .ToListAsync();

            return await BuildOrderHistoryAsync(orders, sellerId);
        }


        private async Task<List<OrderHistoryResponse>> BuildOrderHistoryAsync(
            List<Order> orders,
            long? sellerId = null)
        {
            if (orders.Count == 0)
                return new List<OrderHistoryResponse>();

            var orderIds = orders.Select(o => o.orderId).ToList();

         
            var itemsQuery =
                from item in _context.OrderItems.AsNoTracking()
                join product in _context.Products.AsNoTracking()
                    on item.productId equals product.productId
                where orderIds.Contains(item.orderId)
                select new
                {
                    item,
                    product
                };

            if (sellerId.HasValue)
            {
                long currentSellerId = sellerId.Value;

                itemsQuery = itemsQuery.Where(x =>
                    x.product.userId == currentSellerId);
            }

            var items = await itemsQuery
                .Select(x => new OrderHistoryItemResponse
                {
                    orderItemId = x.item.orderItemId,
                    orderId = x.item.orderId,
                    productId = x.item.productId,

                    productName = x.item.productName,
                    image = x.product.image,

                    price = x.item.price,
                    quantity = x.item.quantity,
                    subTotal = x.item.subTotal
                })
                .ToListAsync();

            var itemsByOrder = items
                .GroupBy(i => i.orderId)
                .ToDictionary(
                    g => g.Key,
                    g => g.ToList()
                );

          
            var payments = await _context.Payments
                .AsNoTracking()
                .Where(p => orderIds.Contains(p.orderId))
                .OrderByDescending(p => p.createdAt)
                .ThenByDescending(p => p.paymentId)
                .ToListAsync();

            var paymentsByOrder = payments
                .GroupBy(p => p.orderId)
                .ToDictionary(
                    g => g.Key,
                    g => g.First()
                );

            var result = new List<OrderHistoryResponse>();

            foreach (var order in orders)
            {
                itemsByOrder.TryGetValue(
                    order.orderId,
                    out var orderItems
                );

                orderItems ??= new List<OrderHistoryItemResponse>();

                if (sellerId.HasValue && orderItems.Count == 0)
                    continue;

                paymentsByOrder.TryGetValue(
                    order.orderId,
                    out var payment
                );

                decimal sellerSubTotal = orderItems.Sum(
                    item => item.subTotal
                );

                result.Add(new OrderHistoryResponse
                {
                    orderId = order.orderId,
                    paymentId = payment?.paymentId,
                    orderNumber = order.orderNumber,
                    orderDate = order.orderDate,

                    status = order.status.ToString(),
                    paymentStatus = payment?.status.ToString(),
                    paymentMethod = payment?.paymentMethod,

                    
                    subTotal = sellerId.HasValue
                        ? sellerSubTotal
                        : order.subTotal,

                    discount = sellerId.HasValue
                        ? null
                        : order.discount,

                    total = sellerId.HasValue
                        ? sellerSubTotal
                        : order.totalAmount,

                    items = orderItems
                });
            }

            return result;
        }


    }
}
