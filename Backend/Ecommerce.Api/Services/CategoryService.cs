using Ecommerce.Api.DTOs;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Ecommerce.Api.Services.Interfaces;

namespace Ecommerce.Api.Services;

public class CategoryService(ICategoryRepository categoryRepository) : ICategoryService
{
    public async Task<List<CategoryResponseDto>> GetAllAsync()
    {
        var categories = await categoryRepository.GetAllAsync();
        var result = new List<CategoryResponseDto>();

        foreach (var category in categories)
        {
            result.Add(MapToResponseDto(category));
        }

        return result;
    }

    public async Task<CategoryResponseDto?> GetByIdAsync(int id)
    {
        var category = await categoryRepository.GetByIdAsync(id);
        return category is null ? null : MapToResponseDto(category);
    }

    public async Task<CategoryResponseDto> CreateAsync(CreateCategoryDto dto)
    {
        var trimmedName = dto.CategoryName.Trim();
        var existingCategory = await categoryRepository.GetByNameAsync(trimmedName);
        if (existingCategory is not null)
        {
            throw new InvalidOperationException($"Category '{trimmedName}' already exists.");
        }

        var category = new Category
        {
            CategoryName = trimmedName,
            Description = dto.Description?.Trim(),
            IsActive = dto.IsActive
        };

        await categoryRepository.AddAsync(category);
        await categoryRepository.SaveChangesAsync();

        return MapToResponseDto(category);
    }

    public async Task<bool> UpdateAsync(int id, UpdateCategoryDto dto)
    {
        var category = await categoryRepository.GetByIdAsync(id);
        if (category is null)
        {
            return false;
        }

        var trimmedName = dto.CategoryName.Trim();
        var existingCategory = await categoryRepository.GetByNameAsync(trimmedName);
        if (existingCategory is not null && existingCategory.CategoryId != id)
        {
            throw new InvalidOperationException($"Category '{trimmedName}' already exists.");
        }

        category.CategoryName = trimmedName;
        category.Description = dto.Description?.Trim();
        category.IsActive = dto.IsActive;

        categoryRepository.Update(category);
        await categoryRepository.SaveChangesAsync();

        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var category = await categoryRepository.GetByIdAsync(id);
        if (category is null)
        {
            return false;
        }

        var hasProducts = await categoryRepository.HasProductsAsync(id);
        if (hasProducts)
        {
            throw new InvalidOperationException("Cannot delete a category that has products.");
        }

        categoryRepository.Delete(category);
        await categoryRepository.SaveChangesAsync();

        return true;
    }

    private static CategoryResponseDto MapToResponseDto(Category category)
    {
        return new CategoryResponseDto
        {
            CategoryId = category.CategoryId,
            CategoryName = category.CategoryName,
            Description = category.Description,
            IsActive = category.IsActive
        };
    }
}
