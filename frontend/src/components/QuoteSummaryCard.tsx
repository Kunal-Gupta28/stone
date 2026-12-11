import React from "react";
import { QuoteBreakdown } from "../pricing";

interface QuoteSummaryCardProps {
  quote: QuoteBreakdown;
  submitLabel: string;
  isSaving: boolean;
  isDisabled?: boolean;
  errorMessage?: string | null;
}

// Memoized quote breakdown card to avoid unnecessary re-renders during canvas pointer moves
export const QuoteSummaryCard = React.memo(function QuoteSummaryCard({
  quote,
  submitLabel,
  isSaving,
  isDisabled = false,
  errorMessage,
}: QuoteSummaryCardProps) {
  return (
    <div className="card quote-card">
      <div className="quote-header">
        <h3>Estimated Quote</h3>
        <span className="quote-total">
          $
          {quote.totalPrice.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
      </div>

      <ul className="quote-lines">
        {quote.items.map((item, idx) => (
          <li key={idx}>
            <div>
              <div className="line-label">{item.label}</div>
              <div className="line-detail">{item.detail}</div>
            </div>
            <span className="line-amount">${item.amount.toFixed(2)}</span>
          </li>
        ))}
      </ul>

      {errorMessage && <p className="error-text">{errorMessage}</p>}

      <button
        type="submit"
        className="btn-primary btn-full"
        disabled={isSaving || isDisabled}
      >
        {isSaving
          ? "Saving..."
          : isDisabled
            ? "Fix cutouts to save"
            : submitLabel}
      </button>
      <button
        type="button"
        className="btn-secondary btn-full no-print"
        onClick={() => window.print()}
      >
        Print / Save PDF Quote
      </button>
    </div>
  );
});
