import { Check } from "lucide-react";
import { supplierComparisonRows } from "@/data/comparison";

export function BenefitsTable() {
  return (
    <>
      <div className="compare-table-shell">
        <table className="compare-table">
          <caption className="sr-only">Other suppliers compared with DrinkPure</caption>
          <thead>
            <tr>
              <th scope="col">Benefit</th>
              <th scope="col">Other suppliers</th>
              <th scope="col">DrinkPure</th>
            </tr>
          </thead>
          <tbody>
            {supplierComparisonRows.map((row) => (
              <tr key={row.id}>
                <th scope="row">{row.benefit}</th>
                <td>{row.otherSuppliers}</td>
                <td>
                  <span className="compare-table-included">
                    <Check className="size-4 shrink-0" aria-hidden="true" />
                    {row.drinkPure}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="compare-mobile-benefits">
        {supplierComparisonRows.map((row) => (
          <div key={row.id} className="compare-mobile-benefit">
            <h3>{row.benefit}</h3>
            <dl>
              <div>
                <dt>Other suppliers</dt>
                <dd>{row.otherSuppliers}</dd>
              </div>
              <div>
                <dt>DrinkPure</dt>
                <dd>{row.drinkPure}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </>
  );
}
