
using Ecommerce.Api.Models;

namespace Ecommerce.Api.Repositories.Interfaces;

public interface ICartRepository
{
    Task<Cart?> GetByUserIdAsync(int userId);

    Task<CartItem?> GetCartItemAsync(int cartItemId, int userId);

    Task<Product?> GetProductByIdAsync(int productId);

    Task AddCartAsync(Cart cart);

    Task AddCartItemAsync(CartItem item);

    void RemoveCartItem(CartItem item);

    Task SaveChangesAsync();
}
