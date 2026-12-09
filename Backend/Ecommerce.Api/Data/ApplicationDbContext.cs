using Ecommerce.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Data;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
    : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();
    public DbSet<Address> Addresses => Set<Address>();
    public DbSet<Cart> Carts => Set<Cart>();
    public DbSet<CartItem> CartItems => Set<CartItem>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Payment> Payments => Set<Payment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>().HasIndex(x => x.Email).IsUnique();

        modelBuilder.Entity<Category>(entity =>
        {
            entity.Property(x => x.CategoryName)
                .IsRequired()
                .HasMaxLength(100);

            entity.HasIndex(x => x.CategoryName)
                .IsUnique();

            entity.Property(x => x.IsActive)
                .HasDefaultValue(true);
        });

        modelBuilder.Entity<Product>(entity =>
        {
            entity.Property(x => x.ProductName)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(x => x.Price)
                .HasPrecision(18, 2);

            entity.Property(x => x.IsActive)
                .HasDefaultValue(true);

            entity.Property(x => x.CreatedAt)
                .HasDefaultValueSql("GETUTCDATE()");

            entity.HasOne(x => x.Category)
                .WithMany(x => x.Products)
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.ToTable(t =>
            {
                t.HasCheckConstraint("CK_Products_Price", "[Price] >= 0");
                t.HasCheckConstraint("CK_Products_StockQuantity", "[StockQuantity] >= 0");
            });
        });

        modelBuilder.Entity<Order>().Property(x => x.TotalAmount).HasPrecision(18, 2);
        modelBuilder.Entity<OrderItem>().Property(x => x.UnitPrice).HasPrecision(18, 2);
        modelBuilder.Entity<Payment>().Property(x => x.Amount).HasPrecision(18, 2);

        modelBuilder.Entity<ProductImage>().HasKey(x => x.ImageId);
        modelBuilder.Entity<Cart>()
            .HasOne(x => x.User).WithOne(x => x.Cart)
            .HasForeignKey<Cart>(x => x.UserId);
        modelBuilder.Entity<Payment>()
            .HasOne(x => x.Order).WithOne(x => x.Payment)
            .HasForeignKey<Payment>(x => x.OrderId);

        modelBuilder.Entity<CartItem>()
            .HasOne(x => x.Product)
            .WithMany(x => x.CartItems)
            .HasForeignKey(x => x.ProductId);

        modelBuilder.Entity<OrderItem>()
            .HasOne(x => x.Product)
            .WithMany(x => x.OrderItems)
            .HasForeignKey(x => x.ProductId);

        modelBuilder.Entity<CartItem>()
            .HasIndex(x => new { x.CartId, x.ProductId }).IsUnique();

        modelBuilder.Entity<CartItem>().ToTable(t =>
            t.HasCheckConstraint("CK_CartItems_Quantity", "[Quantity] > 0"));
        modelBuilder.Entity<OrderItem>().ToTable(t =>
            t.HasCheckConstraint("CK_OrderItems_Quantity", "[Quantity] > 0"));

        modelBuilder.Entity<User>()
    .HasIndex(u => u.Email)
    .IsUnique();

        modelBuilder.Entity<User>()
            .Property(u => u.Name)
            .IsRequired()
            .HasMaxLength(100);

        modelBuilder.Entity<User>()
            .Property(u => u.Email)
            .IsRequired()
            .HasMaxLength(150);

        modelBuilder.Entity<CartItem>()
    .HasOne(x => x.Cart)
    .WithMany(x => x.Items)
    .HasForeignKey(x => x.CartId)
    .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<User>()
            .Property(u => u.PasswordHash)
            .IsRequired();

        modelBuilder.Entity<User>()
            .Property(u => u.Role)
            .IsRequired()
            .HasMaxLength(20);
    }
}
