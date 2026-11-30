namespace BudgetApi.Models;

public class CategoryBudget
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string Month { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal Amount { get; set; }
}
