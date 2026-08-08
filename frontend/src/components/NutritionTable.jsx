import { Flame } from "lucide-react";

/**
 * NutritionTable
 * ---------------
 * Professional nutrition-facts table, rendered for either English or
 * Arabic. Only the nutrient *label* differs between languages — the
 * numeric value and unit are always shown exactly as provided (never
 * translated), per project requirements.
 */
export default function NutritionTable({ facts, labels, dir = "ltr", accent = "brand" }) {
  return (
    <div className={`card overflow-hidden ${dir === "rtl" ? "rtl-section" : "ltr-section"}`}>
      <div className={`flex items-center gap-2.5 bg-${accent}-50 px-6 py-4`}>
        <Flame size={18} className={`text-${accent}-600`} />
        <h3 className={`section-title text-${accent}-800`}>{labels.nutritionTitle}</h3>
      </div>

      {facts && facts.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-slate-500">
                <th className="px-6 py-3 text-start font-semibold">{labels.nutrientColumn}</th>
                <th className="px-6 py-3 text-start font-semibold">{labels.amountColumn}</th>
              </tr>
            </thead>
            <tbody>
              {facts.map((fact, idx) => (
                <tr
                  key={idx}
                  className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70"
                >
                  <td className="px-6 py-3 font-medium text-slate-700">{fact.label}</td>
                  <td className="px-6 py-3 text-slate-600" dir="ltr">
                    <span className="font-mono font-semibold">{fact.value}</span>{" "}
                    <span className="text-slate-400">{fact.unit}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="px-6 py-8 text-center text-sm text-slate-400">
          {dir === "rtl"
            ? "لا تتوفر بيانات القيم الغذائية لهذا المنتج."
            : "No nutrition data available for this product."}
        </p>
      )}
    </div>
  );
}
