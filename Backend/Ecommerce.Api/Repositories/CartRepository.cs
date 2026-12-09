
using Ecommerce.Api.Data;
using Ecommerce.Api.Models;
using Ecommerce.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Repositories;

public class CartRepository(ApplicationDbContext context) : ICartRepository
{
    public async Task<Cart?> GetByUserIdAsync(int userId)
    {
        return await context.Carts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.UserId == userId);
    }

    public async Task<CartItem?> GetCartItemAsync(
        int cartItemId, int userId)
    {
        return await context.CartItems
            .Include(i => i.Cart)
            .Include(i => i.Product)
            .FirstOrDefaultAsync(i =>
                i.CartItemId == cartItemId &&
                i.Cart != null &&
                i.Cart.UserId == userId);
    }

    public async Task<Product?> GetProductByIdAsync(int productId)
    {
        return await context.Products
            .FirstOrDefaultAsync(p => p.ProductId == productId);
    }

    public async Task AddCartAsync(Cart cart)
    {
        await context.Carts.AddAsync(cart);
    }

    public async Task AddCartItemAsync(CartItem item)
    {
        await context.CartItems.AddAsync(item);
    }

    public void RemoveCartItem(CartItem item)
    {
        context.CartItems.Remove(item);
    }

    public async Task SaveChangesAsync()
    {
        await context.SaveChangesAsync();
    }
}
