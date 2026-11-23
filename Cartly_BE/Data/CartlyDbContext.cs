using Cartly_BE.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using System.ComponentModel;

namespace Cartly_BE.Data
{
    // EF Core database session: DbSet properties represent tables, and OnModelCreating defines their relationships.
    public class CartlyDbContext :DbContext
    {
        public CartlyDbContext(
            DbContextOptions<CartlyDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<Cart> Carts { get; set; }
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<Payment> Payments { get; set; }


        // Foreign keys connect entities. Restrict prevents deletion of referenced records; cart items cascade with their cart.
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ========================
            // USER RELATIONSHIPS
            // ========================

            // User (1) -> (Many) Carts
            modelBuilder.Entity<Cart>()
                .HasOne(c => c.User)
                .WithMany(u => u.Carts)
                .HasForeignKey(c => c.userId)
                .OnDelete(DeleteBehavior.Restrict);

            // User (1) -> (Many) Orders
            modelBuilder.Entity<Order>()
                .HasOne(o => o.User)
                .WithMany(u => u.Orders)
                .HasForeignKey(o => o.userId)
                .OnDelete(DeleteBehavior.Restrict);

            //User(1) -> (Many) Products
            modelBuilder.Entity<Product>()
            .HasOne(p => p.User)
            .WithMany(u => u.Products)
            .HasForeignKey(p => p.userId)
            .OnDelete(DeleteBehavior.Restrict);

            // ========================
            // CATEGORY RELATIONSHIPS
            // ========================

            // Category (1) -> (Many) Products
            modelBuilder.Entity<Product>()
                .HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.categoryId)
                .OnDelete(DeleteBehavior.Restrict);

            // ========================
            // CART RELATIONSHIPS
            // ========================

            // Cart (1) -> (Many) CartItems
            modelBuilder.Entity<CartItem>()
                .HasOne(ci => ci.Cart)
                .WithMany(c => c.CartItems)
                .HasForeignKey(ci => ci.cartId)
                .OnDelete(DeleteBehavior.Cascade);

            // Product (1) -> (Many) CartItems
            modelBuilder.Entity<CartItem>()
                .HasOne(ci => ci.Product)
                .WithMany(p => p.CartItems)
                .HasForeignKey(ci => ci.productId)
                .OnDelete(DeleteBehavior.Restrict);

            // ========================
            // ORDER RELATIONSHIPS
            // ========================

            // Order (1) -> (Many) OrderItems
            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.OrderItems)
                .HasForeignKey(oi => oi.orderId)
                .OnDelete(DeleteBehavior.Restrict);

            // Product (1) -> (Many) OrderItems
            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany(p => p.OrderItems)
                .HasForeignKey(oi => oi.productId)
                .OnDelete(DeleteBehavior.Restrict);

            // ========================
            // PAYMENT RELATIONSHIPS
            // ========================

            // Order (1) -> (Many) Payments
            modelBuilder.Entity<Payment>()
                .HasOne(p => p.Order)
                .WithMany(o => o.Payments)
                .HasForeignKey(p => p.orderId)
                .OnDelete(DeleteBehavior.Restrict);
        }
        // Store DateOnly fields such as birthDate as PostgreSQL date values without a time component.
        protected override void ConfigureConventions(ModelConfigurationBuilder builder)
        {
            builder.Properties<DateOnly>()
                .HaveConversion<DateOnlyConverter>()
                .HaveColumnType("date");
        }

        public class DateOnlyConverter : ValueConverter<DateOnly, DateTime>
        {
            public DateOnlyConverter() : base(
                d => d.ToDateTime(TimeOnly.MinValue),
                dt => DateOnly.FromDateTime(dt))
            { }
        }

    }
}
