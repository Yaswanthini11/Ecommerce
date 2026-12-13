using Ecommerce.Api.DTOs;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Ecommerce.Api.Services;
using Moq;
using Xunit;

namespace Ecommerce.Api.Tests;

public class ProductServiceTests
{
    [Fact]
    public async Task GetAllAsync_ReturnsAllProductsWithCategoryNames()
    {
        var category = new Category { CategoryId = 1, CategoryName = "Electronics" };
        var products = new List<Product>
        {
            new()
            {
                ProductId = 1,
                CategoryId = 1,
                Category = category,
                ProductName = "Keyboard",
                Price = 49.99m,
                StockQuantity = 20,
                IsActive = true
            }
        };

        var productRepo = new Mock<IProductRepository>();
        var categoryRepo = new Mock<ICategoryRepository>();
        productRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(products);

        var service = new ProductService(productRepo.Object, categoryRepo.Object);

        var result = await service.GetAllAsync();

        Assert.Single(result);
        Assert.Equal("Keyboard", result[0].ProductName);
        Assert.Equal("Electronics", result[0].CategoryName);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsProduct_WhenProductExists()
    {
        var category = new Category { CategoryId = 1, CategoryName = "Electronics" };
        var product = new Product
        {
            ProductId = 10,
            CategoryId = 1,
            Category = category,
            ProductName = "Mouse",
            Price = 25.00m,
            StockQuantity = 15,
            IsActive = true
        };

        var productRepo = new Mock<IProductRepository>();
        var categoryRepo = new Mock<ICategoryRepository>();
        productRepo.Setup(x => x.GetByIdAsync(10)).ReturnsAsync(product);

        var service = new ProductService(productRepo.Object, categoryRepo.Object);

        var result = await service.GetByIdAsync(10);

        Assert.NotNull(result);
        Assert.Equal(10, result.ProductId);
        Assert.Equal("Mouse", result.ProductName);
        Assert.Equal("Electronics", result.CategoryName);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsNull_WhenProductDoesNotExist()
    {
        var productRepo = new Mock<IProductRepository>();
        var categoryRepo = new Mock<ICategoryRepository>();
        productRepo.Setup(x => x.GetByIdAsync(99)).ReturnsAsync((Product?)null);

        var service = new ProductService(productRepo.Object, categoryRepo.Object);

        var result = await service.GetByIdAsync(99);

        Assert.Null(result);
    }

    [Fact]
    public async Task CreateAsync_CreatesProduct_WhenInputIsValid()
    {
        var category = new Category { CategoryId = 2, CategoryName = "Books" };
        var dto = new CreateProductDto
        {
            CategoryId = 2,
            ProductName = "C# Basics",
            Description = "Beginner book",
            Price = 30.00m,
            StockQuantity = 12,
            IsActive = true
        };

        var productRepo = new Mock<IProductRepository>();
        var categoryRepo = new Mock<ICategoryRepository>();
        categoryRepo.Setup(x => x.GetByIdAsync(2)).ReturnsAsync(category);

        var service = new ProductService(productRepo.Object, categoryRepo.Object);

        var result = await service.CreateAsync(dto);

        Assert.Equal("C# Basics", result.ProductName);
        Assert.Equal("Books", result.CategoryName);
        Assert.Equal(30.00m, result.Price);
        productRepo.Verify(x => x.AddAsync(It.Is<Product>(p =>
            p.ProductName == "C# Basics" &&
            p.CategoryId == 2 &&
            p.Inventory != null &&
            p.Inventory.AvailableStock == 12 &&
            p.Inventory.ReorderLevel == 5)), Times.Once);
        productRepo.Verify(x => x.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task CreateAsync_ThrowsArgumentException_WhenCategoryDoesNotExist()
    {
        var dto = new CreateProductDto
        {
            CategoryId = 999,
            ProductName = "C# Basics",
            Price = 30.00m,
            StockQuantity = 12
        };

        var productRepo = new Mock<IProductRepository>();
        var categoryRepo = new Mock<ICategoryRepository>();
        categoryRepo.Setup(x => x.GetByIdAsync(999)).ReturnsAsync((Category?)null);

        var service = new ProductService(productRepo.Object, categoryRepo.Object);

        await Assert.ThrowsAsync<ArgumentException>(() => service.CreateAsync(dto));
        productRepo.Verify(x => x.AddAsync(It.IsAny<Product>()), Times.Never);
    }

    [Fact]
    public async Task CreateAsync_ThrowsArgumentException_WhenPriceIsNegative()
    {
        var dto = new CreateProductDto
        {
            CategoryId = 1,
            ProductName = "Invalid Price Item",
            Price = -5.00m,
            StockQuantity = 10
        };

        var productRepo = new Mock<IProductRepository>();
        var categoryRepo = new Mock<ICategoryRepository>();

        var service = new ProductService(productRepo.Object, categoryRepo.Object);

        await Assert.ThrowsAsync<ArgumentException>(() => service.CreateAsync(dto));
        productRepo.Verify(x => x.AddAsync(It.IsAny<Product>()), Times.Never);
    }

    [Fact]
    public async Task CreateAsync_ThrowsArgumentException_WhenStockQuantityIsNegative()
    {
        var dto = new CreateProductDto
        {
            CategoryId = 1,
            ProductName = "Invalid Stock Item",
            Price = 10.00m,
            StockQuantity = -1
        };

        var productRepo = new Mock<IProductRepository>();
        var categoryRepo = new Mock<ICategoryRepository>();

        var service = new ProductService(productRepo.Object, categoryRepo.Object);

        await Assert.ThrowsAsync<ArgumentException>(() => service.CreateAsync(dto));
        productRepo.Verify(x => x.AddAsync(It.IsAny<Product>()), Times.Never);
    }

    [Fact]
    public async Task UpdateAsync_UpdatesProduct_WhenProductAndCategoryExist()
    {
        var existingProduct = new Product
        {
            ProductId = 1,
            CategoryId = 1,
            ProductName = "Old Name",
            Price = 10.00m,
            StockQuantity = 5,
            IsActive = true
        };
        var newCategory = new Category { CategoryId = 2, CategoryName = "Accessories" };
        var dto = new UpdateProductDto
        {
            CategoryId = 2,
            ProductName = "New Name",
            Description = "Updated",
            Price = 20.00m,
            StockQuantity = 8,
            IsActive = false
        };

        var productRepo = new Mock<IProductRepository>();
        var categoryRepo = new Mock<ICategoryRepository>();
        productRepo.Setup(x => x.GetByIdAsync(1)).ReturnsAsync(existingProduct);
        categoryRepo.Setup(x => x.GetByIdAsync(2)).ReturnsAsync(newCategory);

        var service = new ProductService(productRepo.Object, categoryRepo.Object);

        var result = await service.UpdateAsync(1, dto);

        Assert.True(result);
        Assert.Equal("New Name", existingProduct.ProductName);
        Assert.Equal(2, existingProduct.CategoryId);
        Assert.Equal(20.00m, existingProduct.Price);
        Assert.Equal(8, existingProduct.StockQuantity);
        Assert.False(existingProduct.IsActive);
        Assert.NotNull(existingProduct.Inventory);
        Assert.Equal(8, existingProduct.Inventory!.AvailableStock);
        productRepo.Verify(x => x.Update(existingProduct), Times.Once);
        productRepo.Verify(x => x.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task UpdateAsync_ReturnsFalse_WhenProductDoesNotExist()
    {
        var dto = new UpdateProductDto
        {
            CategoryId = 1,
            ProductName = "Missing",
            Price = 10.00m,
            StockQuantity = 5
        };

        var productRepo = new Mock<IProductRepository>();
        var categoryRepo = new Mock<ICategoryRepository>();
        productRepo.Setup(x => x.GetByIdAsync(99)).ReturnsAsync((Product?)null);

        var service = new ProductService(productRepo.Object, categoryRepo.Object);

        var result = await service.UpdateAsync(99, dto);

        Assert.False(result);
        productRepo.Verify(x => x.Update(It.IsAny<Product>()), Times.Never);
    }

    [Fact]
    public async Task UpdateAsync_ThrowsArgumentException_WhenCategoryDoesNotExist()
    {
        var existingProduct = new Product { ProductId = 1, CategoryId = 1, ProductName = "Mouse" };
        var dto = new UpdateProductDto
        {
            CategoryId = 999,
            ProductName = "Mouse",
            Price = 10.00m,
            StockQuantity = 5
        };

        var productRepo = new Mock<IProductRepository>();
        var categoryRepo = new Mock<ICategoryRepository>();
        productRepo.Setup(x => x.GetByIdAsync(1)).ReturnsAsync(existingProduct);
        categoryRepo.Setup(x => x.GetByIdAsync(999)).ReturnsAsync((Category?)null);

        var service = new ProductService(productRepo.Object, categoryRepo.Object);

        await Assert.ThrowsAsync<ArgumentException>(() => service.UpdateAsync(1, dto));
        productRepo.Verify(x => x.Update(It.IsAny<Product>()), Times.Never);
    }

    [Fact]
    public async Task DeleteAsync_DeletesProduct_WhenProductExists()
    {
        var product = new Product { ProductId = 1, ProductName = "Mouse" };

        var productRepo = new Mock<IProductRepository>();
        var categoryRepo = new Mock<ICategoryRepository>();
        productRepo.Setup(x => x.GetByIdAsync(1)).ReturnsAsync(product);

        var service = new ProductService(productRepo.Object, categoryRepo.Object);

        var result = await service.DeleteAsync(1);

        Assert.True(result);
        productRepo.Verify(x => x.Delete(product), Times.Once);
        productRepo.Verify(x => x.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_ReturnsFalse_WhenProductDoesNotExist()
    {
        var productRepo = new Mock<IProductRepository>();
        var categoryRepo = new Mock<ICategoryRepository>();
        productRepo.Setup(x => x.GetByIdAsync(99)).ReturnsAsync((Product?)null);

        var service = new ProductService(productRepo.Object, categoryRepo.Object);

        var result = await service.DeleteAsync(99);

        Assert.False(result);
        productRepo.Verify(x => x.Delete(It.IsAny<Product>()), Times.Never);
    }
}
