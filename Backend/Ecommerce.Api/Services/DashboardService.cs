
using Ecommerce.Api.DTOs.Dashboard;
using Ecommerce.Api.Repositories.Interfaces;
using Ecommerce.Api.Services.Interfaces;

namespace Ecommerce.Api.Services;

public class DashboardService(IDashboardRepository dashboardRepository)
    : IDashboardService
{
    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        return await dashboardRepository.GetSummaryAsync();
    }

    public async Task<List<SalesStatisticsDto>> GetSalesStatisticsAsync()
    {
        return await dashboardRepository.GetSalesStatisticsAsync();
    }

    public async Task<List<OrderStatusSummaryDto>> GetOrderStatusSummaryAsync()
    {
        return await dashboardRepository.GetOrderStatusSummaryAsync();
    }
}
