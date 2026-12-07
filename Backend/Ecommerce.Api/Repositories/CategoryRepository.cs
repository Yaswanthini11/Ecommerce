using Ecommerce.Api.Data;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Repositories;

public class CategoryRepository(ApplicationDbContext context) : ICategoryRepository
{
    public async Task<List<Category>> GetAllAsync()
    {
        return await context.Categories.ToListAsync();
    }

    public async Task<Category?> GetByIdAsync(int id)
    {
        return await context.Categories.FindAsync(id);
    }

    public async Task<Category?> GetByNameAsync(string categoryName)
    {
        var normalizedName = categoryName.Trim().ToLower();
        return await context.Categories
            .FirstOrDefaultAsync(c => c.CategoryName.ToLower() == normalizedName);
    }

    public async Task<bool> HasProductsAsync(int categoryId)
    {
        return await context.Products.AnyAsync(p => p.CategoryId == categoryId);
    }

    public async Task AddAsync(Category category)
    {
        await context.Categories.AddAsync(category);
    }

    public void Update(Category category)
    {
        context.Categories.Update(category);
    }

    public void Delete(Category category)
    {
        context.Categories.Remove(category);
    }

    public async Task SaveChangesAsync()
    {
        await context.SaveChangesAsync();
    }
}
