using System.ComponentModel.DataAnnotations;

namespace CounterQuote.Api.Models;

public class Job
{
    public int Id { get; set; }

    [Required]
    public string CustomerName { get; set; } = "";

    public string Material { get; set; } = "";

    public string ShapeType { get; set; } = "rectangle";

    public string EdgeProfile { get; set; } = "eased";

    public string LayoutJson { get; set; } = "";

    public decimal TotalSqFt { get; set; }

    public decimal TotalPrice { get; set; }

    public DateTime CreatedDate { get; set; }
}
