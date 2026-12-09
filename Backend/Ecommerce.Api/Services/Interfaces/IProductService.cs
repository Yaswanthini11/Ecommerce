
using Ecommerce.Api.DTOs;

namespace Ecommerce.Api.Services.Interfaces;

public interface IProductService
{
    Task<List<ProductResponseDto>> GetAllAsync();
    Task<ProductResponseDto?> GetByIdAsync(int id);
    Task<ProductResponseDto> CreateAsync(CreateProductDto dto);
    Task<bool> UpdateAsync(int id, UpdateProductDto dto);
    Task<bool> DeleteAsync(int id);

    Task<PagedProductResponseDto> SearchAsync(ProductSearchDto dto);
}
