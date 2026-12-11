
using Ecommerce.Api.DTOs.Dashboard;

namespace Ecommerce.Api.Services.Interfaces;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync();

    Task<List<SalesStatisticsDto>> GetSalesStatisticsAsync();

    Task<List<OrderStatusSummaryDto>> GetOrderStatusSummaryAsync();
}
