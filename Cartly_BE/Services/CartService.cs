using Cartly_BE.Data;
using Cartly_BE.DTOs;
using Cartly_BE.Exceptions;
using Cartly_BE.Models;
using Cartly_BE.Repositories;
using Microsoft.EntityFrameworkCore;

namespace Cartly_BE.Services
{
    // Mengelola keranjang pengguna yang login. Harga, subtotal, dan diskon dihitung oleh backend.
    public class CartService : ICartService
    {
        private readonly IRepository<Cart> _cartRepository;
        private readonly IRepository<CartItem> _cartItemRepository;
        private readonly IRepository<Product> _productRepository;
        private readonly CartlyDbContext _context;
        private readonly MembershipService _membershipService;

        public CartService(
            IRepository<Cart> cartRepository,
            IRepository<CartItem> cartItemRepository, 
            IRepository<Product> productRepository, 
            CartlyDbContext context, MembershipService membershipService
        )
        {
            _cartRepository = cartRepository;
            _cartItemRepository = cartItemRepository;
            _productRepository = productRepository;
            _context = context;
            _membershipService = membershipService;
        }

        // Mengambil detail produk terkini dan jumlah barang, lalu menghitung subtotal, diskon membership, dan total pembayaran.
        public async Task<CartResponse> GetCartAsync(long userId)
        {
            Cart? cart = await _context.Carts
                .Include(c => c.CartItems)
                .ThenInclude(ci => ci.Product)
                .FirstOrDefaultAsync(c => c.userId == userId);

            User? user = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.userId == userId)
                ?? throw new NotFoundException("User not found.");
            MembershipResponse? membership = _membershipService.GetSummary(user);
            if ( cart == null )
            {
                return new CartResponse { membership = membership };
            }

            List<CartItemResponse> items = cart.CartItems.Select(ci => new CartItemResponse
            {
               stock = ci.Product!.stock,
               status = ci.Product.status,
               cartItemId = ci.cartItemId,
               productId = ci.productId,
               productName = ci.Product!.name,
               price = ci.Product.price,
               image = ci.Product.image,
               quantity = ci.quantity,
               subtotal = ci.Product.price * ci.quantity,
            }).ToList();

            decimal subtotal = items.Sum(i => i.subtotal);
            decimal discount = _membershipService.CalculateDiscount(subtotal, user.MembershipTier);
            return new CartResponse
            {
                membership = membership,
                discount = discount,
                totalAmount = subtotal - discount,
                cartId = cart.cartId,
                items = items,
                totalItems = items.Sum(i => i.quantity),
                totalPrice = items.Sum(i => i.subtotal),
            };
        }

        // Membuat keranjang jika belum ada dan menggabungkan penambahan produk yang sama setelah memeriksa batas stok.
        public async Task<CartResponse> AddItemAsync(long userId, AddCartItemRequest request)
        {
            if (request.quantity <= 0)
            {
                throw new BadRequestException("Quantity must be greater than zero.");
            }

            Product? product = await _productRepository.GetByIdAsync(request.productId);

            if (product == null || !product.status)
            {
                throw product == null
                    ? new NotFoundException("Product not found.")
                    : new ConflictException("Product is unavailable.");
            }


            Cart? cart = await _context.Carts.FirstOrDefaultAsync(c => c.userId == userId);

            if (cart == null)
            {
                cart = new Cart{userId = userId};

                await _context.Carts.AddAsync(cart);
                await _context.SaveChangesAsync();
            }

            CartItem? cartItem = await _context.CartItems
                .FirstOrDefaultAsync(ci => 
                    ci.cartId == cart.cartId 
                    && ci.productId == request.productId
                );

            long newQuantity = (long)request.quantity + (cartItem?.quantity ?? 0);
            if (newQuantity > product.stock)
                throw new ConflictException("Insufficient product stock.");

            if (cartItem != null)
            {
                cartItem.quantity = (int)newQuantity;
            }
            else
            {
                cartItem = new CartItem
                {
                    cartId = cart.cartId,
                    productId = request.productId,
                    quantity = (int)newQuantity
                };
                await _context.CartItems.AddAsync(cartItem);
            }
            await _context.SaveChangesAsync();

            return await GetCartAsync(userId);
        }

        // Memeriksa kepemilikan keranjang dan ketersediaan produk sebelum mengubah jumlah serta menghitung ulang total.
        public async Task<CartResponse> UpdateQuantityAsync(long userId, long cartItemId, UpdateCartItemRequest request)
        {
            if (request.quantity <= 0)
            {
                throw new BadRequestException("Quantity must be greater than zero.");
            }

            CartItem? cartItem = await _context.CartItems
                .Include(ci => ci.Cart)
                .Include(ci => ci.Product)
                .FirstOrDefaultAsync(ci => ci.cartItemId == cartItemId);

            if (cartItem == null || cartItem.Cart!.userId != userId)
            {
                throw new NotFoundException("Cart item not found.");
            }

            if (cartItem.Product == null || !cartItem.Product.status)
                throw new ConflictException("Product is unavailable.");

            if (request.quantity > cartItem.Product.stock)
            {
                throw new ConflictException("Insufficient product stock.");
            }

            cartItem.quantity = request.quantity;

            await _context.SaveChangesAsync();

            return await GetCartAsync(userId);
        }

        // Menghapus hanya barang milik pembeli ini; frontend mengambil ulang keranjang setelah penghapusan.
        public async Task<bool> RemoveItemAsync(long userId, long cartItemId)
        {
            CartItem? cartItem = await _context.CartItems
                .Include(ci => ci.Cart)
                .FirstOrDefaultAsync(ci => ci.cartItemId == cartItemId && ci.Cart.userId == userId);

            if (cartItem == null)
            {
                throw new NotFoundException("Cart item not found.");
            }
                
            _context.CartItems.Remove(cartItem);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
