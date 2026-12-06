using Ecommerce.Api.Models;
using Ecommerce.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController(IService<Category> service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<Category>>> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Category>> GetById(int id)
    {
        var category = await service.GetByIdAsync(id);
        return category is null ? NotFound() : Ok(category);
    }

    [HttpPost]
    public async Task<ActionResult> Create(Category category)
    {
        await service.AddAsync(category);
        return CreatedAtAction(nameof(GetById), new { id = category.CategoryId }, category);
    }
}
