using Ecommerce.Api.DTOs;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Ecommerce.Api.Services;
using Moq;
using Xunit;

namespace Ecommerce.Api.Tests;

public class CategoryServiceTests
{
    [Fact]
    public async Task GetAllAsync_ReturnsAllCategories()
    {
        var categories = new List<Category>
        {
            new() { CategoryId = 1, CategoryName = "Books", Description = "Reading books", IsActive = true },
            new() { CategoryId = 2, CategoryName = "Electronics", Description = "Gadgets", IsActive = true }
        };

        var repository = new Mock<ICategoryRepository>();
        repository.Setup(x => x.GetAllAsync()).ReturnsAsync(categories);

        var service = new CategoryService(repository.Object);

        var result = await service.GetAllAsync();

        Assert.Equal(2, result.Count);
        Assert.Equal("Books", result[0].CategoryName);
        Assert.Equal("Electronics", result[1].CategoryName);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsCategory_WhenCategoryExists()
    {
        var category = new Category
        {
            CategoryId = 1,
            CategoryName = "Books",
            Description = "Reading books",
            IsActive = true
        };

        var repository = new Mock<ICategoryRepository>();
        repository.Setup(x => x.GetByIdAsync(1)).ReturnsAsync(category);

        var service = new CategoryService(repository.Object);

        var result = await service.GetByIdAsync(1);

        Assert.NotNull(result);
        Assert.Equal(1, result.CategoryId);
        Assert.Equal("Books", result.CategoryName);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsNull_WhenCategoryDoesNotExist()
    {
        var repository = new Mock<ICategoryRepository>();
        repository.Setup(x => x.GetByIdAsync(99)).ReturnsAsync((Category?)null);

        var service = new CategoryService(repository.Object);

        var result = await service.GetByIdAsync(99);

        Assert.Null(result);
    }

    [Fact]
    public async Task CreateAsync_CreatesCategory_WhenNameIsUnique()
    {
        var dto = new CreateCategoryDto
        {
            CategoryName = "Books",
            Description = "All kinds of books",
            IsActive = true
        };

        var repository = new Mock<ICategoryRepository>();
        repository.Setup(x => x.GetByNameAsync("Books")).ReturnsAsync((Category?)null);

        var service = new CategoryService(repository.Object);

        var result = await service.CreateAsync(dto);

        Assert.Equal("Books", result.CategoryName);
        Assert.True(result.IsActive);
        repository.Verify(x => x.AddAsync(It.Is<Category>(c => c.CategoryName == "Books")), Times.Once);
        repository.Verify(x => x.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task CreateAsync_ThrowsInvalidOperationException_WhenCategoryNameAlreadyExists()
    {
        var dto = new CreateCategoryDto { CategoryName = "Books" };
        var existing = new Category { CategoryId = 1, CategoryName = "Books" };

        var repository = new Mock<ICategoryRepository>();
        repository.Setup(x => x.GetByNameAsync("Books")).ReturnsAsync(existing);

        var service = new CategoryService(repository.Object);

        await Assert.ThrowsAsync<InvalidOperationException>(() => service.CreateAsync(dto));
        repository.Verify(x => x.AddAsync(It.IsAny<Category>()), Times.Never);
    }

    [Fact]
    public async Task UpdateAsync_UpdatesCategory_WhenCategoryExistsAndNameIsUnique()
    {
        var existing = new Category
        {
            CategoryId = 1,
            CategoryName = "Books",
            Description = "Old description",
            IsActive = true
        };

        var dto = new UpdateCategoryDto
        {
            CategoryName = "Novels",
            Description = "Fiction and non-fiction",
            IsActive = false
        };

        var repository = new Mock<ICategoryRepository>();
        repository.Setup(x => x.GetByIdAsync(1)).ReturnsAsync(existing);
        repository.Setup(x => x.GetByNameAsync("Novels")).ReturnsAsync((Category?)null);

        var service = new CategoryService(repository.Object);

        var result = await service.UpdateAsync(1, dto);

        Assert.True(result);
        Assert.Equal("Novels", existing.CategoryName);
        Assert.False(existing.IsActive);
        repository.Verify(x => x.Update(existing), Times.Once);
        repository.Verify(x => x.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task UpdateAsync_ReturnsFalse_WhenCategoryDoesNotExist()
    {
        var dto = new UpdateCategoryDto { CategoryName = "Novels" };

        var repository = new Mock<ICategoryRepository>();
        repository.Setup(x => x.GetByIdAsync(99)).ReturnsAsync((Category?)null);

        var service = new CategoryService(repository.Object);

        var result = await service.UpdateAsync(99, dto);

        Assert.False(result);
        repository.Verify(x => x.Update(It.IsAny<Category>()), Times.Never);
        repository.Verify(x => x.SaveChangesAsync(), Times.Never);
    }

    [Fact]
    public async Task UpdateAsync_ThrowsInvalidOperationException_WhenAnotherCategoryHasSameName()
    {
        var current = new Category { CategoryId = 1, CategoryName = "Books" };
        var duplicate = new Category { CategoryId = 2, CategoryName = "Electronics" };
        var dto = new UpdateCategoryDto { CategoryName = "Electronics" };

        var repository = new Mock<ICategoryRepository>();
        repository.Setup(x => x.GetByIdAsync(1)).ReturnsAsync(current);
        repository.Setup(x => x.GetByNameAsync("Electronics")).ReturnsAsync(duplicate);

        var service = new CategoryService(repository.Object);

        await Assert.ThrowsAsync<InvalidOperationException>(() => service.UpdateAsync(1, dto));
        repository.Verify(x => x.Update(It.IsAny<Category>()), Times.Never);
    }

    [Fact]
    public async Task DeleteAsync_DeletesCategory_WhenCategoryExistsAndHasNoProducts()
    {
        var category = new Category { CategoryId = 1, CategoryName = "Books" };

        var repository = new Mock<ICategoryRepository>();
        repository.Setup(x => x.GetByIdAsync(1)).ReturnsAsync(category);
        repository.Setup(x => x.HasProductsAsync(1)).ReturnsAsync(false);

        var service = new CategoryService(repository.Object);

        var result = await service.DeleteAsync(1);

        Assert.True(result);
        repository.Verify(x => x.Delete(category), Times.Once);
        repository.Verify(x => x.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_ReturnsFalse_WhenCategoryDoesNotExist()
    {
        var repository = new Mock<ICategoryRepository>();
        repository.Setup(x => x.GetByIdAsync(99)).ReturnsAsync((Category?)null);

        var service = new CategoryService(repository.Object);

        var result = await service.DeleteAsync(99);

        Assert.False(result);
        repository.Verify(x => x.Delete(It.IsAny<Category>()), Times.Never);
    }

    [Fact]
    public async Task DeleteAsync_ThrowsInvalidOperationException_WhenCategoryHasProducts()
    {
        var category = new Category { CategoryId = 1, CategoryName = "Books" };

        var repository = new Mock<ICategoryRepository>();
        repository.Setup(x => x.GetByIdAsync(1)).ReturnsAsync(category);
        repository.Setup(x => x.HasProductsAsync(1)).ReturnsAsync(true);

        var service = new CategoryService(repository.Object);

        await Assert.ThrowsAsync<InvalidOperationException>(() => service.DeleteAsync(1));
        repository.Verify(x => x.Delete(It.IsAny<Category>()), Times.Never);
    }
}
