import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, RefreshCw, Info } from "lucide-react";

import { fetchProductByBarcode } from "../services/api.js";
import { englishLabels, arabicLabels } from "../services/labels.js";

import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import InfoCard from "../components/InfoCard.jsx";
import NutritionTable from "../components/NutritionTable.jsx";

export default function ProductResult() {
  const { barcode } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadProduct = () => {
    setIsLoading(true);
    setError(null);
    setData(null);

    fetchProductByBarcode(barcode)
      .then((res) => setData(res))
      .catch((err) => setError(err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [barcode]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-brand-700"
        >
          <ArrowLeft size={16} /> Scan another product
        </Link>

        {!isLoading && !error && (
          <button
            onClick={loadProduct}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-brand-700"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        )}
      </div>

      {isLoading && <LoadingSpinner label={`Looking up barcode ${barcode}…`} />}

      {!isLoading && error && (
        <div className="py-10">
          <ErrorMessage error={error} onRetry={loadProduct} />
        </div>
      )}

      {!isLoading && !error && data && (
        <div className="animate-fade-in">
          {data.translation_source === "offline_glossary" && (
            <div className="mb-6 flex items-start gap-2.5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700 ring-1 ring-inset ring-amber-100">
              <Info size={18} className="mt-0.5 shrink-0" />
              <p>
                The live Arabic translator service was unreachable, so this
                Arabic translation was generated from MID&apos;s built-in
                offline glossary and may be less precise for uncommon terms.
              </p>
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-6">
              <InfoCard
                product={data.english}
                labels={englishLabels}
                dir="ltr"
                accent="brand"
                langBadge="EN"
              />
              <NutritionTable
                facts={data.english.nutrition_facts}
                labels={englishLabels}
                dir="ltr"
                accent="brand"
              />
            </div>

            <div className="space-y-6">
              <InfoCard
                product={data.arabic}
                labels={arabicLabels}
                dir="rtl"
                accent="emerald"
                langBadge="AR"
              />
              <NutritionTable
                facts={data.arabic.nutrition_facts}
                labels={arabicLabels}
                dir="rtl"
                accent="emerald"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
