using Ecommerce.Api.DTOs;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Ecommerce.Api.Services.Interfaces;

namespace Ecommerce.Api.Services;

public class ProductService(
    IProductRepository productRepository,
    ICategoryRepository categoryRepository) : IProductService
{
    public async Task<List<ProductResponseDto>> GetAllAsync()
    {
        var products = await productRepository.GetAllAsync();
        var result = new List<ProductResponseDto>();

        foreach (var product in products)
        {
            result.Add(MapToResponseDto(product, product.Category?.CategoryName ?? string.Empty));
        }

        return result;
    }

    public async Task<ProductResponseDto?> GetByIdAsync(int id)
    {
        var product = await productRepository.GetByIdAsync(id);
        return product is null
            ? null
            : MapToResponseDto(product, product.Category?.CategoryName ?? string.Empty);
    }

    public async Task<ProductResponseDto> CreateAsync(CreateProductDto dto)
    {
        ValidateProductValues(dto.Price, dto.StockQuantity);

        var category = await categoryRepository.GetByIdAsync(dto.CategoryId);
        if (category is null)
        {
            throw new ArgumentException($"Category with ID {dto.CategoryId} does not exist.");
        }

        var product = new Product
        {
            CategoryId = dto.CategoryId,
            ProductName = dto.ProductName.Trim(),
            Description = dto.Description?.Trim(),
            Price = dto.Price,
            StockQuantity = dto.StockQuantity,
            IsActive = dto.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        await productRepository.AddAsync(product);
        await productRepository.SaveChangesAsync();

        return MapToResponseDto(product, category.CategoryName);
    }

    public async Task<bool> UpdateAsync(int id, UpdateProductDto dto)
    {
        var product = await productRepository.GetByIdAsync(id);
        if (product is null)
        {
            return false;
        }

        ValidateProductValues(dto.Price, dto.StockQuantity);

        var category = await categoryRepository.GetByIdAsync(dto.CategoryId);
        if (category is null)
        {
            throw new ArgumentException($"Category with ID {dto.CategoryId} does not exist.");
        }

        product.CategoryId = dto.CategoryId;
        product.Category = category;
        product.ProductName = dto.ProductName.Trim();
        product.Description = dto.Description?.Trim();
        product.Price = dto.Price;
        product.StockQuantity = dto.StockQuantity;
        product.IsActive = dto.IsActive;

        productRepository.Update(product);
        await productRepository.SaveChangesAsync();

        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var product = await productRepository.GetByIdAsync(id);
        if (product is null)
        {
            return false;
        }

        productRepository.Delete(product);
        await productRepository.SaveChangesAsync();

        return true;
    }

    private static void ValidateProductValues(decimal price, int stockQuantity)
    {
        if (price < 0)
        {
            throw new ArgumentException("Price cannot be negative.");
        }

        if (stockQuantity < 0)
        {
            throw new ArgumentException("Stock quantity cannot be negative.");
        }
    }

    private static ProductResponseDto MapToResponseDto(Product product, string categoryName)
    {
        return new ProductResponseDto
        {
            ProductId = product.ProductId,
            CategoryId = product.CategoryId,
            CategoryName = categoryName,
            ProductName = product.ProductName,
            Description = product.Description,
            Price = product.Price,
            StockQuantity = product.StockQuantity,
            IsActive = product.IsActive,
            CreatedAt = product.CreatedAt
        };
    }
}
