import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Plus, Search } from "lucide-react";
import { MAX_DATAFORSEO_FILTER_CONDITIONS } from "@/types/schemas/domain";
import {
  BACKLINKS_FILTER_FIELDS,
  countFilterConditions,
  EMPTY_BACKLINKS_FILTERS,
  type BacklinksTabFilterValues,
} from "./backlinksFilterTypes";
import type { BacklinksFiltersState } from "./useBacklinksFilters";

type DraftSetter = (
  key: keyof BacklinksTabFilterValues,
  value: string,
) => void;

export function BacklinksAhrefsFilterBar({
  filters,
  maxConditions,
  onApplied,
}: {
  filters: BacklinksFiltersState;
  maxConditions?: number;
  onApplied: () => void;
}) {
  const state = filters.backlinks;
  const [draft, setDraft] = useState(state.values);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const appliedKey = useMemo(
    () => BACKLINKS_FILTER_FIELDS.map((key) => state.values[key]).join("|"),
    [state.values],
  );

  useEffect(() => {
    setDraft(state.values);
  }, [appliedKey, state.values]);

  const conditionCount = countFilterConditions(draft);
  const conditionBudget = maxConditions ?? MAX_DATAFORSEO_FILTER_CONDITIONS;
  const overBudget = conditionCount > conditionBudget;
  const isDirty = appliedKey !== BACKLINKS_FILTER_FIELDS.map((k) => draft[k]).join("|");

  const applyDraft = (next: BacklinksTabFilterValues) => {
    if (countFilterConditions(next) > conditionBudget) return;
    state.apply(next);
    onApplied();
  };

  const setValue: DraftSetter = (key, value) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const setAndApply = (key: keyof BacklinksTabFilterValues, value: string) => {
    const next = { ...draft, [key]: value };
    setDraft(next);
    applyDraft(next);
  };

  const clearAll = () => {
    setDraft({ ...EMPTY_BACKLINKS_FILTERS });
    state.reset();
    onApplied();
  };

  return (
    <div className="border-b border-base-300 bg-base-100">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2">
        <FilterPills
          value={draft.linkType}
          options={[
            ["", "All"],
            ["dofollow", "Dofollow"],
            ["nofollow", "Nofollow"],
          ]}
          onChange={(value) => setAndApply("linkType", value)}
        />

        <FilterDropdown
          label="Backlink type"
          value={draft.itemType}
          options={[
            ["", "Any"],
            ["anchor", "Text link"],
            ["image", "Image"],
            ["redirect", "Redirect"],
            ["canonical", "Canonical"],
            ["alternate", "Alternate"],
            ["meta", "Meta"],
          ]}
          onChange={(value) => setAndApply("itemType", value)}
        />

        <DrUrDropdown
          minDr={draft.minDomainRank}
          maxDr={draft.maxDomainRank}
          minUr={draft.minPageFromRank}
          maxUr={draft.maxPageFromRank}
          onChange={(values) => {
            const next = { ...draft, ...values };
            setDraft(next);
            applyDraft(next);
          }}
        />

        <div className="join">
          <label className="input input-bordered input-xs join-item flex min-w-44 items-center gap-1.5 bg-base-100 px-2">
            <Search className="size-3 shrink-0 text-base-content/45" />
            <input
              className="grow min-w-0 bg-transparent text-xs"
              placeholder="Ref. page URL"
              value={draft.include}
              onChange={(event) => setValue("include", event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") applyDraft(draft);
              }}
            />
          </label>
        </div>

        <div className="join">
          <select
            className="select select-bordered select-xs join-item w-28 bg-base-100"
            value={draft.searchIn || "url"}
            onChange={(event) => setValue("searchIn", event.target.value)}
          >
            <option value="url">Ref. page URL</option>
            <option value="title">Page title</option>
            <option value="anchor">Anchor text</option>
          </select>
          <label className="input input-bordered input-xs join-item flex min-w-40 items-center gap-1.5 bg-base-100 px-2">
            <Search className="size-3 shrink-0 text-base-content/45" />
            <input
              className="grow min-w-0 bg-transparent text-xs"
              placeholder="Word or phrase"
              value={draft.searchPhrase}
              onChange={(event) =>
                setValue("searchPhrase", event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") applyDraft(draft);
              }}
            />
          </label>
        </div>

        <button
          type="button"
          className={`btn btn-xs btn-ghost gap-1 ${showAdvanced ? "btn-active" : ""}`}
          onClick={() => setShowAdvanced((current) => !current)}
        >
          <Plus className="size-3" />
          Add filter
        </button>

        <div className="ml-auto flex items-center gap-2">
          {isDirty ? (
            <button
              type="button"
              className="btn btn-xs btn-primary"
              disabled={overBudget}
              onClick={() => applyDraft(draft)}
            >
              Apply
            </button>
          ) : null}
          {state.activeFilterCount > 0 ? (
            <button
              type="button"
              className="btn btn-xs btn-ghost"
              onClick={clearAll}
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      {showAdvanced ? (
        <div className="grid grid-cols-1 gap-3 border-t border-base-300 bg-base-200/20 px-3 py-3 md:grid-cols-2 lg:grid-cols-4">
          <label className="form-control gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-base-content/60">
              Exclude URL
            </span>
            <input
              className="input input-bordered input-xs bg-base-100"
              placeholder="spam, forum"
              value={draft.exclude}
              onChange={(event) => setValue("exclude", event.target.value)}
            />
          </label>
          <label className="form-control gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-base-content/60">
              Platform
            </span>
            <select
              className="select select-bordered select-xs bg-base-100"
              value={draft.platformType}
              onChange={(event) => setValue("platformType", event.target.value)}
            >
              <option value="">Any</option>
              <option value="blogs">Blog</option>
              <option value="cms">CMS</option>
              <option value="ecommerce">E-commerce</option>
              <option value="news">News</option>
              <option value="wikis">Wiki</option>
              <option value="message-boards">Forum</option>
              <option value="organization">Business</option>
            </select>
          </label>
          <RangeField
            label="Spam score"
            min={draft.minSpamScore}
            max={draft.maxSpamScore}
            onMinChange={(value) => setValue("minSpamScore", value)}
            onMaxChange={(value) => setValue("maxSpamScore", value)}
          />
          <label className="flex items-end gap-2 pb-1">
            <input
              type="checkbox"
              className="checkbox checkbox-xs"
              checked={draft.hideBroken === "true"}
              onChange={(event) =>
                setValue("hideBroken", event.target.checked ? "true" : "")
              }
            />
            <span className="text-xs">Hide broken links</span>
          </label>
        </div>
      ) : null}

      {overBudget ? (
        <p className="px-3 pb-2 text-xs text-error">
          Too many filter conditions ({conditionCount}/{conditionBudget}). Remove
          some filters before applying.
        </p>
      ) : null}
    </div>
  );
}

export function BacklinksResultsToolbar({
  totalCount,
  view,
  linkStatus,
  onViewChange,
  onLinkStatusChange,
}: {
  totalCount: number | null;
  view: "all" | undefined;
  linkStatus: string;
  onViewChange: (view: "all" | undefined) => void;
  onLinkStatusChange: (status: string) => void;
}) {
  const groupLabel =
    view === "all"
      ? totalCount != null
        ? `${totalCount.toLocaleString()} links`
        : "All links"
      : totalCount != null
        ? `${totalCount.toLocaleString()} groups of links`
        : "One link per domain";

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-base-300 px-3 py-2 text-sm">
      <span className="text-base-content/70">{groupLabel}</span>

      <div className="dropdown">
        <div
          tabIndex={0}
          role="button"
          className="btn btn-ghost btn-xs gap-1 font-normal"
        >
          {view === "all" ? "All links" : "One link per domain"}
          <ChevronDown className="size-3 opacity-60" />
        </div>
        <ul
          tabIndex={0}
          className="dropdown-content z-10 menu rounded-box border border-base-300 bg-base-100 p-1 shadow-lg"
        >
          <li>
            <button type="button" onClick={() => onViewChange(undefined)}>
              One link per domain
            </button>
          </li>
          <li>
            <button type="button" onClick={() => onViewChange("all")}>
              All links
            </button>
          </li>
        </ul>
      </div>

      <FilterPills
        value={linkStatus}
        options={[
          ["", "All"],
          ["new", "New"],
          ["lost", "Lost"],
        ]}
        onChange={onLinkStatusChange}
      />
    </div>
  );
}

function FilterPills({
  value,
  options,
  onChange,
}: {
  value: string;
  options: Array<[string, string]>;
  onChange: (value: string) => void;
}) {
  return (
    <div className="join">
      {options.map(([optionValue, label]) => (
        <button
          key={optionValue || "all"}
          type="button"
          className={`btn btn-xs join-item ${value === optionValue ? "btn-neutral" : "btn-ghost"}`}
          onClick={() => onChange(optionValue)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function FilterDropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<[string, string]>;
  onChange: (value: string) => void;
}) {
  const activeLabel =
    options.find(([optionValue]) => optionValue === value)?.[1] ?? label;

  return (
    <div className="dropdown">
      <div
        tabIndex={0}
        role="button"
        className={`btn btn-xs btn-ghost gap-1 font-normal ${value ? "btn-active" : ""}`}
      >
        {value ? activeLabel : label}
        <ChevronDown className="size-3 opacity-60" />
      </div>
      <ul
        tabIndex={0}
        className="dropdown-content z-10 menu rounded-box border border-base-300 bg-base-100 p-1 shadow-lg"
      >
        {options.map(([optionValue, optionLabel]) => (
          <li key={optionValue || "any"}>
            <button type="button" onClick={() => onChange(optionValue)}>
              {optionLabel}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DrUrDropdown({
  minDr,
  maxDr,
  minUr,
  maxUr,
  onChange,
}: {
  minDr: string;
  maxDr: string;
  minUr: string;
  maxUr: string;
  onChange: (values: Partial<BacklinksTabFilterValues>) => void;
}) {
  const active = [minDr, maxDr, minUr, maxUr].some((value) => value.trim());

  return (
    <div className="dropdown">
      <div
        tabIndex={0}
        role="button"
        className={`btn btn-xs btn-ghost gap-1 font-normal ${active ? "btn-active" : ""}`}
      >
        DR / UR
        <ChevronDown className="size-3 opacity-60" />
      </div>
      <div
        tabIndex={0}
        className="dropdown-content z-10 w-56 rounded-box border border-base-300 bg-base-100 p-3 shadow-lg"
      >
        <RangeField
          label="DR (domain rank)"
          min={minDr}
          max={maxDr}
          onMinChange={(value) => onChange({ minDomainRank: value })}
          onMaxChange={(value) => onChange({ maxDomainRank: value })}
        />
        <div className="mt-2">
          <RangeField
            label="UR (page rank)"
            min={minUr}
            max={maxUr}
            onMinChange={(value) => onChange({ minPageFromRank: value })}
            onMaxChange={(value) => onChange({ maxPageFromRank: value })}
          />
        </div>
      </div>
    </div>
  );
}

function RangeField({
  label,
  min,
  max,
  onMinChange,
  onMaxChange,
}: {
  label: string;
  min: string;
  max: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-base-content/60">
        {label}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <input
          className="input input-bordered input-xs bg-base-100"
          type="number"
          placeholder="Min"
          value={min}
          onChange={(event) => onMinChange(event.target.value)}
        />
        <input
          className="input input-bordered input-xs bg-base-100"
          type="number"
          placeholder="Max"
          value={max}
          onChange={(event) => onMaxChange(event.target.value)}
        />
      </div>
    </div>
  );
}
