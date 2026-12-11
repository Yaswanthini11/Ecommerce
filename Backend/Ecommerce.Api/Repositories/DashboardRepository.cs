
using Ecommerce.Api.Data;
using Ecommerce.Api.DTOs.Dashboard;
using Ecommerce.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Repositories;

public class DashboardRepository(ApplicationDbContext context)
    : IDashboardRepository
{
    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        var totalSales = await context.Orders
            .Where(o => o.OrderStatus != "Cancelled" &&
                        o.Payment != null &&
                        o.Payment.PaymentStatus == "Paid")
            .SumAsync(o => (decimal?)o.TotalAmount) ?? 0;

        var totalOrders = await context.Orders.CountAsync();

        var totalProducts = await context.Products.CountAsync();

        var totalCustomers = await context.Users
            .CountAsync(u => u.Role == "Customer");

        return new DashboardSummaryDto
        {
            TotalSales = totalSales,
            TotalOrders = totalOrders,
            TotalProducts = totalProducts,
            TotalCustomers = totalCustomers
        };
    }

    public async Task<List<SalesStatisticsDto>> GetSalesStatisticsAsync()
    {
        var startDate = DateTime.UtcNow.AddMonths(-5);

        return await context.Orders
            .Where(o => o.OrderDate >= startDate &&
                        o.OrderStatus != "Cancelled" &&
                        o.Payment != null &&
                        o.Payment.PaymentStatus == "Paid")
            .GroupBy(o => new
            {
                o.OrderDate.Year,
                o.OrderDate.Month
            })
            .Select(group => new SalesStatisticsDto
            {
                Year = group.Key.Year,
                Month = group.Key.Month,
                TotalSales = group.Sum(o => o.TotalAmount)
            })
            .OrderBy(x => x.Year)
            .ThenBy(x => x.Month)
            .ToListAsync();
    }

    public async Task<List<OrderStatusSummaryDto>> GetOrderStatusSummaryAsync()
    {
        return await context.Orders
            .GroupBy(o => o.OrderStatus)
            .Select(group => new OrderStatusSummaryDto
            {
                OrderStatus = group.Key,
                OrderCount = group.Count()
            })
            .ToListAsync();
    }
}
