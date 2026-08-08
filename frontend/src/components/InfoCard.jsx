import {
  Tag,
  Building2,
  LayoutGrid,
  MapPin,
  Package,
  Wheat,
  ShieldAlert,
  Snowflake,
  CalendarPlus,
  CalendarX,
  Barcode,
} from "lucide-react";
import ProductImage from "./ProductImage.jsx";

const FIELD_ICONS = {
  product_name: Tag,
  brand: Building2,
  category: LayoutGrid,
  country_of_origin: MapPin,
  quantity: Package,
  ingredients: Wheat,
  allergens: ShieldAlert,
  storage_instructions: Snowflake,
  manufacturing_date: CalendarPlus,
  expiry_date: CalendarX,
};

/**
 * InfoCard
 * ---------
 * Renders one full product-details section (either English or Arabic)
 * from a normalized product object + a matching labels dictionary.
 *
 * @param {object} product   normalized product payload (english or arabic)
 * @param {object} labels    { product_name: "Product Name" | "اسم المنتج", ... }
 * @param {"ltr"|"rtl"} dir  text direction for this section
 * @param {string} accent    tailwind color name used for the header accent
 */
export default function InfoCard({ product, labels, dir = "ltr", accent = "brand", langBadge }) {
  const fieldOrder = [
    "product_name",
    "brand",
    "category",
    "country_of_origin",
    "quantity",
    "ingredients",
    "allergens",
    "storage_instructions",
    "manufacturing_date",
    "expiry_date",
  ];

  return (
    <div
      className={`card card-hover animate-slide-up overflow-hidden ${
        dir === "rtl" ? "rtl-section" : "ltr-section"
      }`}
    >
      <div className={`flex items-center justify-between bg-${accent}-50 px-6 py-4`}>
        <h3 className={`section-title text-${accent}-800`}>{labels.sectionTitle}</h3>
        <span
          className={`rounded-full bg-${accent}-600 px-3 py-1 text-xs font-bold text-white`}
        >
          {langBadge}
        </span>
      </div>

      <div className="p-6">
        <ProductImage src={product.image} alt={product.product_name} />

        <div className="mt-5 flex items-center gap-2.5 rounded-lg bg-slate-50 px-4 py-3">
          <Barcode size={18} className="shrink-0 text-slate-400" />
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {labels.barcode}
          </span>
          <span className="ms-auto font-mono text-sm font-bold text-slate-700" dir="ltr">
            {product.barcode}
          </span>
        </div>

        <dl className="mt-4 divide-y divide-slate-100">
          {fieldOrder.map((key) => {
            const Icon = FIELD_ICONS[key];
            const value = product[key];
            return (
              <div key={key} className="flex gap-3 py-3">
                <Icon size={18} className={`mt-0.5 shrink-0 text-${accent}-500`} />
                <div className="min-w-0 flex-1">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {labels[key]}
                  </dt>
                  <dd className="mt-0.5 break-words text-sm leading-relaxed text-slate-700">
                    {value || (dir === "rtl" ? "غير متوفر" : "Not available")}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>
      </div>
    </div>
  );
}
