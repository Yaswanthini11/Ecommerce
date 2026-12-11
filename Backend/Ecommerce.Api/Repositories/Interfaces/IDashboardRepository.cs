
using Ecommerce.Api.DTOs.Dashboard;

namespace Ecommerce.Api.Repositories.Interfaces;

public interface IDashboardRepository
{
    Task<DashboardSummaryDto> GetSummaryAsync();

    Task<List<SalesStatisticsDto>> GetSalesStatisticsAsync();

    Task<List<OrderStatusSummaryDto>> GetOrderStatusSummaryAsync();
}
