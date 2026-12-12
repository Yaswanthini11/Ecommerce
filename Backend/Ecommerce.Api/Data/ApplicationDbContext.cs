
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
    public DbSet<Inventory> Inventories => Set<Inventory>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Payment> Payments => Set<Payment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User configuration
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(x => x.Email).IsUnique();

            entity.Property(x => x.Name)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(x => x.Email)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(x => x.PasswordHash)
                .IsRequired();

            entity.Property(x => x.Role)
                .IsRequired()
                .HasMaxLength(20);
        });

        // Category configuration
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

        // Inventory configuration
        modelBuilder.Entity<Inventory>(entity =>
        {
            entity.HasKey(x => x.InventoryId);
            if (Database.IsSqlServer())
            {
                entity.Property(x => x.RowVersion).IsRowVersion();
            }
            else
            {
                entity.Property(x => x.RowVersion)
                    .HasMaxLength(8);
            }

            entity.HasOne(x => x.Product)
                .WithOne(x => x.Inventory)
                .HasForeignKey<Inventory>(x => x.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(x => x.ProductId)
                .IsUnique();

            entity.ToTable(t =>
            {
                t.HasCheckConstraint(
                    "CK_Inventories_AvailableStock",
                    "[AvailableStock] >= 0");

                t.HasCheckConstraint(
                    "CK_Inventories_ReorderLevel",
                    "[ReorderLevel] >= 0");
            });
        });

        // Product configuration
        modelBuilder.Entity<Product>(entity =>
        {
            entity.Property(x => x.ProductName)
                .IsRequired()
                .HasMaxLength(150);

            if (Database.IsSqlServer())
            {
                entity.Property(x => x.RowVersion).IsRowVersion();
            }
            else
            {
                entity.Property(x => x.RowVersion)
                    .HasMaxLength(8);
            }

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

        // Product image configuration
        modelBuilder.Entity<ProductImage>()
            .HasKey(x => x.ImageId);

        // Cart configuration
        modelBuilder.Entity<Cart>()
            .HasOne(x => x.User)
            .WithOne(x => x.Cart)
            .HasForeignKey<Cart>(x => x.UserId);

        modelBuilder.Entity<CartItem>(entity =>
        {
            entity.HasOne(x => x.Cart)
                .WithMany(x => x.Items)
                .HasForeignKey(x => x.CartId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.Product)
                .WithMany(x => x.CartItems)
                .HasForeignKey(x => x.ProductId);

            entity.HasIndex(x => new { x.CartId, x.ProductId })
                .IsUnique();

            entity.ToTable(t =>
                t.HasCheckConstraint("CK_CartItems_Quantity", "[Quantity] > 0"));
        });

        // Order configuration
        modelBuilder.Entity<Order>(entity =>
        {
            entity.Property(x => x.TotalAmount)
                .HasPrecision(18, 2);

            entity.Property(x => x.OrderStatus)
                .IsRequired()
                .HasMaxLength(30)
                .HasDefaultValue("Pending");

            entity.Property(x => x.DeliveryAddress)
                .IsRequired()
                .HasMaxLength(500);

            entity.HasOne(x => x.User)
                .WithMany(x => x.Orders)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Order item configuration
        modelBuilder.Entity<OrderItem>(entity =>
        {
            entity.Property(x => x.UnitPrice)
                .HasPrecision(18, 2);

            entity.HasOne(x => x.Order)
                .WithMany(x => x.Items)
                .HasForeignKey(x => x.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.Product)
                .WithMany(x => x.OrderItems)
                .HasForeignKey(x => x.ProductId);

            entity.ToTable(t =>
                t.HasCheckConstraint("CK_OrderItems_Quantity", "[Quantity] > 0"));
        });

        // Payment configuration
        modelBuilder.Entity<Payment>(entity =>
        {
            entity.Property(x => x.Amount)
                .HasPrecision(18, 2);

            entity.Property(x => x.PaymentMethod)
                .IsRequired()
                .HasMaxLength(30);

            entity.Property(x => x.PaymentStatus)
                .IsRequired()
                .HasMaxLength(30)
                .HasDefaultValue("Pending");

            entity.HasOne(x => x.Order)
                .WithOne(x => x.Payment)
                .HasForeignKey<Payment>(x => x.OrderId);
        });
    }
}
