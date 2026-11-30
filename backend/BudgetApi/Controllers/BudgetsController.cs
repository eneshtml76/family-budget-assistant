using System.Globalization;
using System.Security.Claims;
using BudgetApi.Data;
using BudgetApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BudgetApi.Controllers;

[ApiController]
[Route("api/budgets")]
[Authorize]
public class BudgetsController : ControllerBase
{
    private static readonly HashSet<string> ExpenseCategories = new(StringComparer.Ordinal)
    {
        "groceries", "bills", "housing", "transport", "dining", "health",
        "education", "clothing", "entertainment", "other"
    };

    private readonly AppDbContext _context;

    public BudgetsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllByUser()
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var budgets = await _context.CategoryBudgets
            .Where(item => item.UserId == userId)
            .OrderBy(item => item.Month)
            .ThenBy(item => item.Category)
            .ToListAsync();
        return Ok(budgets);
    }

    [HttpPut("{month}/{category}")]
    public async Task<IActionResult> Save(string month, string category, CategoryBudgetRequest request)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();
        if (!IsValidBudget(month, category, request.Amount))
            return BadRequest("A valid month, expense category, and positive budget amount are required.");

        var budget = await _context.CategoryBudgets.FirstOrDefaultAsync(item =>
            item.UserId == userId && item.Month == month && item.Category == category);
        if (budget is null)
        {
            budget = new CategoryBudget
            {
                UserId = userId,
                Month = month,
                Category = category,
                Amount = request.Amount
            };
            _context.CategoryBudgets.Add(budget);
        }
        else
        {
            budget.Amount = request.Amount;
        }

        await _context.SaveChangesAsync();
        return Ok(budget);
    }

    [HttpDelete("{month}/{category}")]
    public async Task<IActionResult> Delete(string month, string category)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();
        if (!IsValidBudget(month, category, 1))
            return BadRequest("A valid month and expense category are required.");

        var budget = await _context.CategoryBudgets.FirstOrDefaultAsync(item =>
            item.UserId == userId && item.Month == month && item.Category == category);
        if (budget is null) return NotFound();

        _context.CategoryBudgets.Remove(budget);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    private static bool IsValidBudget(string month, string category, decimal amount) =>
        DateTime.TryParseExact(month, "yyyy-MM", CultureInfo.InvariantCulture, DateTimeStyles.None, out _) &&
        ExpenseCategories.Contains(category) &&
        amount > 0 && amount <= 1_000_000_000_000m;

    private bool TryGetUserId(out int userId) =>
        int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);

    public sealed class CategoryBudgetRequest
    {
        public decimal Amount { get; set; }
    }
}
