
using Ecommerce.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class DashboardController(IDashboardService dashboardService)
    : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var summary = await dashboardService.GetSummaryAsync();
        return Ok(summary);
    }

    [HttpGet("sales-statistics")]
    public async Task<IActionResult> GetSalesStatistics()
    {
        var statistics =
            await dashboardService.GetSalesStatisticsAsync();

        return Ok(statistics);
    }

    [HttpGet("order-status-summary")]
    public async Task<IActionResult> GetOrderStatusSummary()
    {
        var summary =
            await dashboardService.GetOrderStatusSummaryAsync();

        return Ok(summary);
    }
}
