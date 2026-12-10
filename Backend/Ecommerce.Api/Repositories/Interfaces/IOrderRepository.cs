
using Ecommerce.Api.Models;

namespace Ecommerce.Api.Repositories.Interfaces;

public interface IOrderRepository
{
    Task<Cart?> GetCartByUserIdAsync(int userId);

    Task<Order?> GetOrderByIdAsync(int orderId, int userId);

    Task<List<Order>> GetOrdersByUserIdAsync(int userId);
    Task<Order?> GetOrderForManagementAsync(int orderId);

    Task AddOrderAsync(Order order);

    Task SaveChangesAsync();

    Task BeginTransactionAsync();

    Task CommitTransactionAsync();

    Task RollbackTransactionAsync();

    void ClearCart(Cart cart);
}
