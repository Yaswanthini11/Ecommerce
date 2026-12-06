using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories;
using Ecommerce.Api.Services;
using Moq;
using Xunit;

namespace Ecommerce.Api.Tests;

public class AppServiceTests
{
    [Fact]
    public async Task GetAllAsync_ReturnsRepositoryData()
    {
        var categories = new List<Category>
        {
            new() { CategoryId = 1, Name = "Books" }
        };

        var repository = new Mock<IRepository<Category>>();
        repository.Setup(x => x.GetAllAsync()).ReturnsAsync(categories);

        var service = new AppService<Category>(repository.Object);

        var result = await service.GetAllAsync();

        Assert.Single(result);
        Assert.Equal("Books", result[0].Name);
    }

    [Fact]
    public async Task AddAsync_AddsEntityAndSavesChanges()
    {
        var repository = new Mock<IRepository<Category>>();
        var service = new AppService<Category>(repository.Object);
        var category = new Category { Name = "Electronics" };

        await service.AddAsync(category);

        repository.Verify(x => x.AddAsync(category), Times.Once);
        repository.Verify(x => x.SaveChangesAsync(), Times.Once);
    }
}
