using Microsoft.EntityFrameworkCore;
using BudgetApi.Models;

namespace BudgetApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; }
    public DbSet<Transaction> Transactions { get; set; }
    public DbSet<SavingsGoal> SavingsGoals { get; set; }
    public DbSet<CategoryBudget> CategoryBudgets { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>()
            .HasIndex(user => user.Username)
            .IsUnique();
        modelBuilder.Entity<SavingsGoal>()
            .Property(goal => goal.TargetAmount)
            .HasColumnType("TEXT");
        modelBuilder.Entity<SavingsGoal>()
            .Property(goal => goal.SavedAmount)
            .HasColumnType("TEXT");
        modelBuilder.Entity<CategoryBudget>()
            .Property(budget => budget.Amount)
            .HasColumnType("TEXT");
        modelBuilder.Entity<CategoryBudget>()
            .HasIndex(budget => new { budget.UserId, budget.Month, budget.Category })
            .IsUnique();
    }
}
