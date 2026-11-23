using Cartly_BE.Data;
using Cartly_BE.DTOs;
using Cartly_BE.Exceptions;
using Cartly_BE.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace Cartly_BE.Services
{
    // Membuat pesanan belum dibayar, menyediakan riwayat pembeli/penjual, serta menangani konfirmasi kirim dan terima.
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

        // Memeriksa metode pembayaran, keranjang, dan stok sebelum membuat pesanan dengan pembayaran PENDING.
        // Simulasi hanya menerima metode pembayaran; nomor kartu dan CVC tidak dikirim dalam request.
        public async Task<CheckoutResponse> CheckoutAsync(long userId, CheckoutRequest request)
        {
            var allowedPaymentsMethods = new[]
            {
                "CASH",
                "CREDIT_CARD",
                "TRANSFER",
                "E_WALLET"
            };

            if(string.IsNullOrWhiteSpace(request.paymentMethod) || !allowedPaymentsMethods.Contains(request.paymentMethod.Trim().ToUpperInvariant()))
            {
                throw new BadRequestException("Invalid payment method.");
            }

            // Pembeli harus menyelesaikan atau membatalkan pesanan yang belum dibayar sebelum checkout baru.
            Boolean hasPendingPayment = await _context.Payments
                .AnyAsync(p =>
                    p.Order != null && 
                    p.Order.userId == userId && 
                    p.Order.status == OrderStatus.AWAITING_PAYMENT 
                    && p.status == PaymentStatus.PENDING);

            if (hasPendingPayment)
            {
                throw new ConflictException("You Still have an unpaid order. Please complete or cancel your previos payment.");
            }
            Cart? cart = await _context.Carts.Include(ci => ci.CartItems).ThenInclude(ci => ci.Product).FirstOrDefaultAsync(c => c.userId == userId);

            if (cart == null || !cart.CartItems.Any())
            {
                throw new BadRequestException("Cart is empty.");
            }

            foreach (CartItem? item in cart.CartItems)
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
            User? user = await _context.Users.FirstOrDefaultAsync(u => u.userId == userId);

            if (user == null)
            {
                throw new NotFoundException("User not found.");
            }

            MembershipTier membershipTier = user.MembershipTier;
            decimal discountRate = _membershipService.GetDiscount(membershipTier);
            decimal discount = _membershipService.CalculateDiscount(subTotal, membershipTier);
            decimal totalAmount = subTotal - discount;
            

            Order? order = new Order
            {
                userId = userId,
                orderDate = DateTime.Now,
                subTotal = subTotal,
                discount = discount,
                totalAmount = totalAmount,
                status = OrderStatus.AWAITING_PAYMENT,
            };
            await using IDbContextTransaction transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                order.orderNumber = checked((int)(100000 + order.orderId));
                await _context.SaveChangesAsync();

                // Menyimpan salinan nama, harga, dan jumlah barang agar perubahan produk tidak mengubah detail pembelian sebelumnya.
                List<OrderItem> orderItems = cart.CartItems.Select(item => new OrderItem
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

                Payment? payment = new Payment
                {
                    orderId = order.orderId,
                    paymentMethod = request.paymentMethod.Trim().ToUpperInvariant(),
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
                    paymentId = payment.paymentId,
                    orderId = order.orderId,
                    orderNumber = order.orderNumber,
                    orderDate = order.orderDate,

                    membershipTier = membershipTier.ToString(),
                    subTotal = subTotal,
                    discountRate = discountRate,
                    discount = discount,
                    totalAmount = totalAmount,

                    orderStatus = order.status.ToString(),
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


        // Membatasi riwayat pada pesanan milik pembeli sebelum menerapkan filter kata kunci, kategori, status, dan tanggal.
        public async Task<List<OrderHistoryResponse>> GetBuyerOrdersAsync(long userId, OrderSearchRequest request)
        {
            List<Order> orders = await ApplyOrderFilters(_context.Orders.AsNoTracking()
                .Where(o => o.userId == userId), request)
                .OrderByDescending(o => o.orderDate)
                .ThenByDescending(o => o.orderId)
                .ToListAsync();

            return await toResponse(orders);
        }


        // Mencari pesanan yang berisi produk penjual ini; hasil hanya menampilkan barang dan subtotal miliknya.
        public async Task<List<OrderHistoryResponse>> GetSellerOrdersAsync(long sellerId, OrderSearchRequest request)
        {
            IQueryable<long> sellerOrderIds =
                from item in _context.OrderItems.AsNoTracking()
                join product in _context.Products.AsNoTracking()
                    on item.productId equals product.productId
                where product.userId == sellerId
                select item.orderId;

            List<Order> orders = await ApplyOrderFilters(_context.Orders.AsNoTracking()
                .Where(o => sellerOrderIds.Contains(o.orderId)), request, sellerId)
                .OrderByDescending(o => o.orderDate)
                .ThenByDescending(o => o.orderId)
                .ToListAsync();

            return await toResponse(orders, sellerId);
        }


        // Menandai barang milik penjual ini sebagai terkirim. Status seluruh pesanan menjadi SHIPPED setelah semua barang dikirim.
        public async Task ConfirmShipmentAsync(long sellerId, long orderId)
        {
            await using IDbContextTransaction transaction = await _context.Database.BeginTransactionAsync();
            Order? order = await _context.Orders
                // Mengunci baris pesanan sampai transaksi selesai agar konfirmasi beberapa penjual tidak saling menimpa.
                .FromSqlInterpolated($"SELECT * FROM \"Orders\" WHERE \"orderId\" = {orderId} FOR UPDATE")
                .FirstOrDefaultAsync();
            if (order == null) throw new NotFoundException("Order not found.");
            List<OrderItem> items = await _context.OrderItems.Include(i => i.Product)
                .Where(i => i.orderId == orderId).ToListAsync();
            List<OrderItem> sellerItems = items.Where(i => i.Product?.userId == sellerId).ToList();
            if (sellerItems.Count == 0) throw new NotFoundException("Order not found.");
            if (order.status != OrderStatus.PACKAGED || sellerItems.All(i => i.isShipped))
                throw new ConflictException("Only packaged items can be marked as shipped.");

            foreach (OrderItem? item in sellerItems) item.isShipped = true;
            if (items.All(i => i.isShipped)) order.status = OrderStatus.SHIPPED;
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();
        }

        // Hanya pembeli pemilik pesanan yang boleh mengubah SHIPPED menjadi DELIVERED; update bersyarat menolak konfirmasi ulang.
        public async Task ConfirmReceivedAsync(long userId, long orderId)
        {
            IQueryable<Order> query = _context.Orders.Where(o => o.orderId == orderId && o.userId == userId);
            if (!await query.AnyAsync()) throw new NotFoundException("Order not found.");
            int updated = await query.Where(o => o.status == OrderStatus.SHIPPED)
                .ExecuteUpdateAsync(setters => setters.SetProperty(o => o.status, OrderStatus.DELIVERED));
            if (updated == 0)
                throw new ConflictException("Only shipped orders can be confirmed as received.");
        }

        // Menyusun filter SQL sebelum data diambil. Pencarian barang oleh penjual dibatasi pada produk miliknya.
        private IQueryable<Order> ApplyOrderFilters(IQueryable<Order> query, OrderSearchRequest request, long? sellerId = null)
        {
            if (request.startDate > request.endDate)
                throw new BadRequestException("From date must not be after To date.");
            if (request.status.HasValue)
            {
                if (!Enum.IsDefined(request.status.Value))
                    throw new BadRequestException("Invalid order status.");
                // Penjual yang sudah mengirim semua barangnya melihat SHIPPED, meskipun penjual lain masih menyiapkan barang.
                if (sellerId.HasValue && (request.status == OrderStatus.PACKAGED || request.status == OrderStatus.SHIPPED))
                {
                    IQueryable<long> unshippedOrderIds = from item in _context.OrderItems
                                            join product in _context.Products on item.productId equals product.productId
                                            where product.userId == sellerId.Value && !item.isShipped
                                            select item.orderId;
                    query = request.status == OrderStatus.PACKAGED
                        ? query.Where(o => o.status == OrderStatus.PACKAGED && unshippedOrderIds.Contains(o.orderId))
                        : query.Where(o => o.status == OrderStatus.SHIPPED ||
                            (o.status == OrderStatus.PACKAGED && !unshippedOrderIds.Contains(o.orderId)));
                }
                else query = query.Where(o => o.status == request.status.Value);
            }
            if (request.startDate.HasValue)
            {
                DateTime start = request.startDate.Value.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
                query = query.Where(o => o.orderDate >= start);
            }
            if (request.endDate.HasValue)
            {
                DateTime end = request.endDate.Value.ToDateTime(TimeOnly.MaxValue, DateTimeKind.Utc);
                query = query.Where(o => o.orderDate <= end);
            }
            var items = from item in _context.OrderItems
                        join product in _context.Products on item.productId equals product.productId
                        where !sellerId.HasValue || product.userId == sellerId.Value
                        select new { item, product };
            if (request.categoryId.HasValue)
                items = items.Where(x => x.product.categoryId == request.categoryId.Value);
            if (!string.IsNullOrWhiteSpace(request.keyword))
            {
                string keyword = request.keyword.Trim().Replace("!", "!!").Replace("%", "!%").Replace("_", "!_");
                query = query.Where(o => items.Any(x => x.item.orderId == o.orderId &&
                    (EF.Functions.ILike(x.item.productName, $"%{keyword}%", "!") ||
                     EF.Functions.ILike(o.orderNumber.ToString(), $"%{keyword}%", "!") ||
                     EF.Functions.ILike(o.orderId.ToString(), $"%{keyword}%", "!"))));
            }
            else if (request.categoryId.HasValue)
                query = query.Where(o => items.Any(x => x.item.orderId == o.orderId));
            return query;
        }

        // Mengambil barang dan pembayaran terbaru secara berkelompok, lalu menyusun DTO riwayat.
        // Total pembeli memperhitungkan diskon; total penjual hanya mencakup barangnya sendiri dan tidak menyertakan ID pembayaran.
        private async Task<List<OrderHistoryResponse>> toResponse(
            List<Order> orders,
            long? sellerId = null)
        {
            if (orders.Count == 0)
                return new List<OrderHistoryResponse>();

            List<long> orderIds = orders.Select(o => o.orderId).ToList();


            var itemsQuery =
                from item in _context.OrderItems.AsNoTracking()
                join product in _context.Products.AsNoTracking()
                    on item.productId equals product.productId
                join seller in _context.Users.AsNoTracking()
                    on product.userId equals seller.userId
                where orderIds.Contains(item.orderId)
                select new
                {
                    item,
                    product,
                    seller
                };

            if (sellerId.HasValue)
            {
                long currentSellerId = sellerId.Value;

                itemsQuery = itemsQuery.Where(x =>
                    x.product.userId == currentSellerId);
            }

            List<OrderHistoryItemResponse> items = await itemsQuery
                .Select(x => new OrderHistoryItemResponse
                {
                    isShipped = x.item.isShipped,
                    orderItemId = x.item.orderItemId,
                    orderId = x.item.orderId,
                    productId = x.item.productId,

                    productName = x.item.productName,
                    sellerName = x.seller.name,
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

          
            List<Payment> payments = await _context.Payments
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

            List<OrderHistoryResponse> result = new List<OrderHistoryResponse>();

            foreach (Order? order in orders)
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
                    out Payment? payment
                );

                decimal sellerSubTotal = orderItems.Sum(
                    item => item.subTotal
                );

                result.Add(new OrderHistoryResponse
                {
                    orderId = order.orderId,
                    orderNumber = order.orderNumber,
                    orderDate = order.orderDate,

                    status = sellerId.HasValue && order.status == OrderStatus.PACKAGED && orderItems.All(i => i.isShipped)
                        ? OrderStatus.SHIPPED.ToString() : order.status.ToString(),
                    paymentId = sellerId.HasValue ? null : payment?.paymentId,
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
