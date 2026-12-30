import { CAREER_TREES } from "@/data/trees";
import type { Locale, TreeId } from "@/types/legit";

/** Chips for tagging a listing with the professions it helps. */
export function ProfessionPicker({
  value,
  onChange,
  locale,
}: {
  value: TreeId[];
  onChange: (value: TreeId[]) => void;
  locale: Locale;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-medium text-light-on-surface">
        {locale === "id" ? "Cocok untuk profesi" : "Useful for"}
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {CAREER_TREES.map((tree) => {
          const on = value.includes(tree.id);
          return (
            <button
              key={tree.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((id) => id !== tree.id) : [...value, tree.id])}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-[background-color,color] duration-120 ${
                on
                  ? "border-light-primary bg-light-primary text-white"
                  : "border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary"
              }`}
            >
              {tree.profession[locale]}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
