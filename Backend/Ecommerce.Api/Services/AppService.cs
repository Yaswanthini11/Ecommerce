using Ecommerce.Api.Repositories;

namespace Ecommerce.Api.Services;

public class AppService<T>(IRepository<T> repository) : IService<T>
    where T : class
{
    public Task<List<T>> GetAllAsync() => repository.GetAllAsync();

    public Task<T?> GetByIdAsync(int id) => repository.GetByIdAsync(id);

    public async Task AddAsync(T entity)
    {
        await repository.AddAsync(entity);
        await repository.SaveChangesAsync();
    }
}
