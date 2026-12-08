using Ecommerce.Api.Models;

namespace Ecommerce.Api.Repositories;

public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task AddAsync(User user);
}  