using Cartly_BE.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using System.ComponentModel;

namespace Cartly_BE.Data
{
    // Sesi database EF Core: DbSet mewakili tabel dan OnModelCreating mengatur relasi antar-entity.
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


        // Foreign key menghubungkan entity. Restrict melindungi data yang masih dirujuk; penghapusan keranjang menghapus itemnya melalui Cascade.
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ========================
            // RELASI PENGGUNA
            // ========================

            // Satu User dapat memiliki banyak Cart.
            modelBuilder.Entity<Cart>()
                .HasOne(c => c.User)
                .WithMany(u => u.Carts)
                .HasForeignKey(c => c.userId)
                .OnDelete(DeleteBehavior.Restrict);

            // Satu User dapat memiliki banyak Order.
            modelBuilder.Entity<Order>()
                .HasOne(o => o.User)
                .WithMany(u => u.Orders)
                .HasForeignKey(o => o.userId)
                .OnDelete(DeleteBehavior.Restrict);

            // Satu User dapat memiliki banyak Product.
            modelBuilder.Entity<Product>()
            .HasOne(p => p.User)
            .WithMany(u => u.Products)
            .HasForeignKey(p => p.userId)
            .OnDelete(DeleteBehavior.Restrict);

            // ========================
            // RELASI KATEGORI
            // ========================

            // Satu Category dapat memiliki banyak Product.
            modelBuilder.Entity<Product>()
                .HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.categoryId)
                .OnDelete(DeleteBehavior.Restrict);

            // ========================
            // RELASI KERANJANG
            // ========================

            // Satu Cart dapat memiliki banyak CartItem.
            modelBuilder.Entity<CartItem>()
                .HasOne(ci => ci.Cart)
                .WithMany(c => c.CartItems)
                .HasForeignKey(ci => ci.cartId)
                .OnDelete(DeleteBehavior.Cascade);

            // Satu Product dapat dirujuk banyak CartItem.
            modelBuilder.Entity<CartItem>()
                .HasOne(ci => ci.Product)
                .WithMany(p => p.CartItems)
                .HasForeignKey(ci => ci.productId)
                .OnDelete(DeleteBehavior.Restrict);

            // ========================
            // RELASI PESANAN
            // ========================

            // Satu Order dapat memiliki banyak OrderItem.
            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.OrderItems)
                .HasForeignKey(oi => oi.orderId)
                .OnDelete(DeleteBehavior.Restrict);

            // Satu Product dapat dirujuk banyak OrderItem.
            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany(p => p.OrderItems)
                .HasForeignKey(oi => oi.productId)
                .OnDelete(DeleteBehavior.Restrict);

            // ========================
            // RELASI PEMBAYARAN
            // ========================

            // Satu Order dapat memiliki banyak Payment.
            modelBuilder.Entity<Payment>()
                .HasOne(p => p.Order)
                .WithMany(o => o.Payments)
                .HasForeignKey(p => p.orderId)
                .OnDelete(DeleteBehavior.Restrict);
        }
        // Menyimpan DateOnly seperti birthDate sebagai tipe date PostgreSQL tanpa komponen jam.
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
