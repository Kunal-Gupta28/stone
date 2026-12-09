using CounterQuote.Api.Data;
using CounterQuote.Api.Models;
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CounterQuote.Api.Controllers;

[ApiController]
[Route("api/jobs")]
public class JobsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<object> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 6, [FromQuery] string? search = null, [FromQuery] string? material = null, [FromQuery] string sort = "oldest")
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 50);
        IQueryable<Job> query = db.Jobs.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(search)) query = query.Where(j => j.CustomerName.Contains(search));
        if (!string.IsNullOrWhiteSpace(material) && material != "All materials") query = query.Where(j => j.Material == material);
        query = sort switch { "customer" => query.OrderBy(j => j.CustomerName), "newest" => query.OrderByDescending(j => j.Id), _ => query.OrderBy(j => j.Id) };
        var totalCount = await query.CountAsync();
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return new { items, totalCount, page, pageSize, totalPages = (int)Math.Ceiling(totalCount / (double)pageSize) };
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Job>> Get(int id)
    {
        Job? job = await db.Jobs.FindAsync(id);
        return job is null ? NotFound() : job;
    }

    [HttpPost]
    public async Task<ActionResult<Job>> Create(CreateJobRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.CustomerName)) ModelState.AddModelError(nameof(request.CustomerName), "Customer name is required.");
        if (string.IsNullOrWhiteSpace(request.Material)) ModelState.AddModelError(nameof(request.Material), "Material is required.");
        if (string.IsNullOrWhiteSpace(request.CounterShape)) ModelState.AddModelError(nameof(request.CounterShape), "Counter shape is required.");
        if (!TryValidateModel(request))
            return ValidationProblem(ModelState);

        var job = new Job
        {
            CustomerName = request.CustomerName.Trim(),
            Material = request.Material,
            CounterShape = request.CounterShape,
        };
        job.Id = 0;
        job.CreatedDate = DateTime.UtcNow;
        db.Jobs.Add(job);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = job.Id }, job);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<Job>> Update(int id, Job changes)
    {
        Job? job = await db.Jobs.FindAsync(id);
        if (job is null)
            return NotFound();

        changes.Id = id;
        changes.CreatedDate = job.CreatedDate;
        db.Entry(job).CurrentValues.SetValues(changes);
        await db.SaveChangesAsync();
        return job;
    }
}

public sealed class CreateJobRequest
{
    [Required, MinLength(1)]
    public string CustomerName { get; init; } = "";

    [Required]
    public string Material { get; init; } = "";

    [Required]
    public string CounterShape { get; init; } = "";
}
