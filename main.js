"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => AccountingPlugin
});
module.exports = __toCommonJS(main_exports);

// ../../packages/core/src/types/account.ts
var RISK_LEVELS = ["R1", "R2", "R3", "R4", "R5"];
var LIQUIDITY_LEVELS = ["L1", "L2", "L3"];
function kindOfType(type) {
  switch (type) {
    case "credit":
    case "loan":
      return "liability";
    default:
      return "asset";
  }
}

// ../../packages/core/src/accountTypes.ts
var SYSTEM_ACCOUNT_TYPES = [
  "cash",
  "savings",
  "ewallet",
  "securities",
  "fund",
  "other-investment",
  "fixed-asset",
  "company",
  "person",
  "credit",
  "loan"
];
function accountKindOf(settings, type) {
  const kind = settings?.types.find((t2) => t2.type === type)?.kind;
  if (kind === "asset" || kind === "liability") return kind;
  return kindOfType(type);
}
function isOffStatsAccount(a) {
  return a.excludeFromStats === true;
}
var DEFAULT_TYPE_LABEL_PAIRS = [
  ["cash", "\u73B0\u91D1"],
  ["savings", "\u50A8\u84C4"],
  ["ewallet", "\u7535\u5B50\u94B1\u5305"],
  ["securities", "\u8BC1\u5238"],
  ["fund", "\u57FA\u91D1"],
  ["other-investment", "\u5176\u4ED6\u6295\u8D44"],
  ["fixed-asset", "\u56FA\u5B9A\u8D44\u4EA7"],
  ["company", "\u516C\u53F8"],
  ["person", "\u5F80\u6765(\u501F\u8D37)"],
  ["credit", "\u4FE1\u7528\u5361"],
  ["loan", "\u8D37\u6B3E"]
];
var DEFAULT_TYPE_LABEL = Object.fromEntries(DEFAULT_TYPE_LABEL_PAIRS);
var DEFAULT_GROUP_OF_TYPE = Object.fromEntries([
  ["cash", "g-cash"],
  ["savings", "g-cash"],
  ["ewallet", "g-cash"],
  ["securities", "g-investment"],
  ["fund", "g-investment"],
  ["other-investment", "g-investment"],
  ["fixed-asset", "g-fixed-asset"],
  ["company", "g-company"],
  ["person", "g-credit"],
  ["credit", "g-credit"],
  ["loan", "g-credit"]
]);
var DEFAULT_GROUPS = [
  { id: "g-cash", label: "\u73B0\u91D1\u7C7B" },
  { id: "g-investment", label: "\u6295\u8D44\u7C7B" },
  { id: "g-fixed-asset", label: "\u56FA\u5B9A\u8D44\u4EA7" },
  { id: "g-company", label: "\u516C\u53F8" },
  { id: "g-credit", label: "\u4FE1\u8D37" }
];
var DEFAULT_GROUP_LABEL = Object.fromEntries(
  DEFAULT_GROUPS.map((g) => [g.id, g.label])
);
var SYSTEM_SET = new Set(SYSTEM_ACCOUNT_TYPES);
function isSystemAccountType(t2) {
  return typeof t2 === "string" && SYSTEM_SET.has(t2);
}
function defaultAccountTypeSettings() {
  return {
    groups: DEFAULT_GROUPS.map((g) => ({ ...g })),
    types: SYSTEM_ACCOUNT_TYPES.map((t2) => ({
      type: t2,
      label: DEFAULT_TYPE_LABEL[t2] ?? t2,
      groupId: DEFAULT_GROUP_OF_TYPE[t2] ?? DEFAULT_GROUPS[0].id,
      active: true
    }))
  };
}
function normalizeAccountTypeSettings(input) {
  const def = defaultAccountTypeSettings();
  if (!input || typeof input !== "object") return def;
  const raw = input;
  if (!Array.isArray(raw.groups) || !Array.isArray(raw.types)) return def;
  const groups = [];
  const groupIdSet = /* @__PURE__ */ new Set();
  for (const g of raw.groups) {
    if (!g || typeof g.id !== "string" || !g.id || typeof g.label !== "string" || groupIdSet.has(g.id)) continue;
    groups.push({ id: g.id, label: g.label });
    groupIdSet.add(g.id);
  }
  if (groups.length === 0) return def;
  const fallbackGroupId = groups[0].id;
  const defByType = new Map(def.types.map((d) => [d.type, d]));
  const types = [];
  const customTypes = [];
  const seen = /* @__PURE__ */ new Set();
  for (const t2 of raw.types) {
    if (!t2 || typeof t2.type !== "string" || !t2.type || seen.has(t2.type)) continue;
    if (!isSystemAccountType(t2.type)) {
      const label2 = typeof t2.label === "string" && t2.label.trim() ? t2.label.trim() : "";
      if (!label2) continue;
      const groupId2 = typeof t2.groupId === "string" && groupIdSet.has(t2.groupId) ? t2.groupId : fallbackGroupId;
      const kind = t2.kind === "asset" || t2.kind === "liability" ? t2.kind : "asset";
      seen.add(t2.type);
      customTypes.push({ type: t2.type, label: label2, groupId: groupId2, active: t2.active !== false, kind });
      continue;
    }
    seen.add(t2.type);
    const defT = defByType.get(t2.type);
    const label = typeof t2.label === "string" && t2.label.trim() ? t2.label : defT.label;
    const groupId = typeof t2.groupId === "string" && groupIdSet.has(t2.groupId) ? t2.groupId : fallbackGroupId;
    types.push({ type: t2.type, label, groupId, active: t2.active !== false });
  }
  for (const d of def.types) {
    if (seen.has(d.type)) continue;
    const groupId = groupIdSet.has(d.groupId) ? d.groupId : fallbackGroupId;
    types.push({ type: d.type, label: d.label, groupId, active: true });
  }
  return { groups, types: [...types, ...customTypes] };
}
function resolveTypeGroups(settings) {
  const byGroup = /* @__PURE__ */ new Map();
  for (const t2 of settings.types) {
    const arr = byGroup.get(t2.groupId);
    if (arr) arr.push(t2);
    else byGroup.set(t2.groupId, [t2]);
  }
  return settings.groups.map((g) => ({ id: g.id, label: g.label, types: byGroup.get(g.id) ?? [] })).filter((g) => g.types.length > 0);
}
var CUSTOM_TYPE_PREFIX = "custom-";
function newCustomTypeKey(s, _label) {
  const used = new Set(s.types.map((t2) => t2.type));
  let n = 1;
  while (used.has(`${CUSTOM_TYPE_PREFIX}${n}`)) n += 1;
  return `${CUSTOM_TYPE_PREFIX}${n}`;
}
function displayTypeLabel(type, storedLabel, translate) {
  return storedLabel === DEFAULT_TYPE_LABEL[type] ? translate(`accountType.${type}`) : storedLabel;
}
function displayGroupLabel(id, storedLabel, translate) {
  return DEFAULT_GROUP_LABEL[id] != null && storedLabel === DEFAULT_GROUP_LABEL[id] ? translate(`accountGroup.${id}`) : storedLabel;
}

// ../../packages/core/src/money.ts
function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

// ../../packages/core/src/accountGrouping.ts
var ACCOUNT_GROUPING_MODES = [
  "none",
  "type-group",
  "type",
  "currency",
  "tag",
  "risk",
  "liquidity"
];
var DEFAULT_ACCOUNT_GROUPING_MODE = "none";
function isAccountGroupingMode(x) {
  return typeof x === "string" && ACCOUNT_GROUPING_MODES.includes(x);
}
var UNTAGGED_GROUP_ID = "__untagged__";
var UNRATED_GROUP_ID = "__unrated__";
var byNameZh = (a, b) => a.name.localeCompare(b.name, "zh");
function mergedAccountBalance(parent, children, balances, rates, base) {
  const rateOf = (currency) => currency === base ? 1 : rates[currency]?.rate ?? 1;
  const parentRate = rateOf(parent.currency);
  const inParent = (bal, from) => {
    if (from === parent.currency) return bal;
    return round2(bal * rateOf(from) / parentRate);
  };
  return round2(
    inParent(balances.get(parent.id) ?? 0, parent.currency) + children.reduce((s, c) => s + inParent(balances.get(c.id) ?? 0, c.currency), 0)
  );
}
function groupKindOf(types, settings) {
  if (types.some((t2) => accountKindOf(settings, t2) === "liability")) return "liability";
  return types.length > 0 && types.every((t2) => t2 === "person") ? "dynamic" : "asset";
}
function toGroups(accounts, keyOf, order, makeGroup) {
  const byKey = /* @__PURE__ */ new Map();
  for (const a of accounts) {
    const key = keyOf(a);
    const arr = byKey.get(key);
    if (arr) arr.push(a);
    else byKey.set(key, [a]);
  }
  const out = [];
  for (const key of order) {
    const items = byKey.get(key);
    if (!items || items.length === 0) continue;
    out.push(makeGroup(key, items.slice().sort(byNameZh)));
  }
  return out;
}
function groupAccounts(mode, accounts, options) {
  const { settings, baseCurrency = "CNY" } = options;
  switch (mode) {
    case "type-group": {
      const resolved = resolveTypeGroups(settings);
      const config = new Map(resolved.map((g) => [g.id, g]));
      return toGroups(
        accounts,
        (a) => settings.types.find((at) => at.type === a.type)?.groupId ?? "",
        resolved.map((g) => g.id),
        (key, items) => {
          const g = config.get(key);
          return {
            id: key,
            label: { kind: "type-group", id: key, stored: g?.label ?? key },
            kind: groupKindOf((g?.types ?? []).map((at) => at.type), settings),
            items
          };
        }
      );
    }
    case "none": {
      return [
        {
          id: "none",
          label: { kind: "i18n", key: "accountGrouping.none" },
          kind: groupKindOf(accounts.map((a) => a.type), settings),
          items: accounts.slice().sort(byNameZh)
        }
      ];
    }
    case "type": {
      const labelOf = new Map(settings.types.map((t2) => [t2.type, t2.label]));
      return toGroups(
        accounts,
        (a) => a.type,
        settings.types.map((t2) => t2.type),
        (key, items) => ({
          id: key,
          label: { kind: "type", type: key, stored: labelOf.get(key) ?? key },
          // 单类型组：按该类型配置判定（含停用类型——有历史账户即成组，与停用仅影响新建选择的语义一致）
          kind: groupKindOf([key], settings),
          items
        })
      );
    }
    case "currency": {
      const upper = (a) => (a.currency ?? "CNY").toUpperCase();
      const keys = [...new Set(accounts.map(upper))].sort((x, y) => x.localeCompare(y));
      const base = baseCurrency.toUpperCase();
      const order = keys.includes(base) ? [base, ...keys.filter((k) => k !== base)] : keys;
      return toGroups(accounts, upper, order, (key, items) => ({
        id: key,
        label: { kind: "raw", text: items[0]?.currency ?? key },
        kind: groupKindOf(items.map((a) => a.type), settings),
        items
      }));
    }
    case "tag": {
      const tags = [...new Set(accounts.map((a) => a.tag).filter((x) => !!x))].sort((x, y) => x.localeCompare(y, "zh"));
      const untagged = accounts.some((a) => !a.tag);
      const order = untagged ? [...tags, UNTAGGED_GROUP_ID] : tags;
      return toGroups(
        accounts,
        (a) => a.tag ?? UNTAGGED_GROUP_ID,
        order,
        (key, items) => ({
          id: key,
          label: key === UNTAGGED_GROUP_ID ? { kind: "i18n", key: "accountGrouping.untagged" } : { kind: "raw", text: key },
          kind: groupKindOf(items.map((a) => a.type), settings),
          items
        })
      );
    }
    case "risk": {
      const riskOrder = ["R1", "R2", "R3", "R4", "R5", UNRATED_GROUP_ID];
      const hasUnrated = accounts.some((a) => !a.riskLevel);
      const order = hasUnrated ? riskOrder : riskOrder.slice(0, 5);
      return toGroups(
        accounts,
        (a) => a.riskLevel ?? UNRATED_GROUP_ID,
        order,
        (key, items) => ({
          id: key,
          label: key === UNRATED_GROUP_ID ? { kind: "i18n", key: "accountGrouping.unrated" } : { kind: "raw", text: key },
          kind: groupKindOf(items.map((a) => a.type), settings),
          items
        })
      );
    }
    case "liquidity": {
      const liquidityOrder = ["L1", "L2", "L3", UNRATED_GROUP_ID];
      const hasUnrated = accounts.some((a) => !a.liquidityLevel);
      const order = hasUnrated ? liquidityOrder : liquidityOrder.slice(0, 3);
      return toGroups(
        accounts,
        (a) => a.liquidityLevel ?? UNRATED_GROUP_ID,
        order,
        (key, items) => ({
          id: key,
          label: key === UNRATED_GROUP_ID ? { kind: "i18n", key: "accountGrouping.unrated" } : { kind: "raw", text: key },
          kind: groupKindOf(items.map((a) => a.type), settings),
          items
        })
      );
    }
  }
}
function accountGroupDisplayLabel(group, translate) {
  const l = group.label;
  switch (l.kind) {
    case "type-group":
      return displayGroupLabel(l.id, l.stored, translate);
    case "type":
      return displayTypeLabel(l.type, l.stored, translate);
    case "raw":
      return l.text;
    case "i18n":
      return translate(l.key);
  }
}

// ../../packages/core/src/balance.ts
function loanCashIn(direction) {
  return direction === "borrow" || direction === "collect";
}
function computeBalances(transactions, accounts) {
  const balances = /* @__PURE__ */ new Map();
  for (const a of accounts) balances.set(a.id, round2(a.openingBalance));
  const get = (id) => balances.get(id) ?? 0;
  for (const t2 of transactions) {
    switch (t2.type) {
      case "expense":
        if (t2.account) balances.set(t2.account, round2(get(t2.account) - t2.amount));
        break;
      case "income":
        if (t2.account) balances.set(t2.account, round2(get(t2.account) + t2.amount));
        break;
      case "transfer":
        if (t2.fromAccount) balances.set(t2.fromAccount, round2(get(t2.fromAccount) - t2.amount));
        if (t2.toAccount) balances.set(t2.toAccount, round2(get(t2.toAccount) + (t2.toAmount ?? t2.amount)));
        break;
      case "loan": {
        const yours = t2.account;
        const person = t2.person;
        const selfInc = loanCashIn(t2.direction);
        const amt = t2.amount;
        if (yours) balances.set(yours, round2(get(yours) + (selfInc ? amt : -amt)));
        if (person) balances.set(person, round2(get(person) + (selfInc ? -amt : amt)));
        break;
      }
    }
  }
  return balances;
}
function tsMs(ts2) {
  const t2 = Date.parse(ts2);
  return Number.isNaN(t2) ? 0 : t2;
}
function computeBalancesUpTo(transactions, accounts, targetTxId) {
  const chronological = [...transactions].sort((a, b) => tsMs(a.ts) - tsMs(b.ts));
  const idx = chronological.findIndex((t2) => t2.id === targetTxId);
  if (idx < 0) return null;
  return computeBalances(chronological.slice(0, idx + 1), accounts);
}
function accountDelta(t2, accountId) {
  switch (t2.type) {
    case "expense":
      return t2.account === accountId ? -t2.amount : 0;
    case "income":
      return t2.account === accountId ? t2.amount : 0;
    case "transfer": {
      let d = 0;
      if (t2.fromAccount === accountId) d -= t2.amount;
      if (t2.toAccount === accountId) d += t2.toAmount ?? t2.amount;
      return d;
    }
    case "loan": {
      const selfInc = loanCashIn(t2.direction);
      let d = 0;
      if (t2.account === accountId) d += selfInc ? t2.amount : -t2.amount;
      if (t2.person === accountId) d += selfInc ? -t2.amount : t2.amount;
      return d;
    }
  }
}
function touchesAccount(t2, accountId) {
  return t2.account === accountId || t2.fromAccount === accountId || t2.toAccount === accountId || t2.person === accountId;
}
function computeRunningBalanceForAccount(transactions, accounts, accountId) {
  const chronological = [...transactions].sort((a, b) => tsMs(a.ts) - tsMs(b.ts));
  const opening = accounts.find((a) => a.id === accountId)?.openingBalance ?? 0;
  let bal = round2(opening);
  const map = /* @__PURE__ */ new Map();
  for (const t2 of chronological) {
    if (touchesAccount(t2, accountId)) {
      bal = round2(bal + accountDelta(t2, accountId));
      map.set(t2.id, bal);
    }
  }
  return map;
}
function predictOverdraft(accounts, baseline, newTx, settings) {
  const assetIds = new Set(
    accounts.filter((a) => accountKindOf(settings, a.type) !== "liability" && a.type !== "person").map((a) => a.id)
  );
  const concerned = [newTx.account, newTx.fromAccount, newTx.toAccount, newTx.person].filter(
    (id) => !!id
  );
  const result = [];
  const seen = /* @__PURE__ */ new Set();
  for (const id of concerned) {
    if (seen.has(id) || !assetIds.has(id)) continue;
    seen.add(id);
    const delta = accountDelta(newTx, id);
    if (delta >= 0) continue;
    const wouldBe = round2((baseline.get(id) ?? 0) + delta);
    if (wouldBe < 0) result.push({ accountId: id, wouldBe });
  }
  return result;
}

// ../../packages/core/src/format.ts
function formatMoney(n, currency = "CNY") {
  const sign = n < 0 ? "-" : "";
  const sym = currency === "CNY" ? "\xA5" : `${currency} `;
  return `${sign}${sym}${formatAmountPlain(Math.abs(n))}`;
}
function formatAmountPlain(n) {
  return n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function formatExpression(expr) {
  return expr.replace(/\d+(\.\d*)?/g, (m) => {
    const dot = m.indexOf(".");
    const int = dot === -1 ? m : m.slice(0, dot);
    const dec = dot === -1 ? "" : m.slice(dot);
    const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return grouped + dec;
  });
}
function formatMoneyInt(n, currency = "CNY") {
  const sign = n < 0 ? "-" : "";
  const abs = Math.round(Math.abs(n));
  const s = abs.toLocaleString("zh-CN", { maximumFractionDigits: 0 });
  const sym = currency === "CNY" ? "\xA5" : `${currency} `;
  return `${sign}${sym}${s}`;
}
function formatCompactAmount(n, currency = "CNY", locale = "zh") {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  const r1 = (x) => Math.round(x * 10) / 10;
  if (currency.toUpperCase() === "CNY" && locale === "zh") {
    if (abs >= 1e8) return `${sign}${r1(abs / 1e8)}\u4EBF`;
    if (abs >= 1e4) return abs >= 1e6 ? `${sign}${Math.round(abs / 1e4)}\u4E07` : `${sign}${r1(abs / 1e4)}\u4E07`;
    return `${sign}${Math.round(abs)}`;
  }
  if (abs >= 1e6) return `${sign}${r1(abs / 1e6)}M`;
  if (abs >= 1e3) return `${sign}${r1(abs / 1e3)}k`;
  return `${sign}${Math.round(abs)}`;
}
function formatAccountDisplayName(account, baseCurrency, opts) {
  const days = [
    account.billingDay != null ? `\u8D26${account.billingDay}` : void 0,
    account.repaymentDay != null ? `\u8FD8${account.repaymentDay}` : void 0
  ].filter(Boolean).join("/");
  const parts = [];
  if (days) parts.push(days);
  if (!opts?.omitCurrency && account.currency.toUpperCase() !== baseCurrency.toUpperCase()) parts.push(account.currency);
  return parts.length ? `${account.name}\uFF08${parts.join("\xB7")}\uFF09` : account.name;
}

// ../../packages/core/src/amountCalc.ts
var ok = (value) => ({ ok: true, value });
var fail = (error) => ({ ok: false, error });
function isDigit(ch) {
  return ch >= "0" && ch <= "9";
}
function tokenize(input) {
  const toks = [];
  let i = 0;
  const s = input;
  while (i < s.length) {
    const ch = s[i];
    if (ch === " " || ch === "	" || ch === "\n" || ch === "\r" || ch === "\xA0") {
      i++;
      continue;
    }
    if (ch === "+") {
      toks.push({ t: "op", v: "+" });
      i++;
      continue;
    }
    if (ch === "-" || ch === "\u2212") {
      toks.push({ t: "op", v: "-" });
      i++;
      continue;
    }
    if (ch === "*" || ch === "\xD7") {
      toks.push({ t: "op", v: "*" });
      i++;
      continue;
    }
    if (ch === "/" || ch === "\xF7") {
      toks.push({ t: "op", v: "/" });
      i++;
      continue;
    }
    if (ch === "(" || ch === "\uFF08") {
      toks.push({ t: "lp" });
      i++;
      continue;
    }
    if (ch === ")" || ch === "\uFF09") {
      toks.push({ t: "rp" });
      i++;
      continue;
    }
    if (ch === "%" || ch === "\uFF05") {
      toks.push({ t: "pct" });
      i++;
      continue;
    }
    if (isDigit(ch) || ch === ".") {
      let j = i;
      let dotSeen = false;
      let digits = 0;
      while (j < s.length && (isDigit(s[j]) || s[j] === ".")) {
        if (s[j] === ".") {
          if (dotSeen) return null;
          dotSeen = true;
        } else {
          digits++;
        }
        j++;
      }
      if (digits === 0) return null;
      const v = Number(s.slice(i, j));
      if (!Number.isFinite(v)) return null;
      toks.push({ t: "num", v });
      i = j;
      continue;
    }
    return null;
  }
  return toks;
}
var Parser = class {
  constructor(toks) {
    this.toks = toks;
  }
  pos = 0;
  parse() {
    if (this.toks.length === 0) return fail("\u8BF7\u8F93\u5165\u91D1\u989D");
    const r = this.expr();
    if (r.ok === false) return r;
    if (this.pos !== this.toks.length) return fail("\u8868\u8FBE\u5F0F\u591A\u4F59\u5185\u5BB9");
    if (!Number.isFinite(r.value)) return fail("\u7ED3\u679C\u65E0\u6548");
    return r;
  }
  // expr = term (('+'|'-') term)*
  expr() {
    const first = this.term();
    if (first.ok === false) return first;
    let val = first.value;
    for (; ; ) {
      const t2 = this.peek();
      if (t2?.t === "op" && (t2.v === "+" || t2.v === "-")) {
        this.advance();
        const right = this.term();
        if (right.ok === false) return right;
        val = t2.v === "+" ? val + right.value : val - right.value;
      } else break;
    }
    return ok(val);
  }
  // term = factor (('*'|'/') factor)*
  term() {
    const first = this.factor();
    if (first.ok === false) return first;
    let val = first.value;
    for (; ; ) {
      const t2 = this.peek();
      if (t2?.t === "op" && (t2.v === "*" || t2.v === "/")) {
        this.advance();
        const right = this.factor();
        if (right.ok === false) return right;
        if (t2.v === "*") {
          val = val * right.value;
        } else {
          if (right.value === 0) return fail("\u9664\u6570\u4E0D\u80FD\u4E3A 0");
          val = val / right.value;
        }
      } else break;
    }
    return ok(val);
  }
  // factor = ('+'|'-') factor ['%'+] | '(' expr ')' ['%'+] | number ['%'+]
  // 后缀 % 紧贴操作数（最优先的后缀）：每个 % 把值除以 100（纯值语义，如 15% => 0.15、(1+2)% => 0.03）。
  factor() {
    const t2 = this.peek();
    if (!t2) return fail("\u8868\u8FBE\u5F0F\u4E0D\u5B8C\u6574");
    if (t2.t === "op" && (t2.v === "+" || t2.v === "-")) {
      this.advance();
      const f = this.factor();
      if (f.ok === false) return f;
      return this.applyPercent(t2.v === "-" ? -f.value : f.value);
    }
    let value;
    if (t2.t === "lp") {
      this.advance();
      const e = this.expr();
      if (e.ok === false) return e;
      const rp = this.peek();
      if (rp?.t !== "rp") return fail("\u62EC\u53F7\u672A\u95ED\u5408");
      this.advance();
      value = e.value;
    } else if (t2.t === "num") {
      this.advance();
      value = t2.v;
    } else {
      return fail("\u8868\u8FBE\u5F0F\u4E0D\u5B8C\u6574");
    }
    return this.applyPercent(value);
  }
  // 连续的后缀百分号：每个 % 把值除以 100。
  applyPercent(value) {
    let v = value;
    while (this.peek()?.t === "pct") {
      this.advance();
      v = v / 100;
    }
    return ok(v);
  }
  peek() {
    return this.toks[this.pos];
  }
  advance() {
    this.pos++;
  }
};
function evaluateAmount(expr) {
  if (typeof expr !== "string") return fail("\u8BF7\u8F93\u5165\u91D1\u989D");
  const toks = tokenize(expr);
  if (toks === null) return fail("\u91D1\u989D\u683C\u5F0F\u65E0\u6548");
  return new Parser(toks).parse();
}
function amountValueOr(expr, fallback = 0) {
  const r = evaluateAmount(expr);
  return r.ok ? round2(r.value) : fallback;
}
var CALC_KEYS = [
  { label: "\u232B", act: "back" },
  { label: "C", act: "clear" },
  { label: "%", act: "append", ch: "%" },
  { label: "\xF7", act: "append", ch: "\xF7" },
  { label: "7", act: "append", ch: "7" },
  { label: "8", act: "append", ch: "8" },
  { label: "9", act: "append", ch: "9" },
  { label: "\xD7", act: "append", ch: "\xD7" },
  { label: "4", act: "append", ch: "4" },
  { label: "5", act: "append", ch: "5" },
  { label: "6", act: "append", ch: "6" },
  { label: "\u2212", act: "append", ch: "\u2212" },
  { label: "1", act: "append", ch: "1" },
  { label: "2", act: "append", ch: "2" },
  { label: "3", act: "append", ch: "3" },
  { label: "+", act: "append", ch: "+" },
  { label: "+/-", act: "sign" },
  { label: "0", act: "append", ch: "0" },
  { label: ".", act: "append", ch: "." },
  { label: "=", act: "equals" }
];
function exprHasOperator(v) {
  return /[+×÷*/%]/.test(v) || v.slice(1).includes("-") || v.slice(1).includes("\u2212");
}
var BINARY_OPS = /* @__PURE__ */ new Set(["+", "\xD7", "\xF7", "\u2212"]);
function applyCalcKey(expr, act, ch) {
  if (act === "clear") return { next: "" };
  if (act === "back") return { next: expr.slice(0, -1) };
  if (act === "append") {
    const c = ch ?? "";
    if (BINARY_OPS.has(c) && BINARY_OPS.has(expr.slice(-1))) return { next: expr.slice(0, -1) + c };
    return { next: expr + c };
  }
  if (act === "sign") return { next: expr.startsWith("-") ? expr.slice(1) : "-" + expr };
  const r = evaluateAmount(expr);
  if (r.ok && r.value > 0) return { next: String(round2(r.value)) };
  return r.ok ? { next: expr, error: true, reason: "nonPositive" } : { next: expr, error: true, reason: "invalid" };
}
var CALC_ERROR_KEYS = {
  invalid: "keypad.invalid",
  nonPositive: "keypad.nonPositive"
};
function amountDisplayString(expr) {
  const r = evaluateAmount(expr);
  return r.ok ? formatAmountPlain(round2(r.value)) : "";
}
function sanitizeAmountPaste(text) {
  return text.replace(/[\s，,￥¥$€£]/g, "");
}
function formatCalcPreview(expr) {
  const r = evaluateAmount(expr);
  return formatExpression(expr) + (r.ok && exprHasOperator(expr) ? ` = ${formatAmountPlain(round2(r.value))}` : "");
}

// ../../packages/core/src/fx.ts
var COMMON_CURRENCIES = [
  "CNY",
  "USD",
  "EUR",
  "JPY",
  "HKD",
  "GBP",
  "TWD",
  "KRW",
  "SGD",
  "AUD",
  "CAD",
  "CHF",
  "NZD"
];
var ISO4217_CURRENCIES = /* @__PURE__ */ new Set([
  "AED",
  "AFN",
  "ALL",
  "AMD",
  "ANG",
  "AOA",
  "ARS",
  "AUD",
  "AWG",
  "AZN",
  "BAM",
  "BBD",
  "BDT",
  "BGN",
  "BHD",
  "BIF",
  "BMD",
  "BND",
  "BOB",
  "BRL",
  "BSD",
  "BTN",
  "BWP",
  "BYN",
  "BZD",
  "CAD",
  "CDF",
  "CHF",
  "CLP",
  "CNY",
  "COP",
  "CRC",
  "CUP",
  "CVE",
  "CZK",
  "DJF",
  "DKK",
  "DOP",
  "DZD",
  "EGP",
  "ERN",
  "ETB",
  "EUR",
  "FJD",
  "FKP",
  "GBP",
  "GEL",
  "GHS",
  "GIP",
  "GMD",
  "GNF",
  "GTQ",
  "GYD",
  "HKD",
  "HNL",
  "HRK",
  "HTG",
  "HUF",
  "IDR",
  "ILS",
  "INR",
  "IQD",
  "IRR",
  "ISK",
  "JMD",
  "JOD",
  "JPY",
  "KES",
  "KGS",
  "KHR",
  "KMF",
  "KPW",
  "KRW",
  "KWD",
  "KYD",
  "KZT",
  "LAK",
  "LBP",
  "LKR",
  "LRD",
  "LSL",
  "LYD",
  "MAD",
  "MDL",
  "MGA",
  "MKD",
  "MMK",
  "MNT",
  "MOP",
  "MRU",
  "MUR",
  "MVR",
  "MWK",
  "MXN",
  "MYR",
  "MZN",
  "NAD",
  "NGN",
  "NIO",
  "NOK",
  "NPR",
  "NZD",
  "OMR",
  "PAB",
  "PEN",
  "PGK",
  "PHP",
  "PKR",
  "PLN",
  "PYG",
  "QAR",
  "RON",
  "RSD",
  "RUB",
  "RWF",
  "SAR",
  "SBD",
  "SCR",
  "SDG",
  "SEK",
  "SGD",
  "SHP",
  "SLE",
  "SOS",
  "SRD",
  "SSP",
  "STN",
  "SYP",
  "SZL",
  "THB",
  "TJS",
  "TMT",
  "TND",
  "TOP",
  "TRY",
  "TTD",
  "TWD",
  "TZS",
  "UAH",
  "UGX",
  "USD",
  "UYU",
  "UZS",
  "VED",
  "VES",
  "VND",
  "VUV",
  "WST",
  "XAF",
  "XCD",
  "XOF",
  "XPF",
  "YER",
  "ZAR",
  "ZMW",
  "ZWL"
]);
function isValidCurrency(code) {
  return ISO4217_CURRENCIES.has(code.toUpperCase());
}
function diffRateTable(oldT, newT) {
  const norm = (t2) => {
    const m = /* @__PURE__ */ new Map();
    for (const [k, v] of Object.entries(t2)) {
      const c = k.trim().toUpperCase();
      if (c) m.set(c, v);
    }
    return m;
  };
  const a = norm(oldT);
  const b = norm(newT);
  const changes = [];
  for (const c of Array.from(/* @__PURE__ */ new Set([...a.keys(), ...b.keys()])).sort()) {
    const o = a.get(c);
    const n = b.get(c);
    const same = o !== void 0 && n !== void 0 && o.rate === n.rate && o.asOf === n.asOf;
    if (same) continue;
    const ch = { currency: c };
    if (o !== void 0) ch.old = o;
    if (n !== void 0) ch.new = n;
    changes.push(ch);
  }
  return changes;
}
function convertToBase(amount, from, base, rate) {
  if (from === base) return amount;
  return round2(amount * rate);
}
function txBaseAmount(t2, base) {
  return convertToBase(t2.amount, t2.currency, base, t2.rate ?? 1);
}
function convertBalancesToBase(balances, accounts, rates, base, logger) {
  const out = /* @__PURE__ */ new Map();
  const warned = /* @__PURE__ */ new Set();
  for (const a of accounts) {
    const bal = balances.get(a.id) ?? 0;
    const entry = rates[a.currency];
    const rate = entry?.rate ?? 1;
    if (!entry && a.currency && a.currency !== base && !warned.has(a.currency)) {
      warned.add(a.currency);
      const msg = `\u8D26\u6237\u5E01\u79CD ${a.currency} \u7F3A\u5931\u6C47\u7387\uFF0C\u6309 1 \u56DE\u9000`;
      if (logger) logger.warn("fx", msg, { currency: a.currency });
      else console.warn(`[fx] ${msg}`);
    }
    out.set(a.id, convertToBase(bal, a.currency, base, rate));
  }
  return out;
}
function currencyOptions(rates, accounts, base) {
  const set = /* @__PURE__ */ new Set([base, ...Object.keys(rates)]);
  for (const a of accounts) {
    if (a.currency) set.add(a.currency);
  }
  return Array.from(set).sort();
}
var CURRENCY_CN = {
  AED: "\u963F\u8054\u914B\u8FEA\u62C9\u59C6",
  AFN: "\u963F\u5BCC\u6C57\u5C3C",
  ALL: "\u963F\u5C14\u5DF4\u5C3C\u4E9A\u5217\u514B",
  AMD: "\u4E9A\u7F8E\u5C3C\u4E9A\u5FB7\u62C9\u59C6",
  ANG: "\u8377\u5C5E\u5B89\u7684\u5217\u65AF\u76FE",
  AOA: "\u5B89\u54E5\u62C9\u5BBD\u624E",
  ARS: "\u963F\u6839\u5EF7\u6BD4\u7D22",
  AUD: "\u6FB3\u5143",
  AWG: "\u963F\u9C81\u5DF4\u5F17\u7F57\u6797",
  AZN: "\u963F\u585E\u62DC\u7586\u9A6C\u7EB3\u7279",
  BAM: "\u6CE2\u9ED1\u9A6C\u514B",
  BBD: "\u5DF4\u5DF4\u591A\u65AF\u5143",
  BDT: "\u5B5F\u52A0\u62C9\u5854\u5361",
  BGN: "\u4FDD\u52A0\u5229\u4E9A\u5217\u5F17",
  BHD: "\u5DF4\u6797\u7B2C\u7EB3\u5C14",
  BIF: "\u5E03\u9686\u8FEA\u6CD5\u90CE",
  BMD: "\u767E\u6155\u5927\u5143",
  BND: "\u6587\u83B1\u5143",
  BOB: "\u73BB\u5229\u7EF4\u4E9A\u8BFA",
  BRL: "\u5DF4\u897F\u96F7\u4E9A\u5C14",
  BSD: "\u5DF4\u54C8\u9A6C\u5143",
  BTN: "\u4E0D\u4E39\u52AA\u5C14\u7279\u9C81\u59C6",
  BWP: "\u535A\u8328\u74E6\u7EB3\u666E\u62C9",
  BYN: "\u767D\u4FC4\u7F57\u65AF\u5362\u5E03",
  BZD: "\u4F2F\u5229\u5179\u5143",
  CAD: "\u52A0\u5143",
  CDF: "\u521A\u679C\u6CD5\u90CE",
  CHF: "\u745E\u58EB\u6CD5\u90CE",
  CLP: "\u667A\u5229\u6BD4\u7D22",
  CNY: "\u4EBA\u6C11\u5E01",
  COP: "\u54E5\u4F26\u6BD4\u4E9A\u6BD4\u7D22",
  CRC: "\u54E5\u65AF\u8FBE\u9ECE\u52A0\u79D1\u6717",
  CUP: "\u53E4\u5DF4\u6BD4\u7D22",
  CVE: "\u4F5B\u5F97\u89D2\u57C3\u65AF\u5E93\u591A",
  CZK: "\u6377\u514B\u514B\u6717",
  DJF: "\u5409\u5E03\u63D0\u6CD5\u90CE",
  DKK: "\u4E39\u9EA6\u514B\u6717",
  DOP: "\u591A\u7C73\u5C3C\u52A0\u6BD4\u7D22",
  DZD: "\u963F\u5C14\u53CA\u5229\u4E9A\u7B2C\u7EB3\u5C14",
  EGP: "\u57C3\u53CA\u9551",
  ERN: "\u5384\u7ACB\u7279\u91CC\u4E9A\u7EB3\u514B\u6CD5",
  ETB: "\u57C3\u585E\u4FC4\u6BD4\u4E9A\u6BD4\u5C14",
  EUR: "\u6B27\u5143",
  FJD: "\u6590\u6D4E\u5143",
  FKP: "\u798F\u514B\u5170\u7FA4\u5C9B\u9551",
  GBP: "\u82F1\u9551",
  GEL: "\u683C\u9C81\u5409\u4E9A\u62C9\u91CC",
  GHS: "\u52A0\u7EB3\u585E\u5730",
  GIP: "\u76F4\u5E03\u7F57\u9640\u9551",
  GMD: "\u5188\u6BD4\u4E9A\u8FBE\u62C9\u897F",
  GNF: "\u51E0\u5185\u4E9A\u6CD5\u90CE",
  GTQ: "\u5371\u5730\u9A6C\u62C9\u683C\u67E5\u5C14",
  GYD: "\u572D\u4E9A\u90A3\u5143",
  HKD: "\u6E2F\u5143",
  HNL: "\u6D2A\u90FD\u62C9\u65AF\u4F26\u76AE\u62C9",
  HRK: "\u514B\u7F57\u5730\u4E9A\u5E93\u7EB3",
  HTG: "\u6D77\u5730\u53E4\u5FB7",
  HUF: "\u5308\u7259\u5229\u798F\u6797",
  IDR: "\u5370\u5C3C\u76FE",
  ILS: "\u4EE5\u8272\u5217\u65B0\u8C22\u514B\u5C14",
  INR: "\u5370\u5EA6\u5362\u6BD4",
  IQD: "\u4F0A\u62C9\u514B\u7B2C\u7EB3\u5C14",
  IRR: "\u4F0A\u6717\u91CC\u4E9A\u5C14",
  ISK: "\u51B0\u5C9B\u514B\u6717",
  JMD: "\u7259\u4E70\u52A0\u5143",
  JOD: "\u7EA6\u65E6\u7B2C\u7EB3\u5C14",
  JPY: "\u65E5\u5143",
  KES: "\u80AF\u5C3C\u4E9A\u5148\u4EE4",
  KGS: "\u5409\u5C14\u5409\u65AF\u65AF\u5766\u7D22\u59C6",
  KHR: "\u67EC\u57D4\u5BE8\u745E\u5C14",
  KMF: "\u79D1\u6469\u7F57\u6CD5\u90CE",
  KPW: "\u671D\u9C9C\u5706",
  KRW: "\u97E9\u5143",
  KWD: "\u79D1\u5A01\u7279\u7B2C\u7EB3\u5C14",
  KYD: "\u5F00\u66FC\u7FA4\u5C9B\u5143",
  KZT: "\u54C8\u8428\u514B\u65AF\u5766\u575A\u6208",
  LAK: "\u8001\u631D\u57FA\u666E",
  LBP: "\u9ECE\u5DF4\u5AE9\u9551",
  LKR: "\u65AF\u91CC\u5170\u5361\u5362\u6BD4",
  LRD: "\u5229\u6BD4\u91CC\u4E9A\u5143",
  LSL: "\u83B1\u7D22\u6258\u6D1B\u8482",
  LYD: "\u5229\u6BD4\u4E9A\u7B2C\u7EB3\u5C14",
  MAD: "\u6469\u6D1B\u54E5\u8FEA\u62C9\u59C6",
  MDL: "\u6469\u5C14\u591A\u74E6\u5217\u4F0A",
  MGA: "\u9A6C\u8FBE\u52A0\u65AF\u52A0\u963F\u91CC\u4E9A\u91CC",
  MKD: "\u5317\u9A6C\u5176\u987F\u7B2C\u7EB3\u5C14",
  MMK: "\u7F05\u7538\u5143",
  MNT: "\u8499\u53E4\u56FE\u683C\u91CC\u514B",
  MOP: "\u6FB3\u95E8\u5143",
  MRU: "\u6BDB\u91CC\u5854\u5C3C\u4E9A\u4E4C\u5409\u4E9A",
  MUR: "\u6BDB\u91CC\u6C42\u65AF\u5362\u6BD4",
  MVR: "\u9A6C\u5C14\u4EE3\u592B\u62C9\u83F2\u4E9A",
  MWK: "\u9A6C\u62C9\u7EF4\u514B\u74E6\u67E5",
  MXN: "\u58A8\u897F\u54E5\u6BD4\u7D22",
  MYR: "\u9A6C\u6765\u897F\u4E9A\u6797\u5409\u7279",
  MZN: "\u83AB\u6851\u6BD4\u514B\u6885\u8482\u5361\u5C14",
  NAD: "\u7EB3\u7C73\u6BD4\u4E9A\u5143",
  NGN: "\u5C3C\u65E5\u5229\u4E9A\u5948\u62C9",
  NIO: "\u5C3C\u52A0\u62C9\u74DC\u79D1\u591A\u5DF4",
  NOK: "\u632A\u5A01\u514B\u6717",
  NPR: "\u5C3C\u6CCA\u5C14\u5362\u6BD4",
  NZD: "\u65B0\u897F\u5170\u5143",
  OMR: "\u963F\u66FC\u91CC\u4E9A\u5C14",
  PAB: "\u5DF4\u62FF\u9A6C\u5DF4\u6CE2\u4E9A",
  PEN: "\u79D8\u9C81\u7D22\u5C14",
  PGK: "\u5DF4\u5E03\u4E9A\u65B0\u51E0\u5185\u4E9A\u57FA\u90A3",
  PHP: "\u83F2\u5F8B\u5BBE\u6BD4\u7D22",
  PKR: "\u5DF4\u57FA\u65AF\u5766\u5362\u6BD4",
  PLN: "\u6CE2\u5170\u5179\u7F57\u63D0",
  PYG: "\u5DF4\u62C9\u572D\u74DC\u62C9\u5C3C",
  QAR: "\u5361\u5854\u5C14\u91CC\u4E9A\u5C14",
  RON: "\u7F57\u9A6C\u5C3C\u4E9A\u5217\u4F0A",
  RSD: "\u585E\u5C14\u7EF4\u4E9A\u7B2C\u7EB3\u5C14",
  RUB: "\u4FC4\u7F57\u65AF\u5362\u5E03",
  RWF: "\u5362\u65FA\u8FBE\u6CD5\u90CE",
  SAR: "\u6C99\u7279\u91CC\u4E9A\u5C14",
  SBD: "\u6240\u7F57\u95E8\u7FA4\u5C9B\u5143",
  SCR: "\u585E\u820C\u5C14\u5362\u6BD4",
  SDG: "\u82CF\u4E39\u9551",
  SEK: "\u745E\u5178\u514B\u6717",
  SGD: "\u65B0\u52A0\u5761\u5143",
  SHP: "\u5723\u8D6B\u52D2\u62FF\u9551",
  SLE: "\u585E\u62C9\u5229\u6602\u5229\u6602",
  SOS: "\u7D22\u9A6C\u91CC\u5148\u4EE4",
  SRD: "\u82CF\u91CC\u5357\u5143",
  SSP: "\u5357\u82CF\u4E39\u9551",
  STN: "\u5723\u591A\u7F8E\u591A\u5E03\u62C9",
  SYP: "\u53D9\u5229\u4E9A\u9551",
  SZL: "\u65AF\u5A01\u58EB\u5170\u91CC\u5170\u5409\u5C3C",
  THB: "\u6CF0\u94E2",
  TJS: "\u5854\u5409\u514B\u65AF\u5766\u7D22\u83AB\u5C3C",
  TMT: "\u571F\u5E93\u66FC\u65AF\u5766\u9A6C\u7EB3\u7279",
  TND: "\u7A81\u5C3C\u65AF\u7B2C\u7EB3\u5C14",
  TOP: "\u6C64\u52A0\u6F58\u52A0",
  TRY: "\u571F\u8033\u5176\u91CC\u62C9",
  TTD: "\u7279\u7ACB\u5C3C\u8FBE\u548C\u591A\u5DF4\u54E5\u5143",
  TWD: "\u65B0\u53F0\u5E01",
  TZS: "\u5766\u6851\u5C3C\u4E9A\u5148\u4EE4",
  UAH: "\u4E4C\u514B\u5170\u683C\u91CC\u592B\u7EB3",
  UGX: "\u4E4C\u5E72\u8FBE\u5148\u4EE4",
  USD: "\u7F8E\u5143",
  UYU: "\u4E4C\u62C9\u572D\u6BD4\u7D22",
  UZS: "\u4E4C\u5179\u522B\u514B\u65AF\u5766\u82CF\u59C6",
  VED: "\u59D4\u5185\u745E\u62C9\u73BB\u5229\u74E6\u5C14",
  VES: "\u59D4\u5185\u745E\u62C9\u4E3B\u6743\u73BB\u5229\u74E6\u5C14",
  VND: "\u8D8A\u5357\u76FE",
  VUV: "\u74E6\u52AA\u963F\u56FE\u74E6\u56FE",
  WST: "\u8428\u6469\u4E9A\u5854\u62C9",
  XAF: "\u4E2D\u975E\u6CD5\u90CE",
  XCD: "\u4E1C\u52A0\u52D2\u6BD4\u5143",
  XOF: "\u897F\u975E\u6CD5\u90CE",
  XPF: "\u592A\u5E73\u6D0B\u6CD5\u90CE",
  YER: "\u4E5F\u95E8\u91CC\u4E9A\u5C14",
  ZAR: "\u5357\u975E\u5170\u7279",
  ZMW: "\u8D5E\u6BD4\u4E9A\u514B\u74E6\u67E5",
  ZWL: "\u6D25\u5DF4\u5E03\u97E6\u5143"
};
var CURRENCY_CATALOG = Array.from(ISO4217_CURRENCIES).sort().map((code) => ({ code, name: CURRENCY_CN[code] ?? code }));
var CN_BY_CODE = new Map(CURRENCY_CATALOG.map((c) => [c.code, c.name]));
function currencyCn(code) {
  return CN_BY_CODE.get(code.toUpperCase()) ?? code;
}
function currencyDisplayName(code, locale = "zh") {
  const up = code.toUpperCase();
  if (locale === "zh") return currencyCn(up);
  try {
    const n = new Intl.DisplayNames([locale], { type: "currency" }).of(up);
    return n && n !== up ? n : up;
  } catch {
    return up;
  }
}
var COMMON_ORDER = new Map(COMMON_CURRENCIES.map((code, i) => [code, i]));
function filterCurrencies(query, locale = "zh", used = []) {
  const q = query.trim().toLowerCase();
  const usedSet = usedCurrencies(used, "");
  const candidates = [
    ...Array.from(usedSet).map((code) => ({ code, name: currencyDisplayName(code, locale) })),
    ...CURRENCY_CATALOG.map((c) => ({ code: c.code, name: currencyDisplayName(c.code, locale) }))
  ];
  const seen = /* @__PURE__ */ new Set();
  const deduped = [];
  for (const c of candidates) {
    if (seen.has(c.code)) continue;
    seen.add(c.code);
    deduped.push(c);
  }
  const filtered = q ? deduped.filter((c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)) : deduped;
  return filtered.slice().sort((a, b) => {
    const ai = COMMON_ORDER.get(a.code);
    const bi = COMMON_ORDER.get(b.code);
    if (ai !== void 0 && bi !== void 0) return ai - bi;
    if (ai !== void 0) return -1;
    if (bi !== void 0) return 1;
    return a.code.localeCompare(b.code);
  });
}
function orderedCurrencyCatalog(locale = "zh", used = []) {
  const usedSet = usedCurrencies(used, "");
  const commonSet = new Set(COMMON_CURRENCIES);
  const commonCodes = [...COMMON_CURRENCIES];
  for (const code of usedSet) {
    if (!commonSet.has(code)) commonCodes.push(code);
  }
  const common = commonCodes.map((code) => ({ code, name: currencyDisplayName(code, locale) }));
  const rest = CURRENCY_CATALOG.filter((c) => !commonSet.has(c.code)).map((c) => ({ code: c.code, name: currencyDisplayName(c.code, locale) }));
  return [
    { labelKey: "currency.group.common", items: common },
    { labelKey: "currency.group.all", count: CURRENCY_CATALOG.length, items: rest }
  ];
}
function todayDateStr() {
  return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function rateRowsFromTable(rates) {
  return Object.entries(rates).map(([currency, e]) => ({
    id: crypto.randomUUID(),
    currency,
    rate: String(e.rate),
    asOf: e.asOf
  }));
}
function rateRowsToTable(rows, base) {
  const t2 = {};
  for (const r of rows) {
    const c = r.currency.trim().toUpperCase();
    if (!c || c === base) continue;
    const v = evaluateAmount(r.rate);
    if (!v.ok || v.value <= 0) continue;
    t2[c] = { rate: round2(v.value), asOf: r.asOf.trim() };
  }
  return t2;
}
function usedCurrencies(codes, base) {
  const b = base.trim().toUpperCase();
  const s = /* @__PURE__ */ new Set();
  for (const c of codes) {
    const up = c?.trim().toUpperCase();
    if (up && up !== b) s.add(up);
  }
  return s;
}
function missingRateRows(rates, used) {
  const inTable = new Set(Object.keys(rates).map((c) => c.toUpperCase()));
  return Array.from(used).filter((c) => !inTable.has(c)).sort().map((c) => ({ id: `pending:${c}`, currency: c, rate: "", asOf: todayDateStr() }));
}
function rateRowsWithPending(rates, codes, base) {
  return [
    ...rateRowsFromTable(rates),
    ...missingRateRows(rates, usedCurrencies(codes, base))
  ];
}
function validateRateRows(rows, base, isoExempt) {
  const invalid = [];
  const seen = /* @__PURE__ */ new Set();
  const duplicates = [];
  const missingRate = [];
  const baseRows = [];
  let emptyRows = 0;
  for (const r of rows) {
    const c = r.currency.trim().toUpperCase();
    if (!c) {
      emptyRows++;
      continue;
    }
    if (c === base) {
      baseRows.push(c);
      continue;
    }
    if (!isValidCurrency(c) && !isoExempt?.has(c)) {
      invalid.push(c);
      continue;
    }
    const v = evaluateAmount(r.rate);
    if (!v.ok || v.value <= 0) {
      missingRate.push(c);
      continue;
    }
    if (seen.has(c)) {
      duplicates.push(c);
    } else {
      seen.add(c);
    }
  }
  return { invalid, duplicates, missingRate, emptyRows, baseRows };
}

// ../../packages/core/src/accountPlan.ts
var DEFAULT_PLAN_GROUPING_MODE = "type-group";
var UNMAPPED_PLAN_GROUP = "__other__";
function isPlanTargetable(account, settings) {
  if (account.type === "person") return false;
  return accountKindOf(settings, account.type) !== "liability";
}
var PLAN_BAND_NEAR_LOW = 0.9;
var PLAN_BAND_NEAR_HIGH = 1.1;
function planBand(progress) {
  if (progress === void 0) return void 0;
  if (progress > PLAN_BAND_NEAR_HIGH) return "excess";
  if (progress >= PLAN_BAND_NEAR_LOW) return "near";
  return "short";
}
function isOffPlanBand(progress) {
  const band = planBand(progress);
  return band !== void 0 && band !== "near";
}
var PLAN_MET_TOLERANCE = 0.03;
function isPlanMet(progress) {
  return progress !== void 0 && Math.abs(progress - 1) <= PLAN_MET_TOLERANCE + 1e-9;
}
function validTargetAmount(n) {
  const v = typeof n === "number" && Number.isFinite(n) ? n : NaN;
  if (!(v > 0)) return null;
  const r = round2(v);
  return r > 0 ? r : null;
}
function groupKeyOf(mode, key) {
  return mode + "::" + key;
}
function normalizePlanTargets(input) {
  const byAccount = /* @__PURE__ */ new Map();
  const byGroup = /* @__PURE__ */ new Map();
  for (const t2 of input) {
    const amount = t2 && validTargetAmount(t2.targetBalance);
    if (amount == null) continue;
    if (t2.kind === "account") {
      const id = typeof t2.accountId === "string" ? t2.accountId.trim() : "";
      if (!id) continue;
      byAccount.set(id, { kind: "account", accountId: id, targetBalance: amount });
    } else if (t2.kind === "group") {
      const key = typeof t2.key === "string" ? t2.key.trim() : "";
      if (!key || !t2.mode) continue;
      byGroup.set(groupKeyOf(t2.mode, key), { kind: "group", mode: t2.mode, key, targetBalance: amount });
    }
  }
  return [...byAccount.values(), ...byGroup.values()];
}
function setAccountTarget(list, accountId, targetBalance) {
  const amount = validTargetAmount(targetBalance);
  const id = accountId.trim();
  if (amount == null || !id) return [...list];
  const rest = list.filter((t2) => t2.kind !== "account" || t2.accountId !== id);
  return [...rest, { kind: "account", accountId: id, targetBalance: amount }];
}
function removeAccountTarget(list, accountId) {
  const id = accountId.trim();
  if (!id) return [...list];
  return list.filter((t2) => t2.kind !== "account" || t2.accountId !== id);
}
function setGroupTarget(list, mode, key, targetBalance) {
  const amount = validTargetAmount(targetBalance);
  const k = key.trim();
  if (amount == null || !mode || !k) return [...list];
  const rest = list.filter((t2) => t2.kind !== "group" || t2.mode !== mode || t2.key !== k);
  return [...rest, { kind: "group", mode, key: k, targetBalance: amount }];
}
function removeGroupTarget(list, mode, key) {
  const k = key.trim();
  if (!mode || !k) return [...list];
  return list.filter((t2) => t2.kind !== "group" || t2.mode !== mode || t2.key !== k);
}
function computeAccountPlanReport(opts) {
  const { transactions, targets } = opts;
  const accounts = opts.accounts.filter((a) => !isOffStatsAccount(a));
  const mode = opts.mode ?? DEFAULT_PLAN_GROUPING_MODE;
  const settings = opts.accountTypeSettings;
  const rates = opts.rates ?? {};
  const base = opts.base ?? "CNY";
  const balances = computeBalances(transactions, accounts);
  const accountTargetById = /* @__PURE__ */ new Map();
  const groupTargetByKey = /* @__PURE__ */ new Map();
  for (const t2 of normalizePlanTargets(targets)) {
    if (t2.kind === "account") accountTargetById.set(t2.accountId, t2.targetBalance);
    else groupTargetByKey.set(groupKeyOf(t2.mode, t2.key), t2.targetBalance);
  }
  const rowByAccount = /* @__PURE__ */ new Map();
  for (const a of accounts) {
    if (!isPlanTargetable(a, settings)) continue;
    const native = balances.get(a.id) ?? round2(a.openingBalance);
    const rate = rates[a.currency]?.rate ?? 1;
    const baseAmount = convertToBase(native, a.currency, base, rate);
    const row = {
      accountId: a.id,
      currency: a.currency,
      name: a.name,
      native,
      base: baseAmount
    };
    const accountTarget = accountTargetById.get(a.id);
    if (accountTarget !== void 0) {
      row.target = accountTarget;
      row.diff = round2(accountTarget - baseAmount);
      row.progress = baseAmount / accountTarget;
    }
    rowByAccount.set(a.id, row);
  }
  let buckets;
  if (settings) {
    buckets = groupAccounts(mode, accounts, { settings, baseCurrency: base }).map((g) => ({
      key: g.id,
      items: g.items
    }));
  } else {
    buckets = [
      { key: UNMAPPED_PLAN_GROUP, items: [...accounts].sort((a, b) => a.name.localeCompare(b.name, "zh")) }
    ];
  }
  let accountTargetedCount = 0;
  for (const row of rowByAccount.values()) if (row.target !== void 0) accountTargetedCount += 1;
  const groups = [];
  let sumTarget = 0;
  let sumActual = 0;
  let plannedGroups = 0;
  for (const b of buckets) {
    const rows = b.items.map((a) => rowByAccount.get(a.id)).filter((r) => r !== void 0);
    if (rows.length === 0) continue;
    const groupTargetAmount = groupTargetByKey.get(groupKeyOf(mode, b.key));
    const groupTargetMode = groupTargetAmount !== void 0;
    const wholeActual = round2(rows.reduce((s, r) => s + r.base, 0));
    let targetSum = 0;
    let actualSum = wholeActual;
    if (!groupTargetMode) {
      targetSum = round2(rows.reduce((s, r) => r.target !== void 0 ? s + r.target : s, 0));
      actualSum = round2(rows.reduce((s, r) => r.target !== void 0 ? s + r.base : s, 0));
    } else {
      targetSum = groupTargetAmount;
    }
    groups.push({
      key: b.key,
      planMode: groupTargetMode ? "group" : "account",
      rows,
      accountTargetedCount: rows.filter((r) => r.target !== void 0).length,
      hasGroupTarget: groupTargetMode,
      wholeActual,
      target: targetSum,
      actualBase: actualSum,
      diff: round2(targetSum - actualSum),
      ...targetSum > 0 ? { progress: actualSum / targetSum } : {}
    });
    if (targetSum > 0) {
      plannedGroups += 1;
      sumTarget += targetSum;
      sumActual += actualSum;
    }
  }
  sumTarget = round2(sumTarget);
  sumActual = round2(sumActual);
  const availableBase = round2([...rowByAccount.values()].reduce((s, r) => s + r.base, 0));
  return {
    groups,
    summary: {
      groupCount: groups.length,
      plannedGroups,
      accountTargetedCount,
      availableBase,
      target: sumTarget,
      actualBase: sumActual,
      diff: round2(sumTarget - sumActual),
      ...sumTarget > 0 ? { progress: sumActual / sumTarget } : {}
    }
  };
}

// ../../packages/core/src/id.ts
function newTxId() {
  return "tx_" + crypto.randomUUID();
}
function newAccountId() {
  return "acc_" + crypto.randomUUID();
}
function newCategoryId() {
  return "cat_" + crypto.randomUUID();
}
function nowISO() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function dateSep(locale) {
  return locale === "en" ? "/" : "-";
}
function formatLocalTimestamp(iso, locale) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  const s = dateSep(locale);
  return `${d.getFullYear()}${s}${pad(d.getMonth() + 1)}${s}${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function isoToDateStr(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function isoToMonthStr(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}`;
}
function formatDateDisplay(ymd, locale) {
  return locale === "en" && /^\d{4}-\d{2}-\d{2}$/.test(ymd) ? ymd.replace(/-/g, "/") : ymd;
}
function formatMonthDisplay(ym, locale) {
  return locale === "en" && /^\d{4}-\d{2}$/.test(ym) ? ym.replace("-", "/") : ym;
}
function isoToYearNum(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return NaN;
  return d.getFullYear();
}
function isoToDatetimeLocal(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
function dateToLocalISO(d) {
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  const abs = Math.abs(off);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}${sign}${p(Math.floor(abs / 60))}:${p(abs % 60)}`;
}
function nowLocalISO() {
  return dateToLocalISO(/* @__PURE__ */ new Date());
}
function localDateStartISO(year, monthOneBased, day) {
  return dateToLocalISO(new Date(year, monthOneBased - 1, day, 0, 0, 0, 0));
}
function datetimeLocalToISO(input) {
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return nowLocalISO();
  return dateToLocalISO(d);
}
function datetimeLocalToISOStrict(input) {
  const trimmed = input.trim();
  if (trimmed === "") return null;
  const d = new Date(trimmed);
  if (Number.isNaN(d.getTime())) return null;
  return dateToLocalISO(d);
}
function nowDatetimeLocal() {
  return isoToDatetimeLocal(nowISO());
}

// ../../packages/core/src/i18n.ts
var supportedLocales = ["zh", "en"];
var defaultLocale = "zh";
function isSupportedLocale(x) {
  return typeof x === "string" && supportedLocales.includes(x);
}

// ../../packages/core/src/errors.ts
var AppError = class extends Error {
  /** i18n 错误码（= 两端字典 key）。两端 `formatError(e)` 据此 `t(code)` 翻译。 */
  code;
  constructor(code, message) {
    super(message);
    this.name = "AppError";
    this.code = code;
  }
};

// ../../packages/core/src/dateRange.ts
function todayDateInput() {
  const d = /* @__PURE__ */ new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function monthsAgoDateInput(n) {
  const d = /* @__PURE__ */ new Date();
  d.setMonth(d.getMonth() - n);
  const p = (n2) => String(n2).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function firstOfMonth() {
  const d = /* @__PURE__ */ new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-01`;
}
function firstOfYear() {
  return `${(/* @__PURE__ */ new Date()).getFullYear()}-01-01`;
}
function yearsAgoDateInput(n) {
  const d = /* @__PURE__ */ new Date();
  d.setFullYear(d.getFullYear() - n);
  const p = (n2) => String(n2).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function earliestDataDate(transactions) {
  const now = /* @__PURE__ */ new Date();
  let ey = now.getFullYear();
  let em = now.getMonth() + 1;
  for (const t2 of transactions) {
    const ym = isoToMonthStr(t2.ts);
    if (!ym) continue;
    const y = Number(ym.slice(0, 4));
    const m = Number(ym.slice(5, 7));
    if (y < ey || y === ey && m < em) {
      ey = y;
      em = m;
    }
  }
  const p = (n) => String(n).padStart(2, "0");
  return `${ey}-${p(em)}-01`;
}
function rangeStartDate(key, earliestData) {
  switch (key) {
    case "thisMonth":
      return firstOfMonth();
    case "last1m":
      return monthsAgoDateInput(1);
    case "last3m":
      return monthsAgoDateInput(3);
    case "thisYear":
      return firstOfYear();
    case "last6y":
      return yearsAgoDateInput(6);
    case "all":
      return earliestData ?? "1970-01-01";
  }
}
function dateOnlyToLocalISOStart(dateOnly) {
  const parts = dateOnly.split("-").map(Number);
  return localDateStartISO(parts[0] ?? 0, parts[1] ?? 1, parts[2] ?? 1);
}
function rangeBounds(key, earliestData) {
  const start = dateOnlyToLocalISOStart(rangeStartDate(key, earliestData));
  const tp = todayDateInput().split("-").map(Number);
  const end = localDateStartISO(tp[0] ?? 0, tp[1] ?? 1, (tp[2] ?? 1) + 1);
  return { start, end };
}
function rangeDateBounds(key, earliestData) {
  return { start: rangeStartDate(key, earliestData), end: todayDateInput() };
}

// ../../packages/core/src/backupScheduling.ts
var MS_PER_DAY = 864e5;
function shouldAutoBackup(input) {
  if (!input.config.backupEnabled) return false;
  if (input.lastBackupMs <= 0) return true;
  const intervalMs = input.config.backupIntervalDays * MS_PER_DAY;
  return input.nowMs - input.lastBackupMs > intervalMs;
}
function selectAutoBackupsToPrune(entries, keep) {
  if (keep < 1) return [];
  const autos = entries.filter((e) => e.name.startsWith("auto-"));
  if (autos.length <= keep) return [];
  const sorted = [...autos].sort((a, b) => b.mtime - a.mtime);
  return sorted.slice(keep);
}

// ../../packages/core/src/rateClient.ts
var DEFAULT_RATE_CONFIG = {};
var DEFAULT_RATE_REFRESH_DAYS = 7;
var RATE_REFRESH_DAYS_MIN = 1;
var RATE_REFRESH_DAYS_MAX = 365;
function normalizeRateRefreshDays(days) {
  if (typeof days !== "number" || !Number.isFinite(days)) return DEFAULT_RATE_REFRESH_DAYS;
  const n = Math.floor(days);
  if (n < RATE_REFRESH_DAYS_MIN) return DEFAULT_RATE_REFRESH_DAYS;
  return Math.min(n, RATE_REFRESH_DAYS_MAX);
}
function isRateRefreshDue(cfg, nowMs) {
  if (!cfg.autoRefresh) return false;
  if (!cfg.lastSuccess) return true;
  const last = Date.parse(cfg.lastSuccess);
  if (Number.isNaN(last)) return true;
  const days = normalizeRateRefreshDays(cfg.refreshDays);
  return nowMs - last >= days * MS_PER_DAY;
}
function parseRateResponse(json, base, asOfFallback) {
  if (!json || typeof json !== "object") return null;
  const obj = json;
  const rates = obj.rates;
  if (!rates || typeof rates !== "object") return null;
  const asOf = typeof obj.date === "string" && obj.date.trim() !== "" ? obj.date : asOfFallback;
  const baseUpper = base.toUpperCase();
  const out = {};
  let count = 0;
  for (const [code, value] of Object.entries(rates)) {
    if (typeof code !== "string") continue;
    const c = code.toUpperCase().trim();
    if (!c || c === baseUpper) continue;
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) continue;
    const rate = round2(1 / value);
    if (!(rate > 0)) continue;
    out[c] = { rate, asOf };
    count++;
  }
  return count > 0 ? out : null;
}
function mergeRatesByVisible(local, fetched, visible) {
  const keep = /* @__PURE__ */ new Set();
  for (const c of visible) {
    const norm = c.trim().toUpperCase();
    if (norm) keep.add(norm);
  }
  const merged = {};
  let updated = 0;
  for (const c of keep) {
    const fresh = fetched[c];
    if (fresh) {
      merged[c] = fresh;
      updated++;
    } else {
      const old = local[c];
      if (old) merged[c] = old;
    }
  }
  return { merged, updated };
}
function latestRateDate(rates) {
  let out;
  for (const e of Object.values(rates)) {
    if (e.asOf && (!out || e.asOf > out)) out = e.asOf;
  }
  return out;
}
function rebaseRateTable(local, oldBase, newBase, fetched, asOfFallback) {
  const ob = oldBase.trim().toUpperCase();
  const nb = newBase.trim().toUpperCase();
  if (ob === nb) return { ...local };
  const nbEntry = local[nb];
  const oldBaseToNew = fetched[ob]?.rate ?? (nbEntry?.rate ? round2(1 / nbEntry.rate) : 1);
  const out = {};
  const codes = new Set(Object.keys(local).map((c) => c.toUpperCase()));
  codes.add(ob);
  codes.delete(nb);
  for (const c of codes) {
    if (c === ob) {
      out[c] = fetched[ob] ?? { rate: round2(oldBaseToNew), asOf: asOfFallback };
      continue;
    }
    const fresh = fetched[c];
    if (fresh) {
      out[c] = fresh;
      continue;
    }
    const old = local[c];
    if (old) {
      out[c] = { rate: round2(old.rate * oldBaseToNew), asOf: old.asOf };
    } else {
      out[c] = { rate: 1, asOf: asOfFallback };
    }
  }
  return out;
}

// ../../packages/core/src/noteAmount.ts
function extractAmountFromNote(text) {
  if (typeof text !== "string" || text.length === 0) return null;
  const numRe = /\d[\d,]*(?:\.\d+)?/g;
  const moneyPrefix = /* @__PURE__ */ new Set(["\xA5", "\uFFE5", "$", "\uFF04"]);
  const moneySuffix = /* @__PURE__ */ new Set(["\u5143", "\u5706", "\u5757"]);
  const currencyWordBefore = ["\u4EBA\u6C11\u5E01", "\u7F8E\u5143", "\u6E2F\u5E01", "\u6B27\u5143", "\u65E5\u5143", "\u82F1\u9551"];
  const nonAmountLabelBefore = ["\u8D26\u53F7", "\u5C3E\u53F7", "\u5361\u53F7", "\u4F59\u989D"];
  const excludedSuffix = /* @__PURE__ */ new Set([
    "\u676F",
    "\u4E2A",
    "\u4EF6",
    "\u74F6",
    "\u4EFD",
    "\u76D2",
    "\u5305",
    "\u6B21",
    "\u8D9F",
    "\u5347",
    "\u65A4",
    "\u4E24",
    "\u514B",
    "\u6761",
    "\u5F20",
    "\u672C",
    "\u9875",
    "\u5957",
    "\u697C",
    "\u5C42",
    "\u5C81",
    "\u4EBA",
    "\u8DEF",
    "\u53F7",
    "\u5E74",
    "\u6708",
    "\u65E5",
    "\u65F6",
    "\u70B9",
    "\u5206",
    "\u79D2",
    "\u6BEB"
  ]);
  const toks = [];
  let m;
  numRe.lastIndex = 0;
  while ((m = numRe.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    const before = start > 0 ? text[start - 1] : "";
    const after = end < text.length ? text[end] : "";
    const rest = end < text.length ? text.slice(end) : "";
    const beforeText = text.slice(0, start);
    if (before === ":" || before === "\uFF1A") {
      const prev = start > 1 ? text[start - 2] : "";
      if (/\d/.test(prev)) continue;
    }
    if (after === ":" || after === "\uFF1A") {
      const next = end + 1 < text.length ? text[end + 1] : "";
      if (/\d/.test(next)) continue;
    }
    if (after && excludedSuffix.has(after)) continue;
    if (/^(ml|kg|l(?![a-z]))/i.test(rest)) continue;
    if (nonAmountLabelBefore.some(
      (w) => beforeText.endsWith(w) || beforeText.endsWith(`${w}\u4E3A`) || beforeText.endsWith(`${w}\u662F`)
    ))
      continue;
    const cleaned = m[0].replace(/,/g, "");
    const val = Number(cleaned);
    if (!Number.isFinite(val) || val <= 0) continue;
    const isMoney = before !== "" && moneyPrefix.has(before) || after !== "" && moneySuffix.has(after) || /^rmb/i.test(rest) || currencyWordBefore.some((w) => beforeText.endsWith(w));
    toks.push({ value: cleaned, type: isMoney ? "money" : "plain" });
  }
  const money = toks.find((t2) => t2.type === "money");
  if (money) return money.value;
  if (toks.length > 0) {
    const decimals = toks.filter((t2) => t2.value.includes("."));
    const pool = decimals.length > 0 ? decimals : toks;
    return pool[pool.length - 1].value;
  }
  return null;
}

// ../../packages/core/src/noteAccount.ts
function matchAccountFromNote(text, accounts) {
  if (typeof text !== "string" || text.length === 0) return null;
  const named = accounts.filter((a) => typeof a?.name === "string" && a.name.length > 0);
  if (named.length === 0) return null;
  const lower = text.toLowerCase();
  let best = null;
  let bestLen = -1;
  let tie = false;
  for (const a of named) {
    if (!lower.includes(a.name.toLowerCase())) continue;
    if (a.name.length > bestLen) {
      best = a.id;
      bestLen = a.name.length;
      tie = false;
    } else if (a.name.length === bestLen && a.id !== best) {
      tie = true;
    }
  }
  if (best !== null) return tie ? null : best;
  const best2 = /* @__PURE__ */ new Map();
  const record = (id, len, pos) => {
    const cur = best2.get(id);
    if (!cur || len > cur.len || len === cur.len && pos < cur.pos) best2.set(id, { len, pos });
  };
  for (const m of text.matchAll(/[\u4e00-\u9fff]{2,}/g)) {
    const run = m[0];
    const base = m.index ?? 0;
    for (const a of named) {
      if (a.name.length < 2) continue;
      const rev = subseqSpan(a.name, run);
      if (rev) record(a.id, rev.len, base + rev.pos);
      for (let s = 0; s + 1 < run.length; s++) {
        for (let e = run.length; e > s + 1; e--) {
          if (!isAnchoredSubsequence(run.slice(s, e), a.name)) continue;
          record(a.id, e - s, base + s);
          break;
        }
      }
    }
  }
  if (best2.size === 0) return null;
  const top = [...best2.entries()].sort((x, y) => y[1].len - x[1].len || x[1].pos - y[1].pos);
  if (top.length > 1 && top[0][1].len === top[1][1].len && top[0][1].pos === top[1][1].pos) return null;
  return top[0][0];
}
function isAnchoredSubsequence(query, name) {
  if (query[0] !== name[0]) return false;
  let i = 1;
  for (const ch of name.slice(1)) {
    if (i === query.length) break;
    if (ch === query[i]) i++;
  }
  return i === query.length;
}
function subseqSpan(query, run) {
  let j = -1;
  let first = -1;
  for (const ch of query) {
    const k = run.indexOf(ch, j + 1);
    if (k < 0) return null;
    if (first < 0) first = k;
    j = k;
  }
  return { len: j - first + 1, pos: first };
}

// ../../packages/core/src/fold.ts
function foldEvents(events, logger) {
  const latest = /* @__PURE__ */ new Map();
  for (const ev of events) {
    const key = ev.op === "upsert" ? ev.id : ev.targetId;
    const prev = latest.get(key);
    if (!prev || ev.updatedAt >= prev.updatedAt) {
      latest.set(key, ev);
    }
  }
  const entries = [];
  let warnedLegacyAdjust = false;
  for (const ev of latest.values()) {
    if (ev.op !== "upsert") continue;
    if (ev.type === "adjust") {
      if (!warnedLegacyAdjust) {
        if (logger) logger.warn("fold", "\u8DF3\u8FC7\u9057\u7559\u7684 adjust \u4E8B\u4EF6\uFF1B\u8BE5\u7C7B\u578B\u5DF2\u88AB\u79FB\u9664\uFF0C\u8BF7\u901A\u8FC7\u300C\u4FEE\u6539\u4F59\u989D\u300D\u91CD\u65B0\u767B\u8BB0\u3002");
        else console.warn("[foldEvents] \u8DF3\u8FC7\u9057\u7559\u7684 adjust \u4E8B\u4EF6\uFF1B\u8BE5\u7C7B\u578B\u5DF2\u88AB\u79FB\u9664\uFF0C\u8BF7\u901A\u8FC7\u300C\u4FEE\u6539\u4F59\u989D\u300D\u91CD\u65B0\u767B\u8BB0\u3002");
        warnedLegacyAdjust = true;
      }
      continue;
    }
    entries.push([tsKey(ev.ts), toTransaction(ev)]);
  }
  entries.sort((a, b) => b[0] - a[0]);
  return entries.map(([, t2]) => t2);
}
function tsKey(ts2) {
  const t2 = Date.parse(ts2);
  return Number.isNaN(t2) ? 0 : t2;
}
function toTransaction(ev) {
  const {
    op: _op,
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    source: _source,
    device: _device,
    ...data
  } = ev;
  return data;
}
function detectTiedConflicts(events) {
  const top = /* @__PURE__ */ new Map();
  for (const ev of events) {
    const key = ev.op === "upsert" ? ev.id : ev.targetId;
    const cur = top.get(key);
    if (!cur) {
      top.set(key, { updatedAt: ev.updatedAt, count: 1 });
    } else if (ev.updatedAt > cur.updatedAt) {
      top.set(key, { updatedAt: ev.updatedAt, count: 1 });
    } else if (ev.updatedAt === cur.updatedAt) {
      cur.count += 1;
    }
  }
  return [...top.entries()].filter(([, v]) => v.count > 1).map(([id, v]) => ({ id, count: v.count }));
}

// ../../packages/core/src/logger.ts
var SENSITIVE_CTX_KEYS = /* @__PURE__ */ new Set([
  "amount",
  "toAmount",
  "rate",
  "openingBalance",
  "balance",
  "netWorth",
  "name",
  "accountName",
  "categoryName",
  "subcategoryName",
  "personName",
  "alias",
  "note",
  "remark",
  "memo",
  // 账本密码门禁：明文密码、哈希、盐绝不进诊断日志（仅可记操作类型/成败）
  "password",
  "oldPassword",
  "newPassword",
  "passwordHash",
  "passwordSalt"
]);
var REDACTED = "[redacted]";
function redactContext(ctx) {
  if (!ctx) return ctx;
  let out;
  for (const [k, v] of Object.entries(ctx)) {
    if (SENSITIVE_CTX_KEYS.has(k)) {
      if (out === void 0) out = { ...ctx };
      out[k] = REDACTED;
    }
  }
  return out ?? ctx;
}
function levelName(level) {
  if (level === 10 /* Debug */) return "DEBUG";
  if (level === 20 /* Info */) return "INFO";
  if (level === 30 /* Warn */) return "WARN";
  return "ERROR";
}

// ../../packages/core/src/listSort.ts
function sortTransactions(transactions, sort) {
  const indexed = transactions.map((t2, i) => [t2, i]);
  if (sort === "time-asc") {
    indexed.sort(([a, ai], [b, bi]) => {
      const cmp = Date.parse(a.ts) - Date.parse(b.ts);
      return cmp !== 0 ? cmp : ai - bi;
    });
  } else if (sort === "amount-desc") {
    indexed.sort(([a, ai], [b, bi]) => {
      const cmp = b.amount - a.amount;
      return cmp !== 0 ? cmp : Date.parse(b.ts) - Date.parse(a.ts) || bi - ai;
    });
  } else if (sort === "amount-asc") {
    indexed.sort(([a, ai], [b, bi]) => {
      const cmp = a.amount - b.amount;
      return cmp !== 0 ? cmp : Date.parse(a.ts) - Date.parse(b.ts) || ai - bi;
    });
  } else {
    indexed.sort(([a, ai], [b, bi]) => {
      const cmp = Date.parse(b.ts) - Date.parse(a.ts);
      return cmp !== 0 ? cmp : bi - ai;
    });
  }
  return indexed.map(([t2]) => t2);
}

// ../../packages/core/src/listFilter.ts
function filterAndSortTransactions(transactions, filters) {
  const query = filters.query.trim().toLowerCase();
  const list = transactions.filter((t2) => {
    if (filters.types.length > 0 && !filters.types.includes(t2.type)) return false;
    if (filters.accounts && filters.accounts.length > 0) {
      const selected = filters.accounts;
      if (![t2.account, t2.fromAccount, t2.toAccount, t2.person].some((f) => f && selected.includes(f))) return false;
    } else if (filters.account && ![t2.account, t2.fromAccount, t2.toAccount, t2.person].includes(filters.account)) return false;
    if (filters.uncategorized) {
      if (t2.category) return false;
    } else if (filters.category && t2.category !== filters.category) return false;
    if (filters.recurringRuleId && t2.recurringRuleId !== filters.recurringRuleId) return false;
    if (filters.minAmount != null && t2.amount < filters.minAmount) return false;
    if (filters.maxAmount != null && t2.amount > filters.maxAmount) return false;
    if (filters.from && isoToDateStr(t2.ts) < filters.from) return false;
    if (filters.to && isoToDateStr(t2.ts) > filters.to) return false;
    if (query) {
      const hay = [t2.note, t2.category, t2.subcategory].filter(Boolean).join(" ").toLowerCase();
      const queryNum = Number(query);
      const amountMatch = query.trim() !== "" && Number.isFinite(queryNum) && t2.amount === queryNum;
      if (!hay.includes(query) && !amountMatch) return false;
    }
    return true;
  });
  return sortTransactions(list, filters.sort);
}

// ../../packages/core/src/monthGroups.ts
function buildMonthGroups(sorted, opts) {
  const { sort, base, singleAccount = false, accountId, balanceByTxId = null } = opts;
  const useFlow = singleAccount && !!accountId;
  const order = [];
  const map = /* @__PURE__ */ new Map();
  for (const t2 of sorted) {
    const ym = isoToMonthStr(t2.ts);
    if (!ym) continue;
    let g = map.get(ym);
    if (!g) {
      g = { ym, txs: [], income: 0, expense: 0, net: 0 };
      map.set(ym, g);
      order.push(ym);
    }
    g.txs.push(t2);
    if (useFlow) {
      const delta = accountDelta(t2, accountId);
      if (delta > 0) g.income += delta;
      else if (delta < 0) g.expense += -delta;
    } else {
      const amt = txBaseAmount(t2, base);
      if (t2.type === "income") g.income += amt;
      else if (t2.type === "expense") g.expense += amt;
    }
  }
  return order.map((ym) => {
    const g = map.get(ym);
    if (!g) return { ym, txs: [], income: 0, expense: 0, net: 0 };
    const res = { ...g, income: round2(g.income), expense: round2(g.expense), net: round2(g.income - g.expense) };
    if (balanceByTxId) {
      const endTx = sort === "time-desc" ? g.txs[0] : g.txs[g.txs.length - 1];
      if (endTx) {
        const bal = balanceByTxId.get(endTx.id);
        if (bal != null) res.endBalance = bal;
      }
    }
    return res;
  });
}

// ../../packages/core/src/networth.ts
function computeNetWorth(transactions, accounts, opts) {
  const native = computeBalances(transactions, accounts);
  const balances = opts?.base ? convertBalancesToBase(native, accounts, opts.rates ?? {}, opts.base, opts.logger) : native;
  let totalAssets = 0;
  let totalLiabilities = 0;
  let creditPayable = 0;
  const receivables = [];
  const payables = [];
  for (const a of accounts) {
    if (isOffStatsAccount(a)) continue;
    const bal = balances.get(a.id) ?? 0;
    if (a.type === "person") {
      if (bal > 0) {
        totalAssets += bal;
        receivables.push({ accountId: a.id, name: a.name, amount: bal });
      } else if (bal < 0) {
        totalLiabilities += -bal;
        payables.push({ accountId: a.id, name: a.name, amount: -bal });
      }
      continue;
    }
    if (accountKindOf(opts?.accountTypeSettings, a.type) === "liability") {
      if (bal < 0) {
        totalLiabilities += -bal;
        if (a.type === "credit") creditPayable += -bal;
      } else {
        totalAssets += bal;
      }
      continue;
    }
    totalAssets += bal;
  }
  return {
    totalAssets: round2(totalAssets),
    totalLiabilities: round2(totalLiabilities),
    netWorth: round2(totalAssets - totalLiabilities),
    creditPayable: round2(creditPayable),
    receivables: receivables.map((r) => ({ ...r, amount: round2(r.amount) })),
    payables: payables.map((p) => ({ ...p, amount: round2(p.amount) }))
  };
}
function tsMs2(ts2) {
  const t2 = Date.parse(ts2);
  return Number.isNaN(t2) ? 0 : t2;
}
var pad2 = (n) => String(n).padStart(2, "0");
function netWorthSeries(transactions, accounts, startYM, monthsCount, opts) {
  const parts = startYM.split("-").map(Number);
  const sy = parts[0] ?? 0;
  const sm = parts[1] ?? 1;
  const sorted = [...transactions].sort((a, b) => tsMs2(a.ts) - tsMs2(b.ts));
  const points = [];
  const cumulative = [];
  let cursor = 0;
  for (let i = 0; i < monthsCount; i++) {
    const d = new Date(Date.UTC(sy, sm - 1 + i, 1));
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + 1;
    const cutoff = Date.parse(localDateStartISO(y, m + 1, 1));
    while (cursor < sorted.length) {
      const t2 = sorted[cursor];
      if (t2 && tsMs2(t2.ts) < cutoff) {
        cumulative.push(t2);
        cursor += 1;
      } else {
        break;
      }
    }
    const nw = computeNetWorth(cumulative, accounts, opts);
    points.push({
      bucket: `${y}-${pad2(m)}`,
      totalAssets: nw.totalAssets,
      totalLiabilities: nw.totalLiabilities,
      netWorth: nw.netWorth
    });
  }
  return points;
}
function netWorthYearlySeries(transactions, accounts, startYear, yearsCount, opts) {
  const sorted = [...transactions].sort((a, b) => tsMs2(a.ts) - tsMs2(b.ts));
  const points = [];
  const cumulative = [];
  let cursor = 0;
  for (let i = 0; i < yearsCount; i++) {
    const y = startYear + i;
    const cutoff = Date.parse(localDateStartISO(y + 1, 1, 1));
    while (cursor < sorted.length) {
      const t2 = sorted[cursor];
      if (t2 && tsMs2(t2.ts) < cutoff) {
        cumulative.push(t2);
        cursor += 1;
      } else {
        break;
      }
    }
    const nw = computeNetWorth(cumulative, accounts, opts);
    points.push({
      bucket: String(y),
      totalAssets: nw.totalAssets,
      totalLiabilities: nw.totalLiabilities,
      netWorth: nw.netWorth
    });
  }
  return points;
}

// ../../packages/core/src/reports.ts
function inRange(ts2, start, endExclusive) {
  const t2 = Date.parse(ts2);
  if (Number.isNaN(t2)) return false;
  if (start) {
    const s = Date.parse(start);
    if (!Number.isNaN(s) && t2 < s) return false;
  }
  if (endExclusive) {
    const e = Date.parse(endExclusive);
    if (!Number.isNaN(e) && t2 >= e) return false;
  }
  return true;
}
function offStatsIds(accounts) {
  if (!accounts) return null;
  const ids = accounts.filter(isOffStatsAccount).map((a) => a.id);
  return ids.length > 0 ? new Set(ids) : null;
}
function isOffStatsTx(t2, excluded) {
  if (!excluded) return false;
  if (t2.type !== "income" && t2.type !== "expense") return false;
  return t2.account !== void 0 && excluded.has(t2.account);
}
function periodTotals(transactions, start, endExclusive, opts) {
  const base = opts?.base;
  const excluded = offStatsIds(opts?.accounts);
  let income = 0;
  let expense = 0;
  for (const t2 of transactions) {
    if (isOffStatsTx(t2, excluded)) continue;
    if (!inRange(t2.ts, start, endExclusive)) continue;
    const amt = base ? txBaseAmount(t2, base) : t2.amount;
    if (t2.type === "income") income += amt;
    else if (t2.type === "expense") expense += amt;
  }
  return { income: round2(income), expense: round2(expense), surplus: round2(income - expense) };
}
function categoryBreakdown(transactions, opts) {
  const { flow, start, end, base } = opts;
  const excluded = offStatsIds(opts.accounts);
  const byCat = /* @__PURE__ */ new Map();
  let total = 0;
  for (const t2 of transactions) {
    if (t2.type !== flow) continue;
    if (isOffStatsTx(t2, excluded)) continue;
    if (!inRange(t2.ts, start, end)) continue;
    const cat = t2.category ?? "";
    const amt = base ? txBaseAmount(t2, base) : t2.amount;
    byCat.set(cat, (byCat.get(cat) ?? 0) + amt);
    total += amt;
  }
  const slices = [...byCat.entries()].map(([category, amount]) => ({
    category,
    amount: round2(amount),
    percent: total > 0 ? amount / total : 0
  }));
  slices.sort((a, b) => b.amount - a.amount);
  return slices;
}
function monthlyTrend(transactions, startYM, monthsCount, opts) {
  const base = opts?.base;
  const excluded = offStatsIds(opts?.accounts);
  const parts = startYM.split("-").map(Number);
  const sy = parts[0] ?? 0;
  const sm = parts[1] ?? 1;
  const buckets = [];
  const index = /* @__PURE__ */ new Map();
  for (let i = 0; i < monthsCount; i++) {
    const d = new Date(Date.UTC(sy, sm - 1 + i, 1));
    const ym = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    index.set(ym, i);
    buckets.push({ bucket: ym, income: 0, expense: 0, surplus: 0 });
  }
  for (const t2 of transactions) {
    if (isOffStatsTx(t2, excluded)) continue;
    const ym = isoToMonthStr(t2.ts);
    const i = index.get(ym);
    if (i === void 0) continue;
    const b = buckets[i];
    if (!b) continue;
    const amt = base ? txBaseAmount(t2, base) : t2.amount;
    if (t2.type === "income") b.income += amt;
    else if (t2.type === "expense") b.expense += amt;
  }
  for (const b of buckets) {
    b.income = round2(b.income);
    b.expense = round2(b.expense);
    b.surplus = round2(b.income - b.expense);
  }
  return buckets;
}
function yearlyTrend(transactions, startYear, yearsCount, opts) {
  const base = opts?.base;
  const excluded = offStatsIds(opts?.accounts);
  const buckets = [];
  const index = /* @__PURE__ */ new Map();
  for (let i = 0; i < yearsCount; i++) {
    const y = String(startYear + i);
    index.set(startYear + i, i);
    buckets.push({ bucket: y, income: 0, expense: 0, surplus: 0 });
  }
  for (const t2 of transactions) {
    if (isOffStatsTx(t2, excluded)) continue;
    const i = index.get(isoToYearNum(t2.ts));
    if (i === void 0) continue;
    const b = buckets[i];
    if (!b) continue;
    const amt = base ? txBaseAmount(t2, base) : t2.amount;
    if (t2.type === "income") b.income += amt;
    else if (t2.type === "expense") b.expense += amt;
  }
  for (const b of buckets) {
    b.income = round2(b.income);
    b.expense = round2(b.expense);
    b.surplus = round2(b.income - b.expense);
  }
  return buckets;
}
var RANGE_TREND_MONTHS = 6;
function earliestTxMs(transactions) {
  let min = null;
  for (const t2 of transactions) {
    const ms = Date.parse(t2.ts);
    if (Number.isNaN(ms)) continue;
    if (min === null || ms < min) min = ms;
  }
  return min;
}
function bucketEndMs(bucket, gran) {
  if (gran === "year") return Date.parse(localDateStartISO(Number(bucket) + 1, 1, 1));
  return Date.parse(localDateStartISO(Number(bucket.slice(0, 4)), Number(bucket.slice(5, 7)) + 1, 1));
}
function clipPointsBeforeFirstTx(points, transactions, gran) {
  const earliest = earliestTxMs(transactions);
  if (earliest === null) return [...points];
  return points.filter((p) => bucketEndMs(p.bucket, gran) > earliest);
}
function rangeTrend(transactions, key, opts) {
  const base = opts?.base;
  const trendOpts = base != null || opts?.accounts ? { base, accounts: opts?.accounts } : void 0;
  const now = /* @__PURE__ */ new Date();
  const cy = now.getFullYear();
  const cm = now.getMonth() + 1;
  const pad = (x) => String(x).padStart(2, "0");
  if (key === "last6y") {
    return { points: clipPointsBeforeFirstTx(yearlyTrend(transactions, cy - 5, RANGE_TREND_MONTHS, trendOpts), transactions, "year"), gran: "year" };
  }
  const startDate = key === "all" ? opts?.earliestData ?? firstOfMonth() : rangeStartDate(key, opts?.earliestData);
  const startYear = Number(startDate.slice(0, 4));
  const startMonth = Number(startDate.slice(5, 7));
  const spanMonths = (cy - startYear) * 12 + (cm - startMonth) + 1;
  if (spanMonths >= 24) {
    const yearCount = Math.max(cy - startYear + 1, 1);
    return { points: clipPointsBeforeFirstTx(yearlyTrend(transactions, startYear, yearCount, trendOpts), transactions, "year"), gran: "year" };
  }
  if (spanMonths < 6) {
    const d = /* @__PURE__ */ new Date();
    d.setMonth(d.getMonth() - (RANGE_TREND_MONTHS - 1));
    const startYM2 = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
    return { points: clipPointsBeforeFirstTx(monthlyTrend(transactions, startYM2, RANGE_TREND_MONTHS, trendOpts), transactions, "month"), gran: "month" };
  }
  const startYM = `${startYear}-${pad(startMonth)}`;
  return { points: clipPointsBeforeFirstTx(monthlyTrend(transactions, startYM, spanMonths, trendOpts), transactions, "month"), gran: "month" };
}
function rangeNetWorthTrend(transactions, accounts, key, opts) {
  const base = opts?.base;
  const seriesOpts = base != null ? { base, rates: opts?.rates ?? {}, logger: opts?.logger } : void 0;
  const now = /* @__PURE__ */ new Date();
  const cy = now.getFullYear();
  const cm = now.getMonth() + 1;
  const pad = (x) => String(x).padStart(2, "0");
  if (key === "last6y") {
    return { points: clipPointsBeforeFirstTx(netWorthYearlySeries(transactions, accounts, cy - 5, RANGE_TREND_MONTHS, seriesOpts), transactions, "year"), gran: "year" };
  }
  const startDate = key === "all" ? opts?.earliestData ?? firstOfMonth() : rangeStartDate(key, opts?.earliestData);
  const startYear = Number(startDate.slice(0, 4));
  const startMonth = Number(startDate.slice(5, 7));
  const spanMonths = (cy - startYear) * 12 + (cm - startMonth) + 1;
  if (spanMonths >= 24) {
    const yearCount = Math.max(cy - startYear + 1, 1);
    return { points: clipPointsBeforeFirstTx(netWorthYearlySeries(transactions, accounts, startYear, yearCount, seriesOpts), transactions, "year"), gran: "year" };
  }
  if (spanMonths < 6) {
    const d = /* @__PURE__ */ new Date();
    d.setMonth(d.getMonth() - (RANGE_TREND_MONTHS - 1));
    const startYM2 = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
    return { points: clipPointsBeforeFirstTx(netWorthSeries(transactions, accounts, startYM2, RANGE_TREND_MONTHS, seriesOpts), transactions, "month"), gran: "month" };
  }
  const startYM = `${startYear}-${pad(startMonth)}`;
  return { points: clipPointsBeforeFirstTx(netWorthSeries(transactions, accounts, startYM, spanMonths, seriesOpts), transactions, "month"), gran: "month" };
}

// ../../packages/core/src/loanSettle.ts
var SETTLEMENT_CATEGORIES = {
  badDebt: "\u574F\u8D26",
  // 支出：收款少收（认亏的应收）
  interest: "\u5229\u606F",
  // 收入：收款多收（利息收益）
  gift: "\u8D60\u4E0E",
  // 收入：还款少还（被豁免的应付）
  fee: "\u606F\u8D39"
  // 支出：还款多还（多付的息费/手续费）
};
var DEFAULT_WRITEOFF_NOTE_PREFIX = "\u7ED3\u6E05\u6838\u9500 \xB7 ";
function deriveSettlementDiff(outstanding, paid, direction, names = SETTLEMENT_CATEGORIES) {
  if (direction === "collect" && outstanding <= 0) {
    throw new AppError("err.loan.collectBalance", "\u6536\u6B3E\u8981\u6C42\u5BF9\u65B9\u6709\u5E94\u6536\u4F59\u989D\uFF08>0\uFF09");
  }
  if (direction === "repay" && outstanding >= 0) {
    throw new AppError("err.loan.repayBalance", "\u8FD8\u6B3E\u8981\u6C42\u5BF9\u65B9\u6709\u5E94\u4ED8\u4F59\u989D\uFF08<0\uFF09");
  }
  const owe = Math.abs(outstanding);
  const diff = round2(owe - paid);
  if (diff === 0) return { kind: "exact" };
  if (direction === "collect") {
    return diff > 0 ? { kind: "writeoff", type: "expense", amount: diff, category: names.badDebt } : { kind: "writeoff", type: "income", amount: round2(-diff), category: names.interest };
  }
  return diff > 0 ? { kind: "writeoff", type: "income", amount: diff, category: names.gift } : { kind: "writeoff", type: "expense", amount: round2(-diff), category: names.fee };
}
function validateCollectRepayDirection(outstanding, direction) {
  if (outstanding === 0) return "noOutstanding";
  if (direction === "collect" && outstanding < 0) return "shouldRepay";
  if (direction === "repay" && outstanding > 0) return "shouldCollect";
  return null;
}

// ../../packages/core/src/settlement.ts
function buildSettlementEvents(input) {
  const { outcome, collect, collectId, diffId, now, baseUpdatedAtById } = input;
  const linkId = collect.linkId ?? newTxId();
  const cId = collectId ?? newTxId();
  const events = [];
  const collectBase = collectId ? baseUpdatedAtById.get(collectId) ?? now : now;
  const collectEvent = {
    op: "upsert",
    id: cId,
    type: "loan",
    ts: collect.ts,
    amount: round2(collect.amount),
    currency: collect.currency ?? "CNY",
    rate: collect.rate,
    account: collect.account,
    person: collect.person,
    direction: collect.direction,
    note: collect.note,
    linkId,
    createdAt: collectBase,
    updatedAt: now,
    source: "manual"
  };
  events.push(collectEvent);
  let resolvedDiffId = diffId;
  if (outcome.kind === "writeoff") {
    const dId = diffId ?? newTxId();
    resolvedDiffId = dId;
    const dBase = diffId ? baseUpdatedAtById.get(diffId) ?? now : now;
    const diffEvent = {
      op: "upsert",
      id: dId,
      type: outcome.type,
      ts: collect.ts,
      amount: round2(outcome.amount),
      currency: collect.currency ?? "CNY",
      rate: collect.rate,
      account: collect.person,
      category: outcome.category,
      note: `${input.writeoffNotePrefix ?? DEFAULT_WRITEOFF_NOTE_PREFIX}${outcome.category}`,
      linkId,
      createdAt: dBase,
      updatedAt: now,
      source: "manual"
    };
    events.push(diffEvent);
  } else if (diffId) {
    const deleteEvent = {
      op: "delete",
      targetId: diffId,
      updatedAt: now,
      source: "manual"
    };
    events.push(deleteEvent);
    resolvedDiffId = void 0;
  }
  return { events, collectId: cId, diffId: resolvedDiffId, linkId };
}

// ../../packages/core/src/ledgerSeed.ts
function seedDefaultRates(baseCurrency = "CNY") {
  const asOf = nowISO();
  const e = (rate) => ({ rate: round2(rate), asOf });
  if (baseCurrency === "USD") {
    return {
      CNY: e(0.14),
      EUR: e(1.09),
      GBP: e(1.27),
      CAD: e(0.74),
      AUD: e(0.66)
    };
  }
  return {
    USD: e(7.2),
    EUR: e(7.85),
    JPY: e(0.05),
    HKD: e(0.92),
    GBP: e(9.15)
  };
}
var SAMPLE_LEDGER_NAME = "sample-ledger";
var DEFAULT_SEED_LABELS = {
  accounts: { cash: "\u73B0\u91D1", savings: "\u62DB\u884C\u50A8\u84C4", ewallet: "\u5FAE\u4FE1\u96F6\u94B1\u901A", credit: "\u62DB\u884C\u4FE1\u7528\u5361", person: "\u5F20\u4E09\uFF08\u5F80\u6765\uFF09", foreign: "\u7F8E\u5143\u6D3B\u671F" },
  categories: {
    dining: "\u9910\u996E",
    shopping: "\u8D2D\u7269",
    transport: "\u4EA4\u901A",
    home: "\u5C45\u5BB6",
    fun: "\u5A31\u4E50",
    medEdu: "\u533B\u6559",
    gift: "\u4EBA\u60C5",
    misc: "\u96F6\u7528",
    other: "\u5176\u4ED6",
    salary: "\u5DE5\u8D44\u85AA\u6C34",
    investment: "\u6295\u8D44\u6536\u76CA",
    refund: "\u9000\u6B3E\u8FD4\u6B3E",
    medical: "\u533B\u7597",
    education: "\u6559\u80B2",
    bonus: "\u5956\u91D1",
    sideGig: "\u526F\u4E1A\xB7\u517C\u804C",
    interest: "\u5229\u606F",
    giftMoney: "\u7EA2\u5305\u793C\u91D1"
  },
  adjustCategory: "\u4F59\u989D\u8C03\u6574",
  sampleAlias: "\u793A\u4F8B\u8D26\u672C",
  sampleNotes: {
    groceries: "\u83DC\u5E02\u573A\u4E70\u83DC",
    salaryMonth: "1\u6708\u5DE5\u8D44",
    transfer: "\u8F6C\u96F6\u94B1\u5907\u7528",
    shoppingClothes: "\u7F51\u8D2D\u8863\u670D",
    repayCard: "\u8FD8\u4FE1\u7528\u5361",
    lendFriend: "\u501F\u7ED9\u5F20\u4E09",
    investmentGain: "\u96F6\u94B1\u901A\u6536\u76CA",
    taxi: "\u6253\u8F66\u56DE\u5BB6",
    rent: "\u4EA4\u623F\u79DF",
    movie: "\u770B\u7535\u5F71",
    pharmacy: "\u836F\u5E97\u4E70\u836F",
    redPacket: "\u670B\u53CB\u7ED3\u5A5A\u7EA2\u5305",
    snacks: "\u4FBF\u5229\u5E97\u96F6\u98DF",
    refund: "\u7F51\u8D2D\u9000\u8D27\u9000\u6B3E",
    borrowFriend: "\u5411\u5F20\u4E09\u501F\u6B3E",
    foreignBook: "\u6D77\u5916\u8D2D\u4E66",
    foreignTransfer: "\u6362\u6C47\u8F6C\u7F8E\u5143\u50A8\u84C4"
  }
};
var SAMPLE_ANCHOR = "2026-01-01T00:00:00.000Z";
function defaultCategories(L) {
  const c = L.categories;
  const cat = (flow, name) => ({ id: newCategoryId(), name, flow });
  const medBlock = c.medical != null || c.education != null ? [
    ...c.medical != null ? [cat("expense", c.medical)] : [],
    ...c.education != null ? [cat("expense", c.education)] : []
  ] : [cat("expense", c.medEdu)];
  return [
    cat("expense", c.dining),
    cat("expense", c.shopping),
    cat("expense", c.transport),
    cat("expense", c.home),
    cat("expense", c.fun),
    ...medBlock,
    cat("expense", c.gift),
    cat("expense", c.misc),
    cat("expense", c.other),
    cat("expense", L.adjustCategory),
    cat("income", c.salary),
    ...c.bonus != null ? [cat("income", c.bonus)] : [],
    ...c.sideGig != null ? [cat("income", c.sideGig)] : [],
    cat("income", c.investment),
    ...c.interest != null ? [cat("income", c.interest)] : [],
    ...c.giftMoney != null ? [cat("income", c.giftMoney)] : [],
    cat("income", c.refund),
    cat("income", c.other),
    cat("income", L.adjustCategory)
  ];
}
function seedMedicalLabel(L) {
  return L.categories.medical ?? L.categories.education ?? L.categories.medEdu;
}
var SAMPLE_AMOUNT_CN = {
  openCash: 1e3,
  openSavings: 5e4,
  openEwallet: 5e3,
  openCredit: 0,
  openPerson: 0,
  openForeign: 500,
  groceries: 35.5,
  salary: 15e3,
  transfer: 2e3,
  shopping: 299,
  repay: 299,
  lend: 5e3,
  invest: 320.5,
  taxi: 28,
  rent: 3500,
  movie: 80,
  pharmacy: 156.8,
  redPacket: 1e3,
  snacks: 23.5,
  refund: 88,
  borrow: 3e3,
  foreignBook: 50,
  foreignRate: 7.2,
  fxFrom: 3600,
  fxTo: 500
};
var SAMPLE_AMOUNT_US = {
  openCash: 200,
  openSavings: 8e3,
  openEwallet: 500,
  openCredit: 0,
  openPerson: 0,
  openForeign: 500,
  groceries: 60,
  salary: 5e3,
  transfer: 800,
  shopping: 120,
  repay: 120,
  lend: 800,
  invest: 80,
  taxi: 25,
  rent: 1500,
  movie: 30,
  pharmacy: 40,
  redPacket: 100,
  snacks: 12,
  refund: 30,
  borrow: 500,
  foreignBook: 50,
  foreignRate: 1.09,
  fxFrom: 1500,
  fxTo: 1400
};
function seedSampleLedger(labels = DEFAULT_SEED_LABELS, baseCurrency = "CNY") {
  const L = labels;
  const usd = baseCurrency === "USD";
  const cur = usd ? "USD" : "CNY";
  const fcur = usd ? "EUR" : "USD";
  const A = usd ? SAMPLE_AMOUNT_US : SAMPLE_AMOUNT_CN;
  const now = SAMPLE_ANCHOR;
  const later = "2026-06-15T12:00:00.000Z";
  const acc = (id, name, type, opening, currency = cur) => ({ id, name, type, openingBalance: opening, currency, active: true, createdAt: now, updatedAt: now });
  const cashId = newAccountId();
  const savingsId = newAccountId();
  const ewalletId = newAccountId();
  const creditId = newAccountId();
  const personId = newAccountId();
  const foreignId = newAccountId();
  const accounts = [
    acc(cashId, L.accounts.cash, "cash", A.openCash),
    acc(savingsId, L.accounts.savings, "savings", A.openSavings),
    acc(ewalletId, L.accounts.ewallet, "ewallet", A.openEwallet),
    acc(creditId, L.accounts.credit, "credit", A.openCredit),
    acc(personId, L.accounts.person, "person", A.openPerson),
    acc(foreignId, L.accounts.foreign, "savings", A.openForeign, fcur)
  ];
  const categories = defaultCategories(L);
  const rates = seedDefaultRates(baseCurrency);
  const tx = (id, type, fields) => ({
    op: "upsert",
    id,
    type,
    createdAt: now,
    updatedAt: later,
    ...fields
  });
  const events = [
    // 1. 支出：现金买菜
    tx(newTxId(), "expense", {
      ts: "2026-01-05T08:30:00.000Z",
      amount: round2(A.groceries),
      currency: cur,
      account: cashId,
      category: L.categories.dining,
      note: L.sampleNotes.groceries
    }),
    // 2. 收入：工资存入储蓄
    tx(newTxId(), "income", {
      ts: "2026-01-10T10:00:00.000Z",
      amount: round2(A.salary),
      currency: cur,
      account: savingsId,
      category: L.categories.salary,
      note: L.sampleNotes.salaryMonth
    }),
    // 3. 转账：储蓄转到电子钱包
    tx(newTxId(), "transfer", {
      ts: "2026-01-15T14:00:00.000Z",
      amount: round2(A.transfer),
      currency: cur,
      fromAccount: savingsId,
      toAccount: ewalletId,
      note: L.sampleNotes.transfer
    }),
    // 4. 信用卡消费
    tx(newTxId(), "expense", {
      ts: "2026-02-01T19:00:00.000Z",
      amount: round2(A.shopping),
      currency: cur,
      account: creditId,
      category: L.categories.shopping,
      note: L.sampleNotes.shoppingClothes
    }),
    // 5. 还款：储蓄还信用卡
    tx(newTxId(), "transfer", {
      ts: "2026-02-10T10:00:00.000Z",
      amount: round2(A.repay),
      currency: cur,
      fromAccount: savingsId,
      toAccount: creditId,
      note: L.sampleNotes.repayCard
    }),
    // 6. 借贷：借出给朋友
    tx(newTxId(), "loan", {
      ts: "2026-03-01T12:00:00.000Z",
      amount: round2(A.lend),
      currency: cur,
      account: savingsId,
      person: personId,
      direction: "lend",
      note: L.sampleNotes.lendFriend
    }),
    // 7. 收入：投资收益
    tx(newTxId(), "income", {
      ts: "2026-04-01T09:00:00.000Z",
      amount: round2(A.invest),
      currency: cur,
      account: ewalletId,
      category: L.categories.investment,
      note: L.sampleNotes.investmentGain
    }),
    // 8. 支出：交通打车
    tx(newTxId(), "expense", {
      ts: "2026-05-10T20:00:00.000Z",
      amount: round2(A.taxi),
      currency: cur,
      account: cashId,
      category: L.categories.transport,
      note: L.sampleNotes.taxi
    }),
    // 9. 支出：交房租（居家）
    tx(newTxId(), "expense", {
      ts: "2026-01-25T10:00:00.000Z",
      amount: round2(A.rent),
      currency: cur,
      account: savingsId,
      category: L.categories.home,
      note: L.sampleNotes.rent
    }),
    // 10. 支出：看电影（娱乐）
    tx(newTxId(), "expense", {
      ts: "2026-02-08T20:30:00.000Z",
      amount: round2(A.movie),
      currency: cur,
      account: ewalletId,
      category: L.categories.fun,
      note: L.sampleNotes.movie
    }),
    // 11. 支出：药店买药（医教）
    tx(newTxId(), "expense", {
      ts: "2026-02-20T09:15:00.000Z",
      amount: round2(A.pharmacy),
      currency: cur,
      account: cashId,
      category: seedMedicalLabel(L),
      note: L.sampleNotes.pharmacy
    }),
    // 12. 支出：朋友结婚红包/礼金（人情）
    tx(newTxId(), "expense", {
      ts: "2026-03-15T18:00:00.000Z",
      amount: round2(A.redPacket),
      currency: cur,
      account: cashId,
      category: L.categories.gift,
      note: L.sampleNotes.redPacket
    }),
    // 13. 支出：便利店零食（零用）
    tx(newTxId(), "expense", {
      ts: "2026-04-05T14:00:00.000Z",
      amount: round2(A.snacks),
      currency: cur,
      account: ewalletId,
      category: L.categories.misc,
      note: L.sampleNotes.snacks
    }),
    // 14. 收入：网购退货退款（退款返款）
    tx(newTxId(), "income", {
      ts: "2026-04-18T11:00:00.000Z",
      amount: round2(A.refund),
      currency: cur,
      account: ewalletId,
      category: L.categories.refund,
      note: L.sampleNotes.refund
    }),
    // 15. 借贷：向朋友借款（借入方向，与 lend 对称，演示 borrow）
    tx(newTxId(), "loan", {
      ts: "2026-05-08T15:00:00.000Z",
      amount: round2(A.borrow),
      currency: cur,
      account: savingsId,
      person: personId,
      direction: "borrow",
      note: L.sampleNotes.borrowFriend
    }),
    // 16. 支出：跨境消费（外币，演示多币种 + rate 快照）
    tx(newTxId(), "expense", {
      ts: "2026-06-02T13:00:00.000Z",
      amount: round2(A.foreignBook),
      currency: fcur,
      rate: A.foreignRate,
      account: foreignId,
      category: L.categories.shopping,
      note: L.sampleNotes.foreignBook
    }),
    // 17. 转账：换汇转外币储蓄（跨币种转账，演示 toAmount）
    tx(newTxId(), "transfer", {
      ts: "2026-06-20T16:00:00.000Z",
      amount: round2(A.fxFrom),
      currency: cur,
      toAmount: round2(A.fxTo),
      fromAccount: savingsId,
      toAccount: foreignId,
      note: L.sampleNotes.foreignTransfer
    })
  ];
  return { accounts, categories, rates, events };
}
function seedDefaults(labels = DEFAULT_SEED_LABELS, baseCurrency = "CNY") {
  const L = labels;
  const cur = baseCurrency === "USD" ? "USD" : "CNY";
  const now = nowISO();
  const accounts = [
    { id: newAccountId(), name: L.accounts.cash, type: "cash", openingBalance: 0, currency: cur, active: true, createdAt: now, updatedAt: now },
    { id: newAccountId(), name: L.accounts.savings, type: "savings", openingBalance: 0, currency: cur, active: true, createdAt: now, updatedAt: now },
    { id: newAccountId(), name: L.accounts.ewallet, type: "ewallet", openingBalance: 0, currency: cur, active: true, createdAt: now, updatedAt: now }
  ];
  const categories = defaultCategories(L);
  return { accounts, categories, rates: seedDefaultRates(baseCurrency) };
}
function validateLedgerName(name, existing) {
  const n = name.trim();
  if (!n) return "err.ledger.nameEmpty";
  if (n.includes("/") || n.includes("\\")) return "err.ledger.nameSeparator";
  if (n === "." || n === ".." || n === "backups") return "err.ledger.nameReserved";
  const stripDot = (s) => s.replace(/^\.+/, "");
  const base = stripDot(n);
  if (existing.some((e) => stripDot(e) === base)) return "err.ledger.nameExists";
  return null;
}

// ../../packages/core/src/recurring.ts
function parseDateOnly(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return new Date(Date.UTC(y, mo - 1, d));
}
function formatDateOnly(d) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function lastDayOfMonth(year, monthOneBased) {
  return new Date(Date.UTC(year, monthOneBased, 0)).getUTCDate();
}
function adjustMonthlyDay(year, monthOneBased, targetDay) {
  const last = lastDayOfMonth(year, monthOneBased);
  return new Date(Date.UTC(year, monthOneBased - 1, Math.min(targetDay, last)));
}
function calculateRecurringSchedule(rule, asOfDate) {
  const start = parseDateOnly(rule.startDate);
  if (!start) return [];
  const today = new Date(Date.UTC(asOfDate.getUTCFullYear(), asOfDate.getUTCMonth(), asOfDate.getUTCDate()));
  if (start.getTime() > today.getTime()) return [];
  let end = today;
  if (rule.endDate) {
    const endParsed = parseDateOnly(rule.endDate);
    if (!endParsed) return [];
    if (endParsed.getTime() < start.getTime()) return [];
    if (endParsed.getTime() < end.getTime()) end = endParsed;
  }
  const max = rule.maxRuns;
  if (typeof max === "number" && max <= 0) return [];
  const result = [];
  const push2 = (d) => {
    if (d.getTime() < start.getTime() || d.getTime() > end.getTime()) return true;
    result.push(d);
    if (typeof max === "number" && result.length >= max) return false;
    return true;
  };
  if (rule.period === "weekly") {
    const dow = rule.dayOfWeek;
    if (typeof dow !== "number" || dow < 0 || dow > 6) return [];
    const cur = new Date(start.getTime());
    const startDow = cur.getUTCDay();
    const diff = (dow - startDow + 7) % 7;
    cur.setUTCDate(cur.getUTCDate() + diff);
    while (cur.getTime() <= end.getTime()) {
      if (!push2(new Date(cur.getTime()))) break;
      cur.setUTCDate(cur.getUTCDate() + 7);
    }
    return result;
  }
  if (rule.period === "monthly") {
    const dom = rule.dayOfMonth;
    if (typeof dom !== "number" || dom < 1 || dom > 31) return [];
    let y = start.getUTCFullYear();
    let m = start.getUTCMonth() + 1;
    while (true) {
      const candidate = adjustMonthlyDay(y, m, dom);
      if (candidate.getTime() > end.getTime()) break;
      if (candidate.getTime() >= start.getTime()) {
        if (!push2(candidate)) break;
      }
      m += 1;
      if (m > 12) {
        m = 1;
        y += 1;
      }
      if (y > start.getUTCFullYear() + 200) break;
    }
    return result;
  }
  if (rule.period === "yearly") {
    const moy = rule.monthOfYear;
    const doy = rule.dayOfYear;
    if (typeof moy !== "number" || moy < 1 || moy > 12) return [];
    if (typeof doy !== "number" || doy < 1 || doy > 31) return [];
    let y = start.getUTCFullYear();
    while (true) {
      const candidate = adjustMonthlyDay(y, moy, doy);
      if (candidate.getTime() > end.getTime()) break;
      if (candidate.getTime() >= start.getTime()) {
        if (!push2(candidate)) break;
      }
      y += 1;
      if (y > start.getUTCFullYear() + 200) break;
    }
    return result;
  }
  return [];
}
function expandNoteTemplate(template, date) {
  if (!template) return void 0;
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();
  return template.replaceAll("{year}", String(y)).replaceAll("{month}", String(m)).replaceAll("{day}", String(d));
}
var RECURRING_TX_ID_PREFIX = "recurring-";
function buildRecurringTxId(ruleId, dateStr) {
  return `${RECURRING_TX_ID_PREFIX}${ruleId}-${dateStr}`;
}
function validateRecurringRule(rule) {
  if (!rule.id || !rule.id.trim()) return "err.recurring.idEmpty";
  if (!rule.name || !rule.name.trim()) return "err.recurring.nameEmpty";
  if (!rule.startDate) return "err.recurring.startDateEmpty";
  if (!parseDateOnly(rule.startDate)) return "err.recurring.startDateInvalid";
  if (rule.endDate) {
    const sd = parseDateOnly(rule.startDate);
    const ed = parseDateOnly(rule.endDate);
    if (!ed) return "err.recurring.endDateInvalid";
    if (sd && ed.getTime() < sd.getTime()) return "err.recurring.endDateBeforeStart";
  }
  if (typeof rule.maxRuns === "number" && rule.maxRuns < 1) return "err.recurring.maxRuns";
  if (!Number.isFinite(rule.amount) || rule.amount < 0) return "err.recurring.amountNegative";
  if (rule.period === "weekly") {
    if (typeof rule.dayOfWeek !== "number" || rule.dayOfWeek < 0 || rule.dayOfWeek > 6) {
      return "err.recurring.weeklyDay";
    }
  } else if (rule.period === "monthly") {
    if (typeof rule.dayOfMonth !== "number" || rule.dayOfMonth < 1 || rule.dayOfMonth > 31) {
      return "err.recurring.monthlyDay";
    }
  } else if (rule.period === "yearly") {
    if (typeof rule.monthOfYear !== "number" || rule.monthOfYear < 1 || rule.monthOfYear > 12) {
      return "err.recurring.yearlyMonth";
    }
    if (typeof rule.dayOfYear !== "number" || rule.dayOfYear < 1 || rule.dayOfYear > 31) {
      return "err.recurring.yearlyDay";
    }
  } else {
    return "err.recurring.unknownPeriod";
  }
  if (rule.type === "expense" || rule.type === "income") {
    if (!rule.account) return "err.recurring.needAccount";
    if (!rule.category) return "err.recurring.needCategory";
  } else if (rule.type === "transfer") {
    if (!rule.fromAccount || !rule.toAccount) return "err.recurring.transferAccounts";
    if (rule.fromAccount === rule.toAccount) return "err.recurring.transferSameAccount";
  } else if (rule.type === "loan") {
    if (!rule.account) return "err.recurring.loanSelfAccount";
    if (!rule.person) return "err.recurring.loanPerson";
    if (!rule.direction) return "err.recurring.loanDirection";
  }
  return null;
}
function generateDueRecurringEvents(rules, existingTxIds, asOfDate) {
  const events = [];
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  for (const rule of rules) {
    if (!rule.active) continue;
    if (validateRecurringRule(rule) !== null) continue;
    const dates = calculateRecurringSchedule(rule, asOfDate);
    for (const date of dates) {
      const dateStr = formatDateOnly(date);
      const txId = buildRecurringTxId(rule.id, dateStr);
      if (existingTxIds.has(txId)) continue;
      const ts2 = dateToLocalISO(/* @__PURE__ */ new Date(`${dateStr}T00:00:00`));
      const note = expandNoteTemplate(rule.note, date);
      const ev = {
        op: "upsert",
        id: txId,
        type: rule.type,
        ts: ts2,
        amount: round2(rule.amount),
        currency: rule.currency || "CNY",
        rate: rule.rate,
        recurringRuleId: rule.id,
        createdAt: nowIso,
        updatedAt: nowIso,
        source: "manual"
      };
      if (rule.account) ev.account = rule.account;
      if (rule.category) ev.category = rule.category;
      if (rule.fromAccount) ev.fromAccount = rule.fromAccount;
      if (rule.toAccount) ev.toAccount = rule.toAccount;
      if (rule.person) ev.person = rule.person;
      if (rule.direction) ev.direction = rule.direction;
      if (note) ev.note = note;
      events.push(ev);
    }
  }
  return events;
}
function nextOccurrence(rule, asOfDate) {
  const start = parseDateOnly(rule.startDate);
  if (!start) return null;
  const end = rule.endDate ? parseDateOnly(rule.endDate) : null;
  if (rule.endDate && !end) return null;
  const today = new Date(Date.UTC(asOfDate.getUTCFullYear(), asOfDate.getUTCMonth(), asOfDate.getUTCDate()));
  const lowerBound = today.getTime() >= start.getTime() ? today : start;
  if (typeof rule.maxRuns === "number") {
    if (rule.maxRuns <= 0) return null;
    if (calculateRecurringSchedule(rule, new Date(today.getTime() - 864e5)).length >= rule.maxRuns) {
      return null;
    }
  }
  const limit = end ? end : new Date(Date.UTC(today.getUTCFullYear() + 50, 0, 1));
  if (rule.period === "weekly") {
    const dow = rule.dayOfWeek;
    if (typeof dow !== "number" || dow < 0 || dow > 6) return null;
    const cur = new Date(lowerBound.getTime());
    const diff = (dow - cur.getUTCDay() + 7) % 7;
    cur.setUTCDate(cur.getUTCDate() + diff);
    if (cur.getTime() > limit.getTime()) return null;
    return cur;
  }
  if (rule.period === "monthly") {
    const dom = rule.dayOfMonth;
    if (typeof dom !== "number") return null;
    let y = lowerBound.getUTCFullYear();
    let m = lowerBound.getUTCMonth() + 1;
    for (let i = 0; i < 24; i++) {
      const cand = adjustMonthlyDay(y, m, dom);
      if (cand.getTime() >= lowerBound.getTime() && cand.getTime() <= limit.getTime()) return cand;
      m += 1;
      if (m > 12) {
        m = 1;
        y += 1;
      }
    }
    return null;
  }
  if (rule.period === "yearly") {
    const moy = rule.monthOfYear;
    const doy = rule.dayOfYear;
    if (typeof moy !== "number" || typeof doy !== "number") return null;
    let y = lowerBound.getUTCFullYear();
    for (let i = 0; i < 100; i++) {
      const cand = adjustMonthlyDay(y, moy, doy);
      if (cand.getTime() >= lowerBound.getTime() && cand.getTime() <= limit.getTime()) return cand;
      y += 1;
    }
    return null;
  }
  return null;
}
function newRecurringRuleId() {
  return "r_" + crypto.randomUUID();
}

// ../../packages/core/src/recurringMapping.ts
function defaultSchedule(startDate) {
  return {
    name: "",
    active: true,
    period: "monthly",
    dayOfMonth: 1,
    dayOfWeek: 1,
    monthOfYear: 1,
    dayOfYear: 1,
    startDate,
    endDate: "",
    maxRuns: ""
  };
}
function ruleToSchedule(rule) {
  return {
    name: rule.name,
    active: rule.active,
    period: rule.period,
    dayOfMonth: rule.dayOfMonth ?? 1,
    dayOfWeek: rule.dayOfWeek ?? 1,
    monthOfYear: rule.monthOfYear ?? 1,
    dayOfYear: rule.dayOfYear ?? 1,
    startDate: rule.startDate,
    endDate: rule.endDate ?? "",
    maxRuns: rule.maxRuns != null ? String(rule.maxRuns) : ""
  };
}
function entryToRule(state, schedule, existing) {
  const now = nowISO();
  return {
    id: existing?.id ?? newRecurringRuleId(),
    name: schedule.name.trim(),
    active: schedule.active,
    type: state.type,
    amount: round2(state.amount),
    currency: state.currency ?? "CNY",
    rate: state.rate,
    account: state.account || void 0,
    category: state.category || void 0,
    fromAccount: state.fromAccount || void 0,
    toAccount: state.toAccount || void 0,
    person: state.person || void 0,
    // 仅借贷写入方向，避免给收支/转账塞入多余 direction
    direction: state.type === "loan" ? state.direction : void 0,
    note: state.note?.trim() || void 0,
    period: schedule.period,
    dayOfMonth: schedule.period === "monthly" ? schedule.dayOfMonth : void 0,
    dayOfWeek: schedule.period === "weekly" ? schedule.dayOfWeek : void 0,
    monthOfYear: schedule.period === "yearly" ? schedule.monthOfYear : void 0,
    dayOfYear: schedule.period === "yearly" ? schedule.dayOfYear : void 0,
    startDate: schedule.startDate,
    endDate: schedule.endDate.trim() || void 0,
    maxRuns: schedule.maxRuns.trim() ? Number(schedule.maxRuns) : void 0,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now
  };
}

// ../../packages/core/src/categoryOps.ts
var ADJUST_CATEGORY = "\u4F59\u989D\u8C03\u6574";
function planRenameCategory(input) {
  const { events, categories, id, newName, now } = input;
  const trimmed = newName.trim();
  const target = categories.find((c) => c.id === id);
  if (!target) throw new AppError("err.category.notFound", "\u5206\u7C7B\u4E0D\u5B58\u5728");
  if (trimmed === "") throw new AppError("err.category.nameEmpty", "\u5206\u7C7B\u540D\u4E0D\u80FD\u4E3A\u7A7A");
  if (trimmed === target.name) {
    return { events: [], categories: [...categories], rewritten: 0 };
  }
  if (categories.some((c) => c.id !== id && c.flow === target.flow && c.name === trimmed)) {
    throw new AppError("err.category.nameExists", "\u8BE5\u540D\u79F0\u5DF2\u5B58\u5728\uFF0C\u5982\u9700\u5408\u5E76\u8BF7\u4F7F\u7528\u5408\u5E76\u529F\u80FD");
  }
  const oldName = target.name;
  const folded = foldEvents(events);
  const newEvents = [];
  for (const t2 of folded) {
    if (t2.category !== oldName) continue;
    newEvents.push({ ...t2, category: trimmed, op: "upsert", createdAt: now, updatedAt: now, source: "manual" });
  }
  const nextCats = categories.map((c) => c.id === id ? { ...c, name: trimmed } : c);
  return { events: newEvents, categories: nextCats, rewritten: newEvents.length };
}
function planMergeCategory(input) {
  const { events, categories, fromId, toId, now } = input;
  if (fromId === toId) return { events: [], categories: [...categories], rewritten: 0 };
  const from = categories.find((c) => c.id === fromId);
  const to = categories.find((c) => c.id === toId);
  if (!from || !to) throw new AppError("err.category.notFound", "\u5206\u7C7B\u4E0D\u5B58\u5728");
  if (from.flow !== to.flow) throw new AppError("err.category.mergeFlowMismatch", "\u53EA\u80FD\u5408\u5E76\u5230\u76F8\u540C\u6536\u652F\u7C7B\u578B\uFF08\u652F\u51FA/\u6536\u5165\uFF09\u7684\u5206\u7C7B");
  const folded = foldEvents(events);
  const newEvents = [];
  for (const t2 of folded) {
    if (t2.category !== from.name) continue;
    newEvents.push({ ...t2, category: to.name, op: "upsert", createdAt: now, updatedAt: now, source: "manual" });
  }
  const nextCats = categories.filter((c) => c.id !== fromId);
  return { events: newEvents, categories: nextCats, rewritten: newEvents.length };
}
function adjustCategoryOptions(categories, flow, adjustCategoryName = ADJUST_CATEGORY) {
  const map = /* @__PURE__ */ new Map();
  for (const c of categories) {
    if (c.flow === flow && c.active !== false) map.set(c.name, c);
  }
  if (!map.has(adjustCategoryName)) {
    map.set(adjustCategoryName, { id: "", name: adjustCategoryName, flow });
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, "zh"));
}
function resolveAdjustCategory(selected, categories, flow, adjustCategoryName = ADJUST_CATEGORY) {
  const visible = categories.some((c) => c.flow === flow && c.active !== false && c.name === selected);
  return visible ? selected : adjustCategoryName;
}
function mergeEnsureCategories(categories, items) {
  let next = [...categories];
  let changed = false;
  for (const { flow, name } of items) {
    const existing = next.find((c) => c.flow === flow && c.name === name);
    if (!existing) {
      next = [...next, { id: newCategoryId(), flow, name }];
      changed = true;
    } else if (existing.active === false) {
      next = next.map((c) => c.id === existing.id ? { ...c, active: true } : c);
      changed = true;
    }
  }
  return { next, changed };
}

// ../../packages/core/src/defaultAccount.ts
var ACCOUNT_INFER_HALF_LIFE_DAYS = 30;
function candidateIds(accounts) {
  return new Set(accounts.filter((a) => a.active && a.type !== "person").map((a) => a.id));
}
function weightOf(ts2, nowMs) {
  const ms = Date.parse(ts2);
  if (Number.isNaN(ms)) return null;
  const ageDays = Math.max(0, (nowMs - ms) / 864e5);
  return { w: 0.5 ** (ageDays / ACCOUNT_INFER_HALF_LIFE_DAYS), ms };
}
function accumulate(map, key, w, ms) {
  const cur = map.get(key);
  if (cur) {
    cur.weight += w;
    if (ms > cur.lastMs) cur.lastMs = ms;
  } else {
    map.set(key, { weight: w, lastMs: ms });
  }
}
function pickWinner(map) {
  let bestKey;
  let best;
  for (const [key, s] of map) {
    if (best === void 0 || s.weight > best.weight || s.weight === best.weight && (s.lastMs > best.lastMs || s.lastMs === best.lastMs && key < bestKey)) {
      bestKey = key;
      best = s;
    }
  }
  return bestKey;
}
function inferDefaultAccount(transactions, accounts, input) {
  const candidates = candidateIds(accounts);
  if (candidates.size === 0) return void 0;
  const nowMs = Date.parse(input.now ?? nowISO());
  const map = /* @__PURE__ */ new Map();
  for (const tx of transactions) {
    if (tx.type !== input.type) continue;
    const acc = tx.account;
    if (!acc || !candidates.has(acc)) continue;
    const r = weightOf(tx.ts, nowMs);
    if (!r) continue;
    accumulate(map, acc, r.w, r.ms);
  }
  return pickWinner(map);
}
function inferDefaultCategory(transactions, categories, input) {
  const candidates = new Set(
    categories.filter((c) => c.active !== false && c.flow === input.type).map((c) => c.name)
  );
  if (candidates.size === 0) return void 0;
  const nowMs = Date.parse(input.now ?? nowISO());
  const score = (scoped) => {
    const map = /* @__PURE__ */ new Map();
    for (const tx of transactions) {
      if (tx.type !== input.type || tx.linkId) continue;
      if (scoped && tx.account !== input.account) continue;
      const cat = tx.category;
      if (!cat || !candidates.has(cat)) continue;
      const r = weightOf(tx.ts, nowMs);
      if (!r) continue;
      accumulate(map, cat, r.w, r.ms);
    }
    return map.size > 0 ? map : null;
  };
  const result = (input.account ? score(true) : null) ?? score(false);
  return result ? pickWinner(result) : void 0;
}
function inferTransferAccounts(transactions, accounts) {
  const candidates = candidateIds(accounts);
  if (candidates.size === 0) return {};
  let latest;
  for (const tx of transactions) {
    if (tx.type !== "transfer") continue;
    const from = tx.fromAccount;
    const to = tx.toAccount;
    if (!from || !to || !candidates.has(from) || !candidates.has(to)) continue;
    const ms = Date.parse(tx.ts);
    if (Number.isNaN(ms)) continue;
    if (!latest || ms > latest.ms) latest = { from, to, ms };
  }
  if (!latest) return {};
  return { fromAccount: latest.from, toAccount: latest.to };
}
function inferCounterpartyAccount(transactions, accounts, accountId, input = {}) {
  const candidates = candidateIds(accounts);
  if (!accountId || !candidates.has(accountId)) return void 0;
  const nowMs = Date.parse(input.now ?? nowISO());
  const map = /* @__PURE__ */ new Map();
  for (const tx of transactions) {
    if (tx.type !== "transfer") continue;
    const counterparty = tx.fromAccount === accountId ? tx.toAccount : tx.toAccount === accountId ? tx.fromAccount : void 0;
    if (!counterparty || !candidates.has(counterparty)) continue;
    const r = weightOf(tx.ts, nowMs);
    if (!r) continue;
    accumulate(map, counterparty, r.w, r.ms);
  }
  return pickWinner(map);
}
function rankCategoriesByUsage(transactions, categories, type, input = {}) {
  const candidates = categories.filter((c) => c.active !== false && c.flow === type);
  const byName2 = new Map(candidates.map((c) => [c.name, c]));
  const nowMs = Date.parse(input.now ?? nowISO());
  const map = /* @__PURE__ */ new Map();
  for (const tx of transactions) {
    if (tx.type !== type || tx.linkId) continue;
    const cat = tx.category;
    if (!cat || !byName2.has(cat)) continue;
    const r = weightOf(tx.ts, nowMs);
    if (!r) continue;
    accumulate(map, cat, r.w, r.ms);
  }
  const pinyin = (a, b) => a.name.localeCompare(b.name, "zh");
  return candidates.sort((a, b) => {
    const sa = map.get(a.name);
    const sb = map.get(b.name);
    if (sa && sb) {
      if (sa.weight !== sb.weight) return sb.weight - sa.weight;
      if (sa.lastMs !== sb.lastMs) return sb.lastMs - sa.lastMs;
      return pinyin(a, b);
    }
    if (sa) return -1;
    if (sb) return 1;
    return pinyin(a, b);
  });
}

// ../../packages/core/src/accountOps.ts
function numOr(s) {
  const t2 = s.trim();
  return t2 ? Number(t2) : void 0;
}
function rateOr(s) {
  const t2 = s.trim();
  if (!t2) return void 0;
  const n = Number(t2);
  if (!Number.isFinite(n) || n < 0 || n > 100) return void 0;
  return n / 100;
}
function riskLevelOr(s) {
  const t2 = s.trim();
  return RISK_LEVELS.includes(t2) ? t2 : void 0;
}
function liquidityLevelOr(s) {
  const t2 = s.trim();
  return LIQUIDITY_LEVELS.includes(t2) ? t2 : void 0;
}
function applyAccountEdits(existing, edits, now) {
  const nextRate = rateOr(edits.expectedRate);
  return {
    ...existing,
    name: edits.name.trim() || existing.name,
    type: edits.type,
    openingBalance: round2(Number(edits.openingBalance) || 0),
    currency: existing.currency || "CNY",
    // 币种创建后不可变更：始终保留原值，忽略 edits.currency（防御极早期缺字段数据 → CNY）
    note: edits.note.trim() || void 0,
    tag: edits.tag?.trim() || void 0,
    updatedAt: now,
    creditLimit: edits.type === "credit" ? round2(numOr(edits.creditLimit) ?? 0) : void 0,
    billingDay: edits.type === "credit" ? numOr(edits.billingDay) : void 0,
    repaymentDay: edits.type === "credit" ? numOr(edits.repaymentDay) : void 0,
    parentAccountId: edits.parentAccountId?.trim() || void 0,
    expectedRate: nextRate,
    // percent 不 round2；值未变保留原设定时间，变化（含清空→重设）以注入 now 刷新
    rateUpdatedAt: nextRate === void 0 ? void 0 : existing.expectedRate === nextRate ? existing.rateUpdatedAt : now,
    maturityDate: edits.maturityDate?.trim() || void 0,
    riskLevel: riskLevelOr(edits.riskLevel),
    liquidityLevel: liquidityLevelOr(edits.liquidityLevel),
    // 表外开关：全表单替换语义（与 note 同口径），false/缺失 → undefined（字段不落冗余 false）
    excludeFromStats: edits.excludeFromStats === true ? true : void 0
  };
}
function accountNameExists(accounts, name, excludeId) {
  const n = name.trim();
  if (!n) return false;
  return accounts.some((a) => a.id !== excludeId && a.name.trim() === n);
}
function planMergeAccount(input) {
  const { events, accounts, fromId, toId, now } = input;
  if (fromId === toId) return { events: [], accounts: [...accounts], rewritten: 0, deleted: 0 };
  const folded = foldEvents(events);
  const newEvents = [];
  let rewritten = 0;
  let deleted = 0;
  for (const t2 of folded) {
    const next = { ...t2 };
    let changed = false;
    if (t2.account === fromId) {
      next.account = toId;
      changed = true;
    }
    if (t2.fromAccount === fromId) {
      next.fromAccount = toId;
      changed = true;
    }
    if (t2.toAccount === fromId) {
      next.toAccount = toId;
      changed = true;
    }
    if (t2.person === fromId) {
      next.person = toId;
      changed = true;
    }
    if (!changed) continue;
    if (next.type === "transfer" && next.fromAccount && next.toAccount && next.fromAccount === next.toAccount) {
      const ev = { op: "delete", targetId: t2.id, updatedAt: now, source: "manual" };
      newEvents.push(ev);
      deleted++;
      continue;
    }
    const upsert = { ...next, op: "upsert", createdAt: now, updatedAt: now, source: "manual" };
    newEvents.push(upsert);
    rewritten++;
  }
  const nextAccounts = accounts.filter((a) => a.id !== fromId).map((a) => a.parentAccountId === fromId ? { ...a, parentAccountId: toId, updatedAt: now } : a);
  return { events: newEvents, accounts: nextAccounts, rewritten, deleted };
}
function canMergeAccount(from, to) {
  return from.currency === to.currency && !to.parentAccountId;
}

// ../../packages/core/src/openingBalance.ts
function tsMs3(ts2) {
  const t2 = Date.parse(ts2);
  return Number.isNaN(t2) ? 0 : t2;
}
function touchesAccount2(tx, accountId) {
  return accountDelta(tx, accountId) !== 0;
}
function planConvertAdjustToOpeningBalance(accounts, transactions, txId, adjustCategoryName) {
  const tx = transactions.find((t2) => t2.id === txId);
  if (!tx) return null;
  if (tx.type !== "expense" && tx.type !== "income") return null;
  const isAdjust = tx.category === adjustCategoryName || tx.note?.startsWith(adjustCategoryName) === true;
  if (!isAdjust) return null;
  if (!tx.account) return null;
  const account = accounts.find((a) => a.id === tx.account);
  if (!account) return null;
  const targetMs = tsMs3(tx.ts);
  for (const other of transactions) {
    if (other.id === tx.id) continue;
    if (!touchesAccount2(other, account.id)) continue;
    if (tsMs3(other.ts) <= targetMs) return null;
  }
  const delta = accountDelta(tx, account.id);
  return {
    accountId: account.id,
    openingBalance: round2(account.openingBalance + delta),
    previousOpeningBalance: round2(account.openingBalance)
  };
}

// ../../packages/core/src/expectedYield.ts
var RATE_BUCKET_EDGES = [-8, -6, -4, -2, -1, 0, 1, 2, 4, 6, 8];
function levelBucketStats(items, levels, levelOf) {
  const buckets = /* @__PURE__ */ new Map();
  for (const r of levels) buckets.set(r, { income: 0, cost: 0 });
  buckets.set("unset", { income: 0, cost: 0 });
  let total = 0;
  for (const i of items) {
    const key = levelOf(i) ?? "unset";
    const b = buckets.get(key);
    if (!b) continue;
    if (i.direction === "income") b.income += i.principal;
    else b.cost += i.principal;
    total += i.principal;
  }
  const out = [];
  const u = buckets.get("unset");
  const uIncome = round2(u.income);
  const uCost = round2(u.cost);
  if (uCost > 0) {
    out.push({
      level: "unset",
      label: "\u2014",
      incomePrincipal: 0,
      costPrincipal: uCost,
      principal: uCost,
      share: total > 0 ? uCost / total : void 0
    });
  }
  if (uIncome > 0) {
    out.push({
      level: "unset",
      label: "\u2014",
      incomePrincipal: uIncome,
      costPrincipal: 0,
      principal: uIncome,
      share: total > 0 ? uIncome / total : void 0
    });
  }
  for (const r of levels) {
    const b = buckets.get(r);
    const p = round2(b.income + b.cost);
    if (p === 0 && b.income === 0 && b.cost === 0) continue;
    out.push({
      level: r,
      label: r,
      incomePrincipal: round2(b.income),
      costPrincipal: round2(b.cost),
      principal: p,
      share: total > 0 ? p / total : void 0
    });
  }
  return out;
}
function riskLevelBucketStats(items) {
  return levelBucketStats(items, RISK_LEVELS, (i) => i.riskLevel).map(({ level, ...rest }) => ({ riskLevel: level, ...rest }));
}
function liquidityLevelBucketStats(items) {
  return levelBucketStats(items, LIQUIDITY_LEVELS, (i) => i.liquidityLevel).map(({ level, ...rest }) => ({ liquidityLevel: level, ...rest }));
}
function rateBucketStats(items) {
  const m = RATE_BUCKET_EDGES.length;
  const n = m + 1;
  const income = new Array(n).fill(0);
  const cost = new Array(n).fill(0);
  const has = new Array(n).fill(false);
  let uIncome = 0;
  let uCost = 0;
  let total = 0;
  for (const i of items) {
    total += i.principal;
    if (i.expectedRate == null) {
      if (i.direction === "income") uIncome += i.principal;
      else uCost += i.principal;
      continue;
    }
    const v = i.expectedRate * 100 * (i.direction === "cost" ? -1 : 1);
    let idx;
    if (v <= (RATE_BUCKET_EDGES[0] ?? -Infinity)) idx = 0;
    else if (v > (RATE_BUCKET_EDGES[m - 1] ?? Infinity)) idx = n - 1;
    else {
      idx = 1;
      while (idx < m && !(v > (RATE_BUCKET_EDGES[idx - 1] ?? -Infinity) && v <= (RATE_BUCKET_EDGES[idx] ?? Infinity))) idx++;
    }
    has[idx] = true;
    if (i.direction === "income") income[idx] = (income[idx] ?? 0) + i.principal;
    else cost[idx] = (cost[idx] ?? 0) + i.principal;
  }
  const out = [];
  if (uCost > 0) {
    out.push({
      label: "\u2014",
      incomePrincipal: 0,
      costPrincipal: round2(uCost),
      principal: round2(uCost),
      share: total > 0 ? uCost / total : void 0
    });
  }
  if (uIncome > 0) {
    out.push({
      label: "\u2014",
      incomePrincipal: round2(uIncome),
      costPrincipal: 0,
      principal: round2(uIncome),
      share: total > 0 ? uIncome / total : void 0
    });
  }
  const first = has.indexOf(true);
  const last = has.lastIndexOf(true);
  if (first < 0) return out;
  for (let idx = first; idx <= last; idx++) {
    const openNeg = idx === 0;
    const openPos = idx === n - 1;
    const lower = openNeg ? void 0 : RATE_BUCKET_EDGES[idx - 1];
    const upper = openPos ? void 0 : RATE_BUCKET_EDGES[idx];
    const ip = round2(income[idx] ?? 0);
    const cp = round2(cost[idx] ?? 0);
    out.push({
      lower,
      upper,
      label: openNeg ? `<${RATE_BUCKET_EDGES[0]}%` : openPos ? `>${RATE_BUCKET_EDGES[m - 1]}%` : `(${lower},${upper}%]`,
      incomePrincipal: ip,
      costPrincipal: cp,
      principal: round2(ip + cp),
      share: total > 0 ? ((income[idx] ?? 0) + (cost[idx] ?? 0)) / total : void 0
    });
  }
  return out;
}
function expectedYieldGroupDirection(g) {
  return g.parentItem?.direction ?? g.items[0]?.direction;
}
function expectedYieldReport(transactions, accounts, opts) {
  const visible = accounts.filter((a) => a.active !== false && !isOffStatsAccount(a));
  const native = computeBalances(transactions, visible);
  const balances = opts?.base ? convertBalancesToBase(native, visible, opts.rates ?? {}, opts.base, opts.logger) : native;
  const nameOf = new Map(visible.map((a) => [a.id, a.name]));
  const items = [];
  for (const a of visible) {
    if (a.expectedRate == null && a.maturityDate == null) continue;
    const bal = balances.get(a.id) ?? 0;
    const nativeBal = native.get(a.id) ?? 0;
    let direction;
    let principal = bal;
    let principalNative = nativeBal;
    if (a.type === "person") {
      if (bal > 0) direction = "income";
      else if (bal < 0) {
        direction = "cost";
        principal = -bal;
        principalNative = -nativeBal;
      }
    } else if (accountKindOf(opts?.accountTypeSettings, a.type) === "liability") {
      if (bal < 0) {
        direction = "cost";
        principal = -bal;
        principalNative = -nativeBal;
      }
    } else {
      direction = "income";
    }
    if (!direction) continue;
    items.push({
      accountId: a.id,
      name: a.name,
      parentAccountId: a.parentAccountId,
      parentName: a.parentAccountId != null ? nameOf.get(a.parentAccountId) : void 0,
      principal: round2(principal),
      principalNative: round2(principalNative),
      direction,
      expectedRate: a.expectedRate,
      annualAmount: a.expectedRate == null ? void 0 : round2(principal * a.expectedRate),
      maturityDate: a.maturityDate,
      riskLevel: a.riskLevel,
      liquidityLevel: a.liquidityLevel,
      currency: a.currency
    });
  }
  const byNameZh2 = (x, y) => x.name.localeCompare(y.name, "zh");
  const mkGroup = (accountId, name, children, parentItem) => {
    let principalTotal = 0;
    let subtotal = 0;
    let ratedPrincipal = 0;
    for (const i of parentItem ? [parentItem, ...children] : children) {
      principalTotal += i.principal;
      if (i.annualAmount == null) continue;
      subtotal += i.direction === "cost" ? -i.annualAmount : i.annualAmount;
      ratedPrincipal += i.principal;
    }
    return {
      accountId,
      name,
      items: children,
      parentItem,
      principalTotal: round2(principalTotal),
      subtotal: round2(subtotal),
      weightedRate: ratedPrincipal > 0 ? subtotal / ratedPrincipal : void 0
    };
  };
  const childGroups = /* @__PURE__ */ new Map();
  for (const i of items) {
    if (!i.parentAccountId || !i.parentName) continue;
    const arr = childGroups.get(i.parentAccountId);
    if (arr) arr.push(i);
    else childGroups.set(i.parentAccountId, [i]);
  }
  const groups = [];
  for (const [pid, children] of childGroups) {
    children.sort(
      (x, y) => (x.maturityDate ?? "9999-12-31").localeCompare(y.maturityDate ?? "9999-12-31") || byNameZh2(x, y)
    );
    groups.push(mkGroup(pid, nameOf.get(pid) ?? pid, children, items.find((x) => x.accountId === pid && !x.parentName)));
  }
  for (const i of items) {
    if (childGroups.has(i.accountId)) continue;
    if (i.parentName && i.parentAccountId) continue;
    groups.push(mkGroup(i.accountId, i.name, [], i));
  }
  groups.sort((x, y) => byNameZh2(x, y));
  const ordered = groups.flatMap((g) => g.parentItem ? [g.parentItem, ...g.items] : g.items);
  let totalIncome = 0;
  let totalCost = 0;
  let incomePrincipal = 0;
  let costPrincipal = 0;
  let totalIncomePrincipal = 0;
  let totalCostPrincipal = 0;
  for (const i of ordered) {
    if (i.direction === "income") {
      totalIncomePrincipal += i.principal;
    } else {
      totalCostPrincipal += i.principal;
    }
    if (i.annualAmount == null) continue;
    if (i.direction === "income") {
      totalIncome += i.annualAmount;
      incomePrincipal += i.principal;
    } else {
      totalCost += i.annualAmount;
      costPrincipal += i.principal;
    }
  }
  const mkTable = (d) => {
    const gs = groups.filter((g) => expectedYieldGroupDirection(g) === d);
    if (gs.length === 0) return void 0;
    return {
      direction: d,
      groups: gs,
      principalTotal: round2(gs.reduce((s, g) => s + g.principalTotal, 0)),
      weightedRate: d === "income" ? incomePrincipal > 0 ? totalIncome / incomePrincipal : void 0 : costPrincipal > 0 ? totalCost / costPrincipal : void 0,
      annualTotal: d === "income" ? round2(totalIncome) : round2(totalCost)
    };
  };
  return {
    groups,
    tables: { income: mkTable("income"), cost: mkTable("cost") },
    totalIncome: round2(totalIncome),
    totalCost: round2(totalCost),
    netExpected: round2(totalIncome - totalCost),
    totalIncomePrincipal: round2(totalIncomePrincipal),
    totalCostPrincipal: round2(totalCostPrincipal),
    weightedIncomeRate: incomePrincipal > 0 ? totalIncome / incomePrincipal : void 0,
    weightedCostRate: costPrincipal > 0 ? totalCost / costPrincipal : void 0,
    weightedNetRate: incomePrincipal > 0 ? (totalIncome - totalCost) / incomePrincipal : void 0,
    rateBuckets: rateBucketStats(ordered),
    riskLevelBuckets: riskLevelBucketStats(ordered),
    liquidityLevelBuckets: liquidityLevelBucketStats(ordered)
  };
}

// ../../packages/core/src/accountTagOps.ts
function accountTagList(categories, accounts) {
  const rows = /* @__PURE__ */ new Map();
  for (const c of categories) {
    if (c.flow !== "accountTag") continue;
    rows.set(c.name, { name: c.name, id: c.id, hidden: c.active === false, usage: 0 });
  }
  for (const a of accounts) {
    const tag = a.tag?.trim();
    if (!tag) continue;
    const row = rows.get(tag) ?? { name: tag, hidden: false, usage: 0 };
    row.usage++;
    rows.set(tag, row);
  }
  return [...rows.values()].sort((x, y) => x.name.localeCompare(y.name, "zh"));
}
function accountTagSuggestions(categories, accounts) {
  return accountTagList(categories, accounts).filter((r) => !r.hidden).map((r) => r.name);
}
function accountTagNameExists(categories, accounts, name) {
  const trimmed = name.trim();
  if (!trimmed) return false;
  return accountTagList(categories, accounts).some((r) => r.name === trimmed);
}
function newAccountTagCategory(categories, accounts, name) {
  const trimmed = name.trim();
  if (trimmed === "") throw new AppError("err.category.nameEmpty", "\u6807\u7B7E\u540D\u4E0D\u80FD\u4E3A\u7A7A");
  if (accountTagNameExists(categories, accounts, trimmed)) {
    throw new AppError("err.category.nameExists", "\u8BE5\u540D\u79F0\u5DF2\u5B58\u5728\uFF0C\u5982\u9700\u5408\u5E76\u8BF7\u4F7F\u7528\u5408\u5E76\u529F\u80FD");
  }
  return { id: newCategoryId(), name: trimmed, flow: "accountTag" };
}
function retagAccounts(accounts, from, to, now) {
  let retagged = 0;
  const nextAccounts = accounts.map((a) => {
    if (a.tag?.trim() !== from) return a;
    retagged++;
    return { ...a, tag: to || void 0, updatedAt: now };
  });
  return { accounts: nextAccounts, retagged };
}
function retagGroupTargets(targets, from, to) {
  const isFromTag = (t2) => t2.kind === "group" && t2.mode === "tag" && t2.key === from;
  const isToTag = (t2) => t2.kind === "group" && t2.mode === "tag" && t2.key === to;
  const carried = targets.find(isFromTag);
  const migrated = targets.filter((t2) => !isFromTag(t2));
  if (!carried || to === "") return migrated;
  return [...migrated.filter((t2) => !isToTag(t2)), { ...carried, key: to }];
}
function planRenameAccountTag(input) {
  const { accounts, categories, targets, from, to, now } = input;
  const fromTrimmed = from.trim();
  const toTrimmed = to.trim();
  if (toTrimmed === "") throw new AppError("err.category.nameEmpty", "\u6807\u7B7E\u540D\u4E0D\u80FD\u4E3A\u7A7A");
  if (fromTrimmed === toTrimmed) return { accounts: [...accounts], categories: [...categories], retagged: 0 };
  const row = accountTagList(categories, accounts).find((r) => r.name === fromTrimmed);
  if (!row) throw new AppError("err.category.notFound", "\u6807\u7B7E\u4E0D\u5B58\u5728");
  if (accountTagNameExists(categories, accounts, toTrimmed)) {
    throw new AppError("err.category.nameExists", "\u8BE5\u540D\u79F0\u5DF2\u5B58\u5728\uFF0C\u5982\u9700\u5408\u5E76\u8BF7\u4F7F\u7528\u5408\u5E76\u529F\u80FD");
  }
  const { accounts: nextAccounts, retagged } = retagAccounts(accounts, fromTrimmed, toTrimmed, now);
  const nextCategories = row.id ? categories.map((c) => c.id === row.id ? { ...c, name: toTrimmed } : c) : [...categories];
  return {
    accounts: nextAccounts,
    categories: nextCategories,
    ...targets ? { targets: retagGroupTargets(targets, fromTrimmed, toTrimmed) } : {},
    retagged
  };
}
function planDeleteAccountTag(input) {
  const { accounts, categories, targets, from, now } = input;
  const fromTrimmed = from.trim();
  const row = accountTagList(categories, accounts).find((r) => r.name === fromTrimmed);
  if (!row) throw new AppError("err.category.notFound", "\u6807\u7B7E\u4E0D\u5B58\u5728");
  const { accounts: nextAccounts, retagged } = retagAccounts(accounts, fromTrimmed, "", now);
  const nextCategories = row.id ? categories.filter((c) => c.id !== row.id) : [...categories];
  return {
    accounts: nextAccounts,
    categories: nextCategories,
    ...targets ? { targets: retagGroupTargets(targets, fromTrimmed, "") } : {},
    retagged
  };
}
function planMergeAccountTag(input) {
  const { accounts, categories, targets, from, to, now } = input;
  const fromTrimmed = from.trim();
  const toTrimmed = to.trim();
  if (fromTrimmed === toTrimmed) return { accounts: [...accounts], categories: [...categories], retagged: 0 };
  const rows = accountTagList(categories, accounts);
  const fromRow = rows.find((r) => r.name === fromTrimmed);
  const toRow = rows.find((r) => r.name === toTrimmed);
  if (!fromRow || !toRow) throw new AppError("err.category.notFound", "\u6807\u7B7E\u4E0D\u5B58\u5728");
  const { accounts: nextAccounts, retagged } = retagAccounts(accounts, fromTrimmed, toTrimmed, now);
  const nextCategories = fromRow.id ? categories.filter((c) => c.id !== fromRow.id) : [...categories];
  return {
    accounts: nextAccounts,
    categories: nextCategories,
    ...targets ? { targets: retagGroupTargets(targets, fromTrimmed, toTrimmed) } : {},
    retagged
  };
}

// ../../packages/core/src/accountTypeOps.ts
var groupSeq = 0;
function newGroupId() {
  return `g-custom-${Date.now().toString(36)}-${(groupSeq++).toString(36)}`;
}
function setGroupLabel(s, id, label) {
  return { ...s, groups: s.groups.map((g) => g.id === id ? { ...g, label } : g) };
}
function addGroup(s, label) {
  return { ...s, groups: [...s.groups, { id: newGroupId(), label }] };
}
function removeGroup(s, id) {
  if (s.groups.length <= 1) return s;
  const remaining = s.groups.filter((g) => g.id !== id);
  const fallback = remaining[0].id;
  return {
    groups: remaining,
    types: s.types.map((t2) => t2.groupId === id ? { ...t2, groupId: fallback } : t2)
  };
}
function moveGroup(s, id, dir) {
  const i = s.groups.findIndex((g) => g.id === id);
  if (i < 0) return s;
  const j = i + dir;
  if (j < 0 || j >= s.groups.length) return s;
  const groups = s.groups.slice();
  const tmp = groups[i];
  groups[i] = groups[j];
  groups[j] = tmp;
  return { ...s, groups };
}
function setTypeLabel(s, type, label) {
  return { ...s, types: s.types.map((t2) => t2.type === type ? { ...t2, label } : t2) };
}
function setTypeActive(s, type, active) {
  return { ...s, types: s.types.map((t2) => t2.type === type ? { ...t2, active } : t2) };
}
function setTypeGroup(s, type, groupId) {
  if (!s.groups.some((g) => g.id === groupId)) return s;
  const cfg = s.types.find((t2) => t2.type === type);
  if (!cfg || cfg.groupId === groupId) return s;
  const moved = { ...cfg, groupId };
  const without = s.types.filter((t2) => t2.type !== type);
  let lastIdx = -1;
  without.forEach((t2, i) => {
    if (t2.groupId === groupId) lastIdx = i;
  });
  without.splice(lastIdx + 1, 0, moved);
  return { ...s, types: without };
}
function moveType(s, type, dir) {
  const idx = s.types.findIndex((t2) => t2.type === type);
  if (idx < 0) return s;
  const cfg = s.types[idx];
  const groupIdxs = [];
  s.types.forEach((t2, i) => {
    if (t2.groupId === cfg.groupId) groupIdxs.push(i);
  });
  const pos = groupIdxs.indexOf(idx);
  const targetPos = pos + dir;
  if (pos < 0 || targetPos < 0 || targetPos >= groupIdxs.length) return s;
  const a = groupIdxs[pos];
  const b = groupIdxs[targetPos];
  const types = s.types.slice();
  const tmp = types[a];
  types[a] = types[b];
  types[b] = tmp;
  return { ...s, types };
}
function moveTypeInList(s, type, dir) {
  const idx = s.types.findIndex((t2) => t2.type === type);
  if (idx < 0) return s;
  const cfg = s.types[idx];
  const sameCohort = (t2) => t2.active !== false === (cfg.active !== false) && isSystemAccountType(t2.type) === isSystemAccountType(cfg.type);
  let j = idx + dir;
  while (j >= 0 && j < s.types.length && !sameCohort(s.types[j])) j += dir;
  if (j < 0 || j >= s.types.length) return s;
  const types = s.types.slice();
  const tmp = types[idx];
  types[idx] = types[j];
  types[j] = tmp;
  return { ...s, types };
}
function addType(s, input) {
  if (!s.groups.some((g) => g.id === input.groupId)) return s;
  const type = newCustomTypeKey(s, input.label);
  const cfg = {
    type,
    label: input.label,
    groupId: input.groupId,
    active: true,
    kind: input.kind
  };
  return { ...s, types: [...s.types, cfg] };
}
function removeType(s, type) {
  if (isSystemAccountType(type)) return s;
  const next = s.types.filter((t2) => t2.type !== type);
  if (next.length === s.types.length) return s;
  return { ...s, types: next };
}
function setTypeKind(s, type, kind) {
  if (isSystemAccountType(type)) return s;
  const cfg = s.types.find((t2) => t2.type === type);
  if (!cfg || cfg.kind === kind) return s;
  return { ...s, types: s.types.map((t2) => t2.type === type ? { ...t2, kind } : t2) };
}

// ../../packages/core/src/batchOps.ts
function latestUpdatedAtById(events) {
  const latest = /* @__PURE__ */ new Map();
  for (const ev of events) {
    const key = ev.op === "upsert" ? ev.id : ev.targetId;
    if (!key) continue;
    const prev = latest.get(key);
    if (!prev || Date.parse(ev.updatedAt) >= Date.parse(prev)) latest.set(key, ev.updatedAt);
  }
  return latest;
}
function hasUpdatedSince(current, base) {
  if (!current) return false;
  if (!base) return true;
  return Date.parse(current) > Date.parse(base);
}
function planBatchDeleteTargets(selected, all) {
  const selectedIdSet = new Set(selected.map((t2) => t2.id));
  const ids = /* @__PURE__ */ new Set();
  let partnerExtra = 0;
  for (const t2 of selected) {
    ids.add(t2.id);
    if (!t2.linkId) continue;
    const partner = all.find((x) => x.linkId === t2.linkId && x.id !== t2.id);
    if (partner && !ids.has(partner.id)) {
      ids.add(partner.id);
      if (!selectedIdSet.has(partner.id)) partnerExtra++;
    }
  }
  return { ids: [...ids], partnerExtra };
}
function applyBatchPatch(cur, patch) {
  const targetType = patch.type ?? cur.type;
  const typeChanged = patch.type !== void 0 && patch.type !== cur.type;
  const next = { ...cur, type: targetType };
  if (typeChanged) {
    next.account = patch.account;
    next.category = patch.category;
    next.fromAccount = patch.fromAccount;
    next.toAccount = patch.toAccount;
    next.person = patch.person;
    next.direction = patch.direction;
  } else {
    if (patch.account !== void 0) next.account = patch.account;
    if (patch.category !== void 0) next.category = patch.category;
    if (patch.fromAccount !== void 0) next.fromAccount = patch.fromAccount;
    if (patch.toAccount !== void 0) next.toAccount = patch.toAccount;
    if (patch.person !== void 0) next.person = patch.person;
    if (patch.direction !== void 0) next.direction = patch.direction;
  }
  if (patch.amount !== void 0) next.amount = patch.amount;
  if (patch.ts !== void 0) next.ts = patch.ts;
  if (patch.note !== void 0) next.note = patch.note;
  return next;
}
function validateBatchMerged(t2) {
  if (!(t2.amount > 0)) throw new AppError("err.batch.amountPositive", "\u91D1\u989D\u5FC5\u987B\u5927\u4E8E 0");
  if (t2.type === "expense" || t2.type === "income") {
    if (!t2.account) throw new AppError("err.batch.account", "\u8BF7\u9009\u62E9\u8D26\u6237");
    if (!t2.category) throw new AppError("err.batch.category", "\u8BF7\u9009\u62E9\u5206\u7C7B");
  } else if (t2.type === "transfer") {
    if (!t2.fromAccount) throw new AppError("err.batch.fromAccount", "\u8BF7\u9009\u62E9\u8F6C\u51FA\u8D26\u6237");
    if (!t2.toAccount) throw new AppError("err.batch.toAccount", "\u8BF7\u9009\u62E9\u8F6C\u5165\u8D26\u6237");
    if (t2.fromAccount === t2.toAccount) throw new AppError("err.batch.sameAccount", "\u8F6C\u51FA\u4E0E\u8F6C\u5165\u8D26\u6237\u4E0D\u80FD\u76F8\u540C");
  } else if (t2.type === "loan") {
    if (!t2.account) throw new AppError("err.batch.selfAccount", "\u8BF7\u9009\u62E9\u5DF1\u65B9\u8D26\u6237");
    if (!t2.person) throw new AppError("err.batch.person", "\u8BF7\u9009\u62E9\u5BF9\u65B9\u8D26\u6237");
    if (!t2.direction) throw new AppError("err.batch.direction", "\u8BF7\u9009\u62E9\u501F\u8D37\u65B9\u5411");
  }
}
function buildBatchUpsertEvents(input) {
  const byId = new Map(input.folded.map((t2) => [t2.id, t2]));
  const events = [];
  const skipped = [];
  for (const id of input.ids) {
    const cur = byId.get(id);
    if (!cur) {
      skipped.push(id);
      continue;
    }
    const merged = applyBatchPatch(cur, input.patch);
    validateBatchMerged(merged);
    const { id: _id, ...rest } = { ...merged, amount: round2(merged.amount) };
    events.push({
      ...rest,
      id,
      op: "upsert",
      createdAt: input.latestUpdatedAtById.get(id) ?? "",
      updatedAt: input.now,
      source: "manual"
    });
  }
  return { events, skipped };
}

// ../../packages/core/src/backupConfig.ts
var DEFAULT_BACKUP_CONFIG = {
  backupEnabled: true,
  backupIntervalDays: 1,
  backupKeep: 7
};
function mergeBackupConfig(raw) {
  const cfg = { ...DEFAULT_BACKUP_CONFIG };
  if (!raw || typeof raw !== "object") return cfg;
  const r = raw;
  if (typeof r["backupEnabled"] === "boolean") {
    cfg.backupEnabled = r["backupEnabled"];
  }
  cfg.backupIntervalDays = clampPositiveInt(r["backupIntervalDays"], DEFAULT_BACKUP_CONFIG.backupIntervalDays);
  cfg.backupKeep = clampPositiveInt(r["backupKeep"], DEFAULT_BACKUP_CONFIG.backupKeep);
  return cfg;
}
function clampPositiveInt(v, fallback) {
  if (typeof v !== "number" || !Number.isFinite(v)) return fallback;
  const n = Math.floor(v);
  return n < 1 ? fallback : n;
}

// ../../packages/core/src/ledgerPassword.ts
var PREFIX_PBKDF2 = "pbkdf2";
var HASH_NAME = "SHA-256";
var DEFAULT_PBKDF2_ITERATIONS = 6e5;
var SALT_BYTES = 16;
var KEY_BITS = 256;
function bytesToBase64(bytes) {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    const y = b[i];
    diff |= x ^ y;
  }
  return diff === 0;
}
async function derivePbkdf2(password, salt, iterations) {
  const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), { name: "PBKDF2" }, false, [
    "deriveBits"
  ]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: HASH_NAME }, keyMaterial, KEY_BITS);
  return new Uint8Array(bits);
}
async function verifyLedgerPassword(password, encodedHash) {
  if (!encodedHash || typeof encodedHash !== "string") return false;
  const parts = encodedHash.split("$");
  if (parts.length !== 5) return false;
  const [prefix, algo, itersStr, saltB64, hashB64] = parts;
  if (prefix !== PREFIX_PBKDF2) return false;
  if (algo !== "sha256") return false;
  const iterations = Number(itersStr);
  if (!Number.isInteger(iterations) || iterations < 1) return false;
  let salt;
  let expected;
  try {
    salt = base64ToBytes(saltB64);
    expected = base64ToBytes(hashB64);
  } catch {
    return false;
  }
  if (expected.length !== KEY_BITS / 8) return false;
  try {
    const derived = await derivePbkdf2(password, salt, iterations);
    return constantTimeEqual(derived, expected);
  } catch {
    return false;
  }
}
async function buildLedgerPasswordMeta(password, opts) {
  if (password.trim().length === 0) {
    throw new Error("\u5BC6\u7801\u4E0D\u80FD\u4E3A\u7A7A");
  }
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iterations = opts?.iterations ?? DEFAULT_PBKDF2_ITERATIONS;
  const derived = await derivePbkdf2(password, salt, iterations);
  const saltB64 = bytesToBase64(salt);
  const hashB64 = bytesToBase64(derived);
  return {
    passwordHash: `${PREFIX_PBKDF2}$${HASH_NAME.toLowerCase().replace("-", "")}$${iterations}$${saltB64}$${hashB64}`,
    passwordSalt: saltB64,
    passwordUpdatedAt: opts?.now ?? (/* @__PURE__ */ new Date()).toISOString()
  };
}
function parseLedgerPasswordMeta(raw) {
  if (!raw || typeof raw !== "object") return null;
  const r = raw;
  const hash = r["passwordHash"];
  if (typeof hash !== "string" || hash.length === 0) return null;
  if (hash.split("$").length !== 5) return null;
  const salt = r["passwordSalt"];
  const updatedAt = r["passwordUpdatedAt"];
  return {
    passwordHash: hash,
    passwordSalt: typeof salt === "string" ? salt : "",
    passwordUpdatedAt: typeof updatedAt === "string" ? updatedAt : ""
  };
}

// src/main.ts
var import_obsidian27 = require("obsidian");

// src/i18n/zh.ts
var zh = {
  "settings.tab.general": "\u901A\u7528",
  "settings.tab.recurring": "\u5468\u671F\u8D26",
  "settings.tab.category": "\u5206\u7C7B",
  "settings.tab.currency": "\u5E01\u79CD",
  "settings.tab.about": "\u5173\u4E8E",
  "settings.general.startupTitle": "\u8BED\u8A00\u4E0E\u542F\u52A8",
  "settings.language.label": "\u8BED\u8A00",
  "settings.language.zh": "\u4E2D\u6587",
  "settings.language.en": "English",
  "nativeSettings.version.label": "\u5E94\u7528\u7248\u672C",
  "nativeSettings.hideInApp.label": "\u9690\u85CF\u5E94\u7528\u5185\u8BBE\u7F6E\u9875",
  "nativeSettings.hideInApp.desc": "\u5F00\u542F\u540E\u9690\u85CF\u8BB0\u8D26\u754C\u9762\u5E95\u90E8\u5BFC\u822A\u7684\u300C\u8BBE\u7F6E\u300D\u5165\u53E3\uFF0C\u63D2\u4EF6\u8BBE\u7F6E\u6539\u5728\u672C\u9875\u7BA1\u7406\uFF1B\u5DF2\u6253\u5F00\u7684\u9875\u9762\u91CD\u5F00\u540E\u751F\u6548\u3002",
  "nativeSettings.openInApp.label": "\u6253\u5F00\u5E94\u7528\u5185\u8BBE\u7F6E\u9875",
  "nativeSettings.openInApp.desc": "\u8FDB\u5165\u8BB0\u8D26\u754C\u9762\u7684\u5B8C\u6574\u8BBE\u7F6E\uFF08\u8D26\u672C / \u5907\u4EFD / \u5468\u671F\u8D26 / \u5206\u7C7B / \u5E01\u79CD / \u5173\u4E8E\uFF09\u3002",
  "nativeSettings.openInApp.btn": "\u6253\u5F00\u8BBE\u7F6E\u9875",
  "common.confirm": "\u786E\u8BA4",
  "common.cancel": "\u53D6\u6D88",
  "nav.entry": "\u8BB0\u8D26",
  "nav.list": "\u6D41\u6C34",
  "nav.accounts": "\u8D26\u6237",
  "nav.dashboard": "\u62A5\u8868",
  "nav.settings": "\u8BBE\u7F6E",
  "nav.back": "\u2039 \u8FD4\u56DE",
  "keypad.invalid": "\u26A0 \u516C\u5F0F\u6709\u8BEF",
  "keypad.nonPositive": "\u26A0 \u91D1\u989D\u9700\u5927\u4E8E 0",
  // KR4/task4: transactionDetailModal — reused desktop-aligned keys + plugin-specific txDetail.*
  "common.delete": "\u5220\u9664",
  "common.close": "\u5173\u95ED",
  "common.edit": "\u7F16\u8F91",
  "common.copy": "\u590D\u5236",
  "tx.type.expense": "\u652F\u51FA",
  "tx.type.income": "\u6536\u5165",
  "tx.type.transfer": "\u8F6C\u8D26",
  "tx.type.loan": "\u501F\u8D37",
  "entry.direction.lend": "\u501F\u51FA\uFF08\u5BF9\u65B9\u6B20\u6211\uFF09",
  "entry.direction.borrow": "\u501F\u5165\uFF08\u6211\u6B20\u5BF9\u65B9\uFF09",
  "entry.direction.collect": "\u6536\u6B3E\uFF08\u6536\u56DE\u501F\u51FA\uFF09",
  "entry.direction.repay": "\u8FD8\u6B3E\uFF08\u5F52\u8FD8\u501F\u5165\uFF09",
  "entry.field.ts": "\u65F6\u95F4",
  "entry.field.amount": "\u91D1\u989D",
  "entry.field.account": "\u8D26\u6237",
  "entry.field.category": "\u5206\u7C7B",
  "entry.field.fromAccount": "\u8F6C\u51FA\u8D26\u6237",
  "entry.field.toAccount": "\u8F6C\u5165\u8D26\u6237",
  "entry.swapAccounts": "\u4EA4\u6362",
  "entry.field.direction": "\u65B9\u5411",
  "entry.field.selfAccount": "\u5DF1\u65B9\u8D26\u6237",
  "entry.field.note": "\u5907\u6CE8",
  "txDetail.title": "\u6D41\u6C34\u8BE6\u60C5",
  "txDetail.type": "\u7C7B\u578B",
  "txDetail.rate": "\u6C47\u7387",
  "txDetail.converted": "\u6298\u7B97 {{base}}",
  "txDetail.toAmount": "\u8F6C\u5165\u91D1\u989D",
  "txDetail.impliedRate": "\u9690\u542B\u6C47\u7387",
  "txDetail.counterparty": "\u5BF9\u65B9",
  "txDetail.balanceSuffix": "\uFF08\u4F59\u989D {{balance}}\uFF09",
  "txDetail.settlementEditBlock": "\u6536\u6B3E/\u8FD8\u6B3E\uFF08\u7ED3\u6E05\uFF09\u6D41\u6C34\u8BF7\u5728\u684C\u9762\u7AEF\u7F16\u8F91\uFF0C\u79FB\u52A8\u7AEF\u6682\u4E0D\u652F\u6301\u3002",
  "txDetail.settlementCopyBlock": "\u6536\u6B3E/\u8FD8\u6B3E\uFF08\u7ED3\u6E05\uFF09\u6D41\u6C34\u8BF7\u5728\u684C\u9762\u7AEF\u590D\u5236\uFF0C\u79FB\u52A8\u7AEF\u6682\u4E0D\u652F\u6301\u3002",
  "txDetail.deleteConfirm": "\u786E\u5B9A\u8981\u5220\u9664\u8FD9\u6761\u6D41\u6C34\u5417\uFF1F\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\u3002",
  "txDetail.deleteFailed": "\u5220\u9664\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5",
  "txDetail.convertOpening": "\u8F6C\u4E3A\u671F\u521D\u4F59\u989D",
  "txDetail.convertOpeningConfirm": "\u5C06\u8FD9\u7B14\u4F59\u989D\u8C03\u6574\u8F6C\u4E3A\u8D26\u6237\u300C{{account}}\u300D\u7684\u671F\u521D\u4F59\u989D\uFF08{{balance}}\uFF09\uFF1F\n\n\u8FD9\u7B14\u6D41\u6C34\u5C06\u88AB\u79FB\u9664\uFF0C\u4E0D\u518D\u8BA1\u5165\u6536\u652F\u7EDF\u8BA1\uFF1B\u8D26\u6237\u5F53\u524D\u4F59\u989D\u4E0E\u540E\u7EED\u6D41\u6C34\u4E0D\u53D8\u3002",
  "txDetail.convertOpeningDone": "\u5DF2\u8F6C\u4E3A\u671F\u521D\u4F59\u989D",
  "txDetail.convertOpeningFailed": "\u8F6C\u6362\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5",
  // KR4/task5: transactionListModal — reused desktop-aligned keys + plugin-specific txList.*
  "common.all": "\u5168\u90E8",
  "common.clear": "\u6E05\u9664",
  "common.done": "\u5B8C\u6210",
  "txList.sort.timeDesc": "\u65F6\u95F4 \u65B0\u2192\u65E7",
  "txList.sort.timeAsc": "\u65F6\u95F4 \u65E7\u2192\u65B0",
  "txList.sort.amountDesc": "\u91D1\u989D \u9AD8\u2192\u4F4E",
  "txList.sort.amountAsc": "\u91D1\u989D \u4F4E\u2192\u9AD8",
  "txList.empty": "\u6682\u65E0\u6D41\u6C34\u8BB0\u5F55\u3002",
  "txList.loadFailed": "\u8BFB\u53D6\u6570\u636E\u5931\u8D25\uFF1A\u8BF7\u5728\u684C\u9762\u7AEF\u521D\u59CB\u5316\u8D26\u672C\uFF0C\u6216\u68C0\u67E5\u63D2\u4EF6\u8BBE\u7F6E\u7684\u300C\u6570\u636E\u5B50\u76EE\u5F55\u300D\u3002",
  "txList.errorDetail": "\u9519\u8BEF\u8BE6\u60C5\uFF1A{{msg}}",
  "txList.rangeTime": "\u65F6\u95F4\u8303\u56F4",
  "txList.lastMonths": "\u8FD1{{n}}\u6708",
  "txList.allTime": "\u5168\u90E8",
  "txList.rangeType": "\u4EA4\u6613\u7C7B\u578B",
  "txList.rangeAccountNote": "\u8D26\u6237/\u5907\u6CE8",
  "txList.allAccounts": "\u5168\u90E8\u8D26\u6237",
  "txList.accountFilterTitle": "\u8D26\u6237\u7B5B\u9009",
  "txList.selectedAccountsCount": "\u5DF2\u9009 {{n}} \u4E2A\u8D26\u6237",
  "txList.searchAccountPlaceholder": "\u641C\u7D22\u8D26\u6237",
  "txList.searchPlaceholder": "\u5907\u6CE8\u641C\u7D22...",
  "txList.ariaClearKeyword": "\u6E05\u9664\u5907\u6CE8\u641C\u7D22",
  "txList.ariaClearAllFilters": "\u6E05\u9664\u6240\u6709\u7B5B\u9009",
  "txList.recurringDefault": "\u5468\u671F\u8D26\u89C4\u5219",
  "txList.recurringPrefix": "\u{1F4CB} \u5468\u671F\u8D26\uFF1A",
  "txList.countSuffix": " \xB7 {{n}} \u7B14",
  "txList.categoryDrillPrefix": "\u{1F3F7}\uFE0F \u5206\u7C7B\uFF1A",
  "txList.uncategorized": "(\u672A\u5206\u7C7B)",
  "txList.sortLabel": "\u6392\u5E8F",
  "txList.select": "\u9009\u62E9",
  "txList.selectAll": "\u5168\u9009",
  "txList.selectedN": "\u5DF2\u9009 {{n}} \u6761",
  "txList.batchModify": "\u4FEE\u6539",
  "txList.batchModifyOnlySameType": "\u6279\u91CF\u4FEE\u6539\u4EC5\u652F\u6301\u540C\u7C7B\u578B\u8BB0\u5F55",
  "txList.selectFirst": "\u8BF7\u5148\u9009\u62E9\u8BB0\u5F55",
  "txList.batchDelete": "\u5220\u9664",
  "txList.batchDeleteConfirm": "\u5C06\u5220\u9664\u9009\u4E2D\u7684 {{n}} \u7B14\u6D41\u6C34\u3002\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\uFF0C\u786E\u5B9A\uFF1F",
  "txList.batchDeleteConfirmPartner": "\u5C06\u5220\u9664\u9009\u4E2D\u7684 {{selected}} \u7B14\u6D41\u6C34\uFF0C\u5E76\u8054\u52A8\u5220\u9664\u7ED3\u6E05\u5BF9\u7AEF {{partner}} \u7B14\uFF0C\u5171 {{total}} \u7B14\u3002\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\uFF0C\u786E\u5B9A\uFF1F",
  "tiedConflict.notice": "\u68C0\u6D4B\u5230 {{count}} \u7B14\u4EA4\u6613\u5B58\u5728\u540C\u6B65\u51B2\u7A81\uFF08\u65F6\u95F4\u6233\u76F8\u540C\uFF0C\u7ED3\u679C\u53D6\u51B3\u4E8E\u540C\u6B65\u987A\u5E8F\uFF09\u3002\u70B9\u51FB\u5E26 \u26A0\uFE0F \u7684\u6D41\u6C34\u7F16\u8F91\u5E76\u4FDD\u5B58\u53EF\u6D88\u9664\u3002",
  "tiedConflict.badgeTip": "\u540C\u6B65\u51B2\u7A81\uFF1A\u8BE5\u8BB0\u5F55\u4E0E\u53E6\u4E00\u7AEF\u540C\u65F6\u66F4\u65B0\uFF08\u65F6\u95F4\u6233\u76F8\u540C\uFF09\uFF0C\u663E\u793A\u7ED3\u679C\u53D6\u51B3\u4E8E\u540C\u6B65\u987A\u5E8F\u3002\u70B9\u51FB\u7F16\u8F91\u5E76\u4FDD\u5B58\u5373\u53EF\u6D88\u9664\u3002",
  "txList.concurrencyConflict": "\u6240\u9009\u8BB0\u5F55\u5DF2\u88AB\u53E6\u4E00\u7AEF\u66F4\u65B0\uFF0C\u5DF2\u5237\u65B0\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u5E76\u91CD\u8BD5",
  "txList.deletedN": "\u5DF2\u5220\u9664 {{n}} \u6761",
  "txList.batchDeleteFailed": "\u6279\u91CF\u5220\u9664\u5931\u8D25\uFF1A{{msg}}",
  "txList.emptyRecurring": "\u8BE5\u89C4\u5219\u6682\u672A\u751F\u6210\u4EA4\u6613",
  "txList.emptyFiltered": "\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u6D41\u6C34\u3002",
  "txList.loadMore": "\u52A0\u8F7D\u66F4\u591A\u2026",
  "txList.monthIncome": "\u6536",
  "txList.monthExpense": "\u652F",
  "txList.monthNet": "\u51C0",
  "txList.monthIn": "\u8FDB",
  "txList.monthOut": "\u51FA",
  "txList.monthBalanceTitle": "{{account}} \u6708\u672B\u7D2F\u8BA1\u4F59\u989D",
  "txList.balancePrefix": "\u4F59 {{amount}}",
  "txList.expandAll": "\u5C55\u5F00",
  "txList.collapseAll": "\u6298\u53E0",
  "txList.loanDir.lend": "\u501F\u51FA",
  "txList.loanDir.borrow": "\u501F\u5165",
  "txList.loanDir.collect": "\u6536\u6B3E",
  "txList.loanDir.repay": "\u8FD8\u6B3E",
  // KR4/task6: entryModal — reused desktop-aligned entry.* + plugin-specific
  "common.save": "\u4FDD\u5B58",
  "common.mergedTag": "\uFF08\u5408\uFF09",
  "account.selectPlaceholder": "\u8BF7\u9009\u62E9",
  "entry.amount": "\u91D1\u989D",
  "entry.again": "\u518D\u8BB0",
  "entry.saved": "\u5DF2\u4FDD\u5B58",
  "entry.fromNote": "\u2190 \u6765\u81EA\u5907\u6CE8",
  "entry.paste": "\u7C98\u8D34",
  "entry.pasteFailed": "\u26A0 \u8BFB\u53D6\u526A\u8D34\u677F\u5931\u8D25",
  "entry.pasteInvalid": "\u26A0 \u526A\u8D34\u677F\u5185\u5BB9\u4E0D\u662F\u6709\u6548\u91D1\u989D",
  "entry.rateLabel": "\u6C47\u7387",
  "entry.ratePlaceholder": "1 {{from}} = ? {{to}}",
  "entry.rateHint": "\u7559\u7A7A\u6309 1 {{from}} = 1 {{to}}",
  "entry.toAmountLabel": "\u8F6C\u5165\u91D1\u989D",
  "entry.toAmountPlaceholder": "\u5B9E\u5230 {{cur}} \u91D1\u989D",
  "entry.impliedRateHint": "1 {{from}} = {{rate}} {{to}}",
  "entry.loanCurrencyMismatch": "\u501F\u8D37\u4E0D\u652F\u6301\u8DE8\u5E01\u79CD\uFF08\u5DF1\u65B9 {{ac}} / \u5BF9\u65B9 {{pc}}\uFF09\uFF0C\u8BF7\u4E3A\u5BF9\u65B9\u53E6\u5EFA\u540C\u5E01\u79CD\u8D26\u6237\u6216\u6539\u7528\u300C\u8F6C\u8D26\u300D",
  "entry.repeating": "\u2713 \u91CD\u590D",
  "entry.notRepeating": "\u4E0D\u91CD\u590D",
  "entry.startDate": "\u8D77\u59CB\u65E5\u671F",
  "entry.time": "\u65F6\u95F4",
  "entry.ruleName": "\u89C4\u5219\u540D\u79F0",
  "entry.recurringCardTitle": "\u5468\u671F\u8D26\u89C4\u5219",
  "entry.recurringDone": "\u5E94\u7528",
  "entry.recurringDelete": "\u5220\u9664",
  "entry.repeatSummary.monthly": "\u6BCF\u6708{{day}}\u65E5",
  "entry.repeatSummary.weekly": "\u6BCF{{day}}",
  "entry.repeatSummary.yearly": "\u6BCF\u5E74{{month}}\u6708{{day}}\u65E5",
  "entry.repeatSince": "{{date}} \u8D77",
  "entry.repeatUntil": "\u81F3 {{date}}",
  "entry.repeatRange": "{{start}} \u2192 {{end}}",
  "entry.ruleNamePlaceholder": "\u5982\uFF1A\u6BCF\u6708\u623F\u79DF",
  "entry.period": "\u5468\u671F",
  "entry.periodValue.monthly": "\u6BCF\u6708",
  "entry.periodValue.weekly": "\u6BCF\u5468",
  "entry.periodValue.yearly": "\u6BCF\u5E74",
  "entry.dateLabel": "\u65E5\u671F",
  "entry.monthSuffix": "{{n}}\u6708",
  "entry.endDateLabel": "\u7ED3\u675F\u65E5\u671F",
  "entry.weekday.sun": "\u5468\u65E5",
  "entry.weekday.mon": "\u5468\u4E00",
  "entry.weekday.tue": "\u5468\u4E8C",
  "entry.weekday.wed": "\u5468\u4E09",
  "entry.weekday.thu": "\u5468\u56DB",
  "entry.weekday.fri": "\u5468\u4E94",
  "entry.weekday.sat": "\u5468\u516D",
  "entry.add": "\u6DFB\u52A0",
  "entry.newPerson": "\u65B0\u5BF9\u65B9",
  "entry.personNamePlaceholder": "\u59D3\u540D",
  "entry.notePlaceholder": "\u7C98\u8D34\u6587\u672C\u53EF\u81EA\u52A8\u63D0\u53D6\u91D1\u989D",
  "entry.receivable": "\u5E94\u6536",
  "entry.payable": "\u5E94\u4ED8",
  "entry.nonePerson": "\u65E0\u5F80\u6765",
  "entry.settle": "\u7ED3\u6E05",
  "entry.overdraftToast": "\u4FDD\u5B58\u540E\u300C{{account}}\u300D\u4F59\u989D\u5C06\u900F\u652F {{amount}}",
  "entry.settleHint": "\u52FE\u9009\u6309\u672A\u7ED3\u5168\u989D\u7ED3\u6E05\uFF0C\u5DEE\u989D\u81EA\u52A8\u6838\u9500",
  "entry.settleExact": "\u6B63\u597D\u7ED3\u6E05",
  "entry.settleWriteoff": "\u5DEE\u989D {{amount}} \u8BB0 {{category}}\xB7{{flow}}",
  "entry.err.account": "\u8BF7\u9009\u62E9\u8D26\u6237",
  "entry.err.category": "\u8BF7\u9009\u62E9\u5206\u7C7B",
  "entry.err.fromAccount": "\u8BF7\u9009\u62E9\u8F6C\u51FA\u8D26\u6237",
  "entry.err.toAccount": "\u8BF7\u9009\u62E9\u8F6C\u5165\u8D26\u6237",
  "entry.err.selfAccount": "\u8BF7\u9009\u62E9\u5DF1\u65B9\u8D26\u6237",
  "entry.err.ruleName": "\u8BF7\u586B\u5199\u89C4\u5219\u540D\u79F0",
  "entry.err.crossTransferAmount": "\u8DE8\u5E01\u79CD\u8F6C\u8D26\u9700\u586B\u5199\u8F6C\u5165\u8D26\u6237\u5E01\u79CD\u7684\u5B9E\u5230\u91D1\u989D",
  "entry.err.sameAccount": "\u8F6C\u51FA\u4E0E\u8F6C\u5165\u8D26\u6237\u4E0D\u80FD\u76F8\u540C",
  "entry.err.personOrCreate": "\u8BF7\u9009\u62E9\u6216\u65B0\u5EFA\u5BF9\u65B9",
  "entry.err.noOutstanding": "\u8BE5\u5F80\u6765\u5F53\u524D\u65E0\u672A\u7ED3\u4F59\u989D",
  "entry.err.shouldCollect": "\u5BF9\u65B9\u662F\u5E94\u6536\uFF08\u5BF9\u65B9\u6B20\u6211\uFF09\uFF0C\u8BF7\u6539\u9009\u300C\u6536\u6B3E\u300D",
  "entry.err.shouldRepay": "\u5BF9\u65B9\u662F\u5E94\u4ED8\uFF08\u6211\u6B20\u5BF9\u65B9\uFF09\uFF0C\u8BF7\u6539\u9009\u300C\u8FD8\u6B3E\u300D",
  "entry.saveFailed": "\u4FDD\u5B58\u5931\u8D25\uFF1A{{msg}}",
  "entry.ruleSaveFailed": "\u4FDD\u5B58\u89C4\u5219\u5931\u8D25\uFF1A{{msg}}",
  "entry.ruleSavedGenerated": "\u5DF2\u4FDD\u5B58\u89C4\u5219\u5E76\u751F\u6210 {{n}} \u7B14\u5230\u671F\u4EA4\u6613",
  "entry.ruleSavedNoDue": "\u5DF2\u4FDD\u5B58\u89C4\u5219\uFF08\u6682\u65E0\u5230\u671F\u4EA4\u6613\uFF09",
  "entry.switchLedger": "\u5207\u6362\u8D26\u672C",
  "entry.switchLedgerEmpty": "\u672A\u627E\u5230\u53EF\u7528\u8D26\u672C\uFF0C\u8BF7\u5728\u684C\u9762\u7AEF\u521B\u5EFA\u8D26\u672C",
  "entry.switchLedgerNoneCurrent": "\u5F53\u524D\u672A\u9009\u62E9\u8D26\u672C\uFF0C\u8BF7\u9009\u62E9\u4E00\u4E2A",
  "entry.switchLedgerCurrent": "\u5F53\u524D",
  // KR5/task1: accountActionModal + accountGrouping
  "account.hiddenGroup": "\u9690\u85CF\u8D26\u6237",
  "account.action.entry": "\u8BB0\u4E00\u7B14",
  "account.action.entryHint": "\u8DF3\u8F6C\u8BB0\u8D26\u9875\u5E76\u9884\u7F6E\u8BE5\u8D26\u6237",
  "account.action.viewTx": "\u67E5\u770B\u6D41\u6C34\u660E\u7EC6",
  "account.action.viewTxHint": "\u67E5\u770B\u8BE5\u8D26\u6237\u6D41\u6C34",
  "account.action.viewProps": "\u67E5\u770B\u5C5E\u6027",
  "account.action.viewPropsHint": "\u67E5\u770B\u5E76\u7F16\u8F91\u8D26\u6237\u5C5E\u6027",
  "account.action.enable": "\u542F\u7528\u8D26\u6237",
  "account.action.hide": "\u9690\u85CF\u8D26\u6237",
  "account.action.enableHint": "\u5C06\u8BE5\u8D26\u6237\u6062\u590D\u5230\u6D3B\u52A8\u5206\u7EC4",
  "account.action.hideHint": "\u5C06\u8BE5\u8D26\u6237\u79FB\u5165\u9690\u85CF\u8D26\u6237\u5206\u533A",
  "account.action.hideConfirm": "\u786E\u5B9A\u9690\u85CF\u8D26\u6237\u300C{{name}}\u300D\uFF1F\u9690\u85CF\u540E\u53EF\u968F\u65F6\u5728\u9690\u85CF\u8D26\u6237\u5206\u533A\u6062\u590D\u3002",
  "account.action.merge": "\u5408\u5E76\u8D26\u6237",
  "account.action.mergeHint": "\u628A\u8BE5\u8D26\u6237\u5168\u90E8\u5386\u53F2\u5E76\u5165\u5176\u5B83\u8D26\u6237\uFF0C\u6E90\u8D26\u6237\u5C06\u88AB\u5220\u9664",
  "account.action.notFound": "\u8D26\u6237\u4E0D\u5B58\u5728\uFF0C\u5DF2\u5237\u65B0",
  "account.action.enabledNotif": "\u5DF2\u542F\u7528\u8D26\u6237\u300C{{name}}\u300D",
  "account.action.hiddenNotif": "\u5DF2\u9690\u85CF\u8D26\u6237\u300C{{name}}\u300D\uFF0C\u53EF\u5728\u9690\u85CF\u8D26\u6237\u4E2D\u6062\u590D",
  "account.action.updateFailed": "\u66F4\u65B0\u8D26\u6237\u5931\u8D25\uFF1A{{msg}}",
  // KR5/task2: accountCreateModal
  "account.create.title": "\u65B0\u5EFA\u8D26\u6237",
  "account.field.name": "\u540D\u79F0",
  "account.field.type": "\u7C7B\u578B",
  "account.field.openingBalance": "\u521D\u59CB\u4F59\u989D",
  "account.field.currency": "\u5E01\u79CD",
  "account.field.note": "\u5907\u6CE8",
  "account.field.tag": "\u6807\u7B7E",
  "account.tagPlaceholder": "\u53EF\u9009",
  "account.field.creditLimit": "\u4FE1\u7528\u989D\u5EA6",
  "account.field.billingDay": "\u8D26\u5355\u65E5",
  "account.field.repaymentDay": "\u8FD8\u6B3E\u65E5",
  "account.err.billingDayRange": "\u8D26\u5355\u65E5\u5FC5\u987B\u5728 1-31 \u4E4B\u95F4",
  "account.err.repaymentDayRange": "\u8FD8\u6B3E\u65E5\u5FC5\u987B\u5728 1-31 \u4E4B\u95F4",
  "account.field.parentAccount": "\u7236\u8D26\u6237",
  "account.field.expectedRate": "\u9884\u4F30\u5E74\u5316 (%)",
  "account.field.maturityDate": "\u5230\u671F\u65E5",
  "account.field.riskLevel": "\u98CE\u9669\u7B49\u7EA7",
  "account.riskLevelNone": "\u65E0",
  "account.field.liquidityLevel": "\u6D41\u52A8\u6027\u7B49\u7EA7",
  "account.liquidityLevelNone": "\u65E0",
  "account.field.excludeFromStats": "\u8868\u5916\u8D26\u6237",
  "account.excludeFromStatsOn": "\u5F00\uFF1A\u4E0D\u8BA1\u5165\u8D44\u4EA7\u4E0E\u6536\u652F\u7EDF\u8BA1",
  "account.excludeFromStatsOff": "\u5173\uFF1A\u6B63\u5E38\u8BA1\u5165\u7EDF\u8BA1",
  "account.parentNoneOption": "\u65E0",
  "account.expectedRatePlaceholder": "\u5982 2.5 = 2.5%",
  "account.rateHint": "\u8D44\u4EA7=\u6536\u76CA\u7387\uFF0C\u8D1F\u503A=\u8D39\u7387",
  "account.err.rateRange": "\u9884\u4F30\u5E74\u5316\u987B\u5728 0\u2013100 \u4E4B\u95F4",
  "account.err.nameExists": "\u8BE5\u8D26\u6237\u540D\u5DF2\u5B58\u5728\uFF0C\u5982\u9700\u5408\u5E76\u8BF7\u4F7F\u7528\u5408\u5E76\u529F\u80FD",
  "account.createdNotif": "\u5DF2\u521B\u5EFA\u8D26\u6237\u300C{{name}}\u300D",
  "account.createFailed": "\u521B\u5EFA\u8D26\u6237\u5931\u8D25\uFF1A{{msg}}",
  // KR5/task3: accountPropertiesModal
  "account.properties.title": "\u8D26\u6237\u5C5E\u6027 \xB7 {{name}}",
  "account.properties.timestamps": "\u521B\u5EFA\uFF1A{{created}}\u3000\xB7\u3000\u4FEE\u6539\uFF1A{{modified}}",
  "account.properties.savedNotif": "\u5DF2\u4FDD\u5B58\u8D26\u6237\u5C5E\u6027",
  "account.tagShowMore": "\u5C55\u5F00 +{{n}}",
  "account.tagCollapse": "\u6536\u8D77",
  "account.field.currencyLocked": "\u5E01\u79CD\uFF08\u521B\u5EFA\u540E\u4E0D\u53EF\u6539\uFF09",
  "account.field.currencyLockedHint": "\u5E01\u79CD\u521B\u5EFA\u540E\u4E0D\u53EF\u53D8\u66F4\uFF1B\u5982\u9700\u4FEE\u6B63\u8BF7\u5728\u65E0\u6D41\u6C34\u65F6\u5220\u9664\u8D26\u6237\u91CD\u5EFA",
  // KR5/task4: accountMergeModal
  "account.merge.title": "\u5408\u5E76\u8D26\u6237",
  "account.merge.intro": "\u5C06\u300C{{name}}\u300D\u7684\u5168\u90E8\u5386\u53F2\u5E76\u5165\u76EE\u6807\u8D26\u6237\uFF0C\u6E90\u8D26\u6237\u5C06\u88AB\u5220\u9664\uFF08\u4E0D\u53EF\u64A4\u9500\uFF09",
  "account.merge.currencyHint": "\u4EC5\u663E\u793A\u540C\u5E01\u79CD\uFF08{{cur}}\uFF09\u7684\u8D26\u6237\uFF1B\u8DE8\u5E01\u79CD\u8D26\u6237\u8BF7\u5148\u8F6C\u8D26\u6E05\u7A7A\u518D\u5220\u9664",
  "account.merge.targetPlaceholder": "\u9009\u62E9\u76EE\u6807\u8D26\u6237\u2026",
  "account.merge.targetHidden": "{{name}}\uFF08\u5DF2\u9690\u85CF\uFF09",
  "account.merge.confirmBtn": "\u786E\u8BA4\u5408\u5E76",
  "account.merge.errNoTarget": "\u8BF7\u9009\u62E9\u76EE\u6807\u8D26\u6237",
  "account.merge.confirmMsg": "\u5C06\u628A\u300C{{source}}\u300D\u7684\u5168\u90E8\u5386\u53F2\u5E76\u5165\u300C{{target}}\u300D\uFF0C\u6E90\u8D26\u6237\u300C{{source}}\u300D\u5C06\u88AB\u5220\u9664\u3002\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\uFF08\u5DF2\u81EA\u52A8\u5907\u4EFD\uFF09\u3002",
  "account.merge.resultRewritten": "\u5DF2\u6539\u5199 {{n}} \u6761\u6D41\u6C34",
  "account.merge.resultDeleted": "\u5220\u9664 {{n}} \u6761\u8F6C\u8D26\uFF08\u4E24\u7AEF\u8D26\u6237\u76F8\u540C\uFF09",
  "account.merge.resultMerged": "\u300C{{source}}\u300D\u5DF2\u5408\u5E76\u5230\u300C{{target}}\u300D",
  "account.merge.resultSep": "\uFF0C",
  "account.merge.failed": "\u5408\u5E76\u5931\u8D25\uFF1A{{msg}}",
  // KR5/task5: adjustBalanceModal
  "adjust.title": "\u8C03\u6574\u300C{{name}}\u300D\u4F59\u989D",
  "adjust.detail": "\u63D0\u4EA4\u540E\u6309\u300C\u76EE\u6807\u4F59\u989D \u2212 \u5F53\u524D\u4F59\u989D\u300D\u8BB0\u4E00\u6761\u5DEE\u989D\u6D41\u6C34\uFF08\u6536\u5165\u6216\u652F\u51FA\uFF09\uFF1B\u53EF\u5728\u4E0B\u65B9\u6539\u9009\u5206\u7C7B\u3002",
  "adjust.ariaLabel": "\u67E5\u770B\u8C03\u6574\u4F59\u989D\u8BF4\u660E",
  "adjust.currentBalance": "\u5F53\u524D\u4F59\u989D\uFF1A{{balance}}",
  "adjust.targetLabel": "\u76EE\u6807\u4F59\u989D",
  "adjust.notePlaceholder": "\u53EF\u9009",
  "adjust.submitBtn": "\u786E\u8BA4\u8C03\u6574",
  "adjust.deltaZero": "\u5DEE\u989D\u4E3A 0\uFF0C\u65E0\u9700\u8C03\u6574",
  "adjust.deltaIncome": "\u5C06\u8BB0\u4E00\u7B14\u6536\u5165 +{{amt}}{{cur}}",
  "adjust.deltaExpense": "\u5C06\u8BB0\u4E00\u7B14\u652F\u51FA {{amt}}{{cur}}",
  "adjust.errEmptyTarget": "\u8BF7\u8F93\u5165\u76EE\u6807\u4F59\u989D",
  "adjust.errInvalidTarget": "\u8BF7\u8F93\u5165\u6709\u6548\u7684\u4F59\u989D",
  "adjust.writeFailed": "\u5199\u5165\u5931\u8D25\uFF1A{{msg}}",
  "adjust.mergedNoteTag": "\u5408\u8BA1",
  "adjust.investLossCategory": "\u6295\u8D44\u4E8F\u635F",
  // KR5/task6: balanceModal
  "balance.emptyNoAccounts": "\u6682\u65E0\u8D26\u6237\uFF0C\u70B9\u53F3\u4E0A\u300C\uFF0B\u300D\u65B0\u5EFA",
  "balance.createAccountBtn": "\uFF0B \u65B0\u5EFA\u8D26\u6237",
  "balance.netWorth": "\u51C0\u8D44\u4EA7",
  "balance.netWorthWithCur": "\u51C0\u8D44\u4EA7\uFF08{{cur}}\uFF09",
  "balance.fixedAssets": "\u56FA\u5B9A\u8D44\u4EA7 {{amount}}",
  "balance.liquidNetWorth": "\u6D41\u52A8\u51C0\u8D44\u4EA7 {{amount}}",
  "balance.totalAssets": "\u603B\u8D44\u4EA7",
  "balance.totalLiabilities": "\u603B\u8D1F\u503A",
  "balance.creditPayable": "\u4FE1\u7528\u5361\u5E94\u8FD8 {{amount}}",
  "balance.receivablesPayables": "\u5E94\u6536 {{rec}} / \u5E94\u4ED8 {{pay}}",
  "balance.hiddenSummary": "\u9690\u85CF\u8D26\u6237\uFF08\u4ECD\u8BA1\u5165\u51C0\u8D44\u4EA7\uFF09",
  "balance.kindAsset": "\u8D44\u4EA7",
  "balance.kindLiability": "\u8D1F\u503A",
  "balance.kindDynamic": "\u52A8\u6001",
  "balance.accountOptionsHint": "\u67E5\u770B\u8D26\u6237\u9009\u9879",
  "balance.adjustHint": "\u70B9\u51FB\u8C03\u6574\u4F59\u989D",
  "balance.offStatsBadge": "\u8868\u5916",
  "balance.searchPlaceholder": "\u641C\u7D22\u8D26\u6237",
  "balance.ariaClearSearch": "\u6E05\u9664\u641C\u7D22",
  "balance.noMatch": "\u6CA1\u6709\u5339\u914D\u7684\u8D26\u6237",
  // 展开/折叠（与流水页 txList.* 同文案、桌面 accounts.* 同语义）
  "balance.expandAll": "\u5C55\u5F00",
  "balance.collapseAll": "\u6298\u53E0",
  "balance.allTypes": "\u5168\u90E8\u7C7B\u578B",
  "balance.typeFilterLabel": "\u8D26\u6237\u7C7B\u578B",
  "balance.typeLabel": "\u7C7B\u578B",
  // 不分组模式（默认态）：主账户聚合行的「合」标注 + 金额胶囊内父自身余额括注（单字省宽）
  "balance.mergedDisplayName": "{{name}}\uFF08\u5408\uFF09",
  // 分组方式可见短标签（一行容纳三控件；aria 仍用 modeLabel 全称）
  "accountGrouping.modeLabelShort": "\u5206\u7EC4",
  // 账户分组方式（与桌面 accountGrouping.* 同名对齐；type-group 为默认）
  "accountGrouping.modeLabel": "\u5206\u7EC4\u65B9\u5F0F",
  "accountGrouping.none": "\u5168\u90E8\u8D26\u6237",
  "accountGrouping.mode.none": "\u4E0D\u5206\u7EC4",
  "accountGrouping.mode.typeGroup": "\u6309\u7C7B\u578B\u7EC4",
  "accountGrouping.mode.type": "\u6309\u7C7B\u578B",
  "accountGrouping.mode.currency": "\u6309\u5E01\u79CD",
  "accountGrouping.mode.tag": "\u6309\u6807\u7B7E",
  "accountGrouping.mode.risk": "\u6309\u98CE\u9669\u7B49\u7EA7",
  "accountGrouping.mode.liquidity": "\u6309\u6D41\u52A8\u6027\u7B49\u7EA7",
  "accountGrouping.untagged": "\u65E0\u6807\u7B7E",
  "accountGrouping.unrated": "\u672A\u5206\u7EA7",
  // KR6/task1: helpDisclosure + createLedgerForm
  "help.ariaLabel": "\u67E5\u770B\u8BF4\u660E",
  "ledger.create.title": "\u65B0\u5EFA\u8D26\u672C",
  "ledger.create.namePlaceholder": "\u8D26\u672C\u540D\uFF08\u5982 myledger\uFF09",
  "ledger.create.aliasPlaceholder": "\u522B\u540D\uFF08\u5982 \u4E2A\u4EBA\u8D26\u672C\uFF0C\u53EF\u9009\uFF09",
  "ledger.create.submitBtn": "\u65B0\u5EFA",
  // KR6/task2: reportModal — 复用 txList.loadFailed；插件专属 report.*
  "report.range.thisMonth": "\u672C\u6708",
  "report.range.last1m": "\u8FD11\u6708",
  "report.range.last3m": "\u8FD13\u6708",
  "report.range.thisYear": "\u672C\u5E74",
  "report.range.last6y": "\u8FD16\u5E74",
  "report.range.all": "\u5168\u90E8",
  "report.emptyNoTx": "\u6682\u65E0\u6D41\u6C34\u8BB0\u5F55\uFF0C\u65E0\u6CD5\u751F\u6210\u62A5\u8868\u3002",
  "report.rangeLabel": "\u65F6\u95F4\u6BB5",
  "report.view.trend": "\u6536\u652F\u8D8B\u52BF",
  "report.view.category": "\u6536\u652F\u5206\u7C7B",
  "report.expectedYield.note": "\u9884\u4F30 \xB7 \u6309\u5F53\u524D\u4F59\u989D\u5E74\u5316\u4F30\u7B97\uFF0C\u4E0D\u5F71\u54CD\u51C0\u8D44\u4EA7\u4E0E\u6536\u652F",
  "report.expectedYield.totalIncome": "\u9884\u4F30\u5E74\u6536\u76CA",
  "report.expectedYield.totalCost": "\u9884\u4F30\u5E74\u8D39\u606F",
  "report.expectedYield.netExpected": "\u51C0\u9884\u4F30",
  "report.expectedYield.income": "\u6536\u76CA\u7387",
  "report.expectedYield.cost": "\u8D39\u606F\u7387",
  "report.expectedYield.net": "\u51C0\u6536\u76CA\u7387",
  "report.expectedYield.rateDist": "\u6536\u76CA\u7387\u533A\u95F4\u5206\u5E03\uFF08\u91D1\u989D \xB7 \u5360\u6BD4\uFF09",
  "report.expectedYield.riskDist": "\u98CE\u9669\u7B49\u7EA7\u5206\u5E03\uFF08\u91D1\u989D \xB7 \u5360\u6BD4\uFF09",
  "report.expectedYield.liquidityDist": "\u6D41\u52A8\u6027\u7B49\u7EA7\u5206\u5E03\uFF08\u91D1\u989D \xB7 \u5360\u6BD4\uFF09",
  "report.expectedYield.distTabRate": "\u6536\u76CA\u7387\u533A\u95F4",
  "report.expectedYield.distTabRisk": "\u98CE\u9669\u7B49\u7EA7",
  "report.expectedYield.distTabLiquidity": "\u6D41\u52A8\u6027\u7B49\u7EA7",
  "report.expectedYield.dueSoon": "\u5373\u5C06\u5230\u671F",
  "report.expectedYield.overdue": "\u5DF2\u5230\u671F",
  "report.expectedYield.riskLevel": "\u98CE\u9669\u7B49\u7EA7",
  "report.expectedYield.liquidityLevel": "\u6D41\u52A8\u6027\u7B49\u7EA7",
  "report.expectedYield.empty": "\u6682\u65E0\u9884\u4F30\u6570\u636E\u2014\u2014\u5728\u8D26\u6237\u5C5E\u6027\u4E2D\u8BBE\u7F6E\u9884\u4F30\u5E74\u5316\u6216\u5230\u671F\u65E5\u540E\u663E\u793A",
  "report.expectedYield.colAccount": "\u8D26\u6237 / \u4EA7\u54C1",
  "report.expectedYield.colPrincipal": "\u672C\u91D1",
  "report.expectedYield.colRate": "\u5E74\u5316",
  "report.expectedYield.colAmount": "\u9884\u4F30\u6536\u76CA",
  "report.expectedYield.total": "\u5408\u8BA1",
  "report.expectedYield.helpDetail": "\u91D1\u989D\u5747\u4E3A\u672C\u4F4D\u5E01 {{cur}} \u53E3\u5F84\uFF1A\u6309\u4EA4\u6613\u6C47\u7387\u5FEB\u7167\u6298\u7B97\uFF0C\u6574\u6570\u663E\u793A\u3001\u4E0D\u5E26\u8D27\u5E01\u7B26\u53F7\uFF1B\u5916\u5E01\u8D26\u6237\u62EC\u6CE8\u539F\u5E01\u79CD\u91D1\u989D\u3002",
  "report.incomeCategory": "\u6536\u5165\u5206\u7C7B",
  "report.expenseCategory": "\u652F\u51FA\u5206\u7C7B",
  "report.stat.income": "\u6536\u5165",
  "report.stat.expense": "\u652F\u51FA",
  "report.stat.surplus": "\u7ED3\u4F59",
  "report.noData": "\u65E0\u6570\u636E",
  "report.collapse": "\u6536\u8D77 \u25B4",
  "report.expandOthers": "\u5C55\u5F00\u5176\u4ED6 {{n}} \u9879 \u25BE",
  "report.barClickHint": "\u70B9\u51FB\u67E5\u770B\u6D41\u6C34\u660E\u7EC6",
  "report.trend.byYear": "\u6536\u652F\u8D8B\u52BF\uFF08\u6309\u5E74\uFF09",
  "report.trend.byMonth": "\u6536\u652F\u8D8B\u52BF\uFF08\u6309\u6708\uFF09",
  "report.trend.clickHint": "\u70B9\u51FB\u67F1\u5B50\u67E5\u770B\u6536\u652F\u660E\u7EC6\uFF0C\u70B9\u5361\u7247\u8DF3\u8F6C\u6D41\u6C34",
  "report.trend.cardDrillHint": "\u8DF3\u8F6C\u8BE5\u533A\u95F4\u6D41\u6C34\u660E\u7EC6",
  "report.netWorth.byYear": "\u51C0\u503C\u8D8B\u52BF\uFF08\u6309\u5E74\uFF09",
  "report.netWorth.byMonth": "\u51C0\u503C\u8D8B\u52BF\uFF08\u6309\u6708\uFF09",
  "report.netWorth.clickHint": "\u70B9\u51FB\u8282\u70B9\u67E5\u770B\u51C0\u503C\u660E\u7EC6",
  "report.netWorth.totalAssets": "\u603B\u8D44\u4EA7",
  "report.netWorth.totalLiabilities": "\u603B\u8D1F\u503A",
  "report.netWorth.netWorth": "\u51C0\u8D44\u4EA7",
  // KR6/task3: batchModifyModal — 复用 tx.type.*/entry.field.*/entry.direction.*/common.cancel/
  // account.selectPlaceholder/entry.err.sameAccount/txList.concurrencyConflict/entry.amount；插件专属 batch.*
  "batch.keepHint": "\u7559\u7A7A\u4FDD\u6301\u539F\u503C",
  "batch.title": "\u6279\u91CF\u4FEE\u6539\uFF08{{n}} \u6761\uFF09",
  "batch.hint": "\u4EC5\u586B\u5199\u8981\u4FEE\u6539\u7684\u5B57\u6BB5\uFF0C\u7559\u7A7A\u4FDD\u6301\u5404\u6761\u539F\u503C\u3002",
  "batch.typeChangedWarn": "\u5DF2\u6539\u53D8\u7C7B\u578B\uFF0C\u76EE\u6807\u7C7B\u578B\u7684\u5FC5\u586B\u5B57\u6BB5\u5FC5\u987B\u586B\u5199\u3002",
  "batch.submitBtn": "\u6279\u91CF\u4FEE\u6539 {{n}} \u6761",
  "batch.field.personAccount": "\u5BF9\u65B9\uFF08\u4EBA\u8D26\u6237\uFF09",
  "batch.err.amount": "\u91D1\u989D\u9700\u4E3A\u5927\u4E8E 0 \u7684\u6570",
  "batch.err.tsFormat": "\u65F6\u95F4\u683C\u5F0F\u4E0D\u6B63\u786E",
  "batch.err.empty": "\u8BF7\u81F3\u5C11\u4FEE\u6539\u4E00\u9879",
  "batch.err.tcAccount": "\u6539\u7C7B\u578B\u540E\u8BF7\u9009\u62E9\u8D26\u6237",
  "batch.err.tcCategory": "\u6539\u7C7B\u578B\u540E\u8BF7\u9009\u62E9\u5206\u7C7B",
  "batch.err.tcFromAccount": "\u6539\u7C7B\u578B\u540E\u8BF7\u9009\u62E9\u8F6C\u51FA\u8D26\u6237",
  "batch.err.tcToAccount": "\u6539\u7C7B\u578B\u540E\u8BF7\u9009\u62E9\u8F6C\u5165\u8D26\u6237",
  "batch.err.tcSelfAccount": "\u6539\u7C7B\u578B\u540E\u8BF7\u9009\u62E9\u5DF1\u65B9\u8D26\u6237",
  "batch.err.tcPerson": "\u6539\u7C7B\u578B\u540E\u8BF7\u9009\u62E9\u5BF9\u65B9",
  "batch.err.tcDirection": "\u6539\u7C7B\u578B\u540E\u8BF7\u9009\u62E9\u501F\u8D37\u65B9\u5411",
  "batch.updatedN": "\u5DF2\u66F4\u65B0 {{n}} \u6761",
  "batch.failed": "\u6279\u91CF\u4FEE\u6539\u5931\u8D25\uFF1A{{msg}}",
  // KR6/task4: onboardingModal — 首次启动账本引导
  "onboarding.welcome": "\u6B22\u8FCE",
  "onboarding.emptyDesc": "\u8BE5\u4F4D\u7F6E\u8FD8\u6CA1\u6709\u8D26\u672C\u3002\u60A8\u53EF\u4EE5\u5148\u6253\u5F00\u793A\u4F8B\u8D26\u672C\u5B66\u4E60\uFF0C\u6216\u521B\u5EFA\u81EA\u5DF1\u7684\u8D26\u672C\u3002",
  "onboarding.createSample": "\u521B\u5EFA\u793A\u4F8B\u8D26\u672C\uFF08\u542B\u793A\u4F8B\u6570\u636E\uFF09",
  "onboarding.createSampleFailed": "\u521B\u5EFA\u793A\u4F8B\u8D26\u672C\u5931\u8D25\uFF1A{{msg}}",
  "onboarding.or": "\u2014 \u6216 \u2014",
  "onboarding.createNew": "\u521B\u5EFA\u65B0\u8D26\u672C",
  "onboarding.selectLedger": "\u9009\u62E9\u8D26\u672C",
  "onboarding.createdNotif": "\u5DF2\u521B\u5EFA\u8D26\u672C\u300C{{name}}\u300D",
  "onboarding.createFailed": "\u521B\u5EFA\u5931\u8D25\uFF1A{{msg}}",
  "onboarding.back": "\u8FD4\u56DE",
  "onboarding.createSubmit": "\u521B\u5EFA",
  // KR6/task5: main.ts — 命令/ribbon 名 + 迁移/自愈 Notice
  "cmd.open": "\u5B8F\u5229\u8BB0\u8D26",
  "notice.migratedN": "\u5DF2\u81EA\u52A8\u6536\u7EB3 {{n}} \u4E2A\u8D26\u672C\u5230 .honey-ledger \u76EE\u5F55",
  "notice.migratedDesktopHint": "\u684C\u9762\u7AEF\u540C\u6B65\u672C\u8D26\u672C\u65F6\uFF0C\u8BF7\u628A\u8D26\u672C\u4F4D\u7F6E\u6539\u5230 vault \u4E0B\u7684 .honey-ledger \u76EE\u5F55",
  "notice.migrateFailed": "\u6709 {{n}} \u4E2A\u8D26\u672C\u672A\u80FD\u6536\u7EB3\uFF08\u76EE\u6807\u5DF2\u5B58\u5728\u6216\u6B63\u88AB\u5360\u7528\uFF09\uFF0C\u8BF7\u91CD\u542F Obsidian \u91CD\u8BD5\uFF1A{{list}}",
  "notice.selfHealed": "\u5F53\u524D\u8D26\u672C\u4E0D\u53EF\u7528\uFF0C\u5DF2\u5207\u6362\u5230\u300C{{alias}}\u300D",
  // KR7/task1: settings — General/About/Ledger panels + handlers + RenameAliasModal
  "settings.startup.on": "\u5DF2\u5F00\u542F\uFF1A\u4E0B\u6B21\u6253\u5F00 Obsidian \u81EA\u52A8\u8FDB\u5165\u8BB0\u8D26",
  "settings.startup.off": "\u5DF2\u5173\u95ED\uFF1A\u4E0B\u6B21\u6253\u5F00 Obsidian \u751F\u6548",
  "settings.startup.toggleLabel": "\u5F00 Obsidian \u81EA\u52A8\u8FDB\u5165",
  "settings.startup.rerunOnboarding": "\u21BB \u91CD\u8FD0\u884C\u5F15\u5BFC",
  "settings.about.app": "\u5E94\u7528",
  "settings.about.appName": "\u5B8F\u5229\u8BB0\u8D26 \xB7 Honey Ledger \xB7 Obsidian \u63D2\u4EF6",
  "settings.about.version": "\u7248\u672C",
  "settings.about.feedback": "\u53CD\u9988",
  "settings.about.diaglog": "\u8BCA\u65AD\u65E5\u5FD7",
  "settings.about.diaglogDesc": "\u8BB0\u5F55\u8FD0\u884C\u9519\u8BEF\u4E0E\u64CD\u4F5C\u65E5\u5FD7\uFF08\u5DF2\u8131\u654F\uFF0C\u4E0D\u542B\u91D1\u989D / \u8D26\u6237\u540D / \u5907\u6CE8\uFF09",
  "settings.about.diaglogBtn": "\u67E5\u770B\u8BCA\u65AD\u65E5\u5FD7",
  "settings.refreshBtn": "\u5237\u65B0",
  "settings.ledger.title": "\u8D26\u672C",
  "settings.ledger.createBtn": "\u65B0\u5EFA\u8D26\u672C",
  "settings.ledger.empty": "\u5C1A\u65E0\u8D26\u672C",
  "settings.ledger.switchedNotice": "\u5DF2\u5207\u6362\u5230\u300C{{alias}}\u300D\uFF0C\u8BF7\u5173\u95ED\u5E76\u91CD\u65B0\u6253\u5F00\u8BB0\u8D26\u754C\u9762",
  "settings.ledger.switchFailed": "\u5207\u6362\u8D26\u672C\u5931\u8D25\uFF1A{{msg}}",
  "settings.ledger.renameBtn": "\u6539\u540D",
  "settings.ledger.deleteBtn": "\u5220\u9664",
  "settings.ledger.loadFailed": "\u52A0\u8F7D\u8D26\u672C\u5217\u8868\u5931\u8D25\uFF1A{{msg}}",
  "settings.ledger.createdSwitchedNotice": "\u5DF2\u65B0\u5EFA\u5E76\u5207\u6362\u5230\u300C{{alias}}\u300D\uFF0C\u8BF7\u5173\u95ED\u5E76\u91CD\u65B0\u6253\u5F00\u8BB0\u8D26\u754C\u9762",
  "settings.ledger.refreshedNotice": "\u8D26\u672C\u5217\u8868\u5DF2\u5237\u65B0",
  "settings.ledger.createFailed": "\u65B0\u5EFA\u8D26\u672C\u5931\u8D25\uFF1A{{msg}}",
  "settings.ledger.aliasUpdated": "\u5DF2\u66F4\u65B0\u522B\u540D\uFF1A{{alias}}",
  "settings.ledger.renameFailed": "\u6539\u540D\u5931\u8D25\uFF1A{{msg}}",
  "settings.ledger.deleteConfirm1": "\u786E\u8BA4\u5220\u9664\u8D26\u672C\u300C{{alias}}\u300D\uFF1F\u6574\u76EE\u5F55\u542B backups \u5C06\u6C38\u4E45\u5220\u9664\u3002",
  "settings.ledger.deleteConfirm2": "\u6700\u540E\u786E\u8BA4\uFF1A\u6C38\u4E45\u5220\u9664\u300C{{alias}}\u300D\uFF1F\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\u3002",
  "settings.ledger.deletedNotice": "\u5DF2\u5220\u9664\u8D26\u672C\uFF1A{{alias}}",
  "settings.ledger.deleteFailed": "\u5220\u9664\u5931\u8D25\uFF1A{{msg}}",
  "settings.ledger.renameAliasTitle": "\u6539\u8D26\u672C\u522B\u540D",
  "settings.password.setBtn": "\u8BBE\u5BC6\u7801",
  "settings.password.changeBtn": "\u6539\u5BC6\u7801",
  "settings.password.removeBtn": "\u5220\u5BC6\u7801",
  "settings.password.setTitle": "\u8BBE\u7F6E\u8D26\u672C\u5BC6\u7801",
  "settings.password.changeTitle": "\u4FEE\u6539\u8D26\u672C\u5BC6\u7801",
  "settings.password.removeTitle": "\u79FB\u9664\u8D26\u672C\u5BC6\u7801",
  "settings.password.setHint": "\u4E3A\u6B64\u8D26\u672C\u8BBE\u7F6E\u8BBF\u95EE\u5BC6\u7801\uFF0C\u4E4B\u540E\u8FDB\u5165\u9700\u5148\u8F93\u5165\u5BC6\u7801\u3002",
  "settings.password.changeHint": "\u4FEE\u6539\u300C{{name}}\u300D\u7684\u8BBF\u95EE\u5BC6\u7801\u3002\u65B0\u5BC6\u7801\u7559\u7A7A\u8868\u793A\u5220\u9664\u5BC6\u7801\u3002",
  "settings.password.removeHint": "\u8F93\u5165\u300C{{name}}\u300D\u7684\u5F53\u524D\u5BC6\u7801\u4EE5\u79FB\u9664\u5BC6\u7801\u9501\u3002",
  "settings.password.oldPlaceholder": "\u5F53\u524D\u5BC6\u7801",
  "settings.password.newPlaceholder": "\u65B0\u5BC6\u7801",
  "settings.password.confirmPlaceholder": "\u518D\u6B21\u8F93\u5165\u65B0\u5BC6\u7801",
  "settings.password.placeholder": "\u8D26\u672C\u5BC6\u7801",
  "settings.password.empty": "\u5BC6\u7801\u4E0D\u80FD\u4E3A\u7A7A",
  "settings.password.mismatch": "\u4E24\u6B21\u8F93\u5165\u4E0D\u4E00\u81F4",
  "settings.password.saving": "\u4FDD\u5B58\u4E2D\u2026",
  "settings.password.verifying": "\u6821\u9A8C\u4E2D\u2026",
  "settings.password.unlockTitle": "\u89E3\u9501\u8D26\u672C\u300C{{name}}\u300D",
  "settings.password.unlockHint": "\u8BF7\u8F93\u5165\u8BE5\u8D26\u672C\u7684\u8BBF\u95EE\u5BC6\u7801\u3002",
  "settings.password.unlock": "\u89E3\u9501",
  "settings.password.wrong": "\u5BC6\u7801\u9519\u8BEF",
  "settings.password.wrongOld": "\u5F53\u524D\u5BC6\u7801\u9519\u8BEF",
  "settings.password.toastSet": "\u5DF2\u8BBE\u7F6E\u8D26\u672C\u5BC6\u7801",
  "settings.password.toastChanged": "\u5DF2\u4FEE\u6539\u8D26\u672C\u5BC6\u7801",
  "settings.password.toastRemoved": "\u5DF2\u79FB\u9664\u8D26\u672C\u5BC6\u7801",
  "settings.password.toastFailed": "\u64CD\u4F5C\u5931\u8D25\uFF1A{{msg}}",
  "settings.onboarding.resetConfirm": "\u786E\u8BA4\u91CD\u65B0\u8FD0\u884C\u8D26\u672C\u5F15\u5BFC\uFF1F\u8FD9\u5C06\u6E05\u9664\u5F15\u5BFC\u5B8C\u6210\u6807\u8BB0\uFF0C\u4E0B\u6B21\u542F\u52A8\u63D2\u4EF6\u65F6\u5C06\u91CD\u65B0\u663E\u793A\u5F15\u5BFC\u3002",
  "settings.onboarding.resetDone": "\u5DF2\u6E05\u9664\u5F15\u5BFC\u6807\u8BB0\uFF0C\u4E0B\u6B21\u542F\u52A8\u63D2\u4EF6\u65F6\u5C06\u91CD\u65B0\u663E\u793A\u5F15\u5BFC",
  "settings.onboarding.resetFailed": "\u64CD\u4F5C\u5931\u8D25\uFF1A{{msg}}",
  // KR7/task2: settings — 备份卡片 + 处理器 + BackupModal
  "settings.backup.title": "\u5907\u4EFD",
  "settings.backup.helpDetail": "\u5907\u4EFD\u5B58\u50A8\u5728\u8D26\u672C\u76EE\u5F55\u7684 backups/<label>-<timestamp> \u5B50\u76EE\u5F55\u3002\u6062\u590D\u524D\u4F1A\u81EA\u52A8\u521B\u5EFA pre-restore \u515C\u5E95\u5907\u4EFD\u3002\u300C\u81EA\u52A8\u5907\u4EFD\u300D\u5728\u6253\u5F00\u8BB0\u8D26\u754C\u9762\u65F6\uFF0C\u82E5\u8DDD\u4E0A\u6B21\u5907\u4EFD\u8D85\u8FC7\u8BBE\u5B9A\u95F4\u9694\u5219\u81EA\u52A8\u5907\u4EFD\u4E00\u4EFD\uFF08\u6807\u8BB0\u4E3A auto\uFF0C\u4EC5\u4FDD\u7559\u6700\u8FD1\u82E5\u5E72\u4EFD\u3001\u81EA\u52A8\u6E05\u7406\u6700\u65E7\u7684\uFF1B\u4E24\u7AEF\u5171\u4EAB\u8BBE\u7F6E\uFF0C\u5B58\u4E8E ledger.json\uFF09\u3002\u6CE8\u610F\uFF1AiOS \u540E\u53F0\u4E0D\u4F1A\u89E6\u53D1\uFF0C\u4EC5 Obsidian \u6253\u5F00\u65F6\u68C0\u67E5\u3002",
  "settings.backup.createBtn": "\u2913 \u7ACB\u5373\u5907\u4EFD",
  "settings.backup.listBtn": "\u21A9 \u67E5\u770B\u5907\u4EFD",
  "settings.backup.createdNotice": "\u5DF2\u521B\u5EFA\u5907\u4EFD\uFF1A{{path}}",
  "settings.backup.createFailed": "\u5907\u4EFD\u5931\u8D25\uFF1A{{msg}}",
  "settings.backup.autoEnable": "\u6253\u5F00\u65F6\u81EA\u52A8\u5907\u4EFD",
  "settings.backup.autoInterval": "\u95F4\u9694",
  "settings.backup.autoKeep": "\u4FDD\u7559",
  "settings.backup.intervalDays": "{{count}} \u5929",
  "settings.backup.keepCount": "\u6700\u8FD1 {{count}} \u4EFD",
  "settings.backup.loadFailed": "\u8BFB\u53D6\u81EA\u52A8\u5907\u4EFD\u8BBE\u7F6E\u5931\u8D25\uFF1A{{msg}}",
  "settings.backup.configSaved": "\u5DF2\u4FDD\u5B58\u81EA\u52A8\u5907\u4EFD\u8BBE\u7F6E",
  "settings.backup.configSaveFailed": "\u4FDD\u5B58\u81EA\u52A8\u5907\u4EFD\u8BBE\u7F6E\u5931\u8D25\uFF1A{{msg}}",
  "settings.backup.modalTitle": "\u9009\u62E9\u5907\u4EFD\u6062\u590D",
  "settings.backup.empty": "\u6682\u65E0\u5907\u4EFD",
  "settings.backup.restoreBtn": "\u6062\u590D",
  "settings.backup.loadListFailed": "\u52A0\u8F7D\u5907\u4EFD\u5217\u8868\u5931\u8D25\uFF1A{{msg}}",
  "settings.backup.restoreConfirm1": "\u6062\u590D\u5907\u4EFD\u300C{{name}}\u300D\uFF1F\n\n\u6062\u590D\u5C06\u66FF\u6362\u5F53\u524D\u6570\u636E\uFF0C\u662F\u5426\u7EE7\u7EED\uFF1F",
  "settings.backup.restoreConfirm2": "\u6700\u540E\u786E\u8BA4\uFF1A\u6062\u590D\u300C{{name}}\u300D\uFF1F\n\n\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\uFF08\u6062\u590D\u524D\u4F1A\u81EA\u52A8\u521B\u5EFA pre-restore \u515C\u5E95\u5907\u4EFD\uFF09\u3002",
  "settings.backup.restoredNotice": "\u5DF2\u6062\u590D\u5907\u4EFD\uFF1A{{name}}\uFF0C\u8BF7\u5173\u95ED\u5E76\u91CD\u65B0\u6253\u5F00\u8BB0\u8D26\u754C\u9762",
  "settings.backup.restoreFailed": "\u6062\u590D\u5931\u8D25\uFF1A{{msg}}",
  "settings.backup.deleteConfirm": "\u5220\u9664\u5907\u4EFD\u300C{{name}}\u300D\uFF1F",
  "settings.backup.deletedNotice": "\u5DF2\u5220\u9664\u5907\u4EFD\uFF1A{{name}}",
  "settings.backup.deleteFailed": "\u5220\u9664\u5931\u8D25\uFF1A{{msg}}",
  // KR7/task2: settings — 币种选择器/面板/编辑器
  "settings.currency.searchPlaceholder": "\u641C\u7D22\u5E01\u79CD\u6216\u4E2D\u6587\u540D",
  "settings.currency.searchResults": "\u641C\u7D22\u7ED3\u679C ({{n}})",
  "settings.currency.noMatch": "\u65E0\u5339\u914D\u5E01\u79CD",
  "currency.group.common": "\u5E38\u7528",
  "currency.group.all": "\u5168\u90E8 ({{count}})",
  "settings.currency.title": "\u5E01\u79CD\u4E0E\u6C47\u7387",
  "settings.currency.helpDetail": "\u672C\u4F4D\u5E01\u7528\u4E8E\u51C0\u8D44\u4EA7\u4E0E\u62A5\u8868\u6298\u7B97\uFF0C\u9ED8\u8BA4 CNY\u3002\u6C47\u7387\u8868\u4E0E\u672C\u4F4D\u5E01\u5B58\u50A8\u5728\u8D26\u672C\u76EE\u5F55\uFF08rates.json / ledger.json\uFF09\uFF0C\u968F iCloud \u4E0E\u684C\u9762\u7AEF\u540C\u6B65\u3002",
  "settings.currency.loadFailed": "\u52A0\u8F7D\u5E01\u79CD\u8BBE\u7F6E\u5931\u8D25\uFF1A{{msg}}",
  "settings.currency.baseLabel": "\u672C\u4F4D\u5E01",
  "settings.currency.baseSetRefreshing": "\u672C\u4F4D\u5E01\u5DF2\u8BBE\u4E3A {{cur}}\uFF0C\u6B63\u5728\u540E\u53F0\u5237\u65B0\u6C47\u7387\u2026",
  "settings.currency.baseRefreshed": "\u5DF2\u6309 {{cur}} \u65B0\u57FA\u51C6\u5237\u65B0\u6C47\u7387",
  "settings.currency.setFailed": "\u8BBE\u7F6E\u5931\u8D25\uFF1A{{msg}}",
  "settings.currency.ratesTableTitle": "\u5E01\u79CD\u4E0E\u6C47\u7387\u8868\uFF08\u2192 {{base}}\uFF09",
  "settings.currency.saveRates": "\u4FDD\u5B58\u6C47\u7387\u8868",
  "settings.currency.saved": "\u5DF2\u4FDD\u5B58",
  "settings.currency.noRates": "\u6682\u65E0\u5E01\u79CD",
  "settings.currency.addBtn": "\uFF0B \u6DFB\u52A0\u5E01\u79CD",
  "settings.currency.searchToAddPlaceholder": "\u641C\u7D22\u8981\u6DFB\u52A0\u7684\u5E01\u79CD",
  "settings.currency.inUse": "\u5728\u7528",
  "settings.currency.pendingRate": "\u5F85\u8865\u6C47\u7387",
  "settings.currency.errEmptyRows": "\u6709 {{n}} \u884C\u5E01\u79CD\u672A\u586B\u5199\uFF0C\u8BF7\u586B\u5199\u6216\u5220\u9664",
  "settings.currency.errInvalid": "\u65E0\u6548\u5E01\u79CD\uFF08\u975E ISO 4217 \u5E01\u79CD\u4EE3\u7801\uFF09\uFF1A{{list}}",
  "settings.currency.errBaseRow": "\u672C\u4F4D\u5E01 {{base}} \u65E0\u9700\u5728\u6C47\u7387\u8868\u4E2D\u7EF4\u62A4\uFF0C\u8BF7\u5220\u9664\u8BE5\u884C",
  "settings.currency.errMissingRate": "\u4EE5\u4E0B\u5E01\u79CD\u7F3A\u5C11\u6709\u6548\u6C47\u7387\uFF1A{{list}}",
  "settings.currency.errDuplicates": "\u91CD\u590D\u5E01\u79CD\uFF1A{{list}}",
  "settings.currency.savedNotice": "\u5DF2\u4FDD\u5B58\u6C47\u7387\u8868",
  "settings.currency.autoRefreshLabel": "\u81EA\u52A8\u5237\u65B0\u6C47\u7387",
  "settings.currency.freqEvery": "\u6BCF",
  "settings.currency.freqUnit": "\u5929",
  "settings.currency.historyBtn": "\u53D8\u66F4\u53F2",
  "settings.currency.historyTitle": "\u6C47\u7387\u53D8\u66F4\u53F2",
  "settings.currency.historyEmpty": "\u6682\u65E0\u53D8\u66F4\u8BB0\u5F55",
  "settings.currency.srcManual": "\u624B\u52A8",
  "settings.currency.srcOnline": "\u5728\u7EBF",
  "settings.currency.srcRebase": "\u5207\u6362\u672C\u4F4D\u5E01",
  "settings.currency.refreshBtn": "\u5237\u65B0\u6C47\u7387",
  "settings.currency.refreshing": "\u5237\u65B0\u4E2D\u2026",
  "settings.currency.rateDateAndRefreshed": "\u6C47\u7387\u65E5\u671F {{date}} \xB7 \u5237\u65B0\u4E8E {{time}}",
  "settings.currency.parseFailed": "\u54CD\u5E94\u89E3\u6790\u5931\u8D25\uFF0C\u5DF2\u4FDD\u7559\u65E2\u6709\u6C47\u7387\u8868",
  "settings.currency.noCaredCurrency": "\u54CD\u5E94\u4E2D\u6CA1\u6709\u5173\u5FC3\u7684\u5E01\u79CD\uFF0C\u5DF2\u4FDD\u7559\u65E2\u6709\u6C47\u7387\u8868",
  "settings.currency.refreshedN": "\u5DF2\u5237\u65B0 {{n}} \u4E2A\u5E01\u79CD\u6C47\u7387",
  "settings.currency.refreshFailed": "\u5237\u65B0\u5931\u8D25\uFF1A{{msg}}",
  // KR7/task3: settings — 周期账列表/规则项/类型/周期文案（typeLabel 复用 tx.type.*，刷新按钮复用 settings.refreshBtn）
  "settings.recurring.title": "\u5468\u671F\u8D26\u89C4\u5219",
  "settings.recurring.createBtn": "+ \u65B0\u5EFA\u89C4\u5219",
  "settings.recurring.empty": "\u6682\u65E0\u5468\u671F\u8D26\u89C4\u5219",
  "settings.recurring.active": "\u8FDB\u884C\u4E2D ({{n}})",
  "settings.recurring.inactiveSummary": "\u5DF2\u6682\u505C ({{n}})",
  "settings.recurring.loadFailed": "\u52A0\u8F7D\u5931\u8D25\uFF1A{{msg}}",
  "settings.recurring.refreshedNotice": "\u5468\u671F\u8D26\u89C4\u5219\u5DF2\u5237\u65B0",
  "settings.recurring.paused": "\u5DF2\u6682\u505C",
  "settings.recurring.enabledNotice": "\u5DF2\u542F\u7528",
  "settings.recurring.nextPeriodLabel": "\u4E0B\u4E00\u671F\uFF1A",
  "settings.recurring.endedLabel": "\u5DF2\u7ED3\u675F\u4E8E",
  "settings.recurring.viewTxAria": "\u67E5\u770B\u8BE5\u89C4\u5219\u751F\u6210\u7684\u6D41\u6C34",
  "settings.recurring.toggleFailed": "\u64CD\u4F5C\u5931\u8D25\uFF1A{{msg}}",
  "settings.recurring.deleteConfirm": "\u786E\u5B9A\u5220\u9664\u5468\u671F\u8D26\u89C4\u5219\u300C{{name}}\u300D\uFF1F\u5DF2\u751F\u6210\u7684\u4EA4\u6613\u4E0D\u4F1A\u88AB\u5220\u9664\u3002",
  "settings.recurring.deletedNotice": "\u5DF2\u5220\u9664",
  "settings.recurring.deleteFailed": "\u5220\u9664\u5931\u8D25\uFF1A{{msg}}",
  "settings.recurring.monthlyDay": "\u6BCF\u6708 {{day}} \u65E5",
  "settings.recurring.weeklyDay": "\u6BCF\u5468 {{day}}",
  "settings.recurring.yearlyDay": "\u6BCF\u5E74 {{month}} \u6708 {{day}} \u65E5",
  "settings.recurring.weekday.sun": "\u65E5",
  "settings.recurring.weekday.mon": "\u4E00",
  "settings.recurring.weekday.tue": "\u4E8C",
  "settings.recurring.weekday.wed": "\u4E09",
  "settings.recurring.weekday.thu": "\u56DB",
  "settings.recurring.weekday.fri": "\u4E94",
  "settings.recurring.weekday.sat": "\u516D",
  // KR7/task4: settings — 分类管理（列表/区块/项/隐藏项/handler + 4 个 Modal）
  "settings.category.expenseTitle": "\u652F\u51FA\u5206\u7C7B",
  "settings.category.expensePlaceholder": "\u4F8B\u5982\uFF1A\u9910\u996E",
  "settings.category.expenseAdd": "+ \u65B0\u5EFA\u652F\u51FA",
  "settings.category.incomeTitle": "\u6536\u5165\u5206\u7C7B",
  "settings.category.incomePlaceholder": "\u4F8B\u5982\uFF1A\u5DE5\u8D44",
  "settings.category.incomeAdd": "+ \u65B0\u5EFA\u6536\u5165",
  "settings.category.loadFailed": "\u52A0\u8F7D\u5931\u8D25\uFF1A{{msg}}",
  "settings.category.emptyTitle": "\u6682\u65E0{{title}}",
  "settings.category.hiddenLabel": "\u5DF2\u9690\u85CF",
  "settings.category.hiddenNote": "\u4E0D\u51FA\u73B0\u5728\u8BB0\u8D26\u4E0B\u62C9\uFF0C\u4F46\u4FDD\u7559\u5386\u53F2\u4EA4\u6613\u5F15\u7528",
  "settings.category.addedNotice": "\u5DF2\u6DFB\u52A0\u5206\u7C7B\u300C{{name}}\u300D",
  "settings.category.addFailed": "\u6DFB\u52A0\u5931\u8D25\uFF1A{{msg}}",
  "settings.category.refreshedNotice": "{{title}}\u5DF2\u5237\u65B0",
  "settings.category.renameAria": "\u91CD\u547D\u540D",
  "settings.category.renamedNotice": "\u5DF2\u6539\u540D\uFF0C\u91CD\u5199 {{n}} \u6761\u5386\u53F2\u4EA4\u6613",
  "settings.category.renamedShort": "\u5DF2\u6539\u540D",
  "settings.category.renameFailed": "\u6539\u540D\u5931\u8D25\uFF1A{{msg}}",
  "settings.category.mergeAria": "\u5408\u5E76\u5230\u5176\u4ED6\u5206\u7C7B",
  "settings.category.mergeNoTargets": "\u6CA1\u6709\u540C\u7C7B\u578B\uFF08\u652F\u51FA/\u6536\u5165\uFF09\u7684\u5176\u4ED6\u5206\u7C7B\u53EF\u5408\u5E76",
  "settings.category.mergedNotice": "\u5DF2\u5408\u5E76\uFF0C\u6539\u5199 {{n}} \u6761\u5386\u53F2\u4EA4\u6613",
  "settings.category.mergedShort": "\u5DF2\u5408\u5E76",
  "settings.category.mergeFailed": "\u5408\u5E76\u5931\u8D25\uFF1A{{msg}}",
  "settings.category.deleteAria": "\u5220\u9664\u5206\u7C7B",
  "settings.category.deleteFailed": "\u5220\u9664\u5931\u8D25\uFF1A{{msg}}",
  "settings.category.restoreBtn": "\u6062\u590D",
  "settings.category.restoredNotice": "\u5DF2\u6062\u590D\u300C{{name}}\u300D",
  "settings.category.restoreFailed": "\u6062\u590D\u5931\u8D25\uFF1A{{msg}}",
  "settings.category.purgeAria": "\u5F7B\u5E95\u5220\u9664\u5206\u7C7B",
  "settings.category.deleteConfirmUsed": "\u5206\u7C7B\u300C{{name}}\u300D\u5DF2\u88AB {{n}} \u6761\u4EA4\u6613\u4F7F\u7528\uFF0C\u5C06\u9690\u85CF\uFF08\u4E0D\u5F71\u54CD\u5386\u53F2\u4EA4\u6613\uFF09\uFF0C\u662F\u5426\u7EE7\u7EED\uFF1F",
  "settings.category.hiddenNotice": "\u5DF2\u9690\u85CF\u300C{{name}}\u300D",
  "settings.category.purgeConfirm": "\u5F7B\u5E95\u5220\u9664\u5206\u7C7B\u300C{{name}}\u300D\uFF1F",
  "settings.category.deletedNotice": "\u5DF2\u5220\u9664\u300C{{name}}\u300D",
  "settings.category.createTitle": "\u65B0\u5EFA{{title}}",
  "settings.category.iconTitle": "\u9009\u62E9\u56FE\u6807 \xB7 {{name}}",
  "settings.category.iconPlaceholder": "\u7C98\u8D34\u6216\u8F93\u5165 emoji",
  "settings.category.iconAria": "\u4FEE\u6539\u56FE\u6807",
  "settings.category.iconPickHint": "\u70B9\u56FE\u6807\u53EF\u81EA\u5B9A\u4E49\uFF0C\u8DF3\u8FC7\u5219\u6309\u540D\u5B57\u81EA\u52A8\u5339\u914D",
  "settings.category.iconSaveFailed": "\u4FDD\u5B58\u56FE\u6807\u5931\u8D25\uFF1A{{msg}}",
  "settings.category.renameTitle": "\u91CD\u547D\u540D\u5206\u7C7B",
  "settings.category.mergeTitle": "\u5408\u5E76\u5206\u7C7B",
  "settings.category.mergeIntro": "\u5C06\u300C{{name}}\u300D\u7684\u5168\u90E8\u5386\u53F2\u6539\u5199\u5E76\u5165\u76EE\u6807\u5206\u7C7B\uFF0C\u539F\u5206\u7C7B\u5C06\u88AB\u5220\u9664\uFF08\u4E0D\u53EF\u64A4\u9500\uFF09",
  "settings.category.mergeTargetPlaceholder": "\u9009\u62E9\u76EE\u6807\u2026",
  "settings.category.mergeTargetHidden": "{{name}}\uFF08\u5DF2\u9690\u85CF\uFF09",
  "settings.category.mergeSubmitBtn": "\u786E\u8BA4\u5408\u5E76",
  "settings.category.mergeErrNoTarget": "\u8BF7\u9009\u62E9\u76EE\u6807\u5206\u7C7B",
  "settings.category.mergeConfirmUsed": "\u5C06\u628A {{n}} \u6761\u5386\u53F2\u4EA4\u6613\u6539\u5199\u4E3A\u300C{{target}}\u300D\u3001\u6E90\u5206\u7C7B\u300C{{from}}\u300D\u5C06\u88AB\u5220\u9664\uFF0C\u4E0D\u53EF\u64A4\u9500\uFF08\u5DF2\u81EA\u52A8\u5907\u4EFD\uFF09",
  "settings.category.mergeConfirmEmpty": "\u5C06\u5220\u9664\u6E90\u5206\u7C7B\u300C{{from}}\u300D\uFF08\u65E0\u5386\u53F2\u4EA4\u6613\u9700\u6539\u5199\uFF09\uFF0C\u4E0D\u53EF\u64A4\u9500",
  // 账户标签管理（「分类」tab，与桌面端 accountTags.* 同口径）
  "settings.accountTag.title": "\u8D26\u6237\u6807\u7B7E",
  "settings.accountTag.add": "+ \u65B0\u5EFA\u6807\u7B7E",
  "settings.accountTag.placeholder": "\u4F8B\u5982\uFF1A\u88C5\u4FEE",
  "settings.accountTag.hiddenNote": "\u4E0D\u51FA\u73B0\u5728\u6807\u7B7E\u5EFA\u8BAE\uFF0C\u8D26\u6237\u5F15\u7528\u4E0E\u6309\u6807\u7B7E\u5206\u7EC4\u4E0D\u53D7\u5F71\u54CD",
  "settings.accountTag.usage": "{{n}} \u4E2A\u8D26\u6237",
  "settings.accountTag.addedNotice": "\u5DF2\u6DFB\u52A0\u6807\u7B7E\u300C{{name}}\u300D",
  "settings.accountTag.renamedNotice": "\u5DF2\u6539\u540D\uFF0C\u66F4\u65B0 {{n}} \u4E2A\u8D26\u6237",
  "settings.accountTag.mergedNotice": "\u5DF2\u5408\u5E76\uFF0C\u6539\u5F52 {{n}} \u4E2A\u8D26\u6237",
  "settings.accountTag.renameTitle": "\u91CD\u547D\u540D\u6807\u7B7E",
  "settings.accountTag.mergeTitle": "\u5408\u5E76\u6807\u7B7E",
  "settings.accountTag.mergeIntro": "\u5C06\u300C{{name}}\u300D\u7684\u5168\u90E8\u8D26\u6237\u6539\u5F52\u76EE\u6807\u6807\u7B7E\uFF0C\u539F\u6807\u7B7E\u5C06\u88AB\u5220\u9664\uFF08\u4E0D\u53EF\u64A4\u9500\uFF09",
  "settings.accountTag.mergeErrNoTarget": "\u8BF7\u9009\u62E9\u76EE\u6807\u6807\u7B7E",
  "settings.accountTag.mergeConfirmUsed": "\u5C06\u628A {{n}} \u4E2A\u8D26\u6237\u4ECE\u300C{{from}}\u300D\u6539\u5F52\u300C{{target}}\u300D\u3001\u6807\u7B7E\u300C{{from}}\u300D\u5C06\u88AB\u5220\u9664\uFF0C\u4E0D\u53EF\u64A4\u9500",
  "settings.accountTag.mergeConfirmEmpty": "\u5C06\u5220\u9664\u6807\u7B7E\u300C{{from}}\u300D\uFF08\u65E0\u8D26\u6237\u4F7F\u7528\uFF09\uFF0C\u4E0D\u53EF\u64A4\u9500",
  "settings.accountTag.mergeAria": "\u5408\u5E76\u5230\u5176\u4ED6\u6807\u7B7E",
  "settings.accountTag.mergeNoTargets": "\u6CA1\u6709\u5176\u4ED6\u6807\u7B7E\u53EF\u5408\u5E76",
  "settings.accountTag.deleteAria": "\u5220\u9664\u6807\u7B7E",
  "settings.accountTag.purgeAria": "\u5F7B\u5E95\u5220\u9664\u6807\u7B7E",
  "settings.accountTag.deleteConfirmUsed": "\u5C06\u79FB\u9664 {{n}} \u4E2A\u8D26\u6237\u4E0A\u7684\u6807\u7B7E\u300C{{name}}\u300D\u5E76\u5220\u9664\u8BE5\u6807\u7B7E\uFF0C\u4E0D\u53EF\u64A4\u9500\u3002",
  "settings.accountTag.deletedUsedNotice": "\u5DF2\u4ECE {{n}} \u4E2A\u8D26\u6237\u79FB\u9664\u6807\u7B7E\u300C{{name}}\u300D",
  "settings.accountTag.purgeConfirm": "\u5F7B\u5E95\u5220\u9664\u6807\u7B7E\u300C{{name}}\u300D\uFF1F\u672A\u88AB\u4EFB\u4F55\u8D26\u6237\u4F7F\u7528\u3002",
  // KR7/task4: settings — 账户类型管理（卡片/分组/停用区/footer + RegroupTypeModal）
  "settings.accountType.title": "\u8D26\u6237\u7C7B\u578B\u7EC4",
  "settings.accountType.resetBtn": "\u6062\u590D\u9ED8\u8BA4",
  "settings.accountType.createTitle": "\u65B0\u5EFA\u5206\u7EC4",
  "settings.accountType.deleteGroupConfirm": "\u5220\u9664\u5206\u7EC4\u300C{{label}}\u300D\uFF1F\u5176\u4E0B\u7C7B\u578B\u5C06\u8FC1\u79FB\u5230\u300C{{fallback}}\u300D\u3002",
  "settings.accountType.firstRemainingGroup": "\u9996\u4E2A\u5269\u4F59\u5206\u7EC4",
  "settings.accountType.newGroupPlaceholder": "\u65B0\u5206\u7EC4\u540D\u79F0",
  "settings.accountType.addGroupBtn": "\uFF0B \u65B0\u589E\u5206\u7EC4",
  "settings.accountType.inactiveSummary": "\u5DF2\u505C\u7528\uFF08{{n}}\uFF09",
  "settings.accountType.enableBtn": "\u542F\u7528",
  "settings.accountType.savedNotice": "\u5DF2\u4FDD\u5B58\u8D26\u6237\u7C7B\u578B",
  "settings.accountType.loadFailed": "\u52A0\u8F7D\u8D26\u6237\u7C7B\u578B\u5931\u8D25\uFF1A{{msg}}",
  "settings.accountType.refreshedNotice": "\u8D26\u6237\u7C7B\u578B\u5DF2\u5237\u65B0",
  "settings.accountType.resetConfirm": "\u53EA\u6062\u590D\u5206\u7EC4\u4E3A\u9ED8\u8BA4\uFF1F\u81EA\u5B9A\u4E49\u5206\u7EC4\u5C06\u88AB\u79FB\u9664\uFF0C\u5176\u4E2D\u7684\u7C7B\u578B\u8FC1\u79FB\u5230\u9996\u4E2A\u9ED8\u8BA4\u5206\u7EC4\uFF0C\u8D26\u6237\u7C7B\u578B\u4FDD\u6301\u4E0D\u53D8\u3002",
  "settings.accountType.moveUpGroupAria": "\u4E0A\u79FB\u5206\u7EC4",
  "settings.accountType.moveDownGroupAria": "\u4E0B\u79FB\u5206\u7EC4",
  "settings.accountType.deleteGroupBtn": "\u5220\u9664\u5206\u7EC4",
  "settings.accountType.emptyGroup": "\uFF08\u7A7A\u5206\u7EC4\uFF0C\u53EF\u628A\u7C7B\u578B\u8C03\u5230\u6B64\u7EC4\u6216\u5220\u9664\uFF09",
  "settings.accountType.moveUpTypeAria": "\u4E0A\u79FB\u7C7B\u578B",
  "settings.accountType.moveDownTypeAria": "\u4E0B\u79FB\u7C7B\u578B",
  "settings.accountType.regroupBtn": "\u91CD\u5206\u7EC4",
  "settings.accountType.regroupAria": "\u79FB\u52A8\u5230\u5176\u5B83\u5206\u7EC4",
  "settings.accountType.disableBtn": "\u505C\u7528",
  "settings.accountType.regroupTitle": "\u91CD\u5206\u7EC4",
  "settings.accountType.regroupIntro": "\u5C06\u300C{{label}}\u300D\u79FB\u52A8\u5230\uFF1A",
  // KR7-扩展: settings — 账户类型（重命名 + 自定义类型）
  "settings.accountTypes.title": "\u8D26\u6237\u7C7B\u578B",
  "settings.accountTypes.createTitle": "\u65B0\u5EFA\u8D26\u6237\u7C7B\u578B",
  "settings.accountTypes.resetConfirm": "\u53EA\u6062\u590D\u8D26\u6237\u7C7B\u578B\u4E3A\u9ED8\u8BA4\uFF1F\u81EA\u5B9A\u4E49\u7C7B\u578B\u5C06\u88AB\u79FB\u9664\uFF0C\u5206\u7EC4\u4FDD\u6301\u4E0D\u53D8\u3002",
  "settings.accountTypes.newPlaceholder": "\u65B0\u7C7B\u578B\u540D\u79F0",
  "settings.accountTypes.add": "\uFF0B \u65B0\u589E\u7C7B\u578B",
  "settings.accountTypes.delete": "\u5220\u9664",
  "settings.accountTypes.deleteConfirm": "\u5220\u9664\u81EA\u5B9A\u4E49\u7C7B\u578B\u300C{{label}}\u300D\uFF1F\u65E2\u6709\u8BE5\u7C7B\u578B\u8D26\u6237\u5C06\u663E\u793A\u4E3A\u672A\u77E5\u7C7B\u578B\uFF0C\u4F46\u4E0D\u4E22\u5931\u6570\u636E\u3002",
  "settings.accountTypes.accountCountTip": "\u542F\u7528 {{active}} \u4E2A / \u5171 {{total}} \u4E2A\u8D26\u6237",
  "accountKind.asset": "\u8D44\u4EA7",
  "accountKind.liability": "\u8D1F\u503A",
  "accountKind.dynamic": "\u52A8\u6001",
  // err.* — core AppError 错误码（两端 catch 处 formatError → t(code) 翻译；code 见 packages/core/src/errors.ts）
  "err.category.notFound": "\u5206\u7C7B\u4E0D\u5B58\u5728",
  "err.category.nameEmpty": "\u5206\u7C7B\u540D\u4E0D\u80FD\u4E3A\u7A7A",
  "err.category.nameExists": "\u8BE5\u540D\u79F0\u5DF2\u5B58\u5728\uFF0C\u5982\u9700\u5408\u5E76\u8BF7\u4F7F\u7528\u5408\u5E76\u529F\u80FD",
  "err.category.mergeFlowMismatch": "\u53EA\u80FD\u5408\u5E76\u5230\u76F8\u540C\u6536\u652F\u7C7B\u578B\uFF08\u652F\u51FA/\u6536\u5165\uFF09\u7684\u5206\u7C7B",
  "err.batch.amountPositive": "\u91D1\u989D\u5FC5\u987B\u5927\u4E8E 0",
  "err.batch.account": "\u8BF7\u9009\u62E9\u8D26\u6237",
  "err.batch.category": "\u8BF7\u9009\u62E9\u5206\u7C7B",
  "err.batch.fromAccount": "\u8BF7\u9009\u62E9\u8F6C\u51FA\u8D26\u6237",
  "err.batch.toAccount": "\u8BF7\u9009\u62E9\u8F6C\u5165\u8D26\u6237",
  "err.batch.sameAccount": "\u8F6C\u51FA\u4E0E\u8F6C\u5165\u8D26\u6237\u4E0D\u80FD\u76F8\u540C",
  "err.batch.selfAccount": "\u8BF7\u9009\u62E9\u5DF1\u65B9\u8D26\u6237",
  "err.batch.person": "\u8BF7\u9009\u62E9\u5BF9\u65B9\u8D26\u6237",
  "err.batch.direction": "\u8BF7\u9009\u62E9\u501F\u8D37\u65B9\u5411",
  "err.loan.collectBalance": "\u6536\u6B3E\u8981\u6C42\u5BF9\u65B9\u6709\u5E94\u6536\u4F59\u989D\uFF08>0\uFF09",
  "err.loan.repayBalance": "\u8FD8\u6B3E\u8981\u6C42\u5BF9\u65B9\u6709\u5E94\u4ED8\u4F59\u989D\uFF08<0\uFF09",
  "err.ledger.nameEmpty": "\u8D26\u672C\u540D\u4E0D\u80FD\u4E3A\u7A7A",
  "err.ledger.nameSeparator": "\u8D26\u672C\u540D\u4E0D\u80FD\u5305\u542B\u8DEF\u5F84\u5206\u9694\u7B26",
  "err.ledger.nameReserved": "\u8D26\u672C\u540D\u4E0D\u80FD\u4E3A\u4FDD\u7559\u5B57\uFF08. / .. / backups\uFF09",
  "err.ledger.nameExists": "\u8D26\u672C\u540D\u5DF2\u5B58\u5728",
  "err.recurring.idEmpty": "\u89C4\u5219 id \u4E0D\u80FD\u4E3A\u7A7A",
  "err.recurring.nameEmpty": "\u89C4\u5219\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A",
  "err.recurring.startDateEmpty": "\u8D77\u59CB\u65E5\u671F\u4E0D\u80FD\u4E3A\u7A7A",
  "err.recurring.startDateInvalid": "\u8D77\u59CB\u65E5\u671F\u683C\u5F0F\u65E0\u6548",
  "err.recurring.endDateInvalid": "\u7ED3\u675F\u65E5\u671F\u683C\u5F0F\u65E0\u6548",
  "err.recurring.endDateBeforeStart": "\u7ED3\u675F\u65E5\u671F\u4E0D\u80FD\u65E9\u4E8E\u8D77\u59CB\u65E5\u671F",
  "err.recurring.maxRuns": "\u6700\u5927\u6B21\u6570\u5FC5\u987B \u2265 1",
  "err.recurring.amountNegative": "\u91D1\u989D\u5FC5\u987B \u2265 0",
  "err.recurring.weeklyDay": "\u6BCF\u5468\u89C4\u5219\u9700\u8981\u9009\u62E9\u5468\u51E0\uFF080-6\uFF09",
  "err.recurring.monthlyDay": "\u6BCF\u6708\u89C4\u5219\u9700\u8981\u9009\u62E9\u65E5\u671F\uFF081-31\uFF09",
  "err.recurring.yearlyMonth": "\u6BCF\u5E74\u89C4\u5219\u9700\u8981\u9009\u62E9\u6708\u4EFD\uFF081-12\uFF09",
  "err.recurring.yearlyDay": "\u6BCF\u5E74\u89C4\u5219\u9700\u8981\u9009\u62E9\u65E5\u671F\uFF081-31\uFF09",
  "err.recurring.unknownPeriod": "\u672A\u77E5\u7684\u5468\u671F\u7C7B\u578B",
  "err.recurring.needAccount": "\u652F\u51FA/\u6536\u5165\u9700\u8981\u8D26\u6237",
  "err.recurring.needCategory": "\u652F\u51FA/\u6536\u5165\u9700\u8981\u5206\u7C7B",
  "err.recurring.transferAccounts": "\u8F6C\u8D26\u9700\u8981\u8F6C\u51FA/\u8F6C\u5165\u8D26\u6237",
  "err.recurring.transferSameAccount": "\u8F6C\u8D26\u7684\u4E24\u4E2A\u8D26\u6237\u4E0D\u80FD\u76F8\u540C",
  "err.recurring.loanSelfAccount": "\u501F\u8D37\u9700\u8981\u5DF1\u65B9\u8D26\u6237",
  "err.recurring.loanPerson": "\u501F\u8D37\u9700\u8981\u5BF9\u65B9\u8D26\u6237",
  "err.recurring.loanDirection": "\u501F\u8D37\u9700\u8981\u65B9\u5411",
  "accountType.cash": "\u73B0\u91D1",
  "accountType.savings": "\u50A8\u84C4",
  "accountType.ewallet": "\u7535\u5B50\u94B1\u5305",
  "accountType.securities": "\u8BC1\u5238",
  "accountType.fund": "\u57FA\u91D1",
  "accountType.other-investment": "\u5176\u4ED6\u6295\u8D44",
  "accountType.fixed-asset": "\u56FA\u5B9A\u8D44\u4EA7",
  "accountType.company": "\u516C\u53F8",
  "accountType.person": "\u5F80\u6765(\u501F\u8D37)",
  "accountType.credit": "\u4FE1\u7528\u5361",
  "accountType.loan": "\u8D37\u6B3E",
  "accountGroup.g-cash": "\u73B0\u91D1\u7C7B",
  "accountGroup.g-investment": "\u6295\u8D44\u7C7B",
  "accountGroup.g-fixed-asset": "\u56FA\u5B9A\u8D44\u4EA7",
  "accountGroup.g-company": "\u516C\u53F8",
  "accountGroup.g-credit": "\u4FE1\u8D37",
  "adapter.err.folderExists": "\u5DF2\u5B58\u5728\u540C\u540D\u76EE\u5F55\u300C{{name}}\u300D",
  "adapter.err.cannotDeleteActive": "\u4E0D\u80FD\u5220\u9664\u5F53\u524D\u8D26\u672C\uFF0C\u8BF7\u5148\u5207\u6362\u5230\u5176\u4ED6\u8D26\u672C",
  "seed.account.cash": "\u73B0\u91D1",
  "seed.account.savings": "\u62DB\u884C\u50A8\u84C4",
  "seed.account.ewallet": "\u5FAE\u4FE1\u96F6\u94B1\u901A",
  "seed.account.credit": "\u62DB\u884C\u4FE1\u7528\u5361",
  "seed.account.person": "\u5F20\u4E09\uFF08\u5F80\u6765\uFF09",
  "seed.account.foreign": "\u7F8E\u5143\u6D3B\u671F",
  "seed.category.dining": "\u9910\u996E",
  "seed.category.shopping": "\u8D2D\u7269",
  "seed.category.transport": "\u4EA4\u901A",
  "seed.category.home": "\u5C45\u5BB6",
  "seed.category.fun": "\u5A31\u4E50",
  "seed.category.medEdu": "\u533B\u6559",
  "seed.category.gift": "\u4EBA\u60C5",
  "seed.category.misc": "\u96F6\u7528",
  "seed.category.other": "\u5176\u4ED6",
  "seed.category.salary": "\u5DE5\u8D44\u85AA\u6C34",
  "seed.category.investment": "\u6295\u8D44\u6536\u76CA",
  "seed.category.refund": "\u9000\u6B3E\u8FD4\u6B3E",
  "seed.category.medical": "\u533B\u7597",
  "seed.category.education": "\u6559\u80B2",
  "seed.category.bonus": "\u5956\u91D1",
  "seed.category.sideGig": "\u526F\u4E1A\xB7\u517C\u804C",
  "seed.category.interest": "\u5229\u606F",
  "seed.category.giftMoney": "\u7EA2\u5305\u793C\u91D1",
  "seed.category.adjust": "\u4F59\u989D\u8C03\u6574",
  "seed.sampleAlias": "\u793A\u4F8B\u8D26\u672C",
  "seed.note.groceries": "\u83DC\u5E02\u573A\u4E70\u83DC",
  "seed.note.salaryMonth": "1\u6708\u5DE5\u8D44",
  "seed.note.transfer": "\u8F6C\u96F6\u94B1\u5907\u7528",
  "seed.note.shoppingClothes": "\u7F51\u8D2D\u8863\u670D",
  "seed.note.repayCard": "\u8FD8\u4FE1\u7528\u5361",
  "seed.note.lendFriend": "\u501F\u7ED9\u5F20\u4E09",
  "seed.note.investmentGain": "\u96F6\u94B1\u901A\u6536\u76CA",
  "seed.note.taxi": "\u6253\u8F66\u56DE\u5BB6",
  "seed.note.rent": "\u4EA4\u623F\u79DF",
  "seed.note.movie": "\u770B\u7535\u5F71",
  "seed.note.pharmacy": "\u836F\u5E97\u4E70\u836F",
  "seed.note.redPacket": "\u670B\u53CB\u7ED3\u5A5A\u7EA2\u5305",
  "seed.note.snacks": "\u4FBF\u5229\u5E97\u96F6\u98DF",
  "seed.note.refund": "\u7F51\u8D2D\u9000\u8D27\u9000\u6B3E",
  "seed.note.borrowFriend": "\u5411\u5F20\u4E09\u501F\u6B3E",
  "seed.note.foreignBook": "\u6D77\u5916\u8D2D\u4E66",
  "seed.note.foreignTransfer": "\u6362\u6C47\u8F6C\u7F8E\u5143\u50A8\u84C4",
  // KR8/task28: loanSettle 派生分类名 + 差额 note 前缀（按写入时 locale 快照生成，对齐桌面 settle.*）
  "settle.cat.badDebt": "\u574F\u8D26",
  "settle.cat.interest": "\u5229\u606F",
  "settle.cat.gift": "\u8D60\u4E0E",
  "settle.cat.fee": "\u606F\u8D39",
  "settle.writeoffNotePrefix": "\u7ED3\u6E05\u6838\u9500 \xB7 ",
  // 诊断日志调试视图（DiagLogModal）
  "diaglog.title": "\u8BCA\u65AD\u65E5\u5FD7",
  "diaglog.all": "\u5168\u90E8",
  "diaglog.search": "\u641C\u7D22\u5173\u952E\u5B57",
  "diaglog.refresh": "\u5237\u65B0",
  "diaglog.export": "\u5BFC\u51FA",
  "diaglog.copy": "\u590D\u5236",
  "diaglog.empty": "\u6682\u65E0\u65E5\u5FD7",
  "diaglog.exportDone": "\u5DF2\u5BFC\u51FA",
  "diaglog.exportFail": "\u5BFC\u51FA\u5931\u8D25",
  "cmd.diaglog": "\u8BCA\u65AD\u65E5\u5FD7",
  "accountsPlan.tabs.overview": "\u8D26\u6237\u6982\u51B5",
  "accountsPlan.tabs.plan": "\u8D26\u6237\u89C4\u5212",
  "accountsPlan.tabs.yield": "\u9884\u4F30\u6536\u76CA",
  "accountsPlan.summaryTitle": "\u89C4\u5212\u6C47\u603B",
  "accountsPlan.chipHint": "\u91D1\u989D\u5747\u4E3A{{cur}}\uFF08\u672C\u4F4D\u5E01\uFF09\uFF0C\u7701\u7565\u5E01\u79CD\u7B26\u53F7\uFF1B\u80F6\u56CA\u6570\u5B57\u4E3A\u76EE\u6807\u4F59\u989D\uFF08\u70B9\u6309\u53EF\u4FEE\u6539\uFF09\u3002",
  "accountsPlan.plannedOnly": "\u5DF2\u8BBE\u7EC4\u76EE\u6807\u7684\u7EC4\u6309\u6574\u7EC4\u5B9E\u9645\u5BF9\u7167;\u7EC4\u5185\u8D26\u6237\u76EE\u6807\u4EC5\u4F5C\u53C2\u8003\u3002\u5916\u5E01\u4F59\u989D\u6309\u5F53\u524D\u6C47\u7387\u6298\u7B97\u3002",
  "accountsPlan.unplannedGroups": "\u8FD8\u6709 {{n}} \u4E2A\u5206\u7EC4\u672A\u8BBE\u76EE\u6807",
  "accountsPlan.summaryModeHint": "\u7EC4\u76EE\u6807\u6309\u8BBE\u7F6E\u65F6\u7684\u5206\u7EC4\u65B9\u5F0F\u7EDF\u8BA1\uFF0C\u5207\u6362\u5206\u7EC4\u65B9\u5F0F\u540E\u5DF2\u89C4\u5212\u53EA\u8BA1\u5165\u5F53\u524D\u5206\u7EC4\u4E0B\u7684\u76EE\u6807\u3002",
  "accountsPlan.summaryModeChanged": "\u5DF2\u89C4\u5212\u968F\u5206\u7EC4\u65B9\u5F0F\u53D8\u5316\uFF1A{{old}} \u2192 {{new}}",
  "accountsPlan.groupTargetField": "\u7EC4\u76EE\u6807\u91D1\u989D({{cur}})",
  "accountsPlan.setGroupTarget": "\u8BBE\u7EC4\u76EE\u6807",
  "accountsPlan.refTarget": "\u53C2\u8003 {{amt}}",
  "accountsPlan.refAccounts": "\u7EC4\u5185\u53E6\u6709 {{n}} \u4E2A\u8D26\u6237\u8BBE\u4E86\u53C2\u8003\u76EE\u6807",
  "accountsPlan.memberSumNote": "\u6309\u7EC4\u5185 {{n}} \u4E2A\u8D26\u6237\u76EE\u6807\u5408\u8BA1",
  "accountsPlan.totalTarget": "\u5DF2\u89C4\u5212",
  "accountsPlan.availableBalance": "\u53EF\u7528\u4F59\u989D",
  "accountsPlan.totalDiff": "\u5F85\u89C4\u5212",
  "accountsPlan.emptyHint": "\u7ED9\u67D0\u4E2A\u8D44\u4EA7\u8D26\u6237\u8BBE\u4E00\u4E2A\u76EE\u6807\u4F59\u989D,\u7528\u6765\u5BF9\u7167\u5B83\u662F\u5426\u653E\u7740\u8BA1\u5212\u91CC\u7684\u94B1\u3002",
  "accountsPlan.noAccounts": "\u8FD8\u6CA1\u6709\u8D44\u4EA7\u8D26\u6237\u3002",
  "accountsPlan.setTarget": "\u8BBE\u76EE\u6807",
  "accountsPlan.actual": "\u5B9E\u9645",
  "accountsPlan.editTitle": "\u76EE\u6807\u4F59\u989D \xB7 {{name}}",
  "accountsPlan.currentBalance": "\u5F53\u524D({{cur}}): {{amt}}",
  "accountsPlan.targetField": "\u76EE\u6807\u91D1\u989D({{cur}})",
  "accountsPlan.errInvalid": "\u8BF7\u8F93\u5165\u5927\u4E8E 0 \u7684\u91D1\u989D\u3002",
  "accountsPlan.removeTarget": "\u79FB\u9664\u76EE\u6807",
  "accountsPlan.shortBy": "\u5DEE {{amt}}",
  "accountsPlan.overBy": "\u8D85 {{amt}}",
  "accountsPlan.met": "\u5DF2\u8FBE\u6807"
};
var zh_default = zh;

// src/i18n/en.ts
var en = {
  "settings.tab.general": "General",
  "settings.tab.recurring": "Recurring",
  "settings.tab.category": "Categories",
  "settings.tab.currency": "Currency",
  "settings.tab.about": "About",
  "settings.general.startupTitle": "Language & startup",
  "settings.language.label": "Language",
  "settings.language.zh": "Chinese",
  "settings.language.en": "English",
  "nativeSettings.version.label": "App version",
  "nativeSettings.hideInApp.label": "Hide in-app settings page",
  "nativeSettings.hideInApp.desc": 'Hides the "Settings" tab in the in-app bottom nav bar; manage plugin settings here instead. Applies to newly opened pages.',
  "nativeSettings.openInApp.label": "Open in-app settings page",
  "nativeSettings.openInApp.desc": "Open the full in-app settings (ledgers / backups / recurring / categories / currency / about).",
  "nativeSettings.openInApp.btn": "Open settings",
  "common.confirm": "Confirm",
  "common.cancel": "Cancel",
  "nav.entry": "Entry",
  "nav.list": "Historys",
  "nav.accounts": "Accounts",
  "nav.dashboard": "Reports",
  "nav.settings": "Settings",
  "nav.back": "\u2039 Back",
  "keypad.invalid": "\u26A0 Invalid formula",
  "keypad.nonPositive": "\u26A0 Amount must be > 0",
  // KR4/task4: transactionDetailModal — reused desktop-aligned keys + plugin-specific txDetail.*
  "common.delete": "Delete",
  "common.close": "Close",
  "common.edit": "Edit",
  "common.copy": "Copy",
  "tx.type.expense": "Expense",
  "tx.type.income": "Income",
  "tx.type.transfer": "Transfer",
  "tx.type.loan": "Loan",
  "entry.direction.lend": "Lend (they owe me)",
  "entry.direction.borrow": "Borrow (I owe them)",
  "entry.direction.collect": "Collect (reclaim a lend)",
  "entry.direction.repay": "Repay (settle a borrow)",
  "entry.field.ts": "Time",
  "entry.field.amount": "Amount",
  "entry.field.account": "Account",
  "entry.field.category": "Category",
  "entry.field.fromAccount": "From",
  "entry.field.toAccount": "To",
  "entry.swapAccounts": "Swap",
  "entry.field.direction": "Direction",
  "entry.field.selfAccount": "Mine",
  "entry.field.note": "Note",
  "txDetail.title": "Transaction details",
  "txDetail.type": "Type",
  "txDetail.rate": "Rate",
  "txDetail.converted": "In {{base}}",
  "txDetail.toAmount": "Received",
  "txDetail.impliedRate": "Implied rate",
  "txDetail.counterparty": "Party",
  "txDetail.balanceSuffix": " (balance {{balance}})",
  "txDetail.settlementEditBlock": "Collect/repay (settlement) transactions can only be edited on desktop; not yet supported on mobile.",
  "txDetail.settlementCopyBlock": "Collect/repay (settlement) transactions can only be duplicated on desktop; not yet supported on mobile.",
  "txDetail.deleteConfirm": "Delete this transaction? This action cannot be undone.",
  "txDetail.deleteFailed": "Delete failed, please try again",
  "txDetail.convertOpening": "Convert to opening balance",
  "txDetail.convertOpeningConfirm": 'Convert this balance adjustment into the opening balance of "{{account}}" ({{balance}})?\n\nThis transaction will be removed and excluded from income/expense stats; the account balance and later transactions stay unchanged.',
  "txDetail.convertOpeningDone": "Converted to opening balance",
  "txDetail.convertOpeningFailed": "Conversion failed, please try again",
  // KR4/task5: transactionListModal — reused desktop-aligned keys + plugin-specific txList.*
  "common.all": "All",
  "common.clear": "Clear",
  "common.done": "Done",
  "txList.sort.timeDesc": "Time new\u2192old",
  "txList.sort.timeAsc": "Time old\u2192new",
  "txList.sort.amountDesc": "Amount high\u2192low",
  "txList.sort.amountAsc": "Amount low\u2192high",
  "txList.empty": "No transactions yet.",
  "txList.loadFailed": 'Failed to load data. Please initialize the ledger on desktop, or check "Data subdirectory" in plugin settings.',
  "txList.errorDetail": "Error details: {{msg}}",
  "txList.rangeTime": "Time range",
  "txList.lastMonths": "Last {{n}}mo",
  "txList.allTime": "All",
  "txList.rangeType": "Type",
  "txList.rangeAccountNote": "Account/Note",
  "txList.allAccounts": "All accounts",
  "txList.accountFilterTitle": "Filter accounts",
  "txList.selectedAccountsCount": "{{n}} accounts selected",
  "txList.searchAccountPlaceholder": "Search accounts",
  "txList.searchPlaceholder": "Search note...",
  "txList.ariaClearKeyword": "Clear note search",
  "txList.ariaClearAllFilters": "Clear all filters",
  "txList.recurringDefault": "Recurring rule",
  "txList.recurringPrefix": "\u{1F4CB} Recurring: ",
  "txList.countSuffix": " \xB7 {{n}} txns",
  "txList.categoryDrillPrefix": "\u{1F3F7}\uFE0F Category: ",
  "txList.uncategorized": "(Uncategorized)",
  "txList.sortLabel": "Sort",
  "txList.select": "Select",
  "txList.selectAll": "Select all",
  "txList.selectedN": "{{n}} selected",
  "txList.batchModify": "Edit",
  "txList.batchModifyOnlySameType": "Batch edit requires same-type entries",
  "txList.selectFirst": "Select entries first",
  "txList.batchDelete": "Delete",
  "txList.batchDeleteConfirm": "Delete {{n}} selected transactions? This cannot be undone. Continue?",
  "txList.batchDeleteConfirmPartner": "Will delete {{selected}} selected transactions plus {{partner}} linked settlement partner(s), {{total}} total. This cannot be undone. Continue?",
  "tiedConflict.notice": "{{count}} transaction(s) have sync conflicts (same timestamp; result depends on sync order). Tap a row marked \u26A0\uFE0F and save to resolve.",
  "tiedConflict.badgeTip": "Sync conflict: this record was updated on another device at the same timestamp, so the shown result depends on sync order. Edit and save to resolve.",
  "txList.concurrencyConflict": "Selected entries were updated on another device; refreshed. Please re-select and retry.",
  "txList.deletedN": "Deleted {{n}} entries",
  "txList.batchDeleteFailed": "Batch delete failed: {{msg}}",
  "txList.emptyRecurring": "No entries generated by this rule yet",
  "txList.emptyFiltered": "No matching transactions.",
  "txList.loadMore": "Load more\u2026",
  "txList.monthIncome": "In",
  "txList.monthExpense": "Ex",
  "txList.monthNet": "Net",
  "txList.monthIn": "In",
  "txList.monthOut": "Out",
  "txList.monthBalanceTitle": "{{account}} month-end balance",
  "txList.balancePrefix": "Bal {{amount}}",
  "txList.expandAll": "Expand",
  "txList.collapseAll": "Collapse",
  "txList.loanDir.lend": "Lend",
  "txList.loanDir.borrow": "Borrow",
  "txList.loanDir.collect": "Collect",
  "txList.loanDir.repay": "Repay",
  // KR4/task6: entryModal — reused desktop-aligned entry.* + plugin-specific
  "common.save": "Save",
  "common.mergedTag": "(merged)",
  "account.selectPlaceholder": "Select",
  "entry.amount": "Amount",
  "entry.again": "Save & new",
  "entry.saved": "Saved",
  "entry.fromNote": "\u2190 from note",
  "entry.paste": "Paste",
  "entry.pasteFailed": "\u26A0 Failed to read clipboard",
  "entry.pasteInvalid": "\u26A0 Clipboard has no valid amount",
  "entry.rateLabel": "Rate",
  "entry.ratePlaceholder": "1 {{from}} = ? {{to}}",
  "entry.rateHint": "Blank: 1 {{from}} = 1 {{to}}",
  "entry.toAmountLabel": "To amount",
  "entry.toAmountPlaceholder": "Received amount in {{cur}}",
  "entry.impliedRateHint": "1 {{from}} = {{rate}} {{to}}",
  "entry.loanCurrencyMismatch": "Loans don't support cross-currency (mine {{ac}} / theirs {{pc}}). Create a same-currency account for them or use Transfer.",
  "entry.repeating": "\u2713 Repeats",
  "entry.notRepeating": "One-time",
  "entry.startDate": "Start date",
  "entry.time": "Time",
  "entry.ruleName": "Rule name",
  "entry.recurringCardTitle": "Recurring Rule",
  "entry.recurringDone": "Apply",
  "entry.recurringDelete": "Delete",
  "entry.repeatSummary.monthly": "Monthly on day {{day}}",
  "entry.repeatSummary.weekly": "Weekly on {{day}}",
  "entry.repeatSummary.yearly": "Yearly on {{month}}/{{day}}",
  "entry.repeatSince": "from {{date}}",
  "entry.repeatUntil": "until {{date}}",
  "entry.repeatRange": "{{start}} \u2192 {{end}}",
  "entry.ruleNamePlaceholder": "e.g. Monthly rent",
  "entry.period": "Period",
  "entry.periodValue.monthly": "Monthly",
  "entry.periodValue.weekly": "Weekly",
  "entry.periodValue.yearly": "Yearly",
  "entry.dateLabel": "Date",
  "entry.monthSuffix": "{{n}}",
  "entry.endDateLabel": "End date",
  "entry.weekday.sun": "Sun",
  "entry.weekday.mon": "Mon",
  "entry.weekday.tue": "Tue",
  "entry.weekday.wed": "Wed",
  "entry.weekday.thu": "Thu",
  "entry.weekday.fri": "Fri",
  "entry.weekday.sat": "Sat",
  "entry.add": "Add",
  "entry.newPerson": "New party",
  "entry.personNamePlaceholder": "Name",
  "entry.notePlaceholder": "Paste text to auto-extract amount",
  "entry.receivable": "receivable",
  "entry.payable": "payable",
  "entry.nonePerson": "no entries",
  "entry.settle": "Settle",
  "entry.overdraftToast": '"{{account}}" will go negative after save: {{amount}}',
  "entry.settleHint": "Check to settle in full; difference auto-written-off",
  "entry.settleExact": "settles exactly",
  "entry.settleWriteoff": "difference {{amount}} to {{category}}\xB7{{flow}}",
  "entry.err.account": "Please pick an account",
  "entry.err.category": "Please pick a category",
  "entry.err.fromAccount": "Please pick a from-account",
  "entry.err.toAccount": "Please pick a to-account",
  "entry.err.selfAccount": "Please pick your account",
  "entry.err.ruleName": "Please fill in the rule name",
  "entry.err.crossTransferAmount": "Cross-currency transfer needs the received amount in the to-account currency",
  "entry.err.sameAccount": "From and to accounts must differ",
  "entry.err.personOrCreate": "Select or create a counterparty",
  "entry.err.noOutstanding": "This counterparty has no outstanding balance",
  "entry.err.shouldCollect": 'Counterparty is receivable (they owe you) \u2014 switch to "Collect"',
  "entry.err.shouldRepay": 'Counterparty is payable (you owe them) \u2014 switch to "Repay"',
  "entry.saveFailed": "Save failed: {{msg}}",
  "entry.ruleSaveFailed": "Recurring rule save failed: {{msg}}",
  "entry.ruleSavedGenerated": "Rule saved; generated {{n}} due transactions",
  "entry.ruleSavedNoDue": "Rule saved (no due transactions yet)",
  "entry.switchLedger": "Switch ledger",
  "entry.switchLedgerEmpty": "No ledgers found; create one on desktop",
  "entry.switchLedgerNoneCurrent": "No ledger selected; pick one",
  "entry.switchLedgerCurrent": "Current",
  // KR5/task1: accountActionModal + accountGrouping
  "account.hiddenGroup": "Hidden accounts",
  "account.action.entry": "New entry",
  "account.action.entryHint": "Open the entry page with this account preselected",
  "account.action.viewTx": "View transactions",
  "account.action.viewTxHint": "View this account's transactions",
  "account.action.viewProps": "View properties",
  "account.action.viewPropsHint": "View & edit account properties",
  "account.action.enable": "Enable account",
  "account.action.hide": "Hide account",
  "account.action.enableHint": "Restore this account to the active group",
  "account.action.hideHint": "Move this account to the hidden group",
  "account.action.hideConfirm": 'Hide account "{{name}}"? You can restore it from the hidden group at any time.',
  "account.action.merge": "Merge account",
  "account.action.mergeHint": "Merge this account's full history into another; the source account will be deleted",
  "account.action.notFound": "Account not found; refreshed",
  "account.action.enabledNotif": 'Enabled account "{{name}}"',
  "account.action.hiddenNotif": 'Hid account "{{name}}"; restore it from the hidden group',
  "account.action.updateFailed": "Update account failed: {{msg}}",
  // KR5/task2: accountCreateModal
  "account.create.title": "New account",
  "account.field.name": "Name",
  "account.field.type": "Type",
  "account.field.openingBalance": "Opening balance",
  "account.field.currency": "Currency",
  "account.field.note": "Note",
  "account.field.tag": "Tag",
  "account.tagPlaceholder": "optional",
  "account.field.creditLimit": "Credit limit",
  "account.field.billingDay": "Billing day",
  "account.field.repaymentDay": "Repayment day",
  "account.err.billingDayRange": "Billing day must be 1-31",
  "account.err.repaymentDayRange": "Repayment day must be 1-31",
  "account.field.parentAccount": "Parent account",
  "account.field.expectedRate": "Expected APR (%)",
  "account.field.maturityDate": "Maturity date",
  "account.field.riskLevel": "Risk level",
  "account.riskLevelNone": "None",
  "account.field.liquidityLevel": "Liquidity level",
  "account.liquidityLevelNone": "None",
  "account.field.excludeFromStats": "Off-stats",
  "account.excludeFromStatsOn": "On: excluded from asset totals and reports",
  "account.excludeFromStatsOff": "Off: included in stats",
  "account.parentNoneOption": "None",
  "account.expectedRatePlaceholder": "e.g. 2.5 = 2.5%",
  "account.rateHint": "Asset = yield, liability = rate",
  "account.err.rateRange": "Expected APR must be between 0 and 100",
  "account.err.nameExists": "This account name already exists. Use merge to combine instead.",
  "account.createdNotif": 'Created account "{{name}}"',
  "account.createFailed": "Create account failed: {{msg}}",
  // KR5/task3: accountPropertiesModal
  "account.properties.title": "Account properties \xB7 {{name}}",
  "account.properties.timestamps": "Created: {{created}} \xB7 Modified: {{modified}}",
  "account.properties.savedNotif": "Account properties saved",
  "account.tagShowMore": "Show +{{n}}",
  "account.tagCollapse": "Collapse",
  "account.field.currencyLocked": "Currency (locked after creation)",
  "account.field.currencyLockedHint": "Currency can't change after creation; to fix, delete the account when it has no transactions and recreate it",
  // KR5/task4: accountMergeModal
  "account.merge.title": "Merge account",
  "account.merge.intro": 'All history of "{{name}}" will be merged into the target account; the source account will be deleted (irreversible)',
  "account.merge.currencyHint": "Only same-currency ({{cur}}) accounts are listed; for other currencies, transfer out then delete",
  "account.merge.targetPlaceholder": "Select target account\u2026",
  "account.merge.targetHidden": "{{name}} (hidden)",
  "account.merge.confirmBtn": "Confirm merge",
  "account.merge.errNoTarget": "Please select a target account",
  "account.merge.confirmMsg": 'All history of "{{source}}" will be merged into "{{target}}"; the source account "{{source}}" will be deleted. Irreversible (auto-backed up).',
  "account.merge.resultRewritten": "Rewrote {{n}} transactions",
  "account.merge.resultDeleted": "Deleted {{n}} transfers (same account both sides)",
  "account.merge.resultMerged": '"{{source}}" merged into "{{target}}"',
  "account.merge.resultSep": ", ",
  "account.merge.failed": "Merge failed: {{msg}}",
  // KR5/task5: adjustBalanceModal
  "adjust.title": 'Adjust balance for "{{name}}"',
  "adjust.detail": 'On submit, a difference transaction (income or expense) will be created based on "target \u2212 current balance"; you can change the category below.',
  "adjust.ariaLabel": "View adjust balance help",
  "adjust.currentBalance": "Current balance: {{balance}}",
  "adjust.targetLabel": "Target balance",
  "adjust.notePlaceholder": "optional",
  "adjust.submitBtn": "Confirm adjustment",
  "adjust.deltaZero": "Difference is 0, no adjustment needed",
  "adjust.deltaIncome": "Will record income +{{amt}} {{cur}}",
  "adjust.deltaExpense": "Will record expense {{amt}} {{cur}}",
  "adjust.errEmptyTarget": "Please enter a target balance",
  "adjust.errInvalidTarget": "Please enter a valid balance",
  "adjust.writeFailed": "Write failed: {{msg}}",
  "adjust.mergedNoteTag": "total",
  "adjust.investLossCategory": "Investment Loss",
  // KR5/task6: balanceModal
  "balance.emptyNoAccounts": 'No accounts yet \u2014 tap "\uFF0B" at the top right to create one',
  "balance.createAccountBtn": "+ New account",
  "balance.netWorth": "Net worth",
  "balance.netWorthWithCur": "Net worth ({{cur}})",
  "balance.fixedAssets": "Fixed assets {{amount}}",
  "balance.liquidNetWorth": "Liquid net {{amount}}",
  "balance.totalAssets": "Total assets",
  "balance.totalLiabilities": "Total liabilities",
  "balance.creditPayable": "Credit due {{amount}}",
  "balance.receivablesPayables": "Receivable {{rec}} / Payable {{pay}}",
  "balance.hiddenSummary": "Hidden accounts (still counted in net worth)",
  "balance.kindAsset": "Assets",
  "balance.kindLiability": "Liabilities",
  "balance.kindDynamic": "Dynamic",
  "balance.accountOptionsHint": "View account options",
  "balance.adjustHint": "Tap to adjust balance",
  "balance.offStatsBadge": "Off-stats",
  "balance.searchPlaceholder": "Search account",
  "balance.ariaClearSearch": "Clear search",
  "balance.noMatch": "No matching accounts",
  // Expand/collapse all (same wording as txList.*, same semantics as desktop accounts.*)
  "balance.expandAll": "Expand",
  "balance.collapseAll": "Collapse",
  "balance.allTypes": "All types",
  "balance.typeFilterLabel": "Account type",
  "balance.typeLabel": "Type",
  // Ungrouped mode (default): "total" tag on parent aggregate row + own-balance note inside amount pill
  "balance.mergedDisplayName": "{{name}} (merged)",
  // Short visible label for grouping (aria keeps the full modeLabel)
  "accountGrouping.modeLabelShort": "Group",
  // Account grouping modes (key names mirror desktop accountGrouping.*; type-group is the default)
  "accountGrouping.modeLabel": "Group by",
  "accountGrouping.none": "All accounts",
  "accountGrouping.mode.none": "No grouping",
  "accountGrouping.mode.typeGroup": "Type group",
  "accountGrouping.mode.type": "Type",
  "accountGrouping.mode.currency": "Currency",
  "accountGrouping.mode.tag": "Tag",
  "accountGrouping.mode.risk": "Risk level",
  "accountGrouping.mode.liquidity": "Liquidity level",
  "accountGrouping.untagged": "Untagged",
  "accountGrouping.unrated": "Unrated",
  // KR6/task1: helpDisclosure + createLedgerForm
  "help.ariaLabel": "View explanation",
  "ledger.create.title": "New ledger",
  "ledger.create.namePlaceholder": "Ledger name (e.g. myledger)",
  "ledger.create.aliasPlaceholder": "Alias (e.g. Personal ledger, optional)",
  "ledger.create.submitBtn": "Create",
  // KR6/task2: reportModal — reused txList.loadFailed; plugin-specific report.*
  "report.range.thisMonth": "This month",
  "report.range.last1m": "Last 1mo",
  "report.range.last3m": "Last 3mo",
  "report.range.thisYear": "This year",
  "report.range.last6y": "Last 6yr",
  "report.range.all": "All",
  "report.emptyNoTx": "No transactions yet; nothing to report.",
  "report.rangeLabel": "Time range",
  "report.view.trend": "Trends",
  "report.view.category": "Categories",
  "report.expectedYield.note": "Estimate \xB7 annualized on current balance; does not affect net worth or income/expense",
  "report.expectedYield.totalIncome": "Expected annual income",
  "report.expectedYield.totalCost": "Expected annual cost",
  "report.expectedYield.netExpected": "Net expected",
  "report.expectedYield.income": "Income rate",
  "report.expectedYield.cost": "Cost rate",
  "report.expectedYield.net": "Net rate",
  "report.expectedYield.rateDist": "Rate distribution (amount \xB7 share)",
  "report.expectedYield.riskDist": "Risk level distribution (amount \xB7 share)",
  "report.expectedYield.liquidityDist": "Liquidity level distribution (amount \xB7 share)",
  "report.expectedYield.distTabRate": "Rate range",
  "report.expectedYield.distTabRisk": "Risk level",
  "report.expectedYield.distTabLiquidity": "Liquidity level",
  "report.expectedYield.dueSoon": "Due soon",
  "report.expectedYield.overdue": "Overdue",
  "report.expectedYield.riskLevel": "Risk level",
  "report.expectedYield.liquidityLevel": "Liquidity level",
  "report.expectedYield.empty": "No estimates yet \u2014 set an expected APR or maturity date in account properties",
  "report.expectedYield.colAccount": "Account / product",
  "report.expectedYield.colPrincipal": "Principal",
  "report.expectedYield.colRate": "APR",
  "report.expectedYield.colAmount": "Expected yield",
  "report.expectedYield.total": "Total",
  "report.expectedYield.helpDetail": "All amounts are in base currency {{cur}}: converted at each transaction's rate snapshot, shown as integers without currency symbols; foreign-currency accounts show the original amount in parentheses.",
  "report.incomeCategory": "Income by category",
  "report.expenseCategory": "Expense by category",
  "report.stat.income": "Income",
  "report.stat.expense": "Expense",
  "report.stat.surplus": "Surplus",
  "report.noData": "No data",
  "report.collapse": "Collapse \u25B4",
  "report.expandOthers": "Show {{n}} more \u25BE",
  "report.barClickHint": "Click to view transactions",
  "report.trend.byYear": "Income & expense trend (by year)",
  "report.trend.byMonth": "Income & expense trend (by month)",
  "report.trend.clickHint": "Click a bar for details \xB7 tap a card to open transactions",
  "report.trend.cardDrillHint": "Open transactions for this period",
  "report.netWorth.byYear": "Net worth trend (by year)",
  "report.netWorth.byMonth": "Net worth trend (by month)",
  "report.netWorth.clickHint": "Tap a point for net worth details",
  "report.netWorth.totalAssets": "Total assets",
  "report.netWorth.totalLiabilities": "Total liabilities",
  "report.netWorth.netWorth": "Net worth",
  // KR6/task3: batchModifyModal — reused tx.type.*/entry.field.*/entry.direction.*/common.cancel/
  // account.selectPlaceholder/entry.err.sameAccount/txList.concurrencyConflict/entry.amount; plugin-specific batch.*
  "batch.keepHint": "Leave blank to keep",
  "batch.title": "Batch edit ({{n}} items)",
  "batch.hint": "Fill only the fields you want to change; blanks keep each item's original value.",
  "batch.typeChangedWarn": "Type changed \u2014 required fields for the new type must be filled.",
  "batch.submitBtn": "Batch edit {{n}} items",
  "batch.field.personAccount": "Counterparty (person acct)",
  "batch.err.amount": "Amount must be a number greater than 0",
  "batch.err.tsFormat": "Invalid time format",
  "batch.err.empty": "Please change at least one field",
  "batch.err.tcAccount": "After changing type, pick an account",
  "batch.err.tcCategory": "After changing type, pick a category",
  "batch.err.tcFromAccount": "After changing type, pick a from-account",
  "batch.err.tcToAccount": "After changing type, pick a to-account",
  "batch.err.tcSelfAccount": "After changing type, pick your account",
  "batch.err.tcPerson": "After changing type, pick a counterparty",
  "batch.err.tcDirection": "After changing type, pick a loan direction",
  "batch.updatedN": "Updated {{n}} items",
  "batch.failed": "Batch edit failed: {{msg}}",
  // KR6/task4: onboardingModal — first-run ledger onboarding
  "onboarding.welcome": "Welcome",
  "onboarding.emptyDesc": "No ledger here yet. Open the sample ledger to explore, or create your own.",
  "onboarding.createSample": "Create sample ledger (with demo data)",
  "onboarding.createSampleFailed": "Failed to create sample ledger: {{msg}}",
  "onboarding.or": "\u2014 or \u2014",
  "onboarding.createNew": "Create new ledger",
  "onboarding.selectLedger": "Choose a ledger",
  "onboarding.createdNotif": 'Created ledger "{{name}}"',
  "onboarding.createFailed": "Create failed: {{msg}}",
  "onboarding.back": "Back",
  "onboarding.createSubmit": "Create",
  // KR6/task5: main.ts — command/ribbon name + migrate/self-heal notices
  "cmd.open": "Honey Ledger",
  "notice.migratedN": "Auto-migrated {{n}} ledger(s) into .honey-ledger",
  "notice.migratedDesktopHint": "For desktop sync, set the ledger location to the .honey-ledger folder in your vault",
  "notice.migrateFailed": "{{n}} ledger(s) failed to migrate (target exists or in use); restart Obsidian and retry: {{list}}",
  "notice.selfHealed": 'Current ledger unavailable; switched to "{{alias}}"',
  // KR7/task1: settings — General/About/Ledger panels + handlers + RenameAliasModal
  "settings.startup.on": "Enabled: auto-opens Honey Ledger next time you launch Obsidian",
  "settings.startup.off": "Disabled: takes effect next time you open Obsidian",
  "settings.startup.toggleLabel": " Auto-enter on Obsidian launch",
  "settings.startup.rerunOnboarding": "\u21BB Rerun onboarding",
  "settings.about.app": "App",
  "settings.about.appName": "Honey Ledger \xB7 Obsidian Plugin",
  "settings.about.version": "Version",
  "settings.about.feedback": "Feedback",
  "settings.about.diaglog": "Diagnostic logs",
  "settings.about.diaglogDesc": "Records runtime errors and operations (redacted: no amounts, account names, or notes)",
  "settings.about.diaglogBtn": "View diagnostic logs",
  "settings.refreshBtn": "Refresh",
  "settings.ledger.title": "Ledgers",
  "settings.ledger.createBtn": "New ledger",
  "settings.ledger.empty": "No ledgers yet",
  "settings.ledger.switchedNotice": 'Switched to "{{alias}}"; please close and reopen the accounting view',
  "settings.ledger.switchFailed": "Switch ledger failed: {{msg}}",
  "settings.ledger.renameBtn": "Rename",
  "settings.ledger.deleteBtn": "Delete",
  "settings.ledger.loadFailed": "Failed to load ledger list: {{msg}}",
  "settings.ledger.createdSwitchedNotice": 'Created and switched to "{{alias}}"; please close and reopen the accounting view',
  "settings.ledger.refreshedNotice": "Ledger list refreshed",
  "settings.ledger.createFailed": "Create ledger failed: {{msg}}",
  "settings.ledger.aliasUpdated": "Alias updated: {{alias}}",
  "settings.ledger.renameFailed": "Rename failed: {{msg}}",
  "settings.ledger.deleteConfirm1": 'Delete ledger "{{alias}}"? The entire folder (incl. backups) will be permanently removed.',
  "settings.ledger.deleteConfirm2": 'Final confirmation: permanently delete "{{alias}}"? This cannot be undone.',
  "settings.ledger.deletedNotice": "Deleted ledger: {{alias}}",
  "settings.ledger.deleteFailed": "Delete failed: {{msg}}",
  "settings.ledger.renameAliasTitle": "Rename ledger alias",
  "settings.password.setBtn": "Set password",
  "settings.password.changeBtn": "Change password",
  "settings.password.removeBtn": "Remove password",
  "settings.password.setTitle": "Set ledger password",
  "settings.password.changeTitle": "Change ledger password",
  "settings.password.removeTitle": "Remove ledger password",
  "settings.password.setHint": "Set an access password for this ledger. Entering it will require the password from now on.",
  "settings.password.changeHint": 'Change the access password of "{{name}}". Leave the new password blank to remove it.',
  "settings.password.removeHint": 'Enter the current password of "{{name}}" to remove the password lock.',
  "settings.password.oldPlaceholder": "Current password",
  "settings.password.newPlaceholder": "New password",
  "settings.password.confirmPlaceholder": "Re-enter new password",
  "settings.password.placeholder": "Ledger password",
  "settings.password.empty": "Password cannot be empty",
  "settings.password.mismatch": "Entries do not match",
  "settings.password.saving": "Saving\u2026",
  "settings.password.verifying": "Verifying\u2026",
  "settings.password.unlockTitle": 'Unlock ledger "{{name}}"',
  "settings.password.unlockHint": "Enter this ledger's access password.",
  "settings.password.unlock": "Unlock",
  "settings.password.wrong": "Wrong password",
  "settings.password.wrongOld": "Current password is wrong",
  "settings.password.toastSet": "Ledger password set",
  "settings.password.toastChanged": "Ledger password changed",
  "settings.password.toastRemoved": "Ledger password removed",
  "settings.password.toastFailed": "Operation failed: {{msg}}",
  "settings.onboarding.resetConfirm": "Rerun the ledger onboarding? This clears the onboarding-complete flag; onboarding shows again next launch.",
  "settings.onboarding.resetDone": "Onboarding flag cleared; onboarding will show again next launch",
  "settings.onboarding.resetFailed": "Action failed: {{msg}}",
  // KR7/task2: settings — Backup card + handlers + BackupModal
  "settings.backup.title": "Backups",
  "settings.backup.helpDetail": 'Backups are stored in the ledger directory under backups/<label>-<timestamp>. A pre-restore safety backup is auto-created before restoring. "Auto-backup" creates one on opening the accounting view if more than the chosen interval has passed since the last backup (labeled auto; only the latest few are kept, oldest pruned; setting shared by both ends, stored in ledger.json). Note: iOS does not trigger this in the background \u2014 it only runs when Obsidian is open.',
  "settings.backup.createBtn": "\u2913 Back up now",
  "settings.backup.listBtn": "\u21A9 View backups",
  "settings.backup.createdNotice": "Backup created: {{path}}",
  "settings.backup.createFailed": "Backup failed: {{msg}}",
  "settings.backup.autoEnable": "Auto-backup on open",
  "settings.backup.autoInterval": "Interval",
  "settings.backup.autoKeep": "Keep",
  "settings.backup.intervalDays": "{{count}} days",
  "settings.backup.keepCount": "Latest {{count}}",
  "settings.backup.loadFailed": "Failed to load auto-backup settings: {{msg}}",
  "settings.backup.configSaved": "Auto-backup settings saved",
  "settings.backup.configSaveFailed": "Failed to save auto-backup settings: {{msg}}",
  "settings.backup.modalTitle": "Restore a backup",
  "settings.backup.empty": "No backups",
  "settings.backup.restoreBtn": "Restore",
  "settings.backup.loadListFailed": "Failed to load backup list: {{msg}}",
  "settings.backup.restoreConfirm1": 'Restore backup "{{name}}"?\n\nThis will replace current data. Continue?',
  "settings.backup.restoreConfirm2": 'Final confirmation: restore "{{name}}"?\n\nThis cannot be undone (a pre-restore safety backup is auto-created first).',
  "settings.backup.restoredNotice": "Restored backup: {{name}}. Please close and reopen the accounting view.",
  "settings.backup.restoreFailed": "Restore failed: {{msg}}",
  "settings.backup.deleteConfirm": 'Delete backup "{{name}}"?',
  "settings.backup.deletedNotice": "Deleted backup: {{name}}",
  "settings.backup.deleteFailed": "Delete failed: {{msg}}",
  // KR7/task2: settings — Currency picker/panel/editor
  "settings.currency.searchPlaceholder": "Search currency or name",
  "settings.currency.searchResults": "Search results ({{n}})",
  "settings.currency.noMatch": "No matching currency",
  "currency.group.common": "Common",
  "currency.group.all": "All ({{count}})",
  "settings.currency.title": "Currency & rates",
  "settings.currency.helpDetail": "The base currency drives net-worth and report conversion (default CNY). The rate table and base currency live in the ledger directory (rates.json / ledger.json) and sync via iCloud with the desktop.",
  "settings.currency.loadFailed": "Failed to load currency settings: {{msg}}",
  "settings.currency.baseLabel": "Base currency",
  "settings.currency.baseSetRefreshing": "Base currency set to {{cur}}; refreshing rates in the background\u2026",
  "settings.currency.baseRefreshed": "Rates refreshed against new base {{cur}}",
  "settings.currency.setFailed": "Setting failed: {{msg}}",
  "settings.currency.ratesTableTitle": "Currency & rate table (\u2192 {{base}})",
  "settings.currency.saveRates": "Save rate table",
  "settings.currency.saved": "Saved",
  "settings.currency.noRates": "No currencies",
  "settings.currency.addBtn": "\uFF0B Add currency",
  "settings.currency.searchToAddPlaceholder": "Search currency to add",
  "settings.currency.inUse": "In use",
  "settings.currency.pendingRate": "Add rate",
  "settings.currency.errEmptyRows": "{{n}} row(s) have no currency; fill or delete them",
  "settings.currency.errInvalid": "Invalid currency (not an ISO 4217 code): {{list}}",
  "settings.currency.errBaseRow": "Base currency {{base}} needs no rate-table row; delete it",
  "settings.currency.errMissingRate": "These currencies lack a valid rate: {{list}}",
  "settings.currency.errDuplicates": "Duplicate currencies: {{list}}",
  "settings.currency.savedNotice": "Rate table saved",
  "settings.currency.autoRefreshLabel": "Auto-refresh rates",
  "settings.currency.freqEvery": "every",
  "settings.currency.freqUnit": "days",
  "settings.currency.historyBtn": "History",
  "settings.currency.historyTitle": "Rate change history",
  "settings.currency.historyEmpty": "No changes recorded yet",
  "settings.currency.srcManual": "Manual",
  "settings.currency.srcOnline": "Online",
  "settings.currency.srcRebase": "Base switch",
  "settings.currency.refreshBtn": "Refresh rates",
  "settings.currency.refreshing": "Refreshing\u2026",
  "settings.currency.rateDateAndRefreshed": "Rate date {{date}} \xB7 refreshed at {{time}}",
  "settings.currency.parseFailed": "Failed to parse response; existing rate table kept",
  "settings.currency.noCaredCurrency": "No relevant currencies in response; existing rate table kept",
  "settings.currency.refreshedN": "Refreshed {{n}} currency rates",
  "settings.currency.refreshFailed": "Refresh failed: {{msg}}",
  // KR7/task3: settings — recurring list/item/type/period (typeLabel reuses tx.type.*; refresh button reuses settings.refreshBtn)
  "settings.recurring.title": "Recurring rules",
  "settings.recurring.createBtn": "+ New rule",
  "settings.recurring.empty": "No recurring rules",
  "settings.recurring.active": "Active ({{n}})",
  "settings.recurring.inactiveSummary": "Paused ({{n}})",
  "settings.recurring.loadFailed": "Failed to load: {{msg}}",
  "settings.recurring.refreshedNotice": "Recurring rules refreshed",
  "settings.recurring.paused": "Paused",
  "settings.recurring.enabledNotice": "Enabled",
  "settings.recurring.nextPeriodLabel": "Next: ",
  "settings.recurring.endedLabel": "Ended ",
  "settings.recurring.viewTxAria": "View transactions generated by this rule",
  "settings.recurring.toggleFailed": "Action failed: {{msg}}",
  "settings.recurring.deleteConfirm": 'Delete recurring rule "{{name}}"? Already-generated transactions are kept.',
  "settings.recurring.deletedNotice": "Deleted",
  "settings.recurring.deleteFailed": "Delete failed: {{msg}}",
  "settings.recurring.monthlyDay": "Monthly on day {{day}}",
  "settings.recurring.weeklyDay": "Weekly on {{day}}",
  "settings.recurring.yearlyDay": "Yearly, month {{month}} day {{day}}",
  "settings.recurring.weekday.sun": "Sun",
  "settings.recurring.weekday.mon": "Mon",
  "settings.recurring.weekday.tue": "Tue",
  "settings.recurring.weekday.wed": "Wed",
  "settings.recurring.weekday.thu": "Thu",
  "settings.recurring.weekday.fri": "Fri",
  "settings.recurring.weekday.sat": "Sat",
  // KR7/task4: settings — category management (list/block/item/hidden/handler + 4 modals)
  "settings.category.expenseTitle": "Expense categories",
  "settings.category.expensePlaceholder": "e.g. Dining",
  "settings.category.expenseAdd": "+ New expense",
  "settings.category.incomeTitle": "Income categories",
  "settings.category.incomePlaceholder": "e.g. Salary",
  "settings.category.incomeAdd": "+ New income",
  "settings.category.loadFailed": "Failed to load: {{msg}}",
  "settings.category.emptyTitle": "No {{title}} yet",
  "settings.category.hiddenLabel": "Hidden",
  "settings.category.hiddenNote": "Hidden from the entry dropdown; historical transaction references are kept",
  "settings.category.addedNotice": 'Added category "{{name}}"',
  "settings.category.addFailed": "Add failed: {{msg}}",
  "settings.category.refreshedNotice": "{{title}} refreshed",
  "settings.category.renameAria": "Rename",
  "settings.category.renamedNotice": "Renamed; rewrote {{n}} historical txn(s)",
  "settings.category.renamedShort": "Renamed",
  "settings.category.renameFailed": "Rename failed: {{msg}}",
  "settings.category.mergeAria": "Merge into another category",
  "settings.category.mergeNoTargets": "No other same-type (expense/income) category to merge into",
  "settings.category.mergedNotice": "Merged; rewrote {{n}} historical txn(s)",
  "settings.category.mergedShort": "Merged",
  "settings.category.mergeFailed": "Merge failed: {{msg}}",
  "settings.category.deleteAria": "Delete category",
  "settings.category.deleteFailed": "Delete failed: {{msg}}",
  "settings.category.restoreBtn": "Restore",
  "settings.category.restoredNotice": 'Restored "{{name}}"',
  "settings.category.restoreFailed": "Restore failed: {{msg}}",
  "settings.category.purgeAria": "Permanently delete category",
  "settings.category.deleteConfirmUsed": 'Category "{{name}}" is used by {{n}} transaction(s); it will be hidden (historical transactions unaffected). Continue?',
  "settings.category.hiddenNotice": 'Hid "{{name}}"',
  "settings.category.purgeConfirm": 'Permanently delete category "{{name}}"?',
  "settings.category.deletedNotice": 'Deleted "{{name}}"',
  "settings.category.createTitle": "New {{title}}",
  "settings.category.iconTitle": "Pick icon \xB7 {{name}}",
  "settings.category.iconPlaceholder": "Paste or type an emoji",
  "settings.category.iconAria": "Edit icon",
  "settings.category.iconPickHint": "Tap the icon to customize; otherwise matched by name",
  "settings.category.iconSaveFailed": "Failed to save icon: {{msg}}",
  "settings.category.renameTitle": "Rename category",
  "settings.category.mergeTitle": "Merge category",
  "settings.category.mergeIntro": 'All history of "{{name}}" will be rewritten into the target category; the source category will be deleted (irreversible)',
  "settings.category.mergeTargetPlaceholder": "Select target\u2026",
  "settings.category.mergeTargetHidden": "{{name}} (hidden)",
  "settings.category.mergeSubmitBtn": "Confirm merge",
  "settings.category.mergeErrNoTarget": "Please select a target category",
  "settings.category.mergeConfirmUsed": 'Rewrite {{n}} historical txn(s) to "{{target}}"; source category "{{from}}" will be deleted. Irreversible (auto-backed up).',
  "settings.category.mergeConfirmEmpty": 'Delete source category "{{from}}" (no historical transactions to rewrite). Irreversible.',
  // Account tag management ("Categories" tab, aligned with desktop accountTags.*)
  "settings.accountTag.title": "Account tags",
  "settings.accountTag.add": "+ New tag",
  "settings.accountTag.placeholder": "e.g. Renovation",
  "settings.accountTag.hiddenNote": "Not suggested for tagging; account references and tag grouping are unaffected",
  "settings.accountTag.usage": "{{n}} accounts",
  "settings.accountTag.addedNotice": 'Added tag "{{name}}"',
  "settings.accountTag.renamedNotice": "Renamed, updated {{n}} accounts",
  "settings.accountTag.mergedNotice": "Merged, moved {{n}} accounts",
  "settings.accountTag.renameTitle": "Rename tag",
  "settings.accountTag.mergeTitle": "Merge tag",
  "settings.accountTag.mergeIntro": 'Move all accounts tagged "{{name}}" to the target tag; the source tag will be deleted (irreversible)',
  "settings.accountTag.mergeErrNoTarget": "Please select a target tag",
  "settings.accountTag.mergeConfirmUsed": 'Move {{n}} account(s) from "{{from}}" to "{{target}}"; tag "{{from}}" will be deleted. Irreversible.',
  "settings.accountTag.mergeConfirmEmpty": 'Delete tag "{{from}}" (not used by any account). Irreversible.',
  "settings.accountTag.mergeAria": "Merge into another tag",
  "settings.accountTag.mergeNoTargets": "No other tags to merge into",
  "settings.accountTag.deleteAria": "Delete tag",
  "settings.accountTag.purgeAria": "Permanently delete tag",
  "settings.accountTag.deleteConfirmUsed": 'Remove tag "{{name}}" from {{n}} account(s) and delete the tag? This cannot be undone.',
  "settings.accountTag.deletedUsedNotice": 'Removed tag "{{name}}" from {{n}} account(s)',
  "settings.accountTag.purgeConfirm": 'Permanently delete tag "{{name}}"? It is not used by any account.',
  // KR7/task4: settings — account-type management (card/group/disabled-area/footer + RegroupTypeModal)
  "settings.accountType.title": "Account type groups",
  "settings.accountType.resetBtn": "Reset to default",
  "settings.accountType.createTitle": "New group",
  "settings.accountType.deleteGroupConfirm": 'Delete group "{{label}}"? Its types move to "{{fallback}}".',
  "settings.accountType.firstRemainingGroup": "first remaining group",
  "settings.accountType.newGroupPlaceholder": "New group name",
  "settings.accountType.addGroupBtn": "\uFF0B Add group",
  "settings.accountType.inactiveSummary": "Disabled ({{n}})",
  "settings.accountType.enableBtn": "Enable",
  "settings.accountType.savedNotice": "Account types saved",
  "settings.accountType.loadFailed": "Failed to load account types: {{msg}}",
  "settings.accountType.refreshedNotice": "Account types refreshed",
  "settings.accountType.resetConfirm": "Reset groups to default only? Custom groups will be removed; their types move to the first default group. Account types are unchanged.",
  "settings.accountType.moveUpGroupAria": "Move group up",
  "settings.accountType.moveDownGroupAria": "Move group down",
  "settings.accountType.deleteGroupBtn": "Delete group",
  "settings.accountType.emptyGroup": "(empty group; move types here or delete it)",
  "settings.accountType.moveUpTypeAria": "Move type up",
  "settings.accountType.moveDownTypeAria": "Move type down",
  "settings.accountType.regroupBtn": "Regroup",
  "settings.accountType.regroupAria": "Move to another group",
  "settings.accountType.disableBtn": "Disable",
  "settings.accountType.regroupTitle": "Regroup",
  "settings.accountType.regroupIntro": 'Move "{{label}}" to:',
  // Account types card: rename + custom types
  "settings.accountTypes.title": "Account Types",
  "settings.accountTypes.createTitle": "New account type",
  "settings.accountTypes.resetConfirm": "Reset account types to default only? Custom types will be removed. Groups are unchanged.",
  "settings.accountTypes.newPlaceholder": "New type name",
  "settings.accountTypes.add": "\uFF0B Add type",
  "settings.accountTypes.delete": "Delete",
  "settings.accountTypes.deleteConfirm": 'Delete custom type "{{label}}"? Accounts of this type will show as unknown type; data is preserved.',
  "settings.accountTypes.accountCountTip": "{{active}} active / {{total}} total accounts",
  "accountKind.asset": "Asset",
  "accountKind.liability": "Liability",
  "accountKind.dynamic": "Dynamic",
  // err.* — core AppError error codes (both ends' formatError → t(code); codes in packages/core/src/errors.ts)
  "err.category.notFound": "Category not found",
  "err.category.nameEmpty": "Category name cannot be empty",
  "err.category.nameExists": "This name already exists. Use merge to combine instead.",
  "err.category.mergeFlowMismatch": "Can only merge into a category of the same flow (expense/income)",
  "err.batch.amountPositive": "Amount must be greater than 0",
  "err.batch.account": "Please select an account",
  "err.batch.category": "Please select a category",
  "err.batch.fromAccount": "Please select the source account",
  "err.batch.toAccount": "Please select the destination account",
  "err.batch.sameAccount": "Source and destination accounts cannot be the same",
  "err.batch.selfAccount": "Please select your account",
  "err.batch.person": "Please select the counterparty",
  "err.batch.direction": "Please select a loan direction",
  "err.loan.collectBalance": "Collection requires the counterparty to have a receivable balance (>0)",
  "err.loan.repayBalance": "Repayment requires the counterparty to have a payable balance (<0)",
  "err.ledger.nameEmpty": "Ledger name cannot be empty",
  "err.ledger.nameSeparator": "Ledger name cannot contain path separators",
  "err.ledger.nameReserved": "Ledger name cannot be a reserved word (. / .. / backups)",
  "err.ledger.nameExists": "Ledger name already exists",
  "err.recurring.idEmpty": "Rule id is required",
  "err.recurring.nameEmpty": "Rule name is required",
  "err.recurring.startDateEmpty": "Start date is required",
  "err.recurring.startDateInvalid": "Start date format is invalid",
  "err.recurring.endDateInvalid": "End date format is invalid",
  "err.recurring.endDateBeforeStart": "End date cannot be earlier than the start date",
  "err.recurring.maxRuns": "Max runs must be \u2265 1",
  "err.recurring.amountNegative": "Amount must be \u2265 0",
  "err.recurring.weeklyDay": "Weekly rules require a day of week (0-6)",
  "err.recurring.monthlyDay": "Monthly rules require a day of month (1-31)",
  "err.recurring.yearlyMonth": "Yearly rules require a month (1-12)",
  "err.recurring.yearlyDay": "Yearly rules require a day (1-31)",
  "err.recurring.unknownPeriod": "Unknown period type",
  "err.recurring.needAccount": "Expense/Income requires an account",
  "err.recurring.needCategory": "Expense/Income requires a category",
  "err.recurring.transferAccounts": "Transfer requires source and destination accounts",
  "err.recurring.transferSameAccount": "The two transfer accounts cannot be the same",
  "err.recurring.loanSelfAccount": "Loan requires your own account",
  "err.recurring.loanPerson": "Loan requires a counterparty",
  "err.recurring.loanDirection": "Loan requires a direction",
  "accountType.cash": "Cash",
  "accountType.savings": "Savings",
  "accountType.ewallet": "E-Wallet",
  "accountType.securities": "Securities",
  "accountType.fund": "Fund",
  "accountType.other-investment": "Other Investment",
  "accountType.fixed-asset": "Fixed Asset",
  "accountType.company": "Company",
  "accountType.person": "Lend/Borrow",
  "accountType.credit": "Credit Card",
  "accountType.loan": "Loan",
  "accountGroup.g-cash": "Cash",
  "accountGroup.g-investment": "Investments",
  "accountGroup.g-fixed-asset": "Fixed Assets",
  "accountGroup.g-company": "Company",
  "accountGroup.g-credit": "Credit",
  "adapter.err.folderExists": 'A directory named "{{name}}" already exists',
  "adapter.err.cannotDeleteActive": "Cannot delete the current ledger. Switch to another first.",
  "seed.account.cash": "Cash",
  "seed.account.savings": "Checking",
  "seed.account.ewallet": "Venmo",
  "seed.account.credit": "Credit Card",
  "seed.account.person": "Friend",
  "seed.account.foreign": "EUR Savings",
  "seed.category.dining": "Dining",
  "seed.category.shopping": "Shopping",
  "seed.category.transport": "Transport",
  "seed.category.home": "Home",
  "seed.category.fun": "Entertainment",
  "seed.category.medEdu": "Health & Edu",
  "seed.category.gift": "Gifts",
  "seed.category.misc": "Misc",
  "seed.category.other": "Other",
  "seed.category.salary": "Salary",
  "seed.category.investment": "Investment",
  "seed.category.refund": "Refund",
  "seed.category.medical": "Healthcare",
  "seed.category.education": "Education",
  "seed.category.bonus": "Bonus",
  "seed.category.sideGig": "Side gig",
  "seed.category.interest": "Interest",
  "seed.category.giftMoney": "Gift money",
  "seed.category.adjust": "Balance Adjustment",
  "seed.sampleAlias": "Sample Ledger",
  "seed.note.groceries": "Groceries",
  "seed.note.salaryMonth": "Jan salary",
  "seed.note.transfer": "Transfer to e-wallet",
  "seed.note.shoppingClothes": "Online shopping",
  "seed.note.repayCard": "Repay credit card",
  "seed.note.lendFriend": "Lent to friend",
  "seed.note.investmentGain": "Investment gain",
  "seed.note.taxi": "Taxi home",
  "seed.note.rent": "Rent",
  "seed.note.movie": "Movie ticket",
  "seed.note.pharmacy": "Pharmacy",
  "seed.note.redPacket": "Wedding gift",
  "seed.note.snacks": "Convenience store snacks",
  "seed.note.refund": "Online return refund",
  "seed.note.borrowFriend": "Borrowed from friend",
  "seed.note.foreignBook": "Overseas books",
  "seed.note.foreignTransfer": "FX transfer to EUR savings",
  // KR8/task28: loanSettle derived category names + writeoff note prefix (snapshot by locale at write time, mirrors desktop settle.*)
  "settle.cat.badDebt": "Bad Debt",
  "settle.cat.interest": "Interest",
  "settle.cat.gift": "Gift",
  "settle.cat.fee": "Fee",
  "settle.writeoffNotePrefix": "Settlement writeoff \xB7 ",
  // Diagnostic logs debug view (DiagLogModal)
  "diaglog.title": "Diagnostic logs",
  "diaglog.all": "All",
  "diaglog.search": "Search keyword",
  "diaglog.refresh": "Refresh",
  "diaglog.export": "Export",
  "diaglog.copy": "Copy",
  "diaglog.empty": "No logs yet",
  "diaglog.exportDone": "Exported",
  "diaglog.exportFail": "Export failed",
  "cmd.diaglog": "Diagnostic logs",
  "accountsPlan.tabs.overview": "Overview",
  "accountsPlan.tabs.plan": "Planning",
  "accountsPlan.tabs.yield": "Expected yield",
  "accountsPlan.summaryTitle": "Planning summary",
  "accountsPlan.chipHint": "Amounts are in {{cur}} (base currency, symbol omitted); pill shows the target balance (tap to edit).",
  "accountsPlan.plannedOnly": "Groups with a target compare the whole group's actual; per-account targets inside are references only. Balances converted at current rates.",
  "accountsPlan.unplannedGroups": "{{n}} group(s) not planned yet",
  "accountsPlan.summaryModeHint": "Group targets are stored per grouping mode; after switching, the planned total counts only targets visible under the current grouping.",
  "accountsPlan.summaryModeChanged": "Planned total changed with grouping: {{old}} \u2192 {{new}}",
  "accountsPlan.groupTargetField": "Group target ({{cur}})",
  "accountsPlan.setGroupTarget": "Set group target",
  "accountsPlan.refTarget": "Ref {{amt}}",
  "accountsPlan.refAccounts": "{{n}} account(s) inside also carry a reference target",
  "accountsPlan.memberSumNote": "sum of {{n}} account targets in group",
  "accountsPlan.totalTarget": "Planned",
  "accountsPlan.availableBalance": "Available balance",
  "accountsPlan.totalDiff": "Remaining",
  "accountsPlan.emptyHint": "Set a target balance on an account to track whether it holds the amount you planned.",
  "accountsPlan.noAccounts": "No asset accounts yet.",
  "accountsPlan.setTarget": "Set target",
  "accountsPlan.actual": "Actual",
  "accountsPlan.editTitle": "Target balance \xB7 {{name}}",
  "accountsPlan.currentBalance": "Current ({{cur}}): {{amt}}",
  "accountsPlan.targetField": "Target amount ({{cur}})",
  "accountsPlan.errInvalid": "Enter an amount greater than 0.",
  "accountsPlan.removeTarget": "Remove target",
  "accountsPlan.shortBy": "Short {{amt}}",
  "accountsPlan.overBy": "Over {{amt}}",
  "accountsPlan.met": "On target"
};
var en_default = en;

// src/i18n.ts
var dicts = { zh: zh_default, en: en_default };
var currentLocale = defaultLocale;
function resolveLocale(raw) {
  return isSupportedLocale(raw) ? raw : defaultLocale;
}
function setLocale(locale) {
  currentLocale = locale;
}
function getLocale() {
  return currentLocale;
}
function t(key, vars) {
  const fromCur = dicts[currentLocale]?.[key];
  const s = fromCur ?? dicts[defaultLocale][key] ?? key;
  if (!vars) return s;
  return Object.entries(vars).reduce(
    (acc, [k, v]) => v == null ? acc : acc.replace(new RegExp(`\\{\\{${k}\\}\\}`, "g"), String(v)),
    s
  );
}
function formatError(e) {
  if (e instanceof AppError) {
    const s = t(e.code);
    return s === e.code ? e.message : s;
  }
  return e instanceof Error ? e.message : String(e);
}
function seedLabels() {
  return {
    accounts: {
      cash: t("seed.account.cash"),
      savings: t("seed.account.savings"),
      ewallet: t("seed.account.ewallet"),
      credit: t("seed.account.credit"),
      person: t("seed.account.person"),
      foreign: t("seed.account.foreign")
    },
    categories: {
      dining: t("seed.category.dining"),
      shopping: t("seed.category.shopping"),
      transport: t("seed.category.transport"),
      home: t("seed.category.home"),
      fun: t("seed.category.fun"),
      medEdu: t("seed.category.medEdu"),
      gift: t("seed.category.gift"),
      misc: t("seed.category.misc"),
      other: t("seed.category.other"),
      salary: t("seed.category.salary"),
      investment: t("seed.category.investment"),
      refund: t("seed.category.refund"),
      medical: t("seed.category.medical"),
      education: t("seed.category.education"),
      bonus: t("seed.category.bonus"),
      sideGig: t("seed.category.sideGig"),
      interest: t("seed.category.interest"),
      giftMoney: t("seed.category.giftMoney")
    },
    adjustCategory: t("seed.category.adjust"),
    sampleAlias: t("seed.sampleAlias"),
    sampleNotes: {
      groceries: t("seed.note.groceries"),
      salaryMonth: t("seed.note.salaryMonth"),
      transfer: t("seed.note.transfer"),
      shoppingClothes: t("seed.note.shoppingClothes"),
      repayCard: t("seed.note.repayCard"),
      lendFriend: t("seed.note.lendFriend"),
      investmentGain: t("seed.note.investmentGain"),
      taxi: t("seed.note.taxi"),
      rent: t("seed.note.rent"),
      movie: t("seed.note.movie"),
      pharmacy: t("seed.note.pharmacy"),
      redPacket: t("seed.note.redPacket"),
      snacks: t("seed.note.snacks"),
      refund: t("seed.note.refund"),
      borrowFriend: t("seed.note.borrowFriend"),
      foreignBook: t("seed.note.foreignBook"),
      foreignTransfer: t("seed.note.foreignTransfer")
    }
  };
}
function settlementLabels() {
  return {
    badDebt: t("settle.cat.badDebt"),
    interest: t("settle.cat.interest"),
    gift: t("settle.cat.gift"),
    fee: t("settle.cat.fee"),
    writeoffNotePrefix: t("settle.writeoffNotePrefix")
  };
}

// src/accountGrouping.ts
var byName = (a, b) => a.name.localeCompare(b.name, "zh");
var getLedger = () => "";
var modeByLedger = /* @__PURE__ */ new Map();
var persistMode = null;
function resolveAccountGroupingMap(raw, currentLedger) {
  if (isAccountGroupingMode(raw)) return { [currentLedger]: raw };
  if (raw === null || Array.isArray(raw) || typeof raw !== "object") return {};
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (k && isAccountGroupingMode(v)) out[k] = v;
  }
  return out;
}
function initAccountGroupingMode(ledgerGetter, modes, persist2) {
  getLedger = ledgerGetter;
  modeByLedger.clear();
  for (const [k, v] of Object.entries(modes)) modeByLedger.set(k, v);
  persistMode = persist2;
}
function accountGroupingMode() {
  return modeByLedger.get(getLedger()) ?? DEFAULT_ACCOUNT_GROUPING_MODE;
}
async function setAccountGroupingMode(mode) {
  const ledger = getLedger();
  modeByLedger.set(ledger, mode);
  await persistMode?.(ledger, mode);
}
function displayTypeLabel2(type, storedLabel) {
  return displayTypeLabel(type, storedLabel, (key) => t(key));
}
function displayGroupLabel2(id, storedLabel) {
  return displayGroupLabel(id, storedLabel, (key) => t(key));
}
function displayAccountGroupLabel(group) {
  return accountGroupDisplayLabel(group, (key) => t(key));
}
function groupAccountsOf(mode, accounts, settings, baseCurrency) {
  return groupAccounts(mode, accounts, { settings, baseCurrency });
}
function renderTagChips(host, accounts, target, extraTags, initialVisible = 4) {
  const tags = [.../* @__PURE__ */ new Set([
    ...extraTags ?? [],
    ...accounts.map((a) => a.tag).filter((x) => !!x)
  ])].sort((x, y) => x.localeCompare(y, "zh"));
  if (tags.length === 0) return null;
  const chips = host.createDiv({ cls: "accounting-tag-chips" });
  const needToggle = tags.length > initialVisible;
  const shown = needToggle ? tags.slice(0, initialVisible) : tags;
  for (const tag of shown) {
    const btn = chips.createEl("button", { type: "button", text: tag, cls: "accounting-tag-chip" });
    btn.onclick = () => {
      target.value = tag;
    };
  }
  const folded = [];
  if (needToggle) {
    for (const tag of tags.slice(initialVisible)) {
      const btn = chips.createEl("button", { type: "button", text: tag, cls: "accounting-tag-chip" });
      btn.onclick = () => {
        target.value = tag;
      };
      btn.style.display = "none";
      folded.push(btn);
    }
    let expanded = false;
    const toggleBtn = chips.createEl("button", { type: "button", cls: "accounting-tag-toggle" });
    const updateToggle = () => {
      toggleBtn.textContent = expanded ? t("account.tagCollapse") : t("account.tagShowMore", { n: String(folded.length) });
    };
    updateToggle();
    toggleBtn.onclick = () => {
      expanded = !expanded;
      for (const btn of folded) btn.style.display = expanded ? "" : "none";
      updateToggle();
    };
  }
  return chips;
}
function groupAccountOptions(accounts, settings, includeHidden) {
  const typeToGroup = new Map(settings.types.map((at) => [at.type, at.groupId]));
  const active = accounts.filter((a) => a.active).sort(byName);
  const hidden = includeHidden ? accounts.filter((a) => !a.active).sort(byName) : [];
  const groups = resolveTypeGroups(settings).map((g) => ({ label: displayGroupLabel2(g.id, g.label), items: active.filter((a) => typeToGroup.get(a.type) === g.id) })).filter((g) => g.items.length > 0);
  if (hidden.length > 0) groups.push({ label: t("account.hiddenGroup"), items: hidden });
  return groups;
}
function fillAccountOptions(sel, accounts, value, includeHidden, settings, typeFilter, baseCurrency) {
  const bc = baseCurrency ?? "CNY";
  const pool = accounts.filter((a) => typeFilter ? a.type === typeFilter : true);
  const groups = groupAccountOptions(pool, settings, includeHidden);
  const selectedAcc = value ? pool.find((a) => a.id === value) : void 0;
  if (selectedAcc && !selectedAcc.active && !includeHidden) {
    groups.push({ label: t("account.hiddenGroup"), items: [selectedAcc] });
  }
  for (const g of groups) {
    const og = sel.createEl("optgroup", { attr: { label: g.label } });
    for (const a of g.items) {
      const o = og.createEl("option", { text: formatAccountDisplayName(a, bc) });
      o.value = a.id;
      if (a.id === value) o.selected = true;
    }
  }
}

// src/planGrouping.ts
var getLedger2 = () => "";
var modeByLedger2 = /* @__PURE__ */ new Map();
var persist = null;
function resolvePlanGroupingMap(raw, currentLedger) {
  if (isAccountGroupingMode(raw)) return { [currentLedger]: raw };
  if (raw === null || Array.isArray(raw) || typeof raw !== "object") return {};
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (k && isAccountGroupingMode(v)) out[k] = v;
  }
  return out;
}
function initPlanGrouping(ledgerGetter, modes, persistCb) {
  getLedger2 = ledgerGetter;
  modeByLedger2.clear();
  for (const [k, v] of Object.entries(modes)) modeByLedger2.set(k, v);
  persist = persistCb;
}
function planGroupingMode() {
  return modeByLedger2.get(getLedger2()) ?? DEFAULT_PLAN_GROUPING_MODE;
}
async function setPlanGroupingMode(mode) {
  const ledger = getLedger2();
  modeByLedger2.set(ledger, mode);
  await persist?.(ledger, mode);
}

// src/logger.ts
var MAX_ENTRIES = 1e3;
var FLUSH_MS = 2e3;
var DIR = "accounting-logs";
var FILE = "app.log";
var vault = null;
var logPath = null;
var buffer = [];
var flushTimer = null;
var verbose = false;
var degraded = false;
function initLogger(v) {
  vault = v;
  logPath = `${v.configDir}/${DIR}/${FILE}`;
}
function ts() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function formatLine(e) {
  const ctx = e.ctx ? ` ctx=${JSON.stringify(e.ctx)}` : "";
  return `${e.ts} ${e.level} [${e.scope}] ${e.msg}${ctx}`;
}
function scheduleFlush() {
  if (flushTimer || !vault || !logPath) return;
  flushTimer = setTimeout(() => {
    void flush();
  }, FLUSH_MS);
}
async function flush() {
  flushTimer = null;
  if (!vault || !logPath || buffer.length === 0) return;
  const text = buffer.map(formatLine).join("\n") + "\n";
  try {
    await vault.adapter.write(logPath, text);
  } catch {
    degraded = true;
  }
}
function push(level, scope, msg, ctx) {
  const entry = { ts: ts(), level: levelName(level), scope, msg, ctx: redactContext(ctx) };
  buffer.push(entry);
  if (buffer.length > MAX_ENTRIES) buffer = buffer.slice(-MAX_ENTRIES);
  const cmsg = `[${scope}] ${msg}`;
  if (level >= 40 /* Error */) console.error(cmsg);
  else if (level >= 30 /* Warn */) console.warn(cmsg);
  else console.log(cmsg);
  if (level >= 30 /* Warn */ || verbose) {
    scheduleFlush();
  }
}
var pluginLogger = {
  debug: (s, m, c) => push(10 /* Debug */, s, m, c),
  info: (s, m, c) => push(20 /* Info */, s, m, c),
  warn: (s, m, c) => push(30 /* Warn */, s, m, c),
  error: (s, m, c) => push(40 /* Error */, s, m, c)
};
async function readPluginLogText() {
  if (vault && logPath) {
    try {
      if (await vault.adapter.exists(logPath)) return await vault.adapter.read(logPath);
    } catch {
    }
  }
  return buffer.map(formatLine).join("\n");
}
async function exportPluginLog() {
  if (!vault) throw new Error("logger \u672A\u521D\u59CB\u5316");
  const text = await readPluginLogText();
  const out = `# accounting diagnostic log (plugin)
# platform=obsidian
# exported_at=${ts()}
# \u8131\u654F\uFF1A\u91D1\u989D/\u8D26\u6237\u540D/\u5907\u6CE8\u5DF2\u5C4F\u853D

${text}
`;
  const path = `${DIR}-export-${Date.now()}.log`;
  await vault.adapter.write(path, out);
  return path;
}

// src/dataAdapter.ts
function normalizeTxAmount(data) {
  return { ...data, amount: round2(data.amount) };
}
var ObsidianDataAdapter = class _ObsidianDataAdapter {
  constructor(vault2, dataSubdir, _plugin) {
    this.vault = vault2;
    this.dataSubdir = dataSubdir;
  }
  /** 所有账本统一收纳的隐藏根目录（vault 根下）。桌面端 iCloud 配对时位置 path 应指向此目录。 */
  static LEDGERS_ROOT = ".honey-ledger";
  /** 账本名（裸名）→ vault 内目录路径 */
  ledgerDir(name) {
    return `${_ObsidianDataAdapter.LEDGERS_ROOT}/${name}`;
  }
  p(name) {
    return `${this.ledgerDir(this.dataSubdir)}/${name}`;
  }
  // 注意：所有文件读写一律走 vault.adapter（adapter.exists/read/write/mkdir/list），
  // 不用 vault.getAbstractFileByPath / TFile / vault.read 等索引 API——
  // Obsidian 的 vault 索引会过滤掉以 `.` 开头的隐藏目录（与 .obsidian 同类），
  // 用索引 API 读隐藏账本目录下的文件永远拿不到 TFile。
  async readFile(name) {
    const path = this.p(name);
    if (!await this.vault.adapter.exists(path)) return null;
    return this.vault.adapter.read(path);
  }
  async writeFile(name, content) {
    await this.ensureDir();
    await this.vault.adapter.write(this.p(name), content);
  }
  async ensureDir() {
    const parts = [_ObsidianDataAdapter.LEDGERS_ROOT, ...this.dataSubdir.split("/").filter(Boolean)];
    let cur = "";
    for (const part of parts) {
      cur = cur ? `${cur}/${part}` : part;
      if (!await this.vault.adapter.exists(cur)) {
        try {
          await this.vault.adapter.mkdir(cur);
        } catch {
        }
      }
    }
  }
  async loadLog() {
    const text = await this.readFile("transactions.jsonl");
    if (text == null) return [];
    const events = [];
    const lines = text.split("\n");
    for (let i = 0; i < lines.length; i++) {
      const t2 = (lines[i] ?? "").trim();
      if (!t2) continue;
      try {
        events.push(JSON.parse(t2));
      } catch {
        pluginLogger.warn("adapter", "\u8DF3\u8FC7\u65E0\u6CD5\u89E3\u6790\u7684\u65E5\u5FD7\u884C", { line: i + 1 });
      }
    }
    return events;
  }
  async appendEvents(events) {
    if (events.length === 0) return;
    const path = this.p("transactions.jsonl");
    await this.ensureDir();
    const lines = events.map((e) => e.op === "upsert" ? JSON.stringify(normalizeTxAmount(e)) : JSON.stringify(e)).map((l) => l + "\n");
    const existing = await this.vault.adapter.exists(path) ? await this.vault.adapter.read(path) : "";
    await this.vault.adapter.write(path, existing + lines.join(""));
  }
  async replaceLog(events) {
    await this.ensureDir();
    const content = events.map((e) => JSON.stringify(e)).join("\n") + (events.length > 0 ? "\n" : "");
    await this.writeFile("transactions.jsonl", content);
  }
  async readMeta() {
    const accounts = await this.readJson("accounts.json");
    const categories = await this.readJson("categories.json");
    return { accounts: accounts ?? [], categories: categories ?? [] };
  }
  async writeMeta(meta) {
    await this.writeFile("accounts.json", JSON.stringify(meta.accounts, null, 2));
    await this.writeFile("categories.json", JSON.stringify(meta.categories, null, 2));
  }
  async readAccountTypeSettings() {
    return this.readJson("account-types.json");
  }
  async writeAccountTypeSettings(settings) {
    await this.writeFile("account-types.json", JSON.stringify(settings, null, 2));
  }
  async readRecurringRules() {
    const data = await this.readJson("recurring.json");
    if (!Array.isArray(data)) return [];
    return data;
  }
  async writeRecurringRules(rules) {
    await this.writeFile("recurring.json", JSON.stringify(rules, null, 2));
  }
  async readAccountTargets() {
    const data = await this.readJson("account-targets.json");
    if (!Array.isArray(data)) return [];
    return data;
  }
  async writeAccountTargets(targets) {
    await this.writeFile("account-targets.json", JSON.stringify(normalizePlanTargets(targets), null, 2));
  }
  async readRates() {
    const data = await this.readJson("rates.json");
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    return data;
  }
  async writeRates(rates, source = "manual") {
    let history = null;
    try {
      const old = await this.readRates();
      const changes = diffRateTable(old, rates);
      if (changes.length > 0) history = { ts: nowISO(), source, changes };
    } catch {
    }
    await this.writeFile("rates.json", JSON.stringify(rates, null, 2));
    if (history) {
      try {
        const existing = await this.readFile("rate-history.jsonl");
        await this.writeFile("rate-history.jsonl", (existing ?? "") + JSON.stringify(history) + "\n");
      } catch (e) {
        pluginLogger.warn("adapter", "\u6C47\u7387\u53D8\u66F4\u53F2\u5199\u5165\u5931\u8D25", { err: String(e) });
      }
    }
  }
  async readBaseCurrency() {
    const data = await this.readLedgerJson(this.dataSubdir);
    return data.baseCurrency ?? "CNY";
  }
  async writeBaseCurrency(base) {
    const existing = await this.readLedgerJson(this.dataSubdir);
    await this.vault.adapter.write(
      this.p("ledger.json"),
      JSON.stringify({ ...existing, baseCurrency: base }, null, 2)
    );
  }
  async readBackupConfig() {
    const data = await this.readLedgerJson(this.dataSubdir);
    return mergeBackupConfig(data);
  }
  async writeBackupConfig(config) {
    const existing = await this.readLedgerJson(this.dataSubdir);
    await this.vault.adapter.write(
      this.p("ledger.json"),
      JSON.stringify({ ...existing, ...config }, null, 2)
    );
  }
  async readLedgerPasswordMeta() {
    const data = await this.readLedgerJson(this.dataSubdir);
    return parseLedgerPasswordMeta(data);
  }
  /** 写入/清除任意账本（不必当前）的密码元数据（合并写 ledger.json，保留 alias 等）。meta=null 清三字段。 */
  async writeLedgerPasswordMetaAt(subdir, meta) {
    const existing = await this.readLedgerJson(subdir);
    const next = { ...existing };
    if (meta) {
      next["passwordHash"] = meta.passwordHash;
      next["passwordSalt"] = meta.passwordSalt;
      next["passwordUpdatedAt"] = meta.passwordUpdatedAt;
    } else {
      delete next["passwordHash"];
      delete next["passwordSalt"];
      delete next["passwordUpdatedAt"];
    }
    await this.vault.adapter.write(`${this.ledgerDir(subdir)}/ledger.json`, JSON.stringify(next, null, 2));
  }
  /** 读取任意账本（不必当前）的密码元数据，供切换器/设置页在切换前判定是否设密。未设密返回 null。 */
  async readLedgerPasswordMetaAt(subdir) {
    const data = await this.readLedgerJson(subdir);
    return parseLedgerPasswordMeta(data);
  }
  /** 一次读 ledger.json 同时取密码元数据与别名（切换门禁用）。
   *  readLedgerPasswordMetaAt + readLedgerAlias 各自读一次同一文件，门禁串行调用会读两次——
   *  iCloud 同步下若文件被 iOS 回收，首次读取触发下载，读两次即把延迟翻倍（切换到设密账本偶发卡顿来源）。
   *  合并成单次读取，meta 与别名同源派生。 */
  async readLedgerUnlockInfo(subdir) {
    const data = await this.readLedgerJson(subdir);
    return {
      meta: parseLedgerPasswordMeta(data),
      alias: data.alias || _ObsidianDataAdapter.formatLedgerName(subdir)
    };
  }
  async writeLedgerPasswordMeta(meta) {
    const existing = await this.readLedgerJson(this.dataSubdir);
    const next = { ...existing };
    if (meta) {
      next["passwordHash"] = meta.passwordHash;
      next["passwordSalt"] = meta.passwordSalt;
      next["passwordUpdatedAt"] = meta.passwordUpdatedAt;
    } else {
      delete next["passwordHash"];
      delete next["passwordSalt"];
      delete next["passwordUpdatedAt"];
    }
    await this.vault.adapter.write(this.p("ledger.json"), JSON.stringify(next, null, 2));
  }
  async readRateConfig() {
    const data = await this.readJson("rate-config.json");
    if (!data || typeof data !== "object") return { ...DEFAULT_RATE_CONFIG };
    return {
      autoRefresh: typeof data.autoRefresh === "boolean" ? data.autoRefresh : void 0,
      refreshDays: typeof data.refreshDays === "number" ? normalizeRateRefreshDays(data.refreshDays) : void 0,
      lastSuccess: typeof data.lastSuccess === "string" ? data.lastSuccess : void 0
    };
  }
  async writeRateConfig(config) {
    await this.writeFile("rate-config.json", JSON.stringify(config, null, 2));
  }
  /** 读汇率变更史（rate-history.jsonl），最新在前，至多 limit 条；文件缺失返回空、损坏行跳过。 */
  async readRateHistory(limit = 200) {
    const text = await this.readFile("rate-history.jsonl");
    if (text == null) return [];
    const entries = [];
    for (const line of text.split("\n")) {
      const s = line.trim();
      if (!s) continue;
      try {
        const e = JSON.parse(s);
        if (e && typeof e === "object" && Array.isArray(e.changes)) entries.push(e);
      } catch {
      }
    }
    return entries.slice(-limit).reverse();
  }
  /** 读取账本 ledger.json；缺失/损坏返回 {}。含密码字段（供 readLedgerPasswordMeta 解析）。 */
  async readLedgerJson(subdir) {
    try {
      const content = await this.vault.adapter.read(`${this.ledgerDir(subdir)}/ledger.json`);
      const data = JSON.parse(content);
      return data && typeof data === "object" ? data : {};
    } catch {
      return {};
    }
  }
  async readJson(name) {
    const text = await this.readFile(name);
    if (text == null) return null;
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }
  /** 创建时间戳快照（备份到当前账本的 backups/ 子目录） */
  async backup(label = "manual") {
    const backupsDir = this.p("backups");
    if (!await this.vault.adapter.exists(backupsDir)) {
      await this.vault.adapter.mkdir(backupsDir);
    }
    const now = /* @__PURE__ */ new Date();
    const iso = now.toISOString();
    const timestamp = `${iso.slice(0, 10).replace(/-/g, "")}-${iso.slice(11, 19).replace(/:/g, "")}Z`;
    const backupName = `${label}-${timestamp}`;
    const backupPath = `${backupsDir}/${backupName}`;
    await this.vault.adapter.mkdir(backupPath);
    const files = ["transactions.jsonl", "accounts.json", "categories.json", "account-types.json", "recurring.json", "ledger.json", "rates.json", "rate-config.json"];
    for (const file of files) {
      const srcPath = this.p(file);
      if (await this.vault.adapter.exists(srcPath)) {
        const content = await this.vault.adapter.read(srcPath);
        await this.vault.adapter.write(`${backupPath}/${file}`, content);
      }
    }
    const idx = await this.readBackupIndex();
    if (!idx.backups.includes(backupName)) {
      idx.backups.push(backupName);
      await this.writeBackupIndex(idx);
    }
    return backupPath;
  }
  newPersonAccount(name, currency = "CNY") {
    const now = nowISO();
    return {
      id: newAccountId(),
      name,
      type: "person",
      openingBalance: 0,
      currency,
      active: true,
      createdAt: now,
      updatedAt: now
    };
  }
  /** 扫描 .honey-ledger/ 下所有账本子目录（裸名）。账本标记文件 4 选 1（与桌面端 scan_ledgers 对齐）：
   *  transactions.jsonl / accounts.json / categories.json / account-types.json。
   *  注意：必须用 vault.adapter.list 而非 getAbstractFileByPath/TFolder.children——
   *  Obsidian 的 vault 索引会过滤掉以 `.` 开头的隐藏目录（与 .obsidian 同类），遍历索引树看不到隐藏账本。 */
  async listLedgers() {
    const root = _ObsidianDataAdapter.LEDGERS_ROOT;
    let result;
    try {
      result = await this.vault.adapter.list(root);
    } catch {
      return [];
    }
    const ledgers = [];
    const MARKERS = ["transactions.jsonl", "accounts.json", "categories.json", "account-types.json"];
    for (const folder of result.folders) {
      const name = folder.startsWith(`${root}/`) ? folder.slice(root.length + 1) : folder;
      if (!name || name.includes("/")) continue;
      if (name === "." || name === ".." || name === "backups" || name.includes("\\")) continue;
      const isLedger = await Promise.all(
        MARKERS.map((f) => this.vault.adapter.exists(`${root}/${name}/${f}`))
      );
      if (isLedger.some(Boolean)) {
        ledgers.push(name);
      }
    }
    return ledgers.sort();
  }
  /** 去掉 `.` 前缀得到裸账本名。两用：显示目录名 + loadSettings 归一化历史 dataSubdir 值（`.data` → `data`）。 */
  static formatLedgerName(name) {
    if (name.startsWith(".")) {
      return name.slice(1);
    }
    return name;
  }
  /** 读取账本别名（可选，缺失则返回文件夹名） */
  async readLedgerAlias(subdir) {
    try {
      const ledgerJsonPath = `${this.ledgerDir(subdir)}/ledger.json`;
      const content = await this.vault.adapter.read(ledgerJsonPath);
      const data = JSON.parse(content);
      return data.alias || _ObsidianDataAdapter.formatLedgerName(subdir);
    } catch {
      return _ObsidianDataAdapter.formatLedgerName(subdir);
    }
  }
  /** 当前激活账本的别名（读 <dataSubdir>/ledger.json，缺失回退文件夹名） */
  async readActiveLedgerAlias() {
    return this.readLedgerAlias(this.dataSubdir);
  }
  /** 当前激活账本名（= dataSubdir，vault 根下的账本文件夹名） */
  get activeLedger() {
    return this.dataSubdir;
  }
  /** 列出所有备份（返回 [{ name, mtime, path }]，按 mtime 倒序）。
   *  优先读 backups/index.json 清单（可靠 read），绕过移动端隐藏目录下 adapter.list 不可靠的问题；
   *  index 缺失（老账本首次启用清单机制）时 fallback 到 adapter.list 并自愈写回；失效条目（目录被外部删除）顺手清理。 */
  async listBackups() {
    const backupsDir = this.p("backups");
    const idx = await this.readBackupIndex();
    let names = idx.backups;
    if (!await this.vault.adapter.exists(this.backupsIndexPath())) {
      try {
        const result = await this.vault.adapter.list(backupsDir);
        names = result.folders.filter((f) => !f.includes("/"));
        if (names.length > 0) {
          await this.writeBackupIndex({ version: 1, backups: names });
        }
      } catch {
        return [];
      }
    }
    const backups = [];
    let dirty = false;
    for (const name of names) {
      const path = `${backupsDir}/${name}`;
      if (await this.vault.adapter.exists(path)) {
        backups.push({ name, path, mtime: this.parseBackupTimestamp(name) ?? 0 });
      } else {
        dirty = true;
      }
    }
    if (dirty) {
      await this.writeBackupIndex({ version: 1, backups: backups.map((b) => b.name) });
    }
    return backups.sort((a, b) => b.mtime - a.mtime);
  }
  /** 解析备份名中的时间戳（兼容插件旧版 YYYYMMDDTHHMMSSZ 与桌面端 YYYYMMDD-HHMMSSZ → epoch ms） */
  parseBackupTimestamp(name) {
    const m = name.match(/(\d{4})(\d{2})(\d{2})[T-](\d{2})(\d{2})(\d{2})Z/);
    if (!m || !m[1] || !m[2] || !m[3] || !m[4] || !m[5] || !m[6]) return null;
    const iso = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`;
    const t2 = Date.parse(iso);
    return Number.isNaN(t2) ? null : t2;
  }
  /** backups/index.json 路径（备份清单文件，绕过移动端隐藏目录下 adapter.list 不可靠）。
   *  不参与 backup 复制 / restore 清空——两端写死的文件列表都不含 index.json。 */
  backupsIndexPath() {
    return this.p("backups/index.json");
  }
  /** 读备份清单；缺失/损坏返回空清单（version 固定 1） */
  async readBackupIndex() {
    try {
      const content = await this.vault.adapter.read(this.backupsIndexPath());
      const data = JSON.parse(content);
      if (data && typeof data === "object" && Array.isArray(data.backups)) {
        return { version: 1, backups: data.backups.filter((n) => typeof n === "string") };
      }
    } catch {
    }
    return { version: 1, backups: [] };
  }
  /** 写备份清单（整文件覆盖；调用方须确保 backups/ 目录已存在） */
  async writeBackupIndex(idx) {
    await this.vault.adapter.write(
      this.backupsIndexPath(),
      JSON.stringify({ version: idx.version, backups: idx.backups }, null, 2)
    );
  }
  /** 恢复指定备份（恢复前自动创建 pre-restore 备份） */
  async restoreBackup(backupName) {
    await this.backup("pre-restore");
    const files = ["transactions.jsonl", "accounts.json", "categories.json", "account-types.json", "recurring.json", "ledger.json", "rates.json", "rate-config.json"];
    for (const file of files) {
      const path = this.p(file);
      if (await this.vault.adapter.exists(path)) {
        await this.vault.adapter.remove(path);
      }
    }
    const backupPath = this.p(`backups/${backupName}`);
    for (const file of files) {
      const srcPath = `${backupPath}/${file}`;
      const dstPath = this.p(file);
      if (await this.vault.adapter.exists(srcPath)) {
        const content = await this.vault.adapter.read(srcPath);
        await this.vault.adapter.write(dstPath, content);
      }
    }
  }
  /** 删除备份目录 */
  async deleteBackup(backupName) {
    const backupPath = this.p(`backups/${backupName}`);
    if (await this.vault.adapter.exists(backupPath)) {
      await this.vault.adapter.rmdir(backupPath, true);
    }
    const idx = await this.readBackupIndex();
    if (idx.backups.includes(backupName)) {
      idx.backups = idx.backups.filter((n) => n !== backupName);
      await this.writeBackupIndex(idx);
    }
  }
  /**
   * 新建账本：建目录 + backups/ + 写空 transactions.jsonl + 播种 accounts/categories（可选 alias）。
   * 走 vault.adapter 文件系统级 API（与 backup/restoreBackup 一致），与桌面端 createLedger 行为对齐。
   * 目录统一建在 .honey-ledger/ 下，用裸名（不加 `.` 前缀）。
   * 返回实际创建的账本名（裸名），调用方应据此设置 dataSubdir。
   */
  async createLedger(name, alias, baseCurrency) {
    const existing = await this.listLedgers();
    const err = validateLedgerName(name, existing);
    if (err) throw new Error(t(err));
    const folder = name.trim();
    if (await this.vault.adapter.exists(this.ledgerDir(folder))) {
      throw new Error(t("adapter.err.folderExists", { name: folder }));
    }
    await this.vault.adapter.mkdir(this.ledgerDir(folder));
    await this.vault.adapter.mkdir(`${this.ledgerDir(folder)}/backups`);
    await this.vault.adapter.write(`${this.ledgerDir(folder)}/transactions.jsonl`, "");
    const seed = seedDefaults(seedLabels(), baseCurrency ?? "CNY");
    await this.vault.adapter.write(
      `${this.ledgerDir(folder)}/accounts.json`,
      JSON.stringify(seed.accounts, null, 2)
    );
    await this.vault.adapter.write(
      `${this.ledgerDir(folder)}/categories.json`,
      JSON.stringify(seed.categories, null, 2)
    );
    await this.vault.adapter.write(
      `${this.ledgerDir(folder)}/rates.json`,
      JSON.stringify(seed.rates, null, 2)
    );
    const ledgerMeta = {};
    if (alias && alias.trim()) ledgerMeta.alias = alias.trim();
    if (baseCurrency) ledgerMeta.baseCurrency = baseCurrency;
    if (Object.keys(ledgerMeta).length > 0) {
      await this.vault.adapter.write(
        `${this.ledgerDir(folder)}/ledger.json`,
        JSON.stringify(ledgerMeta, null, 2)
      );
    }
    return folder;
  }
  /**
   * 新建示例账本：建目录 + backups/ + 按 baseCurrency 预设写 seed 数据 + 落本位币 + 写示例交易事件。
   * 与桌面端 createSampleLedger 行为对齐。目录统一建在 .honey-ledger/ 下，用裸名（不加 `.` 前缀）。
   */
  async createSampleLedger(name, alias, baseCurrency) {
    const folder = name.trim();
    if (await this.vault.adapter.exists(this.ledgerDir(folder))) {
      throw new Error(t("adapter.err.folderExists", { name: folder }));
    }
    await this.vault.adapter.mkdir(this.ledgerDir(folder));
    await this.vault.adapter.mkdir(`${this.ledgerDir(folder)}/backups`);
    await this.vault.adapter.write(`${this.ledgerDir(folder)}/transactions.jsonl`, "");
    const seed = seedSampleLedger(seedLabels(), baseCurrency);
    await this.vault.adapter.write(
      `${this.ledgerDir(folder)}/accounts.json`,
      JSON.stringify(seed.accounts, null, 2)
    );
    await this.vault.adapter.write(
      `${this.ledgerDir(folder)}/categories.json`,
      JSON.stringify(seed.categories, null, 2)
    );
    await this.vault.adapter.write(
      `${this.ledgerDir(folder)}/rates.json`,
      JSON.stringify(seed.rates, null, 2)
    );
    if (seed.events.length > 0) {
      await this.vault.adapter.write(
        `${this.ledgerDir(folder)}/transactions.jsonl`,
        seed.events.map((e) => JSON.stringify(e)).join("\n") + "\n"
      );
    }
    const meta = { baseCurrency };
    if (alias && alias.trim()) meta.alias = alias.trim();
    await this.vault.adapter.write(`${this.ledgerDir(folder)}/ledger.json`, JSON.stringify(meta, null, 2));
    return folder;
  }
  /** 写账本别名（仅改 ledger.json，不改文件夹名）。合并写入以保留 baseCurrency；空 alias 由 readLedgerAlias 回退到文件夹名。 */
  async writeLedgerAlias(name, alias) {
    const existing = await this.readLedgerJson(name);
    await this.vault.adapter.write(
      `${this.ledgerDir(name)}/ledger.json`,
      JSON.stringify({ ...existing, alias }, null, 2)
    );
  }
  /** 删除账本：递归删整目录（含 backups/）。基本名校验防穿越；当前账本禁删（adapter 层兜底）。 */
  async deleteLedger(name) {
    const n = name.trim();
    if (!n) throw new Error(t("err.ledger.nameEmpty"));
    if (n.includes("/") || n.includes("\\")) throw new Error(t("err.ledger.nameSeparator"));
    if (n === "." || n === ".." || n === "backups") throw new Error(t("err.ledger.nameReserved"));
    if (n === this.dataSubdir) throw new Error(t("adapter.err.cannotDeleteActive"));
    if (await this.vault.adapter.exists(this.ledgerDir(n))) {
      await this.vault.adapter.rmdir(this.ledgerDir(n), true);
    }
  }
  /** 把 vault 根下散落的历史账本目录迁移收纳到 .honey-ledger/<裸名>（幂等、静默）。
   *  历史两代布局都处理：非隐藏目录（ledger）与隐藏目录（.ledger），迁移后统一为裸名。
   *  返回 { migrated, failed }：migrated 为成功迁移后的账本名（裸名），
   *  failed 为迁移失败的源目录名（含目标已存在的冲突场景，源目录保留待下次重试/手动处理），
   *  便于上层提示用户，避免静默吞错。
   *
   *  用 vault.adapter.list 遍历而非索引树（getAbstractFileByPath/TFolder.children）——
   *  Obsidian 的 vault 索引会过滤掉以 `.` 开头的隐藏目录，扫不到隐藏账本。 */
  async migrateLedgerDirs() {
    const migrated = [];
    const failed = [];
    const root = _ObsidianDataAdapter.LEDGERS_ROOT;
    const MARKERS = ["transactions.jsonl", "accounts.json", "categories.json", "account-types.json"];
    let result;
    try {
      result = await this.vault.adapter.list("/");
    } catch {
      return { migrated, failed };
    }
    const candidates = [];
    for (const folder of result.folders) {
      if (folder.includes("/")) continue;
      if (folder === root || folder === "." || folder === ".." || folder === "backups" || folder.includes("\\")) continue;
      const hasMarker = await Promise.all(
        MARKERS.map((f) => this.vault.adapter.exists(`${folder}/${f}`))
      );
      if (hasMarker.some(Boolean)) {
        candidates.push({ src: folder, name: _ObsidianDataAdapter.formatLedgerName(folder) });
      }
    }
    if (candidates.length === 0) return { migrated, failed };
    if (!await this.vault.adapter.exists(root)) {
      await this.vault.adapter.mkdir(root);
    }
    for (const { src, name } of candidates) {
      const dst = `${root}/${name}`;
      try {
        if (await this.vault.adapter.exists(dst)) {
          failed.push(src);
          continue;
        }
        await this.vault.adapter.rename(src, dst);
        migrated.push(name);
      } catch (e) {
        console.error(`\u8FC1\u79FB\u5931\u8D25 ${src} -> ${dst}:`, e);
        failed.push(src);
      }
    }
    return { migrated, failed };
  }
};

// src/diagLogModal.ts
var import_obsidian3 = require("obsidian");

// src/navBar.ts
var import_obsidian = require("obsidian");
var inAppSettingsHidden = false;
function setInAppSettingsHidden(hidden) {
  inAppSettingsHidden = hidden;
}
function isInAppSettingsHidden() {
  return inAppSettingsHidden;
}
function navIndex(p) {
  switch (p) {
    case "entry":
      return 0;
    case "list":
    case "detail":
      return 1;
    case "balance":
      return 2;
    case "report":
      return 3;
    case "settings":
      return 4;
  }
}
function slideDirection(from, to) {
  return navIndex(to) >= navIndex(from) ? "right" : "left";
}
function prepareModalContainer(container) {
  container.addClass("accounting-app");
  container.style.transition = "none";
  container.style.animation = "none";
  container.style.transform = "none";
  container.style.position = "fixed";
  container.style.inset = "0";
  container.style.width = "100vw";
  container.style.height = "100vh";
  container.style.maxWidth = "100vw";
  container.style.maxHeight = "100vh";
  container.style.overflow = "hidden";
  const modalEl = container.querySelector(".modal");
  if (modalEl) {
    const m = modalEl;
    m.style.transition = "none";
    m.style.animation = "none";
    m.style.transform = "none";
    m.style.width = "100vw";
    m.style.height = "100vh";
    m.style.maxWidth = "100vw";
    m.style.maxHeight = "100vh";
    m.style.borderRadius = "0";
    m.style.margin = "0";
    m.style.overflow = "hidden";
  }
}
function slideClass(slide) {
  if (!slide) return void 0;
  return slide === "right" ? "accounting-slide-right" : "accounting-slide-left";
}
function presetModalChrome(modalEl, containerEl) {
  modalEl.addClass("accounting-fullscreen");
  if (!import_obsidian.Platform.isMobile) modalEl.addClass("accounting-desktop");
  containerEl.addClass("accounting-app");
  const m = modalEl;
  const c = containerEl;
  m.style.animation = "none";
  m.style.transition = "none";
  c.style.animation = "none";
  c.style.transition = "none";
}
function detachForInstantClose(containerEl) {
  if (import_obsidian.Platform.isMobile) containerEl.detach();
}
var InstantCloseModal = class extends import_obsidian.Modal {
  close() {
    detachForInstantClose(this.containerEl);
    super.close();
  }
};
function renderNavBar(container, current, ctx, closeSelf) {
  container.querySelectorAll(".accounting-nav-bar").forEach((el) => el.remove());
  const bar = container.createDiv({ cls: "accounting-nav-bar" });
  const items = [
    // 切换一律「先开新页、后关旧页」：关旧页统一推迟到新页 onOpen（onOpened 回调），此时新容器已全屏化（遮罩铺满），
    // 旧页在下层 detach 不露底层。移动端 Modal.open 非同步挂载，若 open 后立即 closeSelf 会在新页挂载前露底。
    { label: t("nav.entry"), icon: "pencil", page: "entry", run: (s) => {
      ctx.openEntry(s, void 0, closeSelf);
    } },
    { label: t("nav.list"), icon: "list", page: "list", run: (s) => {
      ctx.openList(void 0, s, void 0, void 0, void 0, closeSelf);
    } },
    { label: t("nav.accounts"), icon: "wallet", page: "balance", run: (s) => {
      ctx.openBalance(s, closeSelf);
    } },
    { label: t("nav.dashboard"), icon: "bar-chart-2", page: "report", run: (s) => {
      ctx.openReport(s, closeSelf);
    } },
    { label: t("nav.settings"), icon: "settings", page: "settings", run: (s) => {
      ctx.openSettings(s, closeSelf);
    } }
  ];
  const visibleItems = inAppSettingsHidden ? items.filter((it) => it.page !== "settings") : items;
  for (const it of visibleItems) {
    const isCurrent = it.page !== void 0 && it.page === current;
    const btn = bar.createEl("button", {
      cls: `accounting-nav-btn${isCurrent ? " accounting-nav-current" : ""}`
    });
    (0, import_obsidian.setIcon)(btn, it.icon);
    btn.createSpan({ text: it.label });
    if (isCurrent) {
      btn.disabled = true;
    } else {
      btn.onclick = () => it.run(it.page ? slideDirection(current, it.page) : void 0);
    }
  }
  return bar;
}
function renderBackBtn(container, onClose) {
  container.querySelectorAll(".accounting-back-btn").forEach((el) => el.remove());
  const btn = container.createEl("button", { text: t("nav.back"), cls: "accounting-back-btn" });
  btn.onclick = () => onClose();
  return btn;
}
function renderNavOrBack(container, page, navCtx, closeSelf, drillDown) {
  if (drillDown) renderBackBtn(container, closeSelf);
  else if (navCtx) renderNavBar(container, page, navCtx, closeSelf);
}

// src/keyboardAvoidance.ts
var import_obsidian2 = require("obsidian");
var KEYBOARD_GAP_PX = 8;
var MIN_AVAIL_PX = 120;
var FALLBACK_KB_TOP_RATIO = 0.55;
function bindEnterToBlur(rootEl) {
  if (rootEl.dataset["acEnterBlurBound"]) return;
  rootEl.dataset["acEnterBlurBound"] = "1";
  rootEl.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const el = e.target;
    if (!(el instanceof HTMLInputElement)) return;
    switch (el.type) {
      case "text":
      case "search":
      case "password":
      case "number":
      case "tel":
      case "url":
      case "email":
        el.blur();
    }
  });
}
function bindKeyboardAvoidance(options) {
  const { rootEl, modalEl, mode } = options;
  const targetBottomRatio = options.targetBottomRatio ?? 0.45;
  const delayMs = options.delayMs ?? 320;
  let activeInput = null;
  let disposed = false;
  let shrinkApplied = false;
  let focusViewportH = 0;
  let vvReportedShrink = false;
  let viewportResized = false;
  let awaitingRise = false;
  const reset = () => {
    if (mode === "transform") {
      modalEl.style.transform = "";
    } else {
      modalEl.style.top = "";
      modalEl.style.position = "";
    }
    if (shrinkApplied) {
      rootEl.style.maxHeight = "";
      rootEl.style.overflowY = "";
      shrinkApplied = false;
    }
    if (mode === "top") {
      document.documentElement.style.scrollPaddingBottom = "";
    }
  };
  const isSmallScreen = () => import_obsidian2.Platform.isMobile || window.innerWidth < 768;
  const isSoftKeyboardTarget = (el) => {
    if (el instanceof HTMLTextAreaElement) return !el.readOnly && !el.disabled;
    if (!(el instanceof HTMLInputElement)) return false;
    if (el.readOnly || el.disabled) return false;
    switch (el.type) {
      case "text":
      case "number":
      // iOS 数字框弹数字软键盘同样遮挡：账户属性/新建账户的余额、信用额度等此前完全无避让
      case "tel":
      case "url":
      case "email":
      case "search":
      case "password":
        return true;
      default:
        return false;
    }
  };
  const keyboardInfo = () => {
    const vv = window.visualViewport;
    if (!vv || vv.height <= 0) {
      return { kbTop: Math.round(window.innerHeight * FALLBACK_KB_TOP_RATIO), visTop: 0 };
    }
    const kbTop = vv.offsetTop + vv.height;
    if (kbTop >= window.innerHeight - 2) return null;
    return { kbTop: Math.round(kbTop), visTop: vv.offsetTop };
  };
  const vvReportsKeyboard = () => {
    const vv = window.visualViewport;
    return !!vv && vv.height > 0 && vv.offsetTop + vv.height < window.innerHeight - 2;
  };
  const safeAreaTop = () => {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;padding-top:max(env(safe-area-inset-top),10px);";
    document.body.appendChild(probe);
    const h = Math.ceil(parseFloat(getComputedStyle(probe).paddingTop) || 0);
    probe.remove();
    return h;
  };
  const applyShift = (shift) => {
    if (mode === "transform") {
      modalEl.style.transform = `translateY(${-shift}px)`;
    } else {
      modalEl.style.position = "relative";
      modalEl.style.top = `${-shift}px`;
    }
  };
  const liftActiveTransformLegacy = () => {
    reset();
    const el = activeInput;
    if (!el) return;
    void modalEl.offsetWidth;
    const rect = el.getBoundingClientRect();
    const modalTop = modalEl.getBoundingClientRect().top;
    const targetBottom = window.innerHeight * targetBottomRatio;
    let shift = Math.max(0, Math.round(rect.bottom - targetBottom));
    shift = Math.min(shift, Math.max(0, modalTop));
    if (shift > 12) {
      applyShift(shift);
      window.setTimeout(() => el.scrollIntoView({ block: "center" }), 30);
    }
  };
  const resolveKeyboard = () => {
    const kb = keyboardInfo();
    if (kb) {
      vvReportedShrink = true;
      awaitingRise = false;
      return kb;
    }
    if (focusViewportH > 0 && window.innerHeight < focusViewportH - 2) viewportResized = true;
    if (viewportResized) return null;
    if (vvReportedShrink && !awaitingRise) return null;
    if (!import_obsidian2.Platform.isMobile || !focusViewportH) return null;
    return { kbTop: Math.round(window.innerHeight * FALLBACK_KB_TOP_RATIO), visTop: 0 };
  };
  const liftActive = () => {
    if (disposed || !isSmallScreen()) return;
    if (mode === "transform") {
      liftActiveTransformLegacy();
      return;
    }
    const el = activeInput;
    if (!el) {
      reset();
      return;
    }
    const kb = resolveKeyboard();
    if (!kb) {
      reset();
      return;
    }
    const topLimit = Math.max(kb.visTop, safeAreaTop());
    const target = kb.kbTop - KEYBOARD_GAP_PX;
    {
      const rCur = modalEl.getBoundingClientRect();
      const bandCur = rootEl.getBoundingClientRect();
      const elCur = el.getBoundingClientRect();
      if (rCur.bottom <= target + 1 && elCur.top >= bandCur.top - 1 && elCur.bottom <= bandCur.bottom + 1) {
        document.documentElement.style.scrollPaddingBottom = `${Math.max(0, window.innerHeight - kb.kbTop)}px`;
        return;
      }
    }
    reset();
    document.documentElement.style.scrollPaddingBottom = `${Math.max(0, window.innerHeight - kb.kbTop)}px`;
    const r0 = modalEl.getBoundingClientRect();
    if (r0.bottom <= target) return;
    const excess = r0.bottom - target;
    const lift = Math.min(excess, Math.max(0, r0.top - topLimit));
    let applied = 0;
    if (lift > 1) {
      applied = Math.round(lift);
      applyShift(applied);
    }
    const avail = Math.max(MIN_AVAIL_PX, target - topLimit);
    if (r0.height > avail) {
      const contentH = rootEl.getBoundingClientRect().height;
      rootEl.style.maxHeight = `${Math.max(MIN_AVAIL_PX, Math.floor(contentH - (r0.height - avail)))}px`;
      rootEl.style.overflowY = "auto";
      shrinkApplied = true;
      void modalEl.offsetWidth;
      const r1 = modalEl.getBoundingClientRect();
      const delta = Math.round(r1.top - topLimit);
      if (delta !== 0) {
        applied += delta;
        applyShift(applied);
      }
      for (let pass = 0; pass < 2; pass++) {
        void modalEl.offsetWidth;
        const r2 = modalEl.getBoundingClientRect();
        if (r2.bottom <= target + 1) break;
        const cur = rootEl.getBoundingClientRect().height;
        const next = cur - (r2.bottom - target);
        if (next <= MIN_AVAIL_PX || next >= cur) break;
        rootEl.style.maxHeight = `${Math.floor(next)}px`;
        void modalEl.offsetWidth;
        const r3 = modalEl.getBoundingClientRect();
        const delta3 = Math.round(r3.top - topLimit);
        if (delta3 !== 0) {
          applied += delta3;
          applyShift(applied);
        }
      }
    }
    {
      const MARGIN = 12;
      const er = el.getBoundingClientRect();
      const cr = rootEl.getBoundingClientRect();
      let to = null;
      if (er.top < cr.top) to = rootEl.scrollTop + (er.top - cr.top - MARGIN);
      else if (er.bottom > cr.bottom) to = rootEl.scrollTop + (er.bottom - cr.bottom + MARGIN);
      if (to != null) rootEl.scrollTo({ top: to, behavior: "auto" });
    }
  };
  const onFocusIn = (e) => {
    const el = e.target;
    if (!el || !isSoftKeyboardTarget(el)) return;
    activeInput = el;
    focusViewportH = window.innerHeight;
    awaitingRise = !vvReportsKeyboard() && !viewportResized;
    if (mode === "top" && awaitingRise) {
      window.setTimeout(liftActive, 40);
    }
    window.setTimeout(liftActive, delayMs);
  };
  const onFocusOut = () => {
    activeInput = null;
    window.setTimeout(liftActive, delayMs);
  };
  const onViewportResize = () => {
    if (!vvReportsKeyboard()) awaitingRise = false;
    if (activeInput) liftActive();
  };
  let containerOverflow = "";
  const modalContainer = modalEl.parentElement;
  const containerLocked = mode === "top" && !!modalContainer && modalContainer !== document.body;
  if (containerLocked && modalContainer) {
    containerOverflow = modalContainer.style.overflow;
    modalContainer.style.overflow = "hidden";
  }
  rootEl.addEventListener("focusin", onFocusIn);
  rootEl.addEventListener("focusout", onFocusOut);
  window.visualViewport?.addEventListener("resize", onViewportResize);
  return {
    reset,
    dispose() {
      if (disposed) return;
      disposed = true;
      rootEl.removeEventListener("focusin", onFocusIn);
      rootEl.removeEventListener("focusout", onFocusOut);
      window.visualViewport?.removeEventListener("resize", onViewportResize);
      if (containerLocked && modalContainer) modalContainer.style.overflow = containerOverflow;
      activeInput = null;
      reset();
    }
  };
}

// src/diagLogModal.ts
var LEVELS = ["ALL", "ERROR", "WARN", "INFO", "DEBUG"];
var TONE = {
  ERROR: "var(--color-red)",
  WARN: "var(--color-orange)",
  INFO: "var(--color-blue)",
  DEBUG: "var(--text-faint)"
};
function lineLevel(line) {
  return line.split(/\s+/)[1] ?? null;
}
var DiagLogModal = class extends InstantCloseModal {
  level = "ALL";
  keyword = "";
  listEl;
  constructor(app) {
    super(app);
  }
  async onOpen() {
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian3.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    const { contentEl } = this;
    contentEl.empty();
    bindEnterToBlur(contentEl);
    contentEl.createEl("h2", { text: t("diaglog.title") }).addClass("accounting-modal-title");
    const toolbar = contentEl.createDiv({ cls: "accounting-diaglog-toolbar" });
    const seg = toolbar.createDiv({ cls: "accounting-diaglog-seg" });
    for (const l of LEVELS) {
      const b = seg.createEl("button", { text: l === "ALL" ? t("diaglog.all") : l, cls: "accounting-diaglog-seg-btn" });
      b.onclick = () => {
        this.level = l;
        this.updateSegActive(seg);
        void this.render();
      };
    }
    this.updateSegActive(seg);
    const search = toolbar.createEl("input", { cls: "accounting-search-input accounting-diaglog-search" });
    search.placeholder = t("diaglog.search");
    search.oninput = () => {
      this.keyword = search.value;
      void this.render();
    };
    const refresh = toolbar.createEl("button", { text: t("diaglog.refresh"), cls: "accounting-btn accounting-btn-secondary" });
    refresh.onclick = () => void this.render();
    const exportBtn = toolbar.createEl("button", { text: t("diaglog.export"), cls: "accounting-btn accounting-btn-secondary" });
    exportBtn.onclick = async () => {
      try {
        const path = await exportPluginLog();
        new import_obsidian3.Notice(`${t("diaglog.exportDone")}: ${path}`);
      } catch {
        new import_obsidian3.Notice(t("diaglog.exportFail"));
      }
    };
    this.listEl = contentEl.createDiv({ cls: "accounting-diaglog-list" });
    await this.render();
    const closeWrap = contentEl.createDiv({ cls: "accounting-modal-close" });
    const closeBtn = closeWrap.createEl("button", { text: t("common.close"), cls: "accounting-btn-secondary" });
    closeBtn.onclick = () => this.close();
  }
  onClose() {
    this.contentEl.empty();
  }
  updateSegActive(seg) {
    seg.querySelectorAll("button").forEach((b, i) => {
      b.classList.toggle("is-active", LEVELS[i] === this.level);
    });
  }
  async render() {
    const text = await readPluginLogText();
    const kw = this.keyword.trim().toLowerCase();
    const lines = text.split("\n").filter((l) => {
      if (!l.trim()) return false;
      if (this.level !== "ALL" && lineLevel(l) !== this.level) return false;
      if (kw && !l.toLowerCase().includes(kw)) return false;
      return true;
    });
    this.listEl.empty();
    if (lines.length === 0) {
      this.listEl.createEl("div", { text: t("diaglog.empty"), cls: "accounting-diaglog-empty" });
      return;
    }
    for (const ln of lines) {
      const lv = lineLevel(ln);
      const color = lv && TONE[lv] || "inherit";
      const div = this.listEl.createDiv({ text: ln, cls: "accounting-diaglog-line" });
      div.style.color = color;
    }
  }
};

// src/ledgerHeader.ts
var import_obsidian4 = require("obsidian");
var LedgerSwitchModal = class extends InstantCloseModal {
  constructor(app, current, ledgers, onPick) {
    super(app);
    this.current = current;
    this.ledgers = ledgers;
    this.onPick = onPick;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-ledger-switch-modal");
    this.modalEl.addClass("accounting-sub-modal");
    contentEl.createEl("h2", { text: t("entry.switchLedger") });
    if (this.ledgers.length === 0) {
      contentEl.createEl("p", { text: t("entry.switchLedgerEmpty"), cls: "accounting-ledger-empty" });
      const emptyCloseWrap = contentEl.createDiv({ cls: "accounting-modal-close" });
      const emptyClose = emptyCloseWrap.createEl("button", { text: t("common.close"), cls: "accounting-btn-secondary" });
      emptyClose.onclick = () => this.close();
      return;
    }
    const card = contentEl.createDiv({ cls: "accounting-ledger-card" });
    if (!this.ledgers.some((l) => l.name === this.current)) {
      card.createEl("p", { text: t("entry.switchLedgerNoneCurrent"), cls: "accounting-ledger-empty" });
    }
    const list = card.createDiv({ cls: "accounting-ledger-list" });
    for (const { name, alias } of this.ledgers) {
      const isCurrent = name === this.current;
      const item = list.createDiv({ cls: "accounting-ledger-item" });
      if (isCurrent) {
        item.classList.add("accounting-ledger-current");
      } else {
        item.classList.add("accounting-ledger-pickable");
      }
      const info = item.createDiv({ cls: "accounting-ledger-info" });
      info.createEl("div", { text: alias, cls: "accounting-ledger-name" });
      info.createEl("div", { text: ObsidianDataAdapter.formatLedgerName(name), cls: "accounting-ledger-folder" });
      if (isCurrent) {
        item.createEl("span", { text: t("entry.switchLedgerCurrent"), cls: "accounting-ledger-badge" });
      } else {
        item.createEl("span", { text: "\u203A", cls: "accounting-ledger-chevron" });
        item.onclick = () => {
          this.close();
          this.onPick(name);
        };
      }
    }
    const closeWrap = contentEl.createDiv({ cls: "accounting-modal-close" });
    const closeBtn = closeWrap.createEl("button", { text: t("common.close"), cls: "accounting-btn-secondary" });
    closeBtn.onclick = () => this.close();
  }
  onClose() {
    this.contentEl.empty();
  }
};
function mountLedgerPill(modalEl, app, adapter, alias, onPick) {
  const pill = modalEl.createDiv({ cls: "accounting-entry-ledger accounting-entry-ledger-clickable" });
  pill.createEl("span", { cls: "accounting-entry-ledger-name", text: alias });
  pill.createEl("span", { cls: "accounting-entry-ledger-caret", text: "\u25BE" });
  pill.onclick = async () => {
    try {
      const names = await adapter.listLedgers();
      const ledgers = await Promise.all(
        names.map(async (name) => ({ name, alias: await adapter.readLedgerAlias(name) }))
      );
      new LedgerSwitchModal(app, adapter.activeLedger, ledgers, onPick).open();
    } catch {
    }
  };
  return pill;
}

// src/ledgerPasswordModal.ts
var import_obsidian5 = require("obsidian");
var LedgerPasswordModal = class extends InstantCloseModal {
  constructor(app, props, onSubmit, onCancel) {
    super(app);
    this.props = props;
    this.onSubmit = onSubmit;
    this.onCancel = onCancel;
  }
  errorEl;
  bodyEl;
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian5.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    const title = this.props.mode === "unlock" ? t("settings.password.unlockTitle", { name: this.props.alias }) : this.props.mode === "set" ? t("settings.password.setTitle") : this.props.mode === "change" ? t("settings.password.changeTitle") : t("settings.password.removeTitle");
    contentEl.createEl("h2", { text: title });
    if (this.props.mode === "unlock") {
      contentEl.createEl("p", { text: t("settings.password.unlockHint"), cls: "accounting-ledger-empty" });
    } else if (this.props.mode === "set") {
      contentEl.createEl("p", { text: t("settings.password.setHint"), cls: "accounting-ledger-empty" });
    } else if (this.props.mode === "change") {
      contentEl.createEl("p", { text: t("settings.password.changeHint", { name: this.props.alias }), cls: "accounting-ledger-empty" });
    } else {
      contentEl.createEl("p", { text: t("settings.password.removeHint", { name: this.props.alias }), cls: "accounting-ledger-empty" });
    }
    this.bodyEl = contentEl.createDiv();
    this.renderBody();
    this.errorEl = contentEl.createDiv({ cls: "accounting-ledger-empty" });
    this.errorEl.style.color = "var(--text-error)";
    this.errorEl.style.display = "none";
    const actions = contentEl.createDiv("accounting-modal-actions");
    const cancelBtn = actions.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancelBtn.onclick = () => {
      this.onCancel();
      this.close();
    };
    const isRemove = this.props.mode === "remove";
    const submitText = this.props.mode === "unlock" ? t("settings.password.unlock") : isRemove ? t("settings.password.removeBtn") : t("common.confirm");
    const submitBtn = actions.createEl("button", {
      text: submitText,
      cls: isRemove ? "accounting-btn-danger" : "accounting-btn-primary"
    });
    submitBtn.onclick = async () => {
      await this.handleSubmit(submitBtn);
    };
    setTimeout(() => this.firstInput()?.focus(), 0);
  }
  firstInput() {
    return this.bodyEl.querySelector("input");
  }
  renderBody() {
    this.bodyEl.empty();
    if (this.props.mode === "change" || this.props.mode === "remove") {
      this.makeInput("old", t("settings.password.oldPlaceholder"), "password");
    }
    if (this.props.mode !== "remove") {
      this.makeInput("new", t("settings.password.newPlaceholder"), "password");
    }
    if (this.props.mode === "set" || this.props.mode === "change") {
      this.makeInput("confirm", t("settings.password.confirmPlaceholder"), "password");
    }
  }
  makeInput(key, placeholder, type) {
    const input = this.bodyEl.createEl("input", { type, cls: "accounting-ledger-input" });
    input.placeholder = placeholder;
    input.dataset["field"] = key;
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const submit = this.contentEl.querySelector(".accounting-btn-primary, .accounting-btn-danger");
        submit?.click();
      }
    });
    return input;
  }
  readField(key) {
    const el = this.bodyEl.querySelector(`input[data-field="${key}"]`);
    return el ? el.value : "";
  }
  showError(msg) {
    this.errorEl.textContent = msg;
    this.errorEl.style.display = "block";
  }
  async handleSubmit(submitBtn) {
    const mode = this.props.mode;
    const newPwd = this.readField("new");
    if (mode === "set") {
      if (newPwd.trim().length === 0) {
        this.showError(t("settings.password.empty"));
        return;
      }
      const confirm2 = this.readField("confirm");
      if (newPwd !== confirm2) {
        this.showError(t("settings.password.mismatch"));
        return;
      }
    } else if (mode === "change") {
      const confirm2 = this.readField("confirm");
      if (newPwd !== confirm2) {
        this.showError(t("settings.password.mismatch"));
        return;
      }
    } else if (mode === "unlock" && newPwd.length === 0) {
      this.showError(t("settings.password.empty"));
      return;
    } else if (mode === "remove" && this.readField("old").length === 0) {
      this.showError(t("settings.password.empty"));
      return;
    }
    const old = this.readField("old");
    submitBtn.disabled = true;
    const prevText = submitBtn.textContent;
    submitBtn.textContent = t("settings.password.verifying");
    try {
      const err = await this.onSubmit({ old: old || void 0, new: newPwd });
      if (err) {
        this.showError(err);
      } else {
        this.close();
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = prevText;
    }
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/balanceModal.ts
var import_obsidian13 = require("obsidian");

// src/accountActionModal.ts
var import_obsidian8 = require("obsidian");

// src/accountPropertiesModal.ts
var import_obsidian6 = require("obsidian");
var AccountPropertiesModal = class extends InstantCloseModal {
  constructor(app, adapter, account, accounts, categories, accountTypeSettings, onSaved) {
    super(app);
    this.adapter = adapter;
    this.account = account;
    this.accounts = accounts;
    this.categories = categories;
    this.accountTypeSettings = accountTypeSettings;
    this.onSaved = onSaved;
  }
  nameEl;
  typeEl;
  openingEl;
  currencyEl;
  noteEl;
  tagEl;
  tagChipsEl;
  creditLimitEl;
  billingDayEl;
  repaymentEl;
  parentEl;
  rateEl;
  maturityEl;
  riskLevelEl;
  liquidityLevelEl;
  excludeEl;
  excludeHintEl;
  creditBlockEl;
  footerEl;
  editing = false;
  rates = {};
  baseCurrency = "CNY";
  keyboardAvoidance;
  async onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    try {
      this.rates = await this.adapter.readRates();
      this.baseCurrency = await this.adapter.readBaseCurrency();
    } catch {
    }
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian6.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    contentEl.addClass("accounting-adjust-modal");
    contentEl.createEl("div", { text: t("account.properties.title", { name: this.account.name }), cls: "accounting-adjust-title" });
    const nameRow = this.row(t("account.field.name"));
    this.nameEl = this.input(nameRow, "text");
    const typeRow = this.row(t("account.field.type"));
    this.typeEl = this.select(typeRow);
    this.typeEl.onchange = () => this.toggleCredit();
    const openRow = this.row(t("account.field.openingBalance"));
    this.openingEl = this.input(openRow, "number", "0.01");
    const curRow = this.row(t("account.field.currencyLocked"));
    this.currencyEl = this.currencySelect(curRow);
    this.currencyEl.title = t("account.field.currencyLockedHint");
    const noteRow = this.row(t("account.field.note"));
    this.noteEl = this.input(noteRow, "text");
    const tagRow = this.row(t("account.field.tag"));
    this.tagEl = this.input(tagRow, "text");
    this.tagEl.placeholder = t("account.tagPlaceholder");
    const tagChipsRow = contentEl.createDiv({ cls: "accounting-tag-chips-row" });
    this.tagChipsEl = renderTagChips(tagChipsRow, this.accounts, this.tagEl, accountTagSuggestions(this.categories, this.accounts)) ?? tagChipsRow;
    this.tagChipsEl.style.display = "none";
    const parentRow = this.row(t("account.field.parentAccount"));
    this.parentEl = parentRow.createEl("select", { cls: "accounting-adjust-input" });
    this.parentEl.createEl("option", { text: t("account.parentNoneOption"), value: "" });
    for (const a of this.accounts.filter((x) => !x.parentAccountId && x.id !== this.account.id)) {
      this.parentEl.createEl("option", { text: a.name, value: a.id });
    }
    const rateRow = this.row(t("account.field.expectedRate"));
    this.rateEl = this.input(rateRow, "number", "0.01");
    this.rateEl.min = "0";
    this.rateEl.max = "100";
    this.rateEl.placeholder = t("account.expectedRatePlaceholder");
    this.rateEl.title = t("account.rateHint");
    const matRow = this.row(t("account.field.maturityDate"));
    this.maturityEl = this.input(matRow, "date");
    const riskRow = this.row(t("account.field.riskLevel"));
    this.riskLevelEl = riskRow.createEl("select", { cls: "accounting-adjust-input" });
    this.riskLevelEl.createEl("option", { text: t("account.riskLevelNone"), value: "" });
    for (const r of RISK_LEVELS) {
      this.riskLevelEl.createEl("option", { text: r, value: r });
    }
    const liquidityRow = this.row(t("account.field.liquidityLevel"));
    this.liquidityLevelEl = liquidityRow.createEl("select", { cls: "accounting-adjust-input" });
    this.liquidityLevelEl.createEl("option", { text: t("account.liquidityLevelNone"), value: "" });
    for (const l of LIQUIDITY_LEVELS) {
      this.liquidityLevelEl.createEl("option", { text: l, value: l });
    }
    const offStatsRow = this.row(t("account.field.excludeFromStats"));
    this.excludeEl = offStatsRow.createEl("input", { cls: "accounting-adjust-checkbox", attr: { type: "checkbox" } });
    this.excludeEl.addEventListener("change", () => {
      this.excludeHintEl.setText(this.excludeEl.checked ? t("account.excludeFromStatsOn") : t("account.excludeFromStatsOff"));
    });
    this.excludeHintEl = offStatsRow.createEl("span", { text: "", cls: "accounting-adjust-check-hint" });
    this.creditBlockEl = contentEl.createDiv({ cls: "accounting-credit-block" });
    const clRow = this.row(t("account.field.creditLimit"), this.creditBlockEl);
    this.creditLimitEl = this.input(clRow, "number", "0.01");
    const bdRow = this.row(t("account.field.billingDay"), this.creditBlockEl);
    this.billingDayEl = this.input(bdRow, "number");
    this.billingDayEl.min = "1";
    this.billingDayEl.max = "31";
    this.billingDayEl.placeholder = "1-31";
    const rdRow = this.row(t("account.field.repaymentDay"), this.creditBlockEl);
    this.repaymentEl = this.input(rdRow, "number");
    this.repaymentEl.min = "1";
    this.repaymentEl.max = "31";
    this.repaymentEl.placeholder = "1-31";
    contentEl.createEl("div", {
      text: t("account.properties.timestamps", { created: fmtTime(this.account.createdAt), modified: fmtTime(this.account.updatedAt) }),
      cls: "accounting-adjust-current"
    });
    this.footerEl = contentEl.createDiv({ cls: "accounting-adjust-footer" });
    this.refillFrom(this.account);
    this.setEditable(false);
    this.renderFooter();
    contentEl.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (this.editing) this.cancelEdit();
        else this.close();
      }
    });
    bindEnterToBlur(contentEl);
    this.keyboardAvoidance = bindKeyboardAvoidance({
      rootEl: contentEl,
      modalEl: this.modalEl,
      mode: "top"
    });
  }
  row(label, parent) {
    const host = parent ?? this.contentEl;
    const r = host.createDiv({ cls: "accounting-adjust-row" });
    r.createEl("label", { text: label, cls: "accounting-adjust-label" });
    return r;
  }
  input(parent, type, step) {
    const el = parent.createEl("input", { cls: "accounting-adjust-input" });
    el.type = type;
    if (step) el.step = step;
    if (type === "number") el.inputMode = "decimal";
    return el;
  }
  select(parent) {
    const el = parent.createEl("select", { cls: "accounting-adjust-input" });
    for (const at of this.accountTypeSettings.types) {
      el.createEl("option", { text: displayTypeLabel2(at.type, at.label), value: at.type });
    }
    return el;
  }
  currencySelect(parent) {
    const el = parent.createEl("select", { cls: "accounting-adjust-input" });
    const currencies = currencyOptions(this.rates, this.accounts, this.baseCurrency);
    for (const c of currencies) {
      el.createEl("option", { text: c, value: c });
    }
    return el;
  }
  toggleCredit() {
    this.creditBlockEl.style.display = this.typeEl.value === "credit" ? "" : "none";
  }
  /** 用指定账户的值重填所有字段（初始填充 / 取消恢复 / 保存后刷新查看态） */
  refillFrom(a) {
    this.nameEl.value = a.name;
    for (const opt of Array.from(this.typeEl.options)) {
      opt.selected = opt.value === a.type;
    }
    this.openingEl.value = String(a.openingBalance);
    for (const opt of Array.from(this.currencyEl.options)) {
      opt.selected = opt.value === (a.currency || "CNY");
    }
    this.noteEl.value = a.note ?? "";
    this.tagEl.value = a.tag ?? "";
    this.creditLimitEl.value = a.creditLimit != null ? String(a.creditLimit) : "";
    this.billingDayEl.value = a.billingDay != null ? String(a.billingDay) : "";
    this.repaymentEl.value = a.repaymentDay != null ? String(a.repaymentDay) : "";
    this.parentEl.value = a.parentAccountId ?? "";
    if (a.parentAccountId && this.parentEl.value !== a.parentAccountId) {
      this.parentEl.createEl("option", { text: a.parentAccountId, value: a.parentAccountId });
      this.parentEl.value = a.parentAccountId;
    }
    this.rateEl.value = a.expectedRate != null ? String(Math.round(a.expectedRate * 100 * 1e6) / 1e6) : "";
    this.maturityEl.value = a.maturityDate ?? "";
    this.riskLevelEl.value = a.riskLevel ?? "";
    this.liquidityLevelEl.value = a.liquidityLevel ?? "";
    this.excludeEl.checked = a.excludeFromStats === true;
    this.excludeHintEl.setText(this.excludeEl.checked ? t("account.excludeFromStatsOn") : t("account.excludeFromStatsOff"));
    this.toggleCredit();
  }
  /** 切换查看/编辑态：禁用或启用所有字段（币种除外——创建后不可变更，始终只读）；标签 chips 仅编辑态显示 */
  setEditable(editable) {
    this.editing = editable;
    const els = [
      this.nameEl,
      this.typeEl,
      this.openingEl,
      this.noteEl,
      this.tagEl,
      this.creditLimitEl,
      this.billingDayEl,
      this.repaymentEl,
      this.parentEl,
      this.rateEl,
      this.maturityEl,
      this.riskLevelEl,
      this.liquidityLevelEl,
      this.excludeEl
    ];
    for (const el of els) el.disabled = !editable;
    this.currencyEl.disabled = true;
    this.tagChipsEl.style.display = editable ? "" : "none";
  }
  /** 按当前态重渲染底部按钮：查看态=「关闭 / 编辑」，编辑态=「取消 / 保存」 */
  renderFooter() {
    this.footerEl.empty();
    if (this.editing) {
      const cancel = this.footerEl.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
      cancel.onclick = () => this.cancelEdit();
      const save = this.footerEl.createEl("button", { text: t("common.save"), cls: "accounting-btn-primary" });
      save.onclick = () => void this.submit();
    } else {
      const close = this.footerEl.createEl("button", { text: t("common.close"), cls: "accounting-btn-secondary" });
      close.onclick = () => this.close();
      const edit = this.footerEl.createEl("button", { text: t("common.edit"), cls: "accounting-btn-primary" });
      edit.onclick = () => this.enterEdit();
    }
  }
  enterEdit() {
    this.setEditable(true);
    this.renderFooter();
    this.nameEl.focus();
    this.nameEl.select();
  }
  /** 取消编辑：恢复字段为账户当前值，回查看态 */
  cancelEdit() {
    this.refillFrom(this.account);
    this.setEditable(false);
    this.renderFooter();
    this.keyboardAvoidance?.reset();
  }
  async submit() {
    const rateRaw = this.rateEl.value.trim();
    const rateNum = rateRaw ? Number(rateRaw) : Number.NaN;
    if (rateRaw && (!Number.isFinite(rateNum) || rateNum < 0 || rateNum > 100)) {
      new import_obsidian6.Notice(t("account.err.rateRange"));
      return;
    }
    const effectiveName = this.nameEl.value.trim() || this.account.name;
    if (accountNameExists(this.accounts, effectiveName, this.account.id)) {
      new import_obsidian6.Notice(t("account.err.nameExists"));
      return;
    }
    const edits = {
      name: this.nameEl.value,
      type: this.typeEl.value,
      openingBalance: this.openingEl.value,
      currency: this.currencyEl.value || "CNY",
      note: this.noteEl.value,
      tag: this.tagEl.value,
      creditLimit: this.creditLimitEl.value,
      billingDay: this.billingDayEl.value,
      repaymentDay: this.repaymentEl.value,
      parentAccountId: this.parentEl.value,
      expectedRate: this.rateEl.value,
      maturityDate: this.maturityEl.value,
      riskLevel: this.riskLevelEl.value,
      liquidityLevel: this.liquidityLevelEl.value,
      excludeFromStats: this.excludeEl.checked
    };
    const updated = applyAccountEdits(this.account, edits, nowISO());
    try {
      await this.adapter.writeMeta({
        accounts: this.accounts.map((a) => a.id === this.account.id ? updated : a),
        categories: this.categories
      });
      new import_obsidian6.Notice(t("account.properties.savedNotif"), 2e3);
      this.account = updated;
      this.onSaved();
      this.refillFrom(this.account);
      this.setEditable(false);
      this.renderFooter();
      this.keyboardAvoidance?.reset();
    } catch (err) {
      new import_obsidian6.Notice(t("entry.saveFailed", { msg: formatError(err) }));
    }
  }
  onClose() {
    this.keyboardAvoidance?.dispose();
    this.keyboardAvoidance = void 0;
    this.contentEl.empty();
  }
};
function fmtTime(iso) {
  if (!iso) return "\u2014";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// src/accountMergeModal.ts
var import_obsidian7 = require("obsidian");
var AccountMergeModal = class extends InstantCloseModal {
  constructor(app, adapter, source, allAccounts, onDone) {
    super(app);
    this.adapter = adapter;
    this.source = source;
    this.allAccounts = allAccounts;
    this.onDone = onDone;
  }
  targetSelect;
  errorEl;
  submitting = false;
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian7.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    contentEl.createEl("h2", { text: t("account.merge.title") });
    contentEl.createEl("div", {
      text: t("account.merge.intro", { name: this.source.name }),
      cls: "accounting-ledger-folder"
    });
    contentEl.createEl("div", {
      text: t("account.merge.currencyHint", { cur: this.source.currency }),
      cls: "accounting-ledger-folder"
    });
    const targets = this.allAccounts.filter((a) => a.id !== this.source.id && canMergeAccount(this.source, a));
    this.targetSelect = contentEl.createEl("select", { cls: "accounting-ledger-input" });
    this.targetSelect.createEl("option", { value: "", text: t("account.merge.targetPlaceholder") });
    for (const tgt of targets) {
      this.targetSelect.createEl("option", {
        value: tgt.id,
        text: tgt.active === false ? t("account.merge.targetHidden", { name: tgt.name }) : tgt.name
      });
    }
    this.errorEl = contentEl.createEl("div", { cls: "accounting-ledger-error" });
    const actions = contentEl.createDiv("accounting-modal-actions");
    const cancelBtn = actions.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancelBtn.onclick = () => this.close();
    const submitBtn = actions.createEl("button", { text: t("account.merge.confirmBtn"), cls: "accounting-btn-primary" });
    submitBtn.onclick = () => void this.submit();
    setTimeout(() => this.targetSelect.focus(), 0);
  }
  async submit() {
    if (this.submitting) return;
    const toId = this.targetSelect.value;
    if (!toId) {
      this.errorEl.setText(t("account.merge.errNoTarget"));
      return;
    }
    const target = this.allAccounts.find((a) => a.id === toId);
    const targetName = target?.name ?? toId;
    if (!confirm(
      t("account.merge.confirmMsg", { source: this.source.name, target: targetName })
    )) {
      return;
    }
    this.submitting = true;
    try {
      const events = await this.adapter.loadLog();
      const meta = await this.adapter.readMeta();
      const plan = planMergeAccount({
        events,
        accounts: meta.accounts,
        fromId: this.source.id,
        toId,
        now: nowISO()
      });
      if (plan.events.length > 0) {
        await this.adapter.backup("pre-merge");
        await this.adapter.appendEvents(plan.events);
      }
      await this.adapter.writeMeta({ accounts: plan.accounts, categories: meta.categories });
      const parts = [t("account.merge.resultRewritten", { n: plan.rewritten })];
      if (plan.deleted > 0) parts.push(t("account.merge.resultDeleted", { n: plan.deleted }));
      parts.push(t("account.merge.resultMerged", { source: this.source.name, target: targetName }));
      new import_obsidian7.Notice(parts.join(t("account.merge.resultSep")));
      this.close();
      this.onDone();
    } catch (err) {
      this.submitting = false;
      console.error("\u5408\u5E76\u8D26\u6237\u5931\u8D25:", err);
      this.errorEl.setText(t("account.merge.failed", { msg: formatError(err) }));
    }
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/accountActionModal.ts
var AccountActionModal = class extends InstantCloseModal {
  constructor(app, adapter, account, accounts, categories, accountTypeSettings, navCtx, onSaved, closeSelf) {
    super(app);
    this.adapter = adapter;
    this.account = account;
    this.accounts = accounts;
    this.categories = categories;
    this.accountTypeSettings = accountTypeSettings;
    this.navCtx = navCtx;
    this.onSaved = onSaved;
    this.closeSelf = closeSelf;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian8.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    contentEl.createEl("div", { text: this.account.name, cls: "accounting-action-title" });
    const grid = contentEl.createDiv({ cls: "accounting-action-grid" });
    const tile = (icon, label) => {
      const btn = grid.createEl("button", { cls: "accounting-action-tile" });
      btn.createEl("span", { text: icon, cls: "accounting-action-tile-icon" });
      btn.createEl("span", { text: label, cls: "accounting-action-tile-text" });
      return btn;
    };
    const entryItem = tile("\u270F\uFE0F", t("account.action.entry"));
    entryItem.onclick = () => {
      this.close();
      this.navCtx.openEntry(slideDirection("balance", "entry"), this.account.id, this.closeSelf);
    };
    const txItem = tile("\u{1F4CB}", t("account.action.viewTx"));
    txItem.onclick = () => {
      this.close();
      this.navCtx.openList(this.account.id, void 0, true, void 0, this.onSaved);
    };
    const propItem = tile("\u2139\uFE0F", t("account.action.viewProps"));
    propItem.onclick = () => {
      this.close();
      new AccountPropertiesModal(
        this.app,
        this.adapter,
        this.account,
        this.accounts,
        this.categories,
        this.accountTypeSettings,
        this.onSaved
      ).open();
    };
    const nextActive = !this.account.active;
    const toggleActiveItem = tile(nextActive ? "\u{1F441}\uFE0F" : "\u{1F648}", nextActive ? t("account.action.enable") : t("account.action.hide"));
    toggleActiveItem.onclick = () => {
      if (!nextActive && !confirm(t("account.action.hideConfirm", { name: this.account.name }))) return;
      void this.toggleAccountActive(nextActive);
    };
    if (this.accounts.filter((a) => a.id !== this.account.id).length > 0) {
      const mergeItem = tile("\u21C4", t("account.action.merge"));
      mergeItem.onclick = () => {
        this.close();
        new AccountMergeModal(this.app, this.adapter, this.account, this.accounts, this.onSaved).open();
      };
    }
    const closeWrap = contentEl.createDiv({ cls: "accounting-modal-close" });
    const closeBtn = closeWrap.createEl("button", { text: t("common.close"), cls: "accounting-btn-secondary" });
    closeBtn.onclick = () => this.close();
  }
  async toggleAccountActive(active) {
    try {
      const meta = await this.adapter.readMeta();
      const target = meta.accounts.find((a) => a.id === this.account.id);
      if (!target) {
        new import_obsidian8.Notice(t("account.action.notFound"));
        this.close();
        this.onSaved();
        return;
      }
      await this.adapter.writeMeta({
        accounts: meta.accounts.map((a) => a.id === this.account.id ? { ...a, active } : a),
        categories: meta.categories
      });
      new import_obsidian8.Notice(active ? t("account.action.enabledNotif", { name: target.name }) : t("account.action.hiddenNotif", { name: target.name }), 2e3);
      this.close();
      this.onSaved();
    } catch (err) {
      new import_obsidian8.Notice(t("account.action.updateFailed", { msg: formatError(err) }));
    }
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/accountCreateModal.ts
var import_obsidian9 = require("obsidian");
var AccountCreateModal = class extends InstantCloseModal {
  constructor(app, adapter, accounts, categories, accountTypeSettings, onSaved) {
    super(app);
    this.adapter = adapter;
    this.accounts = accounts;
    this.categories = categories;
    this.accountTypeSettings = accountTypeSettings;
    this.onSaved = onSaved;
  }
  nameEl;
  typeEl;
  openingEl;
  currencyEl;
  noteEl;
  tagEl;
  creditLimitEl;
  billingDayEl;
  repaymentEl;
  parentEl;
  rateEl;
  maturityEl;
  riskLevelEl;
  liquidityLevelEl;
  excludeEl;
  excludeHintEl;
  creditBlockEl;
  footerEl;
  rates = {};
  baseCurrency = "CNY";
  keyboardAvoidance;
  async onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    try {
      this.rates = await this.adapter.readRates();
      this.baseCurrency = await this.adapter.readBaseCurrency();
    } catch {
    }
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian9.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    contentEl.addClass("accounting-adjust-modal");
    bindEnterToBlur(contentEl);
    contentEl.createEl("div", { text: t("account.create.title"), cls: "accounting-adjust-title" });
    const nameRow = this.row(t("account.field.name"));
    this.nameEl = this.input(nameRow, "text");
    const typeRow = this.row(t("account.field.type"));
    this.typeEl = this.select(typeRow);
    this.typeEl.onchange = () => this.toggleCredit();
    const openRow = this.row(t("account.field.openingBalance"));
    this.openingEl = this.input(openRow, "number", "0.01");
    const curRow = this.row(t("account.field.currency"));
    this.currencyEl = this.currencySelect(curRow);
    const noteRow = this.row(t("account.field.note"));
    this.noteEl = this.input(noteRow, "text");
    const tagRow = this.row(t("account.field.tag"));
    this.tagEl = this.input(tagRow, "text");
    this.tagEl.placeholder = t("account.tagPlaceholder");
    const tagChipsRow = contentEl.createDiv({ cls: "accounting-tag-chips-row" });
    renderTagChips(tagChipsRow, this.accounts, this.tagEl, accountTagSuggestions(this.categories, this.accounts));
    const parentRow = this.row(t("account.field.parentAccount"));
    this.parentEl = parentRow.createEl("select", { cls: "accounting-adjust-input" });
    this.parentEl.createEl("option", { text: t("account.parentNoneOption"), value: "" });
    for (const a of this.accounts.filter((x) => !x.parentAccountId)) {
      this.parentEl.createEl("option", { text: a.name, value: a.id });
    }
    const rateRow = this.row(t("account.field.expectedRate"));
    this.rateEl = this.input(rateRow, "number", "0.01");
    this.rateEl.min = "0";
    this.rateEl.max = "100";
    this.rateEl.placeholder = t("account.expectedRatePlaceholder");
    this.rateEl.title = t("account.rateHint");
    const matRow = this.row(t("account.field.maturityDate"));
    this.maturityEl = this.input(matRow, "date");
    const riskRow = this.row(t("account.field.riskLevel"));
    this.riskLevelEl = riskRow.createEl("select", { cls: "accounting-adjust-input" });
    this.riskLevelEl.createEl("option", { text: t("account.riskLevelNone"), value: "" });
    for (const r of RISK_LEVELS) {
      this.riskLevelEl.createEl("option", { text: r, value: r });
    }
    const liquidityRow = this.row(t("account.field.liquidityLevel"));
    this.liquidityLevelEl = liquidityRow.createEl("select", { cls: "accounting-adjust-input" });
    this.liquidityLevelEl.createEl("option", { text: t("account.liquidityLevelNone"), value: "" });
    for (const l of LIQUIDITY_LEVELS) {
      this.liquidityLevelEl.createEl("option", { text: l, value: l });
    }
    const offStatsRow = this.row(t("account.field.excludeFromStats"));
    this.excludeEl = offStatsRow.createEl("input", { cls: "accounting-adjust-checkbox", attr: { type: "checkbox" } });
    this.excludeHintEl = offStatsRow.createEl("span", { text: t("account.excludeFromStatsOff"), cls: "accounting-adjust-check-hint" });
    this.excludeEl.addEventListener("change", () => {
      this.excludeHintEl.setText(this.excludeEl.checked ? t("account.excludeFromStatsOn") : t("account.excludeFromStatsOff"));
    });
    this.creditBlockEl = contentEl.createDiv({ cls: "accounting-credit-block" });
    const clRow = this.row(t("account.field.creditLimit"), this.creditBlockEl);
    this.creditLimitEl = this.input(clRow, "number", "0.01");
    const bdRow = this.row(t("account.field.billingDay"), this.creditBlockEl);
    this.billingDayEl = this.input(bdRow, "number");
    this.billingDayEl.min = "1";
    this.billingDayEl.max = "31";
    this.billingDayEl.placeholder = "1-31";
    const rdRow = this.row(t("account.field.repaymentDay"), this.creditBlockEl);
    this.repaymentEl = this.input(rdRow, "number");
    this.repaymentEl.min = "1";
    this.repaymentEl.max = "31";
    this.repaymentEl.placeholder = "1-31";
    this.footerEl = contentEl.createDiv({ cls: "accounting-adjust-footer" });
    this.initializeDefaults();
    this.renderFooter();
    contentEl.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.close();
      }
    });
    this.keyboardAvoidance = bindKeyboardAvoidance({
      rootEl: contentEl,
      modalEl: this.modalEl,
      mode: "top"
    });
  }
  row(label, parent) {
    const host = parent ?? this.contentEl;
    const r = host.createDiv({ cls: "accounting-adjust-row" });
    r.createEl("label", { text: label, cls: "accounting-adjust-label" });
    return r;
  }
  input(parent, type, step) {
    const el = parent.createEl("input", { cls: "accounting-adjust-input" });
    el.type = type;
    if (step) el.step = step;
    if (type === "number") el.inputMode = "decimal";
    return el;
  }
  select(parent) {
    const el = parent.createEl("select", { cls: "accounting-adjust-input" });
    for (const at of this.accountTypeSettings.types) {
      el.createEl("option", { text: displayTypeLabel2(at.type, at.label), value: at.type });
    }
    return el;
  }
  currencySelect(parent) {
    const el = parent.createEl("select", { cls: "accounting-adjust-input" });
    const currencies = currencyOptions(this.rates, this.accounts, this.baseCurrency);
    for (const c of currencies) {
      el.createEl("option", { text: c, value: c });
    }
    return el;
  }
  toggleCredit() {
    this.creditBlockEl.style.display = this.typeEl.value === "credit" ? "" : "none";
  }
  /** 初始化默认值：币种按界面语言（中文→CNY，其他→USD，偏好不在可选集时回落本位币），类型=第一个启用类型，其他为空 */
  initializeDefaults() {
    const pref = getLocale().toLowerCase().startsWith("zh") ? "CNY" : "USD";
    const opts = Array.from(this.currencyEl.options).map((o) => o.value);
    const defaultCur = opts.includes(pref) ? pref : this.baseCurrency;
    for (const opt of Array.from(this.currencyEl.options)) {
      opt.selected = opt.value === defaultCur;
    }
    const firstEnabled = this.accountTypeSettings.types.find((at) => at.active !== false);
    if (firstEnabled) {
      for (const opt of Array.from(this.typeEl.options)) {
        opt.selected = opt.value === firstEnabled.type;
      }
    }
    this.openingEl.value = "0";
    this.toggleCredit();
    this.nameEl.addEventListener("input", () => this.updateSaveButton());
    this.updateSaveButton();
  }
  /** 更新保存按钮状态（名称为空时禁用） */
  updateSaveButton() {
    const saveBtn = this.footerEl?.querySelector(".accounting-btn-primary");
    if (saveBtn) {
      saveBtn.disabled = !this.nameEl.value.trim();
    }
  }
  /** 渲染底部按钮：取消 / 保存 */
  renderFooter() {
    this.footerEl.empty();
    const cancel = this.footerEl.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancel.onclick = () => this.close();
    const save = this.footerEl.createEl("button", { text: t("common.save"), cls: "accounting-btn-primary" });
    save.disabled = true;
    save.onclick = () => void this.submit();
  }
  async submit() {
    const name = this.nameEl.value.trim();
    if (accountNameExists(this.accounts, name)) {
      new import_obsidian9.Notice(t("account.err.nameExists"));
      return;
    }
    const type = this.typeEl.value;
    const openingBalance = this.openingEl.value;
    const currency = this.currencyEl.value || "CNY";
    const note = this.noteEl.value;
    const tag = this.tagEl.value.trim() || void 0;
    const creditLimit = this.creditLimitEl.value;
    const billingDay = this.billingDayEl.value;
    const repaymentDay = this.repaymentEl.value;
    if (billingDay && (parseInt(billingDay) < 1 || parseInt(billingDay) > 31)) {
      new import_obsidian9.Notice(t("account.err.billingDayRange"));
      return;
    }
    if (repaymentDay && (parseInt(repaymentDay) < 1 || parseInt(repaymentDay) > 31)) {
      new import_obsidian9.Notice(t("account.err.repaymentDayRange"));
      return;
    }
    const rateRaw = this.rateEl.value.trim();
    const rateNum = rateRaw ? Number(rateRaw) : Number.NaN;
    if (rateRaw && (!Number.isFinite(rateNum) || rateNum < 0 || rateNum > 100)) {
      new import_obsidian9.Notice(t("account.err.rateRange"));
      return;
    }
    const id = crypto.randomUUID();
    const now = nowISO();
    const newAccount = {
      id,
      name,
      type,
      openingBalance: parseFloat(openingBalance) || 0,
      currency,
      note: note || void 0,
      tag,
      creditLimit: type === "credit" ? parseFloat(creditLimit) || void 0 : void 0,
      billingDay: type === "credit" ? parseInt(billingDay) || void 0 : void 0,
      repaymentDay: type === "credit" ? parseInt(repaymentDay) || void 0 : void 0,
      parentAccountId: this.parentEl.value || void 0,
      expectedRate: rateRaw && Number.isFinite(rateNum) ? rateNum / 100 : void 0,
      maturityDate: this.maturityEl.value || void 0,
      riskLevel: RISK_LEVELS.includes(this.riskLevelEl.value) ? this.riskLevelEl.value : void 0,
      liquidityLevel: LIQUIDITY_LEVELS.includes(this.liquidityLevelEl.value) ? this.liquidityLevelEl.value : void 0,
      excludeFromStats: this.excludeEl.checked ? true : void 0,
      active: true,
      createdAt: now,
      updatedAt: now
    };
    try {
      await this.adapter.writeMeta({
        accounts: [...this.accounts, newAccount],
        categories: this.categories
      });
      new import_obsidian9.Notice(t("account.createdNotif", { name }), 2e3);
      this.onSaved();
      this.close();
    } catch (err) {
      new import_obsidian9.Notice(t("account.createFailed", { msg: formatError(err) }));
    }
  }
  onClose() {
    this.keyboardAvoidance?.dispose();
    this.keyboardAvoidance = void 0;
    this.contentEl.empty();
  }
};

// src/accountTargetModal.ts
var import_obsidian10 = require("obsidian");
var AccountTargetModal = class extends InstantCloseModal {
  constructor(app, adapter, spec, existingTarget, allTargets, onSaved) {
    super(app);
    this.adapter = adapter;
    this.spec = spec;
    this.existingTarget = existingTarget;
    this.allTargets = allTargets;
    this.onSaved = onSaved;
  }
  targetEl;
  deltaEl;
  errorEl;
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian10.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    contentEl.addClass("accounting-adjust-modal");
    contentEl.createDiv({ text: t("accountsPlan.editTitle", { name: this.spec.name }), cls: "accounting-adjust-title" });
    const current = contentEl.createDiv({ cls: "accounting-adjust-current" });
    current.setText(
      t("accountsPlan.currentBalance", {
        amt: formatMoney(this.spec.current, this.spec.baseCurrency),
        cur: this.spec.baseCurrency
      })
    );
    if (this.spec.kind === "account" && this.spec.currency !== this.spec.baseCurrency && this.spec.native != null) {
      current.createSpan({ text: ` \xB7 ${formatMoney(this.spec.native, this.spec.currency)} ${this.spec.currency}` });
    }
    const row = contentEl.createDiv({ cls: "accounting-adjust-row" });
    row.createEl("label", {
      text: t(this.spec.kind === "group" ? "accountsPlan.groupTargetField" : "accountsPlan.targetField", {
        cur: this.spec.baseCurrency
      }),
      cls: "accounting-adjust-label"
    });
    this.targetEl = row.createEl("input", { cls: "accounting-adjust-input" });
    this.targetEl.type = "text";
    this.targetEl.inputMode = "decimal";
    this.targetEl.value = this.existingTarget != null ? String(this.existingTarget) : "";
    this.targetEl.addEventListener("input", () => this.updateDelta());
    this.targetEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") void this.submit();
      if (e.key === "Escape") this.close();
    });
    this.deltaEl = contentEl.createDiv({ cls: "accounting-adjust-delta" });
    this.updateDelta();
    this.errorEl = contentEl.createDiv();
    const footer = contentEl.createDiv({ cls: "accounting-adjust-footer" });
    const cancel = footer.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancel.onclick = () => this.close();
    const save = footer.createEl("button", { text: t("common.save"), cls: "accounting-btn-primary" });
    save.onclick = () => void this.submit();
    if (this.existingTarget !== void 0) {
      const remove = footer.createEl("button", {
        text: t("accountsPlan.removeTarget"),
        // 弱化：与取消/保存同视觉档（2026-12-22 删除钮弱化口径），confirm 把关
        cls: "accounting-btn-secondary"
      });
      remove.onclick = () => void this.remove();
    }
    window.setTimeout(() => {
      this.targetEl.focus();
      if (this.targetEl.value) this.targetEl.select();
    }, 50);
  }
  updateDelta() {
    const res = evaluateAmount(this.targetEl.value);
    this.deltaEl.removeClass("accounting-plan-diff-short");
    this.deltaEl.removeClass("accounting-plan-diff-near");
    this.deltaEl.removeClass("accounting-plan-diff-excess");
    if (!res.ok || !(res.value > 0)) {
      this.deltaEl.setText(t("accountsPlan.errInvalid"));
      return;
    }
    const target = round2(res.value);
    const ratio = this.spec.current > 0 ? this.spec.current / target : 0;
    const diff = round2(target - this.spec.current);
    if (isPlanMet(ratio) || diff === 0) {
      this.deltaEl.setText(t("accountsPlan.met"));
      this.deltaEl.addClass("accounting-plan-diff-near");
    } else if (diff > 0) {
      this.deltaEl.setText(t("accountsPlan.shortBy", { amt: formatMoney(diff, this.spec.baseCurrency) }));
      this.deltaEl.addClass(planBand(ratio) === "near" ? "accounting-plan-diff-near" : "accounting-plan-diff-short");
    } else if (diff < 0) {
      this.deltaEl.setText(t("accountsPlan.overBy", { amt: formatMoney(-diff, this.spec.baseCurrency) }));
      this.deltaEl.addClass(planBand(ratio) === "excess" ? "accounting-plan-diff-excess" : "accounting-plan-diff-near");
    } else {
      this.deltaEl.setText(t("accountsPlan.met"));
      this.deltaEl.addClass("accounting-plan-diff-near");
    }
  }
  showError(msg) {
    this.errorEl.empty();
    this.errorEl.createDiv({ text: msg, cls: "accounting-error" });
  }
  /** 保存/移除前的最新目标：重读 account-targets.json——构造传入的是渲染时快照，期间桌面端可能经
   *  iCloud 写入新目标，用旧快照整文件覆盖会静默吞掉它们。适配器把读取失败吞成 []：快照明明有目标
   *  却读出空，按读取失败回退快照（宁可保守合并，不让一次写入清空全部目标）。 */
  async freshTargets() {
    const fresh = await this.adapter.readAccountTargets();
    if (fresh.length > 0 || this.allTargets.length === 0) return fresh;
    pluginLogger.warn("targetModal", "\u76EE\u6807\u8BFB\u53D6\u7591\u4F3C\u5931\u8D25\uFF0C\u56DE\u9000\u6E32\u67D3\u65F6\u5FEB\u7167", { fresh: fresh.length, snapshot: this.allTargets.length });
    return this.allTargets;
  }
  async submit() {
    const res = evaluateAmount(this.targetEl.value);
    if (!res.ok || !(res.value > 0)) {
      this.showError(t("accountsPlan.errInvalid"));
      return;
    }
    const amount = round2(res.value);
    if (!(amount > 0)) {
      this.showError(t("accountsPlan.errInvalid"));
      return;
    }
    const base = await this.freshTargets();
    const next = this.spec.kind === "group" ? setGroupTarget(base, this.spec.mode ?? "type-group", this.spec.id, amount) : setAccountTarget(base, this.spec.id, amount);
    await this.adapter.writeAccountTargets(next);
    this.onSaved();
    this.close();
  }
  async remove() {
    const base = await this.freshTargets();
    const next = this.spec.kind === "group" ? removeGroupTarget(base, this.spec.mode ?? "type-group", this.spec.id) : removeAccountTarget(base, this.spec.id);
    await this.adapter.writeAccountTargets(next);
    this.onSaved();
    this.close();
  }
};

// src/adjustBalanceModal.ts
var import_obsidian11 = require("obsidian");

// src/helpDisclosure.ts
var activeHeaderHelp = null;
var headerHelpIdSeq = 0;
function closeHeaderHelp() {
  if (!activeHeaderHelp) return;
  activeHeaderHelp.detail.hidden = true;
  activeHeaderHelp.btn.classList.remove("is-open");
  activeHeaderHelp.btn.setAttribute("aria-expanded", "false");
  activeHeaderHelp = null;
  document.removeEventListener("click", closeHeaderHelp);
}
function appendHeaderHelp(parent, opts) {
  const wrap = parent.createDiv({ cls: `accounting-header-help${opts.cls ? " " + opts.cls : ""}` });
  const btn = wrap.createEl("button", { text: "?", cls: "accounting-help-tip-btn accounting-header-help-btn" });
  btn.type = "button";
  btn.setAttribute("aria-label", opts.ariaLabel ?? t("help.ariaLabel"));
  btn.setAttribute("aria-expanded", "false");
  const detailId = `accounting-header-help-${++headerHelpIdSeq}`;
  const detail = wrap.createEl("div", { text: opts.detail, cls: "accounting-header-help-detail" });
  detail.id = detailId;
  detail.hidden = true;
  btn.setAttribute("aria-controls", detailId);
  wrap.addEventListener("click", (event) => {
    event.stopPropagation();
  });
  btn.onclick = (event) => {
    event.stopPropagation();
    if (activeHeaderHelp?.wrap === wrap) {
      closeHeaderHelp();
      return;
    }
    closeHeaderHelp();
    detail.hidden = false;
    btn.classList.add("is-open");
    btn.setAttribute("aria-expanded", "true");
    activeHeaderHelp = { wrap, btn, detail };
    document.addEventListener("click", closeHeaderHelp);
  };
  return wrap;
}

// src/dateField.ts
function formatDateFieldLabel(value, kind, placeholder) {
  if (!value) return placeholder ?? "";
  const locale = getLocale();
  if (kind === "date") return formatDateDisplay(value, locale);
  const date = value.slice(0, 10);
  const time = value.slice(11, 16);
  return time ? `${formatDateDisplay(date, locale)} ${time}` : formatDateDisplay(date, locale);
}
function createDateField(opts) {
  const wrap = document.createElement("div");
  wrap.addClass("accounting-datefield");
  if (opts.cls) {
    for (const c of opts.cls.split(/\s+/).filter(Boolean)) wrap.addClass(c);
  }
  const input = document.createElement("input");
  input.addClass("accounting-datefield-native");
  input.type = opts.kind;
  input.value = opts.value;
  wrap.appendChild(input);
  const label = wrap.createSpan({ cls: "accounting-datefield-label" });
  const render = () => {
    label.textContent = formatDateFieldLabel(input.value, opts.kind, opts.placeholder);
  };
  render();
  input.addEventListener("change", () => {
    render();
    opts.onChange(input.value);
  });
  input.addEventListener("input", render);
  input.addEventListener("click", () => {
    const el = input;
    try {
      el.showPicker?.();
    } catch {
    }
  });
  return wrap;
}

// src/adjustBalanceModal.ts
var AdjustBalanceModal = class extends InstantCloseModal {
  constructor(app, adapter, account, currentBalance, accounts, categories, onSubmitted, opts) {
    super(app);
    this.adapter = adapter;
    this.account = account;
    this.currentBalance = currentBalance;
    this.accounts = accounts;
    this.categories = categories;
    this.onSubmitted = onSubmitted;
    this.opts = opts;
  }
  targetEl;
  noteEl;
  categoryEl;
  deltaEl;
  errorEl;
  keyboardAvoidance;
  adjustCat = t("seed.category.adjust");
  selectedCategory = this.adjustCat;
  /** 用户是否人工改过分类下拉：改过即以人工为准（方向自动跳默认不再覆盖），
   *  仅当方向翻转使所选分类不再属于新方向时才回落方向默认。 */
  manualCategory = false;
  /** 交易时间（datetime-local 表单值）；默认当前时刻，提交时转本地偏移 ISO 写入 ts */
  tsValue = nowDatetimeLocal();
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian11.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    contentEl.addClass("accounting-adjust-modal");
    const titleRow = contentEl.createDiv({ cls: "accounting-adjust-title-row" });
    titleRow.createEl("div", {
      text: t("adjust.title", { name: this.opts?.displayName ?? this.account.name }),
      cls: "accounting-adjust-title"
    });
    appendHeaderHelp(titleRow, {
      detail: t("adjust.detail"),
      ariaLabel: t("adjust.ariaLabel")
    });
    contentEl.createEl("div", {
      text: t("adjust.currentBalance", { balance: formatMoney(this.currentBalance, this.account.currency) }),
      cls: "accounting-adjust-current"
    });
    const targetRow = contentEl.createDiv({ cls: "accounting-adjust-row" });
    targetRow.createEl("label", { text: t("adjust.targetLabel"), cls: "accounting-adjust-label" });
    this.targetEl = targetRow.createEl("input", { cls: "accounting-adjust-input" });
    this.targetEl.type = "number";
    this.targetEl.step = "0.01";
    this.targetEl.inputMode = "decimal";
    this.targetEl.value = String(round2(this.currentBalance));
    this.targetEl.addEventListener("input", () => this.updateDelta());
    this.targetEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.submit();
      if (e.key === "Escape") this.close();
    });
    this.deltaEl = contentEl.createEl("div", { cls: "accounting-adjust-delta" });
    this.updateDelta();
    const categoryRow = contentEl.createDiv({ cls: "accounting-adjust-row" });
    categoryRow.createEl("label", { text: t("entry.field.category"), cls: "accounting-adjust-label" });
    this.categoryEl = categoryRow.createEl("select", { cls: "accounting-adjust-input" });
    this.categoryEl.addEventListener("change", () => {
      this.manualCategory = true;
      this.selectedCategory = this.categoryEl.value;
    });
    this.renderCategoryOptions();
    const noteRow = contentEl.createDiv({ cls: "accounting-adjust-row" });
    noteRow.createEl("label", { text: t("entry.field.note"), cls: "accounting-adjust-label" });
    this.noteEl = noteRow.createEl("input", { cls: "accounting-adjust-input" });
    this.noteEl.type = "text";
    this.noteEl.placeholder = t("adjust.notePlaceholder");
    this.noteEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.submit();
      if (e.key === "Escape") this.close();
    });
    const timeRow = contentEl.createDiv({ cls: "accounting-adjust-row" });
    timeRow.createEl("label", { text: t("entry.field.ts"), cls: "accounting-adjust-label" });
    timeRow.appendChild(createDateField({
      kind: "datetime-local",
      value: this.tsValue,
      cls: "accounting-adjust-input",
      onChange: (iso) => {
        this.tsValue = iso;
      }
    }));
    this.errorEl = contentEl.createDiv();
    const footer = contentEl.createDiv({ cls: "accounting-adjust-footer" });
    const cancel = footer.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancel.onclick = () => this.close();
    const submit = footer.createEl("button", { text: t("adjust.submitBtn"), cls: "accounting-btn-primary" });
    submit.onclick = () => this.submit();
    this.keyboardAvoidance = bindKeyboardAvoidance({
      rootEl: contentEl,
      modalEl: this.modalEl,
      mode: "top"
    });
    window.setTimeout(() => {
      this.targetEl.focus();
      this.targetEl.select();
    }, 50);
  }
  updateDelta() {
    const res = evaluateAmount(this.targetEl.value);
    if (!res.ok) {
      this.deltaEl.setText("");
      this.renderCategoryOptions();
      return;
    }
    const delta = round2(res.value - this.currentBalance);
    if (delta === 0) {
      this.deltaEl.setText(t("adjust.deltaZero"));
    } else if (delta > 0) {
      this.deltaEl.setText(t("adjust.deltaIncome", { amt: formatMoney(delta, this.account.currency), cur: this.account.currency }));
    } else {
      this.deltaEl.setText(t("adjust.deltaExpense", { amt: formatMoney(delta, this.account.currency), cur: this.account.currency }));
    }
    this.renderCategoryOptions();
  }
  /** 方向默认分类：调增跳「投资收益」（seed.category.investment）、调减跳「投资亏损」——
   *  账本里存在同名的该方向可见分类才跳，缺失回落「余额调整」（不静默新建分类）。 */
  defaultCategoryFor(flow) {
    const wanted = flow === "income" ? t("seed.category.investment") : t("adjust.investLossCategory");
    const exists = this.categories.some((c) => c.flow === flow && c.active !== false && c.name === wanted);
    return exists ? wanted : this.adjustCat;
  }
  /** 按当前差额方向重算分类下拉可选项；未人工改过分类时按方向自动跳默认
   *  （调增→投资收益、调减→投资亏损，缺失/差额 0 回落「余额调整」）；人工改过以人工为准。 */
  renderCategoryOptions() {
    if (!this.categoryEl) return;
    const res = evaluateAmount(this.targetEl.value);
    const delta = res.ok ? round2(res.value - this.currentBalance) : 0;
    const flow = delta > 0 ? "income" : "expense";
    const opts = adjustCategoryOptions(this.categories, flow, this.adjustCat);
    this.categoryEl.empty();
    for (const cat of opts) {
      const o = this.categoryEl.createEl("option", { text: cat.name });
      o.value = cat.name;
    }
    if (this.manualCategory) {
      const stillValid = this.selectedCategory === this.adjustCat || this.categories.some((c) => c.flow === flow && c.active !== false && c.name === this.selectedCategory);
      if (!stillValid) this.selectedCategory = this.defaultCategoryFor(flow);
    } else {
      this.selectedCategory = delta === 0 ? this.adjustCat : this.defaultCategoryFor(flow);
    }
    this.selectedCategory = resolveAdjustCategory(this.selectedCategory, this.categories, flow, this.adjustCat);
    this.categoryEl.value = this.selectedCategory;
  }
  showError(msg) {
    this.errorEl.empty();
    this.errorEl.createEl("div", { text: msg, cls: "accounting-error" });
  }
  async ensureCategory() {
    const flows = ["expense", "income"];
    let next = [...this.categories];
    let changed = false;
    for (const f of flows) {
      const existing = next.find((c) => c.flow === f && c.name === this.adjustCat);
      if (!existing) {
        next = [...next, { id: newCategoryId(), flow: f, name: this.adjustCat }];
        changed = true;
      } else if (existing.active === false) {
        next = next.map((c) => c.id === existing.id ? { ...c, active: true } : c);
        changed = true;
      }
    }
    if (!changed) return;
    await this.adapter.writeMeta({ accounts: this.accounts, categories: next });
    this.categories.length = 0;
    this.categories.push(...next);
  }
  async submit() {
    const targetRaw = this.targetEl.value;
    if (!targetRaw) return this.showError(t("adjust.errEmptyTarget"));
    const targetRes = evaluateAmount(targetRaw);
    const target = targetRes.ok ? round2(targetRes.value) : Number.NaN;
    if (Number.isNaN(target)) return this.showError(t("adjust.errInvalidTarget"));
    const delta = round2(target - this.currentBalance);
    if (delta === 0) {
      this.close();
      return;
    }
    const category = resolveAdjustCategory(this.selectedCategory, this.categories, delta > 0 ? "income" : "expense", this.adjustCat);
    if (category === this.adjustCat) {
      await this.ensureCategory();
    }
    const userNote = this.noteEl.value.trim();
    const notePrefix = this.opts?.merged ? `${this.adjustCat} ${t("adjust.mergedNoteTag")}` : this.adjustCat;
    const noteText = `${notePrefix} ${this.currentBalance.toFixed(2)}\u2192${target.toFixed(2)}${userNote ? "\uFF5C" + userNote : ""}`;
    const now = nowISO();
    const ev = {
      op: "upsert",
      id: newTxId(),
      type: delta > 0 ? "income" : "expense",
      ts: datetimeLocalToISO(this.tsValue),
      amount: Math.abs(delta),
      currency: this.account.currency,
      account: this.account.id,
      category,
      note: noteText,
      createdAt: now,
      updatedAt: now,
      source: "manual"
    };
    try {
      await this.adapter.appendEvents([ev]);
      this.onSubmitted();
      this.close();
    } catch (err) {
      this.showError(t("adjust.writeFailed", { msg: formatError(err) }));
    }
  }
  onClose() {
    this.keyboardAvoidance?.dispose();
    this.keyboardAvoidance = void 0;
    this.contentEl.empty();
  }
};

// src/chartWidgets.ts
function formatAxisAmount(n, currency) {
  return formatCompactAmount(n, currency, getLocale());
}
function renderStatCard(parent, label, value, valueCls) {
  const card = parent.createDiv({ cls: "accounting-stat-card" });
  card.createEl("div", { text: label, cls: "accounting-stat-card-label" });
  card.createEl("div", { text: value, cls: `accounting-stat-card-value ${valueCls}` });
  return card;
}

// src/expectedYieldView.ts
var YIELD_COL_LABELS = {
  name: "report.expectedYield.colAccount",
  principal: "report.expectedYield.colPrincipal",
  rate: "report.expectedYield.colRate",
  amount: "report.expectedYield.colAmount"
};
var defaultSortDir = (key) => key === "name" ? 1 : -1;
var fmtBaseInt = (n) => n.toLocaleString("zh-CN", { maximumFractionDigits: 0 });
var DIST_META = {
  rate: { titleKey: "report.expectedYield.rateDist", tabKey: "report.expectedYield.distTabRate" },
  risk: { titleKey: "report.expectedYield.riskDist", tabKey: "report.expectedYield.distTabRisk" },
  liquidity: { titleKey: "report.expectedYield.liquidityDist", tabKey: "report.expectedYield.distTabLiquidity" }
};
function createExpectedYieldState() {
  return { sortKey: "amount", sortDir: -1, distDim: "rate", distOpen: false };
}
function renderExpectedYieldView(container, ctx, state) {
  const view = container.createDiv();
  if (ctx.fixedContainer) ctx.fixedContainer.addClass("accounting-yield-view");
  else view.addClass("accounting-yield-view");
  new ExpectedYieldRenderer(view, ctx, state).render();
}
var ExpectedYieldRenderer = class {
  constructor(container, ctx, state) {
    this.container = container;
    this.ctx = ctx;
    this.state = state;
  }
  render() {
    const { container, ctx } = this;
    const report = expectedYieldReport(ctx.transactions, ctx.accounts, {
      base: ctx.baseCurrency,
      rates: ctx.rates,
      accountTypeSettings: ctx.accountTypeSettings
    });
    if (report.groups.length === 0) {
      container.createEl("div", { text: t("report.expectedYield.empty"), cls: "accounting-empty" });
      return;
    }
    const pct = (r) => r == null ? "\u2014" : `${(r * 100).toFixed(2)}%`;
    const netNeg = report.netExpected < 0;
    const host = ctx.fixedContainer ?? this.container;
    const hero = host.createDiv({ cls: `accounting-yield-hero${netNeg ? " accounting-yield-hero--neg" : ""}` });
    const heroCell = (row, label, value, valueCls) => {
      const cell = row.createDiv({ cls: "accounting-yield-hero-cell" });
      cell.createEl("div", { text: label, cls: "accounting-yield-hero-cell-label" });
      cell.createEl("div", { text: value, cls: `accounting-yield-hero-cell-value ${valueCls}` });
    };
    const amountRow = hero.createDiv({ cls: "accounting-yield-hero-row" });
    heroCell(amountRow, t("report.expectedYield.totalIncome"), fmtBaseInt(report.totalIncome), "accounting-stat-income");
    heroCell(amountRow, t("report.expectedYield.totalCost"), fmtBaseInt(report.totalCost), "accounting-stat-expense");
    heroCell(amountRow, t("report.expectedYield.netExpected"), fmtBaseInt(report.netExpected), netNeg ? "accounting-stat-expense" : "accounting-stat-income");
    const rateRow = hero.createDiv({ cls: "accounting-yield-hero-row accounting-yield-hero-row--sub" });
    heroCell(rateRow, t("report.expectedYield.income"), pct(report.weightedIncomeRate), "accounting-stat-income");
    heroCell(rateRow, t("report.expectedYield.cost"), pct(report.weightedCostRate), "accounting-stat-expense");
    heroCell(rateRow, t("report.expectedYield.net"), pct(report.weightedNetRate), report.weightedNetRate != null && report.weightedNetRate < 0 ? "accounting-stat-expense" : "accounting-stat-income");
    appendHeaderHelp(hero, { detail: t("report.expectedYield.helpDetail", { cur: ctx.baseCurrency }) });
    const sortKey = this.state.sortKey;
    const dir = this.state.sortDir;
    const sortGroups = (gs) => [...gs].sort((a, b) => {
      if (sortKey === "name") return dir * a.name.localeCompare(b.name, "zh");
      const va = sortKey === "principal" ? a.principalTotal : sortKey === "rate" ? a.weightedRate ?? Number.NEGATIVE_INFINITY : a.subtotal;
      const vb = sortKey === "principal" ? b.principalTotal : sortKey === "rate" ? b.weightedRate ?? Number.NEGATIVE_INFINITY : b.subtotal;
      return dir * (va - vb);
    });
    const now = /* @__PURE__ */ new Date();
    const todayMs = Date.parse(localDateStartISO(now.getFullYear(), now.getMonth() + 1, now.getDate()));
    const activeBuckets = report.rateBuckets.filter((b) => b.incomePrincipal > 0 || b.costPrincipal > 0);
    const activeRiskBuckets = report.riskLevelBuckets.filter((b) => b.incomePrincipal > 0 || b.costPrincipal > 0);
    const activeLiquidityBuckets = report.liquidityLevelBuckets.filter((b) => b.incomePrincipal > 0 || b.costPrincipal > 0);
    const distDims = [
      { key: "rate", buckets: activeBuckets },
      { key: "risk", buckets: activeRiskBuckets },
      { key: "liquidity", buckets: activeLiquidityBuckets }
    ];
    if (distDims.some((d) => d.buckets.length > 0)) this.renderDistSection(distDims);
    const renderYieldRows = (tbl, g) => {
      const onGroupClick = () => {
        const acct = this.ctx.accounts.find((a) => a.id === g.accountId);
        if (!acct) return;
        new AccountActionModal(this.ctx.app, this.ctx.adapter, acct, this.ctx.accounts, this.ctx.categories, this.ctx.accountTypeSettings, this.ctx.navCtx, this.ctx.onDataChanged, this.ctx.closeParent).open();
      };
      if (g.items.length > 0) {
        const row = tbl.createDiv({ cls: "accounting-yield-group" });
        const nameEl = row.createDiv({ cls: "accounting-yield-cell accounting-yield-cell-account" });
        const nm = nameEl.createDiv({ cls: "accounting-yield-name" });
        nm.createEl("span", { text: "\u2756 ", cls: "accounting-yield-indent accounting-yield-indent-merged" });
        nm.createEl("span", { text: g.name });
        const mergedTagRow = nameEl.createDiv({ cls: "accounting-yield-badges" });
        mergedTagRow.createSpan({ text: "\u2756 ", cls: "accounting-yield-indent accounting-yield-indent-ghost" });
        mergedTagRow.createSpan({ text: t("common.mergedTag"), cls: "accounting-yield-merged" });
        row.createEl("span", { text: fmtBaseInt(g.principalTotal), cls: "accounting-yield-cell accounting-yield-cell-principal" });
        row.createEl("span", {
          text: pct(g.weightedRate == null ? void 0 : Math.abs(g.weightedRate)),
          cls: "accounting-yield-cell accounting-yield-cell-rate"
        });
        row.createEl("span", {
          text: fmtBaseInt(Math.abs(g.subtotal)),
          cls: `accounting-yield-cell accounting-yield-cell-amount${g.subtotal < 0 ? " accounting-yield-cell-amount-cost" : " accounting-yield-cell-amount-income"}`
        });
        if (g.parentItem) this.renderItem(tbl, g.parentItem, todayMs, "main");
        for (const item of g.items) this.renderItem(tbl, item, todayMs, "child");
        row.style.cursor = "pointer";
        row.onclick = onGroupClick;
      } else if (g.parentItem) {
        const pi = g.parentItem;
        const row = tbl.createDiv({ cls: "accounting-yield-group" });
        const nameEl = row.createDiv({ cls: "accounting-yield-cell accounting-yield-cell-account" });
        const nm = nameEl.createDiv({ cls: "accounting-yield-name" });
        nm.createEl("span", { text: "\u25C7 ", cls: "accounting-yield-indent accounting-yield-indent-regular" });
        nm.createEl("span", { text: pi.name });
        const badgesRow = nameEl.createDiv({ cls: "accounting-yield-badges" });
        badgesRow.createSpan({ text: "\u25C7 ", cls: "accounting-yield-indent accounting-yield-indent-ghost" });
        this.appendLevelBadges(badgesRow, pi.riskLevel, pi.liquidityLevel);
        row.createEl("span", { text: fmtBaseInt(pi.principal), cls: "accounting-yield-cell accounting-yield-cell-principal" });
        row.createEl("span", { text: pct(pi.expectedRate), cls: "accounting-yield-cell accounting-yield-cell-rate" });
        row.createEl("span", {
          text: pi.annualAmount == null ? "\u2014" : fmtBaseInt(pi.annualAmount),
          cls: `accounting-yield-cell accounting-yield-cell-amount accounting-yield-cell-amount-${pi.direction}`
        });
        row.style.cursor = "pointer";
        row.onclick = onGroupClick;
      }
    };
    const renderYieldTable = (tbl) => {
      const table = container.createDiv({ cls: "accounting-yield-table" });
      const thead = table.createDiv({ cls: "accounting-yield-head" });
      const renderHeadCell = (key, extraCls) => {
        const active = this.state.sortKey === key;
        const cell = thead.createEl("span", { cls: `accounting-yield-cell accounting-yield-cell-sort ${extraCls}` });
        cell.createSpan({ text: t(YIELD_COL_LABELS[key]) });
        cell.createSpan({
          text: this.state.sortDir === 1 ? "\u2191" : "\u2193",
          cls: `accounting-yield-sort-arrow${active ? " accounting-yield-sort-arrow-active" : ""}`
        });
        cell.onclick = () => {
          if (this.state.sortKey === key) this.state.sortDir = this.state.sortDir === 1 ? -1 : 1;
          else {
            this.state.sortKey = key;
            this.state.sortDir = defaultSortDir(key);
          }
          this.ctx.rerender();
        };
      };
      renderHeadCell("name", "accounting-yield-cell-account");
      renderHeadCell("principal", "accounting-yield-cell-principal");
      renderHeadCell("rate", "accounting-yield-cell-rate");
      renderHeadCell("amount", "accounting-yield-cell-amount");
      for (const g of sortGroups(tbl.groups)) renderYieldRows(table, g);
      const totalRow = table.createDiv({ cls: "accounting-yield-total" });
      totalRow.createEl("span", { text: t("report.expectedYield.total"), cls: "accounting-yield-cell accounting-yield-cell-account" });
      totalRow.createEl("span", { text: fmtBaseInt(tbl.principalTotal), cls: "accounting-yield-cell accounting-yield-cell-principal" });
      totalRow.createEl("span", { text: pct(tbl.weightedRate), cls: "accounting-yield-cell accounting-yield-cell-rate" });
      totalRow.createEl("span", {
        text: fmtBaseInt(tbl.annualTotal),
        cls: `accounting-yield-cell accounting-yield-cell-amount accounting-yield-cell-amount-${tbl.direction}`
      });
    };
    if (report.tables.income) renderYieldTable(report.tables.income);
    if (report.tables.income && report.tables.cost) container.createDiv({ cls: "accounting-yield-table-divider" });
    if (report.tables.cost) renderYieldTable(report.tables.cost);
  }
  /**
   * 等级/收益率分布图共用 section（core buckets 单一真源，与桌面预估视图同数据）：
   * 头行（标题 + 收益/费率方点图例 + ▸/▾）+ SVG 发散柱图（收益绿柱向上、费率红柱向下）。
   * 默认收纳只显示头行，点整条头行切换展开；SVG 按滚动容器宽度预先画好，折叠仅切显隐
   * （重开弹窗回到收纳态）。金额与占比**直接标在柱端**（紧凑金额 + 占比两行），无点击展开。
   */
  /** 单张分布卡（三维度合并）：折叠头 = 当前维度标题 + 图例（只 1 份，原三头重复 3 份）；
   *  展开体 = 维度切换 3 段 + 当前维度柱图（renderBucketSvg 绘图内核不变）。切维度走 ctx.rerender
   *  （状态在 host 持有，重渲后按 distDim/distOpen 复原）；无数据维度禁用占位（三段宽度稳定）。 */
  renderDistSection(dims) {
    const host = this.ctx.fixedContainer ?? this.container;
    const section = host.createDiv({ cls: "accounting-section" });
    const head = section.createDiv({ cls: "accounting-group-head accounting-yield-dist-head" });
    const title = head.createEl("span", { text: t(DIST_META[this.state.distDim].titleKey), cls: "accounting-group-head-title" });
    const legend = head.createEl("span", { cls: "accounting-yield-legend" });
    legend.createSpan({ text: t("report.expectedYield.income"), cls: "accounting-yield-leg-income" });
    legend.createSpan({ text: t("report.expectedYield.cost"), cls: "accounting-yield-leg-cost" });
    const body = section.createDiv();
    body.style.display = this.state.distOpen ? "" : "none";
    if (this.state.distOpen) head.addClass("is-open");
    head.onclick = () => {
      this.state.distOpen = !this.state.distOpen;
      body.style.display = this.state.distOpen ? "" : "none";
      if (this.state.distOpen) head.addClass("is-open");
      else head.removeClass("is-open");
    };
    const tabs = body.createDiv({ cls: "accounting-yield-dist-tabs" });
    const chart = body.createDiv();
    for (const d of dims) {
      const active = this.state.distDim === d.key;
      const tab = tabs.createEl("button", {
        text: t(DIST_META[d.key].tabKey),
        cls: `accounting-yield-dist-tab${active ? " accounting-yield-dist-tab-active" : ""}`
      });
      if (d.buckets.length === 0) tab.disabled = true;
      tab.onclick = () => {
        if (this.state.distDim === d.key) return;
        this.state.distDim = d.key;
        title.setText(t(DIST_META[d.key].titleKey));
        this.ctx.rerender();
      };
    }
    const cur = dims.find((d) => d.key === this.state.distDim);
    if (cur && cur.buckets.length > 0) {
      this.renderBucketSvg(chart, cur.buckets, this.container.clientWidth);
    } else {
      chart.createEl("div", { text: t("report.noData"), cls: "accounting-empty-mini" });
    }
  }
  /** SVG 绘制收益率区间发散柱图（零基线居中）：收益绿柱自基线向上、费率红柱向下（负值语义），
   *  横轴为带符号年化区间（左开右闭，费率负半轴）。金额与占比**直接标在柱端**（两行：紧凑金额 +
   *  占比，费率金额为负）；柱下标区间标签；顶部/底部虚线网格线标 ±最大金额。柱体按区域高
   *  留出标签空间缩放（最高柱不满格，标签永不越界）。 */
  renderBucketSvg(parent, buckets, availWidth) {
    const NS = "http://www.w3.org/2000/svg";
    const padL = 4;
    const padR = 4;
    const n = buckets.length;
    const colW = Math.max((availWidth - padL - padR) / n, 34);
    const W = padL + padR + n * colW;
    const padT = 26;
    const posH = 100;
    const negH = 100;
    const lblH = 30;
    const baselineY = padT + posH;
    const H = baselineY + negH + 34;
    const maxInc = Math.max(1, ...buckets.map((b) => b.incomePrincipal));
    const maxCost = Math.max(1, ...buckets.map((b) => b.costPrincipal));
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("xmlns", NS);
    svg.setAttribute("width", String(W));
    svg.setAttribute("height", String(H));
    svg.classList.add("accounting-trend-svg");
    const el = (tag) => document.createElementNS(NS, tag);
    const text = (x, y, content, cls, anchor = "middle") => {
      const node = el("text");
      node.setAttribute("x", String(x));
      node.setAttribute("y", String(y));
      node.setAttribute("text-anchor", anchor);
      node.setAttribute("class", cls);
      node.textContent = content;
      svg.appendChild(node);
    };
    const axis = el("line");
    axis.setAttribute("x1", String(padL));
    axis.setAttribute("x2", String(W));
    axis.setAttribute("y1", String(baselineY));
    axis.setAttribute("y2", String(baselineY));
    axis.setAttribute("class", "accounting-trend-axis");
    svg.appendChild(axis);
    const gridLine = (y, label) => {
      const line = el("line");
      line.setAttribute("x1", String(padL));
      line.setAttribute("x2", String(W));
      line.setAttribute("y1", String(y));
      line.setAttribute("y2", String(y));
      line.setAttribute("class", "accounting-yield-grid");
      svg.appendChild(line);
      text(W - padR, y < baselineY ? y - 4 : y + 10, label, "accounting-yield-axis-label", "end");
    };
    gridLine(padT, formatAxisAmount(maxInc, this.ctx.baseCurrency));
    gridLine(baselineY + negH, formatAxisAmount(-maxCost, this.ctx.baseCurrency));
    const barW = Math.min(colW * 0.55, 36);
    buckets.forEach((b, i) => {
      const cx = padL + i * colW + colW / 2;
      const hI = b.incomePrincipal / maxInc * (posH - lblH);
      const hC = b.costPrincipal / maxCost * (negH - lblH);
      if (hI > 0) {
        const r = el("rect");
        r.setAttribute("x", String(cx - barW / 2));
        r.setAttribute("y", String(baselineY - hI));
        r.setAttribute("width", String(barW));
        r.setAttribute("height", String(hI));
        r.setAttribute("class", "accounting-yield-bucket-income");
        svg.appendChild(r);
        text(cx, baselineY - hI - 15, formatAxisAmount(b.incomePrincipal, this.ctx.baseCurrency), "accounting-yield-bucket-share");
        text(cx, baselineY - hI - 4, b.share == null ? "" : `${(b.share * 100).toFixed(1)}%`, "accounting-yield-bucket-share");
      }
      if (hC > 0) {
        const r = el("rect");
        r.setAttribute("x", String(cx - barW / 2));
        r.setAttribute("y", String(baselineY));
        r.setAttribute("width", String(barW));
        r.setAttribute("height", String(hC));
        r.setAttribute("class", "accounting-yield-bucket-cost");
        svg.appendChild(r);
        text(cx, baselineY + hC + 12, formatAxisAmount(-b.costPrincipal, this.ctx.baseCurrency), "accounting-yield-bucket-share");
        text(cx, baselineY + hC + 24, b.share == null ? "" : `${(b.share * 100).toFixed(1)}%`, "accounting-yield-bucket-share");
      }
      text(cx, H - 6, b.label, "accounting-yield-bucket-label");
    });
    const wrap = parent.createDiv({ cls: "accounting-trend-chart-wrap", attr: { "data-no-swipe": "" } });
    wrap.appendChild(svg);
  }
  /** 预估收益明细行（与表头/组头同 display:table 对齐）：账户列固定两行——第一行=图标+名称、
   *  第二行=风险/流动性徽章+到期 badge+到期日（统一行高，见 styles.css）；本金列（外币括注原币种）/
   *  年化列/预估年金额列右对齐，窄屏本金列折叠。icon：main=主账户 ◆ / child=子产品 ◈。 */
  renderItem(parent, item, todayMs, icon) {
    const row = parent.createDiv({ cls: "accounting-yield-item" });
    const nameCell = row.createDiv({ cls: "accounting-yield-cell accounting-yield-cell-account" });
    const nameRow = nameCell.createDiv({ cls: "accounting-yield-name" });
    nameRow.createSpan({ text: icon === "main" ? "\u25C6 " : "\u25C8 ", cls: `accounting-yield-indent${icon === "main" ? " accounting-yield-indent-main" : " accounting-yield-indent-child"}` });
    nameRow.createSpan({ text: item.name });
    const badge = this.maturityBadge(item.maturityDate, todayMs);
    const badgesRow = nameCell.createDiv({ cls: "accounting-yield-badges" });
    badgesRow.createSpan({
      text: icon === "main" ? "\u25C6 " : "\u25C8 ",
      cls: `accounting-yield-indent accounting-yield-indent-ghost`
    });
    this.appendLevelBadges(badgesRow, item.riskLevel, item.liquidityLevel);
    if (badge) badgesRow.appendChild(badge);
    nameRow.style.cursor = "pointer";
    nameRow.onclick = () => {
      const acct = this.ctx.accounts.find((a) => a.id === item.accountId);
      if (!acct) return;
      new AccountActionModal(this.ctx.app, this.ctx.adapter, acct, this.ctx.accounts, this.ctx.categories, this.ctx.accountTypeSettings, this.ctx.navCtx, this.ctx.onDataChanged, this.ctx.closeParent).open();
    };
    const principal = item.currency !== this.ctx.baseCurrency ? `${fmtBaseInt(item.principal)} (${formatMoneyInt(item.principalNative, item.currency)})` : fmtBaseInt(item.principal);
    row.createEl("span", { text: principal, cls: "accounting-yield-cell accounting-yield-cell-principal" });
    row.createEl("span", { text: item.expectedRate != null ? `${(item.expectedRate * 100).toFixed(2)}%` : "\u2014", cls: "accounting-yield-cell accounting-yield-cell-rate" });
    row.createEl("span", {
      text: item.annualAmount == null ? "\u2014" : fmtBaseInt(item.annualAmount),
      cls: `accounting-yield-cell accounting-yield-cell-amount accounting-yield-cell-amount-${item.direction}`
    });
  }
  /** 等级徽章（风险 R1–R5 / 流动性 L1–L3）：渲染进调用方给定的标签行容器（明细行与独立账户组行
   *  各自的第二行 .accounting-yield-badges）；等级未设则不渲染。 */
  appendLevelBadges(host, riskLevel, liquidityLevel) {
    if (riskLevel) {
      host.createSpan({ text: riskLevel, cls: "accounting-yield-risk-level", attr: { title: t("report.expectedYield.riskLevel") } });
    }
    if (liquidityLevel) {
      host.createSpan({ text: liquidityLevel, cls: "accounting-yield-risk-level", attr: { title: t("report.expectedYield.liquidityLevel") } });
    }
  }
  /** 到期 badge：7 天内「即将到期」、已过「已到期」（amber/red 小胶囊）；仅标注，不影响金额。 */
  maturityBadge(d, todayMs) {
    if (!d) return null;
    const days = Math.round((Date.parse(`${d}T00:00:00`) - todayMs) / 864e5);
    const mk = (cls, text) => {
      const span = document.createElement("span");
      span.className = cls;
      span.textContent = text;
      return span;
    };
    if (days < 0) return mk("accounting-yield-maturity accounting-yield-maturity-overdue", t("report.expectedYield.overdue"));
    if (days <= 7) return mk("accounting-yield-maturity accounting-yield-maturity-soon", t("report.expectedYield.dueSoon"));
    return null;
  }
};

// src/swipeTabs.ts
var import_obsidian12 = require("obsidian");
function decideSwipe(dx, dy, dt, opts) {
  const minDistance = opts?.minDistance ?? 60;
  const maxDuration = opts?.maxDuration ?? 700;
  const ratio = opts?.horizontalRatio ?? 1.7;
  if (dt > maxDuration) return null;
  const adx = Math.abs(dx);
  if (adx <= Math.abs(dy) * ratio) return null;
  if (adx >= minDistance) return dx < 0 ? "next" : "prev";
  const flickDistance = opts?.flickDistance;
  const flickVelocity = opts?.flickVelocity;
  if (flickDistance !== void 0 && flickVelocity !== void 0 && dt > 0) {
    if (adx >= flickDistance && adx / dt >= flickVelocity) return dx < 0 ? "next" : "prev";
  }
  return null;
}
var VIEW_FLICK = { flickDistance: 30, flickVelocity: 0.4 };
function playViewEnter(contentEl, dir) {
  const cls = dir === "right" ? "accounting-view-enter-right" : "accounting-view-enter-left";
  contentEl.classList.remove("accounting-view-enter-right", "accounting-view-enter-left");
  void contentEl.offsetWidth;
  contentEl.classList.add(cls);
}
function clickDir(to, from) {
  return to < from ? "left" : "right";
}
function stepKey(keys, current, dir) {
  const idx = keys.indexOf(current);
  if (idx < 0) return null;
  const nextKey = keys[idx + dir];
  return nextKey !== void 0 && nextKey !== current ? nextKey : null;
}
function bindSwipeTabs(opts) {
  const { host, onNext, onPrev } = opts;
  if (!import_obsidian12.Platform.isMobile) {
    return { dispose() {
    } };
  }
  let startX = 0;
  let startY = 0;
  let startT = 0;
  let armed = false;
  const inHorizontalScroll = (target) => {
    let node = target instanceof Element ? target : null;
    while (node && node !== host) {
      const st = getComputedStyle(node);
      const ox = st.overflowX;
      if ((ox === "auto" || ox === "scroll") && node.scrollWidth > node.clientWidth + 1) {
        return true;
      }
      node = node.parentElement;
    }
    return false;
  };
  const inNoSwipeZone = (target) => target instanceof Element ? target.closest("[data-no-swipe]") !== null : false;
  const onStart = (e) => {
    if (e.touches.length !== 1) {
      armed = false;
      return;
    }
    const touch = e.touches[0];
    if (!touch) return;
    startX = touch.clientX;
    startY = touch.clientY;
    startT = Date.now();
    armed = !inHorizontalScroll(e.target) && !inNoSwipeZone(e.target);
  };
  const onEnd = (e) => {
    if (!armed) return;
    armed = false;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dir = decideSwipe(
      touch.clientX - startX,
      touch.clientY - startY,
      Date.now() - startT,
      opts
    );
    if (dir === "next") onNext();
    else if (dir === "prev") onPrev();
  };
  host.addEventListener("touchstart", onStart, { passive: true });
  host.addEventListener("touchend", onEnd);
  return {
    dispose() {
      host.removeEventListener("touchstart", onStart);
      host.removeEventListener("touchend", onEnd);
    }
  };
}
function mountViewTabs(opts) {
  const { modalEl, contentEl, views, current, onSwitch } = opts;
  const keys = views.map((v) => v.key);
  const neighbor = (dir) => {
    const i = keys.indexOf(current());
    return keys[(i + dir + keys.length) % keys.length] ?? current();
  };
  let tabsEl = modalEl.querySelector(":scope > .accounting-settings-tabs");
  if (!tabsEl) {
    tabsEl = modalEl.createDiv("accounting-settings-tabs");
    modalEl.insertBefore(tabsEl, contentEl);
    for (const v of views) {
      const btn = tabsEl.createEl("button", { text: v.label, cls: "accounting-settings-tab" });
      btn.setAttribute("data-view", v.key);
      btn.onclick = () => onSwitch(v.key, clickDir(keys.indexOf(v.key), keys.indexOf(current())));
    }
  }
  const swipe = bindSwipeTabs({
    host: contentEl,
    ...VIEW_FLICK,
    onNext: () => onSwitch(neighbor(1), "right"),
    onPrev: () => onSwitch(neighbor(-1), "left")
  });
  return {
    setView(key) {
      tabsEl?.querySelectorAll(".accounting-settings-tab").forEach((btn) => {
        btn.classList.toggle("accounting-settings-tab-active", btn.getAttribute("data-view") === key);
      });
    },
    dispose() {
      swipe.dispose();
      tabsEl?.remove();
    }
  };
}

// src/balanceModal.ts
var lastBalanceView = "balance";
function groupKeyOf2(details) {
  const summary = details.querySelector("summary");
  if (!summary) return void 0;
  return (summary.querySelector(".accounting-group-head-title")?.textContent ?? summary.textContent)?.trim() || void 0;
}
function captureViewport(contentEl) {
  const scroll = contentEl.querySelector(".accounting-view-scroll");
  if (!scroll) return void 0;
  const openKeys = /* @__PURE__ */ new Set();
  for (const d of Array.from(scroll.querySelectorAll("details"))) {
    if (!d.open) continue;
    const key = groupKeyOf2(d);
    if (key) openKeys.add(key);
  }
  return { scrollTop: scroll.scrollTop, openKeys };
}
function restoreViewport(scroll, prev) {
  for (const d of Array.from(scroll.querySelectorAll("details"))) {
    const key = groupKeyOf2(d);
    if (key && prev.openKeys.has(key)) d.open = true;
  }
  scroll.scrollTop = prev.scrollTop;
}
var BalanceModal = class extends InstantCloseModal {
  constructor(app, adapter, navCtx, slide, onSwitchLedger, onOpened) {
    super(app);
    this.adapter = adapter;
    this.navCtx = navCtx;
    this.slide = slide;
    this.onSwitchLedger = onSwitchLedger;
    this.onOpened = onOpened;
  }
  opened = false;
  closing = false;
  accountTypeSettings = defaultAccountTypeSettings();
  /** 本位币（默认 CNY）：净资产折算目标，refresh 时从账本读取 */
  baseCurrency = "CNY";
  /** 账户名搜索关键词（与桌面端同口径：仅匹配 name，不区分大小写）。refresh 重渲染后回填输入框。 */
  keyword = "";
  /** 账户类型筛选（'' = 全部类型；与桌面端同口径 a.type === typeFilter）。 */
  typeFilter = "";
  /** 全部分组展开开关：null = 未手动切换（跟随分组方式默认——'none' 不分组默认展开，其余默认收纳）；
   *  手动点「全部展开/折叠」后记本次会话选择；筛选激活时渲染恒强制展开（见 renderGroups）。 */
  allGroupsExpanded = null;
  /** 规划视图分组展开开关（与概况页 allGroupsExpanded 独立记忆，null 语义同上）。 */
  planAllGroupsExpanded = null;
  /** 上一次规划汇总渲染的「已规划」值（本位币整数）：分组方式切换后对比提示用。 */
  lastPlanSummaryTarget = void 0;
  /** 分组方式切换挂起标记：renderPlanToolRow 置位，下一次 renderPlan 拿到新汇总后消费（含空列表路径）。 */
  planModeSwitchPending = false;
  /** 二级视图：余额=资产/负债看板（默认）；plan=账户规划（目标余额）；yield=预估收益（时点口径）；
   *  初值取上次记住的视图 */
  view = lastBalanceView;
  /** 预估收益视图态（排序档位 + 分布图展开集合）：跨重渲染保留，重开弹窗复位 */
  yieldState = createExpectedYieldState();
  viewTabs;
  /** 全量读盘缓存（refresh 更新）：切视图/轻扫数据未变，用缓存同步重绘不重读盘 */
  snap;
  rates;
  /** 渲染代数：每次替换正文（renderView/读盘失败兜底）自增。renderPlan 读盘 await 恢复后若代数
   *  已变（期间切视图/重渲染），说明正文已被替换，放弃本次追加，防两个视图叠绘。 */
  renderEpoch = 0;
  /** 在挂载到 DOM 前就预设全屏类与禁用 Obsidian 默认 modal-pop 动画，避免「先上跳再滑入」。 */
  open() {
    presetModalChrome(this.modalEl, this.containerEl);
    super.open();
  }
  async onOpen() {
    this.opened = true;
    prepareModalContainer(this.containerEl);
    this.modalEl.addClass("accounting-fullscreen");
    this.onOpened?.();
    const sc = slideClass(this.slide);
    if (sc) this.contentEl.addClass(sc);
    if (this.onSwitchLedger) {
      const ledgerAlias = await this.adapter.readActiveLedgerAlias();
      mountLedgerPill(this.modalEl, this.app, this.adapter, ledgerAlias, (name) => {
        this.onSwitchLedger?.(name, () => this.close());
      });
      this.contentEl.addClass("accounting-has-ledger-pill");
    }
    await this.refresh();
  }
  async refresh() {
    const { contentEl } = this;
    try {
      const [events, meta, storedTypes, baseCurrency, rates] = await Promise.all([
        this.adapter.loadLog(),
        this.adapter.readMeta(),
        this.adapter.readAccountTypeSettings(),
        this.adapter.readBaseCurrency(),
        this.adapter.readRates()
      ]);
      this.snap = { transactions: foldEvents(events), accounts: meta.accounts, categories: meta.categories };
      this.rates = rates;
      this.accountTypeSettings = storedTypes ? normalizeAccountTypeSettings(storedTypes) : defaultAccountTypeSettings();
      this.baseCurrency = baseCurrency;
    } catch {
      this.snap = void 0;
      this.rates = void 0;
      this.renderEpoch++;
      contentEl.empty();
      contentEl.addClass("accounting-balance-modal");
      this.renderNav();
      contentEl.createEl("div", {
        text: t("txList.loadFailed"),
        cls: "accounting-empty"
      });
      return;
    }
    this.renderView(true);
  }
  /** 用缓存快照同步重绘（refresh 全量读盘后、以及切视图/轻扫时走此路径，不重读盘）。
   *  preserveViewport：数据刷新路径（refresh）传 true，重绘前抓滚动位置与分组开合、绘后恢复；
   *  切视图/纯视图重绘不传（默认 false），保持重建回顶。 */
  renderView(preserveViewport = false) {
    const { contentEl } = this;
    const snap = this.snap;
    const rates = this.rates;
    if (!snap || !rates) return;
    const epoch = ++this.renderEpoch;
    const prev = preserveViewport ? captureViewport(contentEl) : void 0;
    contentEl.empty();
    contentEl.addClass("accounting-balance-modal");
    this.renderNav();
    const fixed = contentEl.createDiv({ cls: "accounting-view-fixed" });
    const scroll = contentEl.createDiv({ cls: "accounting-view-scroll" });
    this.renderViewSwitch();
    if (this.view === "plan") {
      void this.renderPlan(fixed, scroll, snap, rates, epoch, prev);
      return;
    }
    if (this.view === "yield") {
      renderExpectedYieldView(scroll, {
        app: this.app,
        adapter: this.adapter,
        transactions: snap.transactions,
        accounts: snap.accounts,
        categories: snap.categories,
        rates,
        baseCurrency: this.baseCurrency,
        accountTypeSettings: this.accountTypeSettings,
        navCtx: this.navCtx,
        // 账户操作弹窗改动数据（接余额/改属性/隐藏）→ 重读盘；排序等纯视图变更 → 用缓存重绘
        onDataChanged: () => void this.refresh(),
        rerender: () => this.renderView(),
        // 账户菜单「记一笔」跳到记账页时关闭本页（顶层页导航）
        closeParent: () => this.close(),
        // 两段式：预估收益头区（汇总卡+分布卡+排序行）固定，表格走滚动体
        fixedContainer: fixed
      }, this.yieldState);
      if (prev) restoreViewport(scroll, prev);
      return;
    }
    if (snap.accounts.length === 0 && snap.transactions.length === 0) {
      this.renderGroupingRow(scroll, snap, false);
      scroll.createEl("div", {
        text: t("balance.emptyNoAccounts"),
        cls: "accounting-empty"
      });
      return;
    }
    const balances = computeBalances(snap.transactions, snap.accounts);
    const nw = computeNetWorth(snap.transactions, snap.accounts, { rates, base: this.baseCurrency, accountTypeSettings: this.accountTypeSettings });
    const baseBalances = convertBalancesToBase(balances, snap.accounts, rates, this.baseCurrency);
    const totalRec = nw.receivables.reduce((s, r) => s + r.amount, 0);
    const totalPay = nw.payables.reduce((s, p) => s + p.amount, 0);
    const negative = nw.netWorth < 0;
    const hero = fixed.createDiv({ cls: `accounting-nw-hero${negative ? " accounting-nw-hero--neg" : ""}` });
    const fixedAssets = round2(snap.accounts.reduce((sum2, a) => {
      if (a.type !== "fixed-asset") return sum2;
      if (accountKindOf(this.accountTypeSettings, a.type) !== "asset") return sum2;
      if (isOffStatsAccount(a)) return sum2;
      return sum2 + (baseBalances.get(a.id) ?? 0);
    }, 0));
    const liquidNetWorth = round2(nw.netWorth - fixedAssets);
    const heroTop = hero.createDiv({ cls: "accounting-nw-hero-top" });
    const heroMain = heroTop.createDiv({ cls: "accounting-nw-hero-main" });
    heroMain.createEl("div", { text: this.baseCurrency !== "CNY" ? t("balance.netWorthWithCur", { cur: this.baseCurrency }) : t("balance.netWorth"), cls: "accounting-nw-hero-label" });
    heroMain.createEl("div", { text: formatMoneyInt(nw.netWorth, this.baseCurrency), cls: "accounting-nw-hero-value" });
    const heroSide = heroTop.createDiv({ cls: "accounting-nw-hero-side" });
    heroSide.createEl("div", { text: t("balance.fixedAssets", { amount: formatMoneyInt(fixedAssets, this.baseCurrency) }), cls: "accounting-nw-hero-side-line" });
    heroSide.createEl("div", { text: t("balance.liquidNetWorth", { amount: formatMoneyInt(liquidNetWorth, this.baseCurrency) }), cls: "accounting-nw-hero-side-line" });
    const sub = hero.createDiv({ cls: "accounting-nw-hero-sub" });
    const assetCell = sub.createDiv({ cls: "accounting-nw-hero-cell" });
    assetCell.createEl("div", { text: t("balance.totalAssets"), cls: "accounting-nw-hero-cell-label" });
    assetCell.createEl("div", { text: formatMoneyInt(nw.totalAssets, this.baseCurrency), cls: "accounting-nw-hero-cell-value accounting-nw-hero-asset" });
    const liabCell = sub.createDiv({ cls: "accounting-nw-hero-cell accounting-nw-hero-cell--last" });
    liabCell.createEl("div", { text: t("balance.totalLiabilities"), cls: "accounting-nw-hero-cell-label" });
    liabCell.createEl("div", { text: formatMoneyInt(nw.totalLiabilities, this.baseCurrency), cls: "accounting-nw-hero-cell-value accounting-nw-hero-liab" });
    const sum = fixed.createDiv({ cls: "accounting-summary" });
    sum.createEl("span", { text: t("balance.creditPayable", { amount: formatMoney(nw.creditPayable, this.baseCurrency) }) });
    sum.createEl("span", { text: t("balance.receivablesPayables", { rec: formatMoney(totalRec, this.baseCurrency), pay: formatMoney(totalPay, this.baseCurrency) }) });
    this.renderGroupingRow(fixed, snap, true);
    const ql = this.keyword.trim().toLowerCase();
    const matchKeyword = (a) => !ql || a.name.toLowerCase().includes(ql);
    const matchType = (a) => !this.typeFilter || a.type === this.typeFilter;
    const active = snap.accounts.filter((a) => a.active && matchKeyword(a) && matchType(a));
    const hidden = snap.accounts.filter((a) => !a.active && matchKeyword(a) && matchType(a));
    const filterActive = !!(this.keyword.trim() || this.typeFilter);
    this.renderGroups(scroll, active, balances, baseBalances, rates, snap, this.effectiveExpanded(accountGroupingMode(), this.allGroupsExpanded, filterActive), true);
    if ((ql || this.typeFilter) && active.length === 0) {
      scroll.createEl("div", { text: t("balance.noMatch"), cls: "accounting-empty" });
    }
    if (hidden.length > 0) {
      const h = scroll.createEl("details", { cls: "accounting-hidden" });
      h.createEl("summary", { text: t("balance.hiddenSummary"), cls: "accounting-collapsible-head" });
      this.renderGroups(h, hidden, balances, baseBalances, rates, snap, this.effectiveExpanded(accountGroupingMode(), this.allGroupsExpanded, filterActive), false);
    }
    if (prev) restoreViewport(scroll, prev);
  }
  /** 统一底部导航条（由 CSS 固定到底部，内容区预留 safe-area）。 */
  renderNav() {
    renderNavBar(this.modalEl, "balance", this.navCtx, () => this.close());
  }
  /** 二级视图切换：复用设置页 tab 栏 + 轻扫，挂载/摘除细节见 mountViewTabs（两 Modal 共享）。 */
  renderViewSwitch() {
    if (!this.viewTabs) {
      this.viewTabs = mountViewTabs({
        modalEl: this.modalEl,
        contentEl: this.contentEl,
        views: [
          { key: "balance", label: t("accountsPlan.tabs.overview") },
          { key: "plan", label: t("accountsPlan.tabs.plan") },
          { key: "yield", label: t("accountsPlan.tabs.yield") }
        ],
        current: () => this.view,
        onSwitch: (key, dir) => this.switchView(key, dir)
      });
    }
    this.viewTabs.setView(this.view);
  }
  switchView(key, dir) {
    if (this.view === key) return;
    this.view = key;
    lastBalanceView = key;
    this.viewTabs?.setView(this.view);
    if (this.snap && this.rates) {
      this.renderView();
      if (dir) playViewEnter(this.contentEl, dir);
      return;
    }
    void this.refresh();
  }
  /** 规划视图：只读汇总 + 按账户类型分组的目标进度；目标编辑走 AccountTargetModal。
   *  分组/汇总口径统一由 core computeAccountPlanReport 产出（只统计已设目标的账户）；组名/账户顺序
   *  借 groupAccountsOf('type-group') 渲染（复用既有分组样式与翻译），再按 accountId 挂回报告行。
   *  工具行（搜索/类型筛选/分组方式/展开折叠/＋新建）与概况页共用 renderToolRow；搜索/筛选只过滤
   *  展示行（汇总保持全局口径），分组 details 默认收纳（与概况页一致）。 */
  async renderPlan(fixed, scroll, snap, rates, epoch, prev) {
    const targets = await this.adapter.readAccountTargets();
    if (epoch !== this.renderEpoch) return;
    const planAccounts = snap.accounts.filter((a) => a.active && isPlanTargetable(a, this.accountTypeSettings));
    if (planAccounts.length === 0) {
      this.planModeSwitchPending = false;
      this.renderPlanToolRow(scroll, snap, false);
      scroll.createEl("div", { text: t("accountsPlan.noAccounts"), cls: "accounting-empty" });
      return;
    }
    const report = computeAccountPlanReport({
      transactions: snap.transactions,
      accounts: planAccounts,
      targets,
      mode: planGroupingMode(),
      accountTypeSettings: this.accountTypeSettings,
      rates,
      base: this.baseCurrency
    });
    if (this.planModeSwitchPending) {
      this.planModeSwitchPending = false;
      if (this.lastPlanSummaryTarget !== void 0 && report.summary.target !== this.lastPlanSummaryTarget) {
        new import_obsidian13.Notice(
          t("accountsPlan.summaryModeChanged", {
            old: this.fmtBaseInt(this.lastPlanSummaryTarget),
            new: this.fmtBaseInt(report.summary.target)
          }),
          3e3
        );
      }
    }
    this.lastPlanSummaryTarget = report.summary.target;
    this.renderPlanSummary(fixed, report.summary);
    this.renderPlanToolRow(fixed, snap, true);
    const ql = this.keyword.trim().toLowerCase();
    const filterActive = !!(ql || this.typeFilter);
    const visibleIds = filterActive ? new Set(
      planAccounts.filter((a) => (!this.typeFilter || a.type === this.typeFilter) && (!ql || a.name.toLowerCase().includes(ql))).map((a) => a.id)
    ) : null;
    const reportGroupByKey = new Map(report.groups.map((g) => [g.key, g]));
    const rowByAccount = /* @__PURE__ */ new Map();
    for (const g of report.groups) for (const r of g.rows) rowByAccount.set(r.accountId, r);
    const parentIds = new Set(snap.accounts.flatMap((x) => x.parentAccountId ? [x.parentAccountId] : []));
    const expandAll = this.effectiveExpanded(planGroupingMode(), this.planAllGroupsExpanded, filterActive);
    let shownGroups = 0;
    const absWholeTotal = report.groups.reduce((s, g) => s + Math.abs(g.wholeActual), 0);
    for (const dg of groupAccountsOf(planGroupingMode(), planAccounts, this.accountTypeSettings, this.baseCurrency)) {
      const rg = reportGroupByKey.get(dg.id);
      if (visibleIds && (!rg || !rg.rows.some((r) => visibleIds.has(r.accountId)))) continue;
      shownGroups++;
      const details = scroll.createEl("details", { cls: "accounting-group" });
      if (expandAll) details.open = true;
      const head = details.createEl("summary", { cls: "accounting-group-head accounting-plan-group-head" });
      head.createEl("span", { text: displayAccountGroupLabel(dg), cls: "accounting-group-head-title" });
      const groupMode = rg?.hasGroupTarget === true;
      if (rg && (groupMode || rg.accountTargetedCount > 0)) {
        const derived = !groupMode;
        const num = head.createDiv({ cls: "accounting-plan-cluster" });
        const line = num.createDiv({ cls: "accounting-plan-actual" });
        line.createSpan({ text: `${t("accountsPlan.actual")} `, cls: "accounting-muted" });
        line.createSpan({ text: this.fmtBaseInt(rg.actualBase) });
        const d = this.planDiff(rg.diff, rg.progress);
        num.createDiv({ text: this.planDiffLine(rg.diff, rg.progress), cls: `accounting-plan-diff ${d.cls}${isOffPlanBand(rg.progress) ? " accounting-plan-diff--strong" : ""}` });
        const pct = absWholeTotal > 0 ? (rg.target / absWholeTotal * 100).toFixed(1) + "%" : "";
        const chip = head.createEl("button", {
          cls: "accounting-plan-target-chip" + (derived ? " accounting-plan-target-chip--derived" : "")
        });
        chip.setText(this.fmtBaseInt(rg.target));
        if (pct) chip.createSpan({ text: pct, cls: "accounting-plan-target-pct" });
        if (derived) chip.title = t("accountsPlan.setGroupTarget");
        chip.onclick = () => this.openGroupTargetModal(rg, dg, targets);
      } else if (rg) {
        const btn = head.createEl("button", { text: t("accountsPlan.setGroupTarget"), cls: "accounting-btn-secondary accounting-plan-set-btn" });
        btn.onclick = () => this.openGroupTargetModal(rg, dg, targets);
      }
      if (rg && (groupMode || rg.accountTargetedCount > 0) && isOffPlanBand(rg.progress)) {
        if (rg.accountTargetedCount > 0 && details.open) {
          const sub = details.createDiv({ cls: "accounting-plan-group-sub" });
          sub.createSpan({
            text: t(groupMode ? "accountsPlan.refAccounts" : "accountsPlan.memberSumNote", { n: rg.accountTargetedCount })
          });
        }
      }
      for (const a of dg.items) {
        if (visibleIds && !visibleIds.has(a.id)) continue;
        const row = rowByAccount.get(a.id);
        if (row) this.renderPlanRow(details, a, row, groupMode, parentIds, snap, targets);
      }
    }
    if (visibleIds && shownGroups === 0) {
      scroll.createEl("div", { text: t("balance.noMatch"), cls: "accounting-empty" });
    }
    if (prev && epoch === this.renderEpoch) restoreViewport(scroll, prev);
  }
  renderPlanSummary(parent, summary) {
    const sum = parent.createDiv({ cls: "accounting-plan-summary" });
    const titleRow = sum.createDiv({ cls: "accounting-plan-summary-title-row" });
    titleRow.createSpan({ text: t("accountsPlan.summaryTitle"), cls: "accounting-plan-summary-title" });
    const unplanned = summary.groupCount - summary.plannedGroups;
    const helpText = unplanned > 0 ? `${t("accountsPlan.chipHint", { cur: this.baseCurrency })} ${t("accountsPlan.plannedOnly")} ${t("accountsPlan.unplannedGroups", { n: unplanned })} ${t("accountsPlan.summaryModeHint")}` : `${t("accountsPlan.chipHint", { cur: this.baseCurrency })} ${t("accountsPlan.plannedOnly")} ${t("accountsPlan.summaryModeHint")}`;
    appendHeaderHelp(titleRow, { detail: helpText });
    const nums = sum.createDiv({ cls: "accounting-plan-nums" });
    this.planNumCell(nums, t("accountsPlan.availableBalance"), this.fmtBaseInt(summary.availableBase));
    this.planNumCell(nums, t("accountsPlan.totalTarget"), this.fmtBaseInt(summary.target));
    const plannedRatio = summary.availableBase > 0 ? summary.target / summary.availableBase : void 0;
    const diff = this.planDiff(summary.diff, plannedRatio);
    const diffCell = this.planNumCell(nums, t("accountsPlan.totalDiff"), this.fmtBaseInt(summary.availableBase - summary.target));
    diffCell.addClass(diff.cls);
    if (summary.plannedGroups > 0) {
      const track = sum.createDiv({ cls: "accounting-plan-progress" });
      this.planProgressFill(track, plannedRatio);
    }
    if (summary.plannedGroups === 0) {
      sum.createDiv({ text: t("accountsPlan.emptyHint"), cls: "accounting-plan-summary-line" });
    }
  }
  planNumCell(parent, label, value) {
    const cell = parent.createDiv();
    cell.createDiv({ text: label, cls: "accounting-plan-num-label" });
    cell.createDiv({ text: value, cls: "accounting-plan-num-value" });
    return cell;
  }
  planProgressFill(track, progress) {
    const p = progress ?? 0;
    const fillPct = Math.max(0, Math.min(1, p));
    const band = planBand(p);
    const cls = band === "excess" ? " accounting-plan-progress-fill--excess" : band === "near" ? " accounting-plan-progress-fill--done" : "";
    const f = track.createDiv({ cls: `accounting-plan-progress-fill${cls}` });
    f.style.width = `${(fillPct * 100).toFixed(1)}%`;
  }
  /** 差额语义（本币）按进度比例分档：90%–110% 绿 / <90% 橘（还差）/ >110% 红（超出）；
   *  误差 ≤ 目标 3% 显示「已达标」（core isPlanMet）；无比例（无目标）时退回按差额正负的旧口径。
   *  金额不带币种符号（本位币，说明见汇总「?」）。 */
  planDiff(diff, ratio) {
    if (diff === void 0) return { text: "", cls: "" };
    const band = planBand(ratio);
    if (isPlanMet(ratio) || diff === 0) return { text: t("accountsPlan.met"), cls: "accounting-plan-diff-near" };
    if (diff > 0) {
      return { text: t("accountsPlan.shortBy", { amt: this.fmtBaseInt(diff) }), cls: band === "near" ? "accounting-plan-diff-near" : "accounting-plan-diff-short" };
    }
    return {
      text: t("accountsPlan.overBy", { amt: this.fmtBaseInt(-diff) }),
      cls: band === "excess" ? "accounting-plan-diff-excess" : "accounting-plan-diff-near"
    };
  }
  /** 规划页本位币整数金额：千分位、无币种符号（符号见汇总「?」说明；传入值应为已折算/round2）。 */
  fmtBaseInt(n) {
    return n.toLocaleString("zh-CN", { maximumFractionDigits: 0 });
  }
  /** 数字块第二行文案：进度比例在前、差额在后（与桌面端 PlanFigure 同顺序）。 */
  planDiffLine(diff, ratio) {
    const pct = this.planPct(ratio);
    const d = this.planDiff(diff, ratio);
    return pct ? `${pct} \xB7 ${d.text}` : d.text;
  }
  /** 进度百分比数字（实际 ÷ 目标，整数 %）。 */
  planPct(progress) {
    if (progress === void 0) return "";
    return `${Math.round(progress * 100)}%`;
  }
  /** 规划视图单账户行。组目标优先的组内（inGroupMode）只展示余额与参考目标；逐账户组的行支持设/改/进度。
   *  行名图标（◆/◇/◈）与概况页同款；交互复用概况页：点名称→账户操作菜单，点金额→调整余额。 */
  renderPlanRow(parent, a, row, inGroupMode, parentIds, snap, targets) {
    const div = parent.createDiv({ cls: "accounting-plan-row" });
    const top = div.createDiv({ cls: "accounting-plan-row-top" });
    const nameBox = top.createDiv({ cls: "accounting-plan-row-name" });
    if (a.parentAccountId) {
      nameBox.createSpan({ text: "\u25C8 ", cls: "accounting-row-sub-icon accounting-row-sub-icon-flat" });
    } else if (parentIds.has(a.id)) {
      nameBox.createSpan({ text: "\u25C6 ", cls: "accounting-row-parent-icon" });
    } else {
      nameBox.createSpan({ text: "\u25C7 ", cls: "accounting-row-regular-icon" });
    }
    nameBox.createSpan({ text: formatAccountDisplayName(a, this.baseCurrency, { omitCurrency: true }) });
    nameBox.title = t("balance.accountOptionsHint");
    nameBox.onclick = () => this.openAccountActions(a, snap);
    if (row.currency !== this.baseCurrency) {
      nameBox.createSpan({ text: ` (${formatMoneyInt(row.native, row.currency)})`, cls: "accounting-muted" });
    }
    const right = top.createDiv({ cls: "accounting-plan-row-right" });
    if (inGroupMode) {
      const amt = right.createSpan({ text: this.fmtBaseInt(row.base), cls: "accounting-plan-amount-link" });
      amt.title = t("balance.adjustHint");
      amt.onclick = () => this.openPlanAdjust(a, row.native, snap);
      if (row.target !== void 0) {
        const ref = right.createEl("button", {
          text: t("accountsPlan.refTarget", { amt: this.fmtBaseInt(row.target) }),
          cls: "accounting-plan-target-chip accounting-plan-target-chip--sm"
        });
        ref.onclick = () => this.openTargetModal(a, row, targets);
      }
    } else if (row.target === void 0) {
      const amt = right.createSpan({ text: this.fmtBaseInt(row.base), cls: "accounting-plan-actual accounting-plan-amount-link" });
      amt.title = t("balance.adjustHint");
      amt.onclick = () => this.openPlanAdjust(a, row.native, snap);
      const btn = right.createEl("button", { text: t("accountsPlan.setTarget"), cls: "accounting-btn-secondary accounting-plan-set-btn" });
      btn.onclick = () => this.openTargetModal(a, row, targets);
    } else {
      const num = right.createDiv({ cls: "accounting-plan-cluster" });
      const line = num.createDiv({ cls: "accounting-plan-actual" });
      line.createSpan({ text: `${t("accountsPlan.actual")} `, cls: "accounting-muted" });
      const amt = line.createSpan({ text: this.fmtBaseInt(row.base), cls: "accounting-plan-amount-link" });
      amt.title = t("balance.adjustHint");
      amt.onclick = () => this.openPlanAdjust(a, row.native, snap);
      const d = this.planDiff(row.diff, row.progress);
      num.createDiv({ text: this.planDiffLine(row.diff, row.progress), cls: `accounting-plan-diff ${d.cls}` });
      const chip = right.createEl("button", {
        text: this.fmtBaseInt(row.target),
        cls: "accounting-plan-target-chip accounting-plan-target-chip--sm"
      });
      chip.onclick = () => this.openTargetModal(a, row, targets);
    }
  }
  /** 规划行点金额 → 调整余额（复用概况页 AdjustBalanceModal，提交后刷新本页）。 */
  openPlanAdjust(a, native, snap) {
    new AdjustBalanceModal(this.app, this.adapter, a, native, snap.accounts, snap.categories, () => this.refresh()).open();
  }
  openTargetModal(a, row, targets) {
    new AccountTargetModal(
      this.app,
      this.adapter,
      {
        kind: "account",
        id: a.id,
        name: a.name,
        currency: a.currency,
        current: row.base,
        native: row.native,
        baseCurrency: this.baseCurrency
      },
      row.target,
      targets,
      () => void this.refresh()
    ).open();
  }
  openGroupTargetModal(rg, dg, targets) {
    new AccountTargetModal(
      this.app,
      this.adapter,
      {
        kind: "group",
        id: rg.key,
        mode: planGroupingMode(),
        name: displayAccountGroupLabel(dg),
        currency: this.baseCurrency,
        current: rg.wholeActual,
        baseCurrency: this.baseCurrency
      },
      rg.hasGroupTarget ? rg.target : void 0,
      targets,
      () => void this.refresh()
    ).open();
  }
  /** 工具行：搜索框 + 类型/分组 select + 展开/折叠（可选）+ 常驻「＋」新建账户（最右靠右）。
   *  右侧首个按钮带 .accounting-tool-right（margin-left:auto 推到行尾）：有展开按钮时由它承担，
   *  否则由新建按钮承担——保证新建入口任何状态下都靠右常驻。
   *  概况页/规划页共用：分组方式读写与展开开关记忆位经 opts 注入。 */
  renderToolRow(parent, snap, opts) {
    if (this.typeFilter && !this.accountTypeSettings.types.some((at) => at.type === this.typeFilter)) {
      this.typeFilter = "";
    }
    const groupingRow = parent.createDiv({ cls: "accounting-grouping-row" });
    const searchWrap = groupingRow.createDiv({ cls: "accounting-search-wrap" });
    const keywordInput = searchWrap.createEl("input", {
      type: "text",
      value: this.keyword,
      placeholder: t("balance.searchPlaceholder"),
      cls: "accounting-search-input"
    });
    const commitSearch = () => {
      const v = keywordInput.value;
      if (v === this.keyword) return;
      this.keyword = v;
      void this.refresh();
    };
    keywordInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") commitSearch();
    });
    keywordInput.addEventListener("blur", commitSearch);
    const keywordClear = searchWrap.createEl("button", {
      text: "\xD7",
      cls: `accounting-search-clear${this.keyword ? "" : " accounting-search-clear-hidden"}`
    });
    keywordClear.setAttribute("aria-label", t("balance.ariaClearSearch"));
    keywordClear.onclick = () => {
      if (!this.keyword) return;
      this.keyword = "";
      void this.refresh();
    };
    const typeField = groupingRow.createDiv({ cls: "accounting-grouping-field" });
    const typeSel = typeField.createEl("select", { cls: "accounting-grouping-select", attr: { "aria-label": t("balance.typeFilterLabel") } });
    const allTypeOpt = typeSel.createEl("option", { text: t("balance.allTypes") });
    allTypeOpt.value = "";
    if (!this.typeFilter) allTypeOpt.selected = true;
    for (const at of this.accountTypeSettings.types) {
      const o = typeSel.createEl("option", { text: displayTypeLabel2(at.type, at.label), value: at.type });
      if (at.type === this.typeFilter) o.selected = true;
    }
    typeSel.addEventListener("change", () => {
      this.typeFilter = typeSel.value;
      void this.refresh();
    });
    const groupField = groupingRow.createDiv({ cls: "accounting-grouping-field" });
    const groupSel = groupField.createEl("select", { cls: "accounting-grouping-select", attr: { "aria-label": t("accountGrouping.modeLabel") } });
    for (const [value, key] of [
      ["none", "accountGrouping.mode.none"],
      ["type-group", "accountGrouping.mode.typeGroup"],
      ["type", "accountGrouping.mode.type"],
      ["currency", "accountGrouping.mode.currency"],
      ["tag", "accountGrouping.mode.tag"],
      ["risk", "accountGrouping.mode.risk"],
      ["liquidity", "accountGrouping.mode.liquidity"]
    ]) {
      const o = groupSel.createEl("option", { text: t(key), value });
      if (value === opts.groupingCurrent()) o.selected = true;
    }
    groupSel.onchange = () => {
      void opts.groupingSet(groupSel.value).then(() => this.refresh());
    };
    const filterActive = !!(this.keyword.trim() || this.typeFilter);
    let expandBtn = null;
    if (opts.withExpandToggle) {
      const expandedNow = opts.expanded();
      expandBtn = groupingRow.createEl("button", {
        cls: "accounting-collapse-toggle accounting-collapse-toggle--icon accounting-tool-right",
        attr: { "aria-label": expandedNow ? t("balance.collapseAll") : t("balance.expandAll") }
      });
      expandBtn.title = expandedNow ? t("balance.collapseAll") : t("balance.expandAll");
      (0, import_obsidian13.setIcon)(expandBtn, expandedNow ? "chevrons-down-up" : "chevrons-up-down");
      if (filterActive) {
        expandBtn.disabled = true;
      } else {
        expandBtn.onclick = () => {
          opts.toggleExpanded();
          void this.refresh();
        };
      }
    }
    const createBtn = groupingRow.createEl("button", {
      text: "\uFF0B",
      cls: `accounting-ledger-create accounting-ledger-create--icon${expandBtn ? "" : " accounting-tool-right"}`,
      attr: { "aria-label": t("balance.createAccountBtn") }
    });
    createBtn.onclick = () => {
      new AccountCreateModal(
        this.app,
        this.adapter,
        snap.accounts,
        snap.categories,
        this.accountTypeSettings,
        () => this.refresh()
      ).open();
    };
  }
  /** 生效展开态：筛选激活恒展开（匹配结果不藏收纳组）；否则手动切换过用手动值，未动过按分组方式
   *  默认——'none' 不分组只有一个全量组，默认展开即见全部账户，其余分组方式默认收纳。 */
  effectiveExpanded(mode, manual, filterActive) {
    if (filterActive) return true;
    return manual ?? mode === "none";
  }
  /** 概况页工具行：分组方式/展开开关用概况页自己的状态。 */
  renderGroupingRow(parent, snap, withExpandToggle) {
    const expanded = () => this.effectiveExpanded(accountGroupingMode(), this.allGroupsExpanded, false);
    this.renderToolRow(parent, snap, {
      withExpandToggle,
      groupingCurrent: accountGroupingMode,
      groupingSet: setAccountGroupingMode,
      expanded,
      toggleExpanded: () => {
        this.allGroupsExpanded = !expanded();
      }
    });
  }
  /** 规划页工具行：结构同概况页；分组方式/展开开关用规划页自己的状态。 */
  renderPlanToolRow(parent, snap, withExpandToggle) {
    const expanded = () => this.effectiveExpanded(planGroupingMode(), this.planAllGroupsExpanded, false);
    this.renderToolRow(parent, snap, {
      withExpandToggle,
      groupingCurrent: planGroupingMode,
      groupingSet: async (m) => {
        this.planModeSwitchPending = true;
        await setPlanGroupingMode(m);
      },
      expanded,
      toggleExpanded: () => {
        this.planAllGroupsExpanded = !expanded();
      }
    });
  }
  /** 渲染一组账户。mainList：主列表传 true（本区只渲染 active 成员行）；隐藏折叠区传 false
   *  （只渲染隐藏成员行）。合行（家族聚合）不受分区影响——从全量 snap 重建家族结构：
   *  任一成员 active 时整块（合行 + 本区成员行）渲染在主列表；全家族隐藏时整块渲染进隐藏区；
   *  混合家族的隐藏成员以普通行落在隐藏区。 */
  renderGroups(parent, accounts, balances, baseBalances, rates, snap, expandAll, mainList) {
    const mode = accountGroupingMode();
    const kindBadgeMode = mode === "type-group" || mode === "type";
    const groups = groupAccountsOf(mode, accounts, this.accountTypeSettings, this.baseCurrency);
    const parentIds = new Set(snap.accounts.flatMap((a) => a.parentAccountId ? [a.parentAccountId] : []));
    const totals = groups.map((g) => g.items.reduce((s, a) => s + (baseBalances.get(a.id) ?? 0), 0));
    const absTotal = totals.reduce((s, v) => s + Math.abs(v), 0);
    for (const [gi, g] of groups.entries()) {
      const group = parent.createEl("details", { cls: "accounting-group" });
      const head = group.createEl("summary", { cls: "accounting-group-head" });
      const groupTotal = totals[gi] ?? 0;
      if (expandAll) group.open = true;
      const title = head.createEl("span", { text: displayAccountGroupLabel(g), cls: "accounting-group-head-title" });
      if (kindBadgeMode) {
        title.createSpan({
          text: t(g.kind === "liability" ? "balance.kindLiability" : g.kind === "dynamic" ? "balance.kindDynamic" : "balance.kindAsset"),
          cls: "accounting-group-head-kind"
        });
      }
      const totalEl = head.createEl("span", { text: formatMoney(groupTotal, this.baseCurrency) });
      if (absTotal > 0) totalEl.createSpan({ text: ` (${(groupTotal / absTotal * 100).toFixed(1)}%)`, cls: "accounting-muted" });
      if (mode === "none") {
        const snapById = new Map(snap.accounts.map((a) => [a.id, a]));
        const famChildren = /* @__PURE__ */ new Map();
        for (const a of snap.accounts) {
          const pid = a.parentAccountId;
          if (pid && snapById.has(pid)) {
            const arr = famChildren.get(pid);
            if (arr) arr.push(a);
            else famChildren.set(pid, [a]);
          }
        }
        const renderedFam = /* @__PURE__ */ new Set();
        for (const a of g.items) {
          const pid = a.parentAccountId;
          const inFamily = pid && snapById.has(pid) || famChildren.has(a.id);
          if (inFamily) {
            const rootId = pid && snapById.has(pid) ? pid : a.id;
            if (renderedFam.has(rootId)) continue;
            renderedFam.add(rootId);
            const parent2 = snapById.get(rootId);
            const kids = famChildren.get(rootId) ?? [];
            const anyActive = [parent2, ...kids].some((m) => m.active);
            if (mainList === anyActive) {
              const merged = mergedAccountBalance(parent2, kids, balances, rates, this.baseCurrency);
              this.renderMergedRow(group, parent2, merged, snap);
              if (mainList === parent2.active) {
                this.renderAccountRow(group, parent2, balances, snap, parentIds, { mergedChild: true });
              }
              for (const c of kids) {
                if (mainList === c.active) this.renderAccountRow(group, c, balances, snap, parentIds);
              }
            } else if (!mainList) {
              if (!parent2.active) this.renderAccountRow(group, parent2, balances, snap, parentIds, { noIndent: true });
              for (const c of kids) {
                if (!c.active) this.renderAccountRow(group, c, balances, snap, parentIds, { noIndent: true });
              }
            }
            continue;
          }
          this.renderAccountRow(group, a, balances, snap, parentIds, { noIndent: true });
        }
        continue;
      }
      for (const a of g.items) {
        this.renderAccountRow(group, a, balances, snap, parentIds, { noIndent: true });
      }
    }
  }
  openAccountActions(a, snap) {
    new AccountActionModal(
      this.app,
      this.adapter,
      a,
      snap.accounts,
      snap.categories,
      this.accountTypeSettings,
      this.navCtx,
      () => this.refresh(),
      // 「记一笔」跳记账页（顶层页导航）：父页余额页不预关，由新页 onOpen 回调关闭
      () => this.close()
    ).open();
  }
  /** 家族合计行（「X（合）」）：纯总额展示头，非真实账户——图标用 ❖（一簇菱形 = 家族聚合，
   *  与父账户实体 ◆ 区分；复用 .accounting-row-parent-icon 同色 token）。点名称 → 父账户操作菜单
   *  （属性/流水等仍从父账户走）；点金额 → 合计口径调余额（AdjustBalanceModal merged 模式：目标按
   *  合计算，差额一笔 income/expense 记到父账户，备注带「合计」标记）。 */
  renderMergedRow(parent, a, merged, snap) {
    const row = parent.createDiv({ cls: "accounting-row" });
    const name = row.createEl("span", { cls: "accounting-row-name" });
    const label = name.createEl("span", { cls: "accounting-row-name-label" });
    label.createEl("span", { text: "\u2756 ", cls: "accounting-row-merged-icon" });
    label.createEl("span", { text: a.name });
    label.createEl("span", { text: t("common.mergedTag"), cls: "accounting-merged-name-tag" });
    name.title = t("balance.accountOptionsHint");
    name.onclick = () => this.openAccountActions(a, snap);
    const amountEl = row.createEl("span", { cls: "accounting-row-amount" });
    amountEl.createSpan({ text: formatMoney(merged, a.currency) });
    amountEl.title = t("balance.adjustHint");
    amountEl.onclick = () => {
      new AdjustBalanceModal(
        this.app,
        this.adapter,
        a,
        merged,
        snap.accounts,
        snap.categories,
        () => this.refresh(),
        { displayName: t("balance.mergedDisplayName", { name: a.name }), merged: true }
      ).open();
    };
  }
  /** 单个账户行。parentIds 由 renderGroups 组级构建传入（◆ 标记用）。
   *  mergedChild：家族合行下的父账户自身行——◆ 提色 + 与子账户同款 16px 缩进（层级统一挂在
   *  合行之下，与预估收益页「◆ 父 → ◈ 子」的父级语义一致）。 */
  renderAccountRow(parent, a, balances, snap, parentIds, opts) {
    const row = parent.createDiv({ cls: "accounting-row" });
    const name = row.createEl("span", { cls: "accounting-row-name" });
    const label = name.createEl("span", { cls: "accounting-row-name-label" });
    if (opts?.mergedChild) {
      label.createEl("span", { text: "\u25C6 ", cls: "accounting-row-sub-icon accounting-row-parent-icon" });
    } else if (a.parentAccountId) {
      label.createEl("span", { text: "\u25C8 ", cls: opts?.noIndent ? "accounting-row-sub-icon accounting-row-sub-icon-flat" : "accounting-row-sub-icon" });
    } else if (parentIds.has(a.id)) {
      label.createEl("span", { text: "\u25C6 ", cls: "accounting-row-parent-icon" });
    } else {
      label.createEl("span", { text: "\u25C7 ", cls: "accounting-row-regular-icon" });
    }
    label.createEl("span", { text: formatAccountDisplayName(a, this.baseCurrency, { omitCurrency: true }) });
    const parentName = a.parentAccountId ? snap.accounts.find((x) => x.id === a.parentAccountId)?.name : void 0;
    if (parentName) label.createSpan({ text: ` \u2192 ${parentName}`, cls: "accounting-muted" });
    if (a.tag) label.createSpan({ text: ` #${a.tag}`, cls: "accounting-muted" });
    if (a.note) label.createSpan({ text: ` ${a.note}`, cls: "accounting-muted" });
    if (isOffStatsAccount(a)) label.createEl("span", { text: t("balance.offStatsBadge"), cls: "accounting-merged-name-tag" });
    name.title = t("balance.accountOptionsHint");
    name.onclick = () => this.openAccountActions(a, snap);
    const balance = balances.get(a.id) ?? 0;
    const amountEl = row.createEl("span", { cls: "accounting-row-amount" });
    amountEl.createSpan({ text: formatMoney(balance, a.currency ?? "CNY") });
    amountEl.title = t("balance.adjustHint");
    amountEl.onclick = () => {
      new AdjustBalanceModal(
        this.app,
        this.adapter,
        a,
        balance,
        snap.accounts,
        snap.categories,
        () => this.refresh()
      ).open();
    };
  }
  /** 走 Obsidian 原生关闭：pop 全局 keymap scope（Modal.open 时 push 的 Escape/Tab 捕获）并恢复焦点，
   *  再由基类回调 onClose。默认关闭动画已被 inline animation/transition:none 中和，仍是即时摘除——
   *  若绕过 super.close() 只 detach 容器，scope 不弹、焦点不恢复，会导致关闭后 Obsidian 笔记无法正常编辑。 */
  close() {
    if (this.closing) return;
    this.closing = true;
    super.close();
  }
  onClose() {
    this.viewTabs?.dispose();
    this.viewTabs = void 0;
    this.contentEl.empty();
  }
};

// src/entryModal.ts
var import_obsidian15 = require("obsidian");

// src/categoryIcons.ts
var CATEGORY_ICONS = {
  // 支出 seed（zh / en）
  \u9910\u996E: "\u{1F35C}",
  Dining: "\u{1F35C}",
  \u8D2D\u7269: "\u{1F6D2}",
  Shopping: "\u{1F6D2}",
  \u4EA4\u901A: "\u{1F695}",
  Transport: "\u{1F695}",
  \u5C45\u5BB6: "\u{1F3E0}",
  Home: "\u{1F3E0}",
  \u5A31\u4E50: "\u{1F3AE}",
  Entertainment: "\u{1F3AE}",
  \u533B\u6559: "\u{1F48A}",
  "Health & Edu": "\u{1F48A}",
  \u4EBA\u60C5: "\u{1F381}",
  Gifts: "\u{1F381}",
  \u96F6\u7528: "\u{1FA99}",
  Misc: "\u{1FA99}",
  \u5176\u4ED6: "\u{1F4E6}",
  Other: "\u{1F4E6}",
  // 余额调整（系统分类）
  \u4F59\u989D\u8C03\u6574: "\u2696\uFE0F",
  "Balance Adjustment": "\u2696\uFE0F",
  // 常见自定义分类名（命中即用，未命中回退）
  \u6295\u8D44\u4E8F\u635F: "\u{1F4C9}",
  "Investment Loss": "\u{1F4C9}",
  \u5229\u606F\u652F\u51FA: "\u{1F3E6}",
  \u606F\u8D39: "\u{1F4B8}",
  \u624B\u7EED\u8D39: "\u{1F9FE}",
  \u4FDD\u9669: "\u{1F6E1}\uFE0F",
  Insurance: "\u{1F6E1}\uFE0F",
  \u6253\u8F66: "\u{1F695}",
  \u4F4F\u5BBF\u623F\u79DF: "\u{1F3E0}",
  Rent: "\u{1F3E0}",
  \u5B69\u5B50: "\u{1F9D2}",
  Kids: "\u{1F9D2}",
  \u7ECF\u8425: "\u{1F4BC}",
  Business: "\u{1F4BC}",
  \u7A0E\u6536: "\u{1F9FE}",
  \u7A0E\u52A1: "\u{1F9FE}",
  Tax: "\u{1F9FE}",
  \u533B\u7597: "\u{1F3E5}",
  Medical: "\u{1F3E5}",
  Healthcare: "\u{1F3E5}",
  // 2026-A 扩充 seed（2026-12-31 起默认集）
  \u6559\u80B2: "\u{1F392}",
  Education: "\u{1F392}",
  \u516C\u53F8\u4F4F\u5BBF: "\u{1F3E8}",
  \u516C\u53F8\u5DEE\u65C5: "\u{1F9F3}"
};
var INCOME_ICONS = {
  // 收入 seed
  \u5DE5\u8D44\u85AA\u6C34: "\u{1F4B0}",
  Salary: "\u{1F4B0}",
  \u6295\u8D44\u6536\u76CA: "\u{1F4C8}",
  Investment: "\u{1F4C8}",
  \u9000\u6B3E\u8FD4\u6B3E: "\u{1F4B8}",
  Refund: "\u{1F4B8}",
  // 常见收入分类（zh / en）
  \u5956\u91D1: "\u{1F3C5}",
  \u5956\u91D1\u8865\u8D34: "\u{1F3C5}",
  Bonus: "\u{1F3C5}",
  \u5229\u606F: "\u{1F3E6}",
  Interest: "\u{1F3E6}",
  \u516C\u79EF\u91D1: "\u{1F3DB}\uFE0F",
  "Housing Fund": "\u{1F3DB}\uFE0F",
  "Provident Fund": "\u{1F3DB}\uFE0F",
  \u623F\u5C4B\u51FA\u79DF: "\u{1F3D8}\uFE0F",
  "Rent Income": "\u{1F3D8}\uFE0F",
  \u54A8\u8BE2\u670D\u52A1: "\u{1F4BC}",
  Consulting: "\u{1F4BC}",
  \u7248\u7A0E: "\u{1F4DA}",
  Royalty: "\u{1F4DA}",
  Royalties: "\u{1F4DA}",
  \u5356\u4E8C\u624B: "\u{1F3F7}\uFE0F",
  "Second-hand Sale": "\u{1F3F7}\uFE0F",
  \u57F9\u8BAD\u8BB2\u8BFE: "\u{1F393}",
  Training: "\u{1F393}",
  \u5A31\u4E50: "\u{1F3A4}",
  \u62A5\u9500\u6B3E: "\u{1F9FE}",
  Reimbursement: "\u{1F9FE}",
  \u533B\u4FDD\u62A5\u9500: "\u{1F3E5}",
  "Medical Reimbursement": "\u{1F3E5}",
  \u8D54\u4ED8\u6B3E: "\u{1F6E1}\uFE0F",
  Compensation: "\u{1F6E1}\uFE0F",
  \u793C\u91D1: "\u{1F9E7}",
  \u793C\u91D1\u8D60\u4E88: "\u{1F9E7}",
  "Gift Money": "\u{1F9E7}",
  \u8D60\u4E0E: "\u{1F381}",
  Gift: "\u{1F381}",
  \u798F\u5229\u8865\u8D34: "\u{1F3AB}",
  Benefits: "\u{1F3AB}",
  Allowance: "\u{1F3AB}",
  \u5E94\u6536\u6B3E: "\u{1F4E5}",
  Receivable: "\u{1F4E5}",
  \u62BC\u91D1\u9000\u8FD8: "\u{1FA99}",
  "Deposit Refund": "\u{1FA99}",
  \u57AB\u4ED8\u6B3E: "\u{1F4B3}",
  "Advance Payment": "\u{1F4B3}",
  // 2026-A 扩充 seed（2026-12-31 起默认集；注意 en 大小写与 i18n 键逐字一致）
  "\u526F\u4E1A\xB7\u517C\u804C": "\u{1F6E0}\uFE0F",
  "Side gig": "\u{1F6E0}\uFE0F",
  \u7EA2\u5305\u793C\u91D1: "\u{1F9E7}",
  "Gift money": "\u{1F9E7}"
};
var ICON_MAX_CODEPOINTS = 8;
function normalizeCategoryIcon(raw) {
  const custom = raw.trim();
  if (!custom || [...custom].length > ICON_MAX_CODEPOINTS) return void 0;
  return custom;
}
function categoryIconOf(name, flow, icon) {
  const custom = icon?.trim();
  if (custom && [...custom].length <= ICON_MAX_CODEPOINTS) return custom;
  if (flow === "income") {
    const incomeHit = INCOME_ICONS[name];
    if (incomeHit) return incomeHit;
  }
  const hit = CATEGORY_ICONS[name];
  if (hit) return hit;
  return flow === "income" ? "\u{1F4B5}" : "\u{1F3F7}\uFE0F";
}

// src/calculatorKeypad.ts
var CLS_BY_LABEL = {
  "\u232B": "accounting-calc-key--util",
  C: "accounting-calc-key--util",
  "%": "accounting-calc-key--util",
  "+/-": "accounting-calc-key--util",
  "\xF7": "accounting-calc-key--op",
  "\xD7": "accounting-calc-key--op",
  "\u2212": "accounting-calc-key--op",
  "+": "accounting-calc-key--op",
  "=": "accounting-calc-key--eq"
};
var KEYS = CALC_KEYS.map((k) => ({ ...k, cls: CLS_BY_LABEL[k.label] }));
function mountCalculatorKeypad(host, h) {
  host.empty();
  host.addClass("accounting-calc-host");
  const body = host.createDiv({ cls: "accounting-calc-body" });
  const grid = body.createDiv({ cls: "accounting-calc-grid" });
  const actionsHost = body.createDiv({ cls: "accounting-calc-actions" });
  function press(k) {
    const v = h.getValue();
    const r = applyCalcKey(v, k.act, k.ch);
    if (r.error) {
      h.onError?.(r.reason ?? "invalid");
      return;
    }
    if (r.next !== v) h.onChange(r.next);
  }
  for (const k of KEYS) {
    const btn = grid.createEl("button", { cls: `accounting-calc-key ${k.cls ?? ""}`.trim() });
    btn.type = "button";
    btn.setText(k.label);
    btn.addEventListener("click", () => press(k));
  }
  return { actionsHost };
}

// src/settlement.ts
async function ensureCategories(adapter, accounts, categories, items) {
  const { next, changed } = mergeEnsureCategories(categories, items);
  if (!changed) return categories;
  await adapter.writeMeta({ accounts, categories: next });
  return next;
}
async function saveSettlement(adapter, accounts, categories, input) {
  const labels = settlementLabels();
  const outcome = deriveSettlementDiff(input.outstanding, input.paid, input.direction, labels);
  if (outcome.kind === "writeoff") {
    await ensureCategories(adapter, accounts, categories, [{ flow: outcome.type, name: outcome.category }]);
  }
  const { events } = buildSettlementEvents({
    outcome,
    collect: input.collect,
    now: nowISO(),
    baseUpdatedAtById: /* @__PURE__ */ new Map(),
    writeoffNotePrefix: labels.writeoffNotePrefix
  });
  await adapter.appendEvents(events);
}

// src/recurringEditModal.ts
var import_obsidian14 = require("obsidian");
var WEEKDAYS = [
  { i18nKey: "entry.weekday.sun" },
  { i18nKey: "entry.weekday.mon" },
  { i18nKey: "entry.weekday.tue" },
  { i18nKey: "entry.weekday.wed" },
  { i18nKey: "entry.weekday.thu" },
  { i18nKey: "entry.weekday.fri" },
  { i18nKey: "entry.weekday.sat" }
];
function recurringRuleSummary(s, fmtDate) {
  let rule;
  if (s.period === "monthly") {
    rule = t("entry.repeatSummary.monthly", { day: String(s.dayOfMonth) });
  } else if (s.period === "weekly") {
    rule = t("entry.repeatSummary.weekly", { day: t(WEEKDAYS[s.dayOfWeek]?.i18nKey ?? "entry.weekday.mon") });
  } else {
    rule = t("entry.repeatSummary.yearly", { month: String(s.monthOfYear), day: String(s.dayOfYear) });
  }
  const range = s.endDate ? t("entry.repeatRange", { start: fmtDate(s.startDate), end: fmtDate(s.endDate) }) : t("entry.repeatSince", { date: fmtDate(s.startDate) });
  return `${rule} \xB7 ${range}`;
}
var RecurringEditModal = class extends InstantCloseModal {
  constructor(app, schedule, onOff, onCloseCb, suggestedName) {
    super(app);
    this.schedule = schedule;
    this.onOff = onOff;
    this.onCloseCb = onCloseCb;
    this.draft = { ...schedule, name: schedule.name.trim() || suggestedName?.trim() || "" };
  }
  /** 草稿：浅拷贝共享 schedule（字段全为原始值，无嵌套引用）。 */
  draft;
  /** 本次是否点过「确认」：onClose 据此区分确认/取消（含 Escape/点遮罩）路径。 */
  confirmed = false;
  onOpen() {
    const { contentEl } = this;
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian14.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    contentEl.addClass("accounting-entry-modal");
    contentEl.addClass("accounting-entry-recurring-modal");
    contentEl.createEl("h2", { text: t("entry.recurringCardTitle") });
    const wrap = contentEl.createDiv({ cls: "accounting-entry-recurring-card" });
    const nameRow = wrap.createDiv({ cls: "accounting-entry-row" });
    nameRow.createEl("label", { text: t("entry.ruleName"), cls: "accounting-entry-label" });
    const nameInput = nameRow.createEl("input", { cls: "accounting-entry-input" });
    nameInput.type = "text";
    nameInput.value = this.draft.name;
    nameInput.placeholder = t("entry.ruleNamePlaceholder");
    nameInput.addEventListener("input", () => {
      this.draft.name = nameInput.value;
    });
    const startRow = wrap.createDiv({ cls: "accounting-entry-row" });
    startRow.createEl("label", { text: t("entry.startDate"), cls: "accounting-entry-label" });
    startRow.appendChild(createDateField({
      kind: "date",
      value: this.draft.startDate,
      cls: "accounting-entry-input",
      onChange: (iso) => {
        this.draft.startDate = iso || todayDateInput();
      }
    }));
    const periodRow = wrap.createDiv({ cls: "accounting-entry-row" });
    periodRow.createEl("label", { text: t("entry.period"), cls: "accounting-entry-label" });
    const periodCtrl = periodRow.createDiv({ cls: "accounting-entry-control-group" });
    for (const p of [
      { key: "monthly", label: t("entry.periodValue.monthly") },
      { key: "weekly", label: t("entry.periodValue.weekly") },
      { key: "yearly", label: t("entry.periodValue.yearly") }
    ]) {
      const b = periodCtrl.createEl("button", {
        text: p.label,
        cls: `accounting-entry-mini-btn${this.draft.period === p.key ? " accounting-entry-toggle-active" : ""}`
      });
      b.onclick = () => {
        this.draft.period = p.key;
        this.refreshBody(wrap);
      };
    }
    this.renderDateRows(wrap);
    const footer = contentEl.createDiv({ cls: "accounting-modal-actions" });
    if (this.onOff) {
      const del = footer.createEl("button", { text: t("entry.recurringDelete"), cls: "accounting-btn accounting-btn-secondary" });
      del.onclick = () => {
        this.close();
        this.onOff?.();
      };
    }
    const cancel = footer.createEl("button", { text: t("common.cancel"), cls: "accounting-btn accounting-btn-secondary" });
    cancel.onclick = () => this.close();
    const done = footer.createEl("button", { text: t("entry.recurringDone"), cls: "accounting-btn accounting-btn-primary" });
    done.disabled = !this.draft.name.trim();
    nameInput.addEventListener("input", () => {
      done.disabled = !this.draft.name.trim();
    });
    done.onclick = () => {
      this.confirmed = true;
      Object.assign(this.schedule, this.draft);
      this.close();
    };
  }
  /** 周期切换后重绘日期行（月/周/年三种形态）；仅摘除日期行避免整卡重建打断名称输入焦点。 */
  refreshBody(wrap) {
    wrap.querySelectorAll(".accounting-entry-recurring-date-rows").forEach((el) => el.remove());
    this.renderDateRows(wrap);
  }
  renderDateRows(wrap) {
    const zone = wrap.createDiv({ cls: "accounting-entry-recurring-date-rows" });
    const dateRow = zone.createDiv({ cls: "accounting-entry-row" });
    dateRow.createEl("label", { text: t("entry.dateLabel"), cls: "accounting-entry-label" });
    const dateCtrl = dateRow.createDiv({ cls: "accounting-entry-control-group" });
    const dayOptions = Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }));
    const selInput = (items, cur, on) => {
      const el = dateCtrl.createEl("select", { cls: "accounting-entry-input" });
      for (const it of items) {
        const o = el.createEl("option", { value: it.value, text: it.label });
        if (it.value === cur) o.selected = true;
      }
      el.addEventListener("change", () => on(el.value));
      return el;
    };
    if (this.draft.period === "monthly") {
      selInput(dayOptions, String(this.draft.dayOfMonth), (v) => this.draft.dayOfMonth = Number(v));
    } else if (this.draft.period === "weekly") {
      selInput(
        WEEKDAYS.map((wd, i) => ({ value: String(i), label: t(wd.i18nKey) })),
        String(this.draft.dayOfWeek),
        (v) => this.draft.dayOfWeek = Number(v)
      );
    } else {
      selInput(
        Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: t("entry.monthSuffix", { n: i + 1 }) })),
        String(this.draft.monthOfYear),
        (v) => this.draft.monthOfYear = Number(v)
      );
      selInput(dayOptions, String(this.draft.dayOfYear), (v) => this.draft.dayOfYear = Number(v));
    }
    const endRow = zone.createDiv({ cls: "accounting-entry-row" });
    endRow.createEl("label", { text: t("entry.endDateLabel"), cls: "accounting-entry-label" });
    endRow.appendChild(createDateField({
      kind: "date",
      value: this.draft.endDate,
      cls: "accounting-entry-input",
      onChange: (iso) => {
        this.draft.endDate = iso;
      }
    }));
  }
  onClose() {
    this.onCloseCb?.(this.confirmed);
    this.contentEl.empty();
  }
};

// src/entryModal.ts
var TYPES = [
  { key: "expense", i18nKey: "tx.type.expense" },
  { key: "income", i18nKey: "tx.type.income" },
  { key: "transfer", i18nKey: "tx.type.transfer" },
  { key: "loan", i18nKey: "tx.type.loan" }
];
var LAST_TRANSFER_KEY = "accounting.lastTransferPair";
function readLastTransferPair() {
  try {
    const v = JSON.parse(window.localStorage.getItem(LAST_TRANSFER_KEY) ?? "");
    return typeof v?.fromAccount === "string" && typeof v?.toAccount === "string" ? v : null;
  } catch {
    return null;
  }
}
function saveLastTransferPair(pair) {
  try {
    window.localStorage.setItem(LAST_TRANSFER_KEY, JSON.stringify(pair));
  } catch {
  }
}
function flashAmountError(el) {
  let n = 0;
  el.classList.remove("accounting-amount-error");
  const iv = window.setInterval(() => {
    el.classList.toggle("accounting-amount-error");
    if (++n >= 6) {
      window.clearInterval(iv);
      el.classList.remove("accounting-amount-error");
    }
  }, 160);
}
function amountBoxDisplay(expr) {
  const preview = formatCalcPreview(expr);
  if (!preview) return "";
  return preview.includes(" = ") ? preview : amountDisplayString(expr) || preview;
}
var EntryModal = class extends InstantCloseModal {
  constructor(app, adapter, accounts, categories, onSubmitted, initialTx, isCopy = true, navCtx, slide, onSwitchLedger, recurring, onRecurringSaved, onOpened, presetAccountId) {
    super(app);
    this.adapter = adapter;
    this.accounts = accounts;
    this.categories = categories;
    this.onSubmitted = onSubmitted;
    this.navCtx = navCtx;
    this.slide = slide;
    this.onSwitchLedger = onSwitchLedger;
    this.recurring = recurring;
    this.onRecurringSaved = onRecurringSaved;
    this.onOpened = onOpened;
    this.presetAccountId = presetAccountId;
    this.isCopy = isCopy;
    this.originalTxId = initialTx?.id;
    this.state = initialTx ? this.txToState(initialTx) : {
      type: "expense",
      amount: "",
      account: "",
      category: "",
      fromAccount: "",
      toAccount: "",
      person: "",
      direction: "lend",
      settle: false,
      ts: nowDatetimeLocal(),
      note: "",
      toAmount: "",
      rate: "",
      personCurrency: "CNY"
    };
    this.recurringMode = this.recurring ? this.recurring.editing ? "edit" : "create" : "none";
    this.repeatOn = this.recurringMode !== "none";
    if (this.recurring?.editing) {
      const rule = this.recurring.editing;
      this.state = this.ruleToEntryState(rule);
      this.schedule = ruleToSchedule(rule);
      if (this.state.direction === "collect" || this.state.direction === "repay") this.state.direction = "lend";
    } else {
      this.schedule = defaultSchedule(todayDateInput());
    }
  }
  state;
  errorEl;
  fieldContainer;
  typeRow;
  addingPerson = false;
  /** 借贷「新建对方」内联输入中的名字（rerender 重建输入框时回填，保存记账时才落库成账户）。 */
  newPersonName = "";
  isCopy;
  originalTxId;
  accountTypeSettings = defaultAccountTypeSettings();
  transactions = [];
  /** balances 缓存：transactions/accounts 引用不变则复用，避免每次 rerender 重算（账户余额提示与 outstanding 共享同一份）。 */
  balancesCache = null;
  settlePreviewEl = null;
  fromNoteHintEl = null;
  keyboardAvoidance;
  /** 移动端左右轻扫切顶部交易类型 tab；onOpen 绑定、onClose 解绑。 */
  swipeTabs;
  /** 详情编辑/复制下钻聚焦模式：右下角「‹ 返回」回详情、隐藏 ✕（与周期账聚焦模式同机制）；
   *  由 TransactionDetailModal.openEntry 在 open() 前置 true。 */
  drillDown = false;
  opened = false;
  closing = false;
  amountInputEl = null;
  /** 底部 dock 内的保存键（onOpen 创建一次）：字段区 rerender 不重建，仅按需刷新 disabled。 */
  submitBtnEl = null;
  /** dock 内「再记」键（仅纯新建模式显示，renderFields 尾部同步显隐）。 */
  againBtnEl = null;
  /** 计算器句柄：动作列宿主（保存/粘贴/再记并入键区右侧）。 */
  calcKeypad;
  recurringMode = "none";
  repeatOn = false;
  schedule;
  /** 本位币（默认 CNY）与汇率表（当前汇率），onOpen 时从账本读取，供外币录入预填与折算口径 */
  baseCurrency = "CNY";
  rates = {};
  /** 账户/分类默认值推断的 touched 标记：用户手动改过对应字段后置 true，推断不再覆盖（程序写入不置）。提交即关 Modal，无需重置。 */
  accountTouched = false;
  categoryTouched = false;
  fromTouched = false;
  toTouched = false;
  txToState(tx) {
    return {
      type: tx.type,
      amount: String(tx.amount),
      account: tx.account || "",
      category: tx.category || "",
      fromAccount: tx.fromAccount || "",
      toAccount: tx.toAccount || "",
      person: tx.person || "",
      direction: tx.direction ?? "lend",
      settle: false,
      ts: isoToDatetimeLocal(tx.ts),
      note: tx.note || "",
      toAmount: tx.toAmount != null ? String(round2(tx.toAmount)) : "",
      rate: tx.rate != null ? String(tx.rate) : "",
      personCurrency: "CNY"
    };
  }
  ruleToEntryState(rule) {
    return {
      type: rule.type,
      amount: String(rule.amount),
      account: rule.account || "",
      category: rule.category || "",
      fromAccount: rule.fromAccount || "",
      toAccount: rule.toAccount || "",
      person: rule.person || "",
      direction: rule.direction ?? "lend",
      settle: false,
      ts: `${rule.startDate}T00:00`,
      note: rule.note || "",
      toAmount: "",
      rate: rule.rate != null ? String(rule.rate) : "",
      personCurrency: "CNY"
    };
  }
  /** 在挂载到 DOM 前就预设全屏类与禁用 Obsidian 默认 modal-pop 动画，避免「先上跳再滑入」。 */
  open() {
    presetModalChrome(this.modalEl, this.containerEl);
    super.open();
  }
  async onOpen() {
    this.opened = true;
    prepareModalContainer(this.containerEl);
    this.modalEl.addClass("accounting-fullscreen");
    this.onOpened?.();
    if (this.recurringMode !== "none" || this.drillDown) this.modalEl.addClass("accounting-drilldown");
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("accounting-entry-modal");
    const sc = slideClass(this.slide);
    if (sc) contentEl.addClass(sc);
    bindEnterToBlur(contentEl);
    renderNavOrBack(this.modalEl, "entry", this.navCtx, () => this.close(), this.recurringMode !== "none" || this.drillDown);
    if (this.onSwitchLedger) {
      const ledgerAlias = await this.adapter.readActiveLedgerAlias();
      mountLedgerPill(this.modalEl, this.app, this.adapter, ledgerAlias, (name) => {
        this.onSwitchLedger?.(name, () => this.close());
      });
      contentEl.addClass("accounting-has-ledger-pill");
    }
    const storedTypes = await this.adapter.readAccountTypeSettings();
    this.accountTypeSettings = storedTypes ? normalizeAccountTypeSettings(storedTypes) : defaultAccountTypeSettings();
    this.transactions = foldEvents(await this.adapter.loadLog());
    this.baseCurrency = await this.adapter.readBaseCurrency();
    this.rates = await this.adapter.readRates();
    this.maybeInferDefaults();
    this.typeRow = contentEl.createDiv({ cls: "accounting-entry-type" });
    this.renderTypeButtons();
    this.fieldContainer = contentEl.createDiv({ cls: "accounting-entry-fields" });
    this.renderFields();
    this.errorEl = contentEl.createDiv({ cls: "accounting-entry-error-slot" });
    const dock = contentEl.createDiv({ cls: "accounting-entry-footer", attr: { "data-no-swipe": "" } });
    const keypadHost = dock.createDiv({ cls: "accounting-calc-host" });
    this.calcKeypad = mountCalculatorKeypad(keypadHost, {
      getValue: () => this.state.amount,
      onChange: (next) => {
        if (document.activeElement === this.amountInputEl) this.amountInputEl?.blur();
        this.syncAmount(next);
      },
      onError: (reason) => {
        const el = this.amountInputEl;
        if (!el) return;
        el.placeholder = t(CALC_ERROR_KEYS[reason]);
        el.value = "";
        flashAmountError(el);
      }
    });
    const actions = this.calcKeypad.actionsHost;
    const pasteBtn = actions.createEl("button", { text: t("entry.paste"), cls: "accounting-btn accounting-btn-secondary accounting-entry-aux" });
    pasteBtn.onclick = () => void this.pasteAmountFromClipboard();
    this.submitBtnEl = actions.createEl("button", { text: t("common.save"), cls: "accounting-entry-submit" });
    this.submitBtnEl.onclick = () => void this.submit(false);
    this.againBtnEl = actions.createEl("button", { text: t("entry.again"), cls: "accounting-btn accounting-btn-secondary accounting-entry-aux" });
    this.againBtnEl.onclick = () => void this.submit(true);
    if (this.recurringMode !== "none") this.openRecurringEdit();
    this.keyboardAvoidance = bindKeyboardAvoidance({
      rootEl: this.fieldContainer,
      modalEl: this.modalEl,
      mode: "transform"
    });
    this.swipeTabs = bindSwipeTabs({
      host: this.contentEl,
      ...VIEW_FLICK,
      onNext: () => this.stepType(1),
      onPrev: () => this.stepType(-1)
    });
  }
  /** 时间行「重复」开关点击（以及周期账 create/edit 模式进入时自动调用）：统一进入周期账规则
   *  编辑弹窗（草稿制：确认才写回、取消丢弃）。**零无效重建时序（2026-12-29）**：打开只置
   *  repeatOn 标志、不重绘主表单（弹窗盖着，时间行显示关窗后再说；先重绘会挤压弹窗滑上动画
   *  首帧）；取消 = repeatOn 转一圈回到进入前值、主表单从未变过 → 不重绘零开销即时恢复；
   *  确认/删除显示真的要变（摘要 ↔ datetime）才重建一次。锁定模式（create/edit）不渲染
   *  「删除」——规则删除只在设置页列表做。
   *  「应用」= **保存当前已填内容并留在本页**（2026-12-22 定稿）：确认回调走 submitRecurring(true)
   *  落盘整条规则（模板字段按当前表单值），但不重开设置页、不关窗——用户可继续编辑金额/账户等，
   *  改完再按主表单「保存」收尾（完整提交 + 回设置页）。校验不过走其既有兜底：报错定位字段、
   *  规则名空自动重弹本编辑窗。 */
  openRecurringEdit() {
    const wasOff = !this.repeatOn;
    if (wasOff) this.repeatOn = true;
    const locked = this.recurringMode !== "none";
    new RecurringEditModal(
      this.app,
      this.schedule,
      locked ? void 0 : () => {
        this.repeatOn = false;
        this.rerender();
      },
      (confirmed) => {
        if (!confirmed) {
          if (wasOff) this.repeatOn = false;
          return;
        }
        if (locked) {
          this.rerender();
          void this.submitRecurring(true);
          return;
        }
        this.rerender();
      },
      // 名称空时预填建议名（周期+金额+账户/对方），人工可改；既有规则名不覆盖
      this.schedule.name.trim() ? void 0 : this.suggestRecurringName()
    ).open();
  }
  /** 周期账规则默认名（名称空时预填弹窗输入框，人工可改）：「支出·招商银行·每月 ¥100」式。
   *  顺序 = 类型·主体·周期 金额（2026-12-29 用户裁定调优）：规则列表先读到「什么类型、谁」，
   *  频率与金额垫后；类型恒在（用户裁定）。辨识主体按类型取：借贷对方 > 转出账户 > 本方账户
   *  （新增未保存对方用其暂存名）；金额无效/主体缺失时逐级降级，最简退到「支出·每月 ¥100」。 */
  suggestRecurringName() {
    const s = this.state;
    const periodLabel = t(`entry.periodValue.${this.schedule.period}`);
    const typeLabel = t(`tx.type.${s.type}`);
    const res = evaluateAmount(s.amount);
    const amt = res.ok && res.value > 0 ? formatMoney(round2(res.value), this.amountCurrency()) : "";
    const whoId = s.type === "loan" ? s.person : s.type === "transfer" ? s.fromAccount : s.account;
    const whoName = whoId ? this.accounts.find((a) => a.id === whoId)?.name ?? (s.type === "loan" ? this.newPersonName : "") : "";
    const subject = whoName ? `\xB7${whoName}` : "";
    return `${typeLabel}${subject}\xB7${periodLabel}${amt ? ` ${amt}` : ""}`;
  }
  renderTypeButtons() {
    this.typeRow.empty();
    for (const tp of TYPES) {
      const active = this.state.type === tp.key;
      const btn = this.typeRow.createEl("button", {
        text: t(tp.i18nKey),
        cls: `accounting-settings-tab accounting-entry-tab-${tp.key}${active ? " accounting-settings-tab-active" : ""}`
      });
      btn.onclick = () => {
        const from = TYPES.findIndex((o) => o.key === this.state.type);
        this.switchType(tp.key, clickDir(TYPES.indexOf(tp), from));
      };
    }
  }
  /** 切交易类型：改 state.type → 未 touched 时按新类型重推账户/分类默认值 → 重渲染（tab 点按与轻扫共用）。
   *  dir：字段区滑入方向（'right'=从右入；轻扫按手势方向、点 tab 按目标位置推），仅用于滑入动画。
   *  动画元素用 fieldContainer 而非 contentEl：类型 tab 行（typeRow）留原地当锚，只有下方字段滑入；
   *  fieldContainer 上无其他动画，键盘避让 transform 作用在 modalEl，动画类保留无副作用。 */
  switchType(key, dir) {
    if (this.state.type === key) return;
    this.state.type = key;
    this.maybeInferDefaults();
    this.renderTypeButtons();
    this.rerender();
    if (dir) playViewEnter(this.fieldContainer, dir);
  }
  /**
   * 账户/分类默认值推断（仅纯新建）：编辑/复制（originalTxId 必赋值）与周期账聚焦模式跳过。
   * 单向联动贴合表单填写顺序「先账户后分类」：账户按该类型历史最常用推断；分类默认值跟随当前
   * 账户，按「类型×账户」历史推断（账户变更时端侧重新推断）。transfer 时若用户在收支/借贷侧
   * 手选过账户则锚定为转出侧，转入侧按历史对推断、与转出撞车时用对手推断单侧补全（core
   * inferCounterpartyAccount）。外币账户推断后必须走 rate 预填，与手动选账户路径对齐。
   * 调用时机：onOpen 日志加载后（首帧渲染前）、切类型后。
   */
  maybeInferDefaults() {
    if (this.originalTxId || this.recurringMode !== "none") return;
    if (this.state.type === "transfer") {
      if (this.fromTouched || this.toTouched) return;
      const valid = (id) => id && this.accounts.some((a) => a.id === id && a.active) ? id : void 0;
      const carried = valid(this.state.account);
      const from = this.accountTouched && carried ? carried : void 0;
      if (from) {
        this.state.fromAccount = from;
        const pairTo = inferTransferAccounts(this.transactions, this.accounts).toAccount;
        let to2 = pairTo !== from ? pairTo : void 0;
        if (!to2) {
          const counter = inferCounterpartyAccount(this.transactions, this.accounts, from);
          to2 = counter !== from ? counter : void 0;
        }
        if (to2) this.state.toAccount = to2;
        return;
      }
      const pair = inferTransferAccounts(this.transactions, this.accounts);
      const last = readLastTransferPair();
      const f = pair.fromAccount ?? valid(last?.fromAccount);
      const to = pair.toAccount ?? valid(last?.toAccount);
      if (f && to && f !== to) {
        this.state.fromAccount = f;
        this.state.toAccount = to;
      }
      return;
    }
    if (!this.accountTouched) {
      const preset = this.presetAccountId && this.accounts.some((a) => a.id === this.presetAccountId) ? this.presetAccountId : void 0;
      if (preset) {
        this.state.account = preset;
        this.accountTouched = true;
        this.applyRatePrefill();
      } else {
        const id = inferDefaultAccount(this.transactions, this.accounts, { type: this.state.type });
        if (id) {
          this.state.account = id;
          this.applyRatePrefill();
        }
      }
    }
    const tp = this.state.type;
    if ((tp === "expense" || tp === "income") && !this.categoryTouched) {
      const cat = inferDefaultCategory(this.transactions, this.categories, { type: tp, account: this.state.account || void 0 });
      if (cat) this.state.category = cat;
    }
  }
  rerender() {
    this.fieldContainer.empty();
    this.renderFields();
    this.maybeOverdraftToast();
  }
  /** 外部改写金额（键盘 onChange / 备注提取 / 清空-再记 / 键入）的统一联动：写回 state 与 input 框，
   *  刷新结清预览 / 备注金额提示 / 透支软警告（键盘自身路径重复刷新无副作用）。
   *  金额框正聚焦（键入中/点入待改）时回写原文，防止求值串顶掉编辑中的表达式；其余回写
   *  「表达式 = 结果」显示串（原计算器预览行已并入金额框）；顺带清掉「=」失败时留在框内的 ⚠ 占位。 */
  syncAmount(next) {
    this.state.amount = next;
    if (this.amountInputEl) {
      this.amountInputEl.placeholder = "0.00";
      this.amountInputEl.value = document.activeElement === this.amountInputEl ? next : amountBoxDisplay(next);
    }
    this.updateSettlePreview();
    this.updateFromNoteHint();
    this.maybeOverdraftToast();
  }
  /** 金额框系统粘贴清洗（两端）：剥离空白/千分位逗号/货币符号（core sanitizeAmountPaste）后在
   *  光标处插入——execCommand insertText 自然走 input 事件联动，不支持时手工拼接兜底。
   *  清洗后为空拦下不放（纯符号/空白不污染金额框）；残余无效字符不拦，交提交边界求值报错。 */
  onAmountPaste(ev, input) {
    const text = ev.clipboardData?.getData("text/plain");
    if (!text) return;
    const expr = sanitizeAmountPaste(text);
    ev.preventDefault();
    if (!expr) return;
    if (document.execCommand("insertText", false, expr)) return;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    const next = input.value.slice(0, start) + expr + input.value.slice(end);
    input.value = next;
    const caret = start + expr.length;
    input.setSelectionRange(caret, caret);
    this.syncAmount(next);
  }
  /** 「粘贴」：读剪贴板 → 剥离空白/千分位逗号/货币符号（core sanitizeAmountPaste）→ 可求值且为正
   *  才应用（经 syncAmount，与键入/计算器同联动）。桌面 readText 直读；WKWebView 需用户手势
   *  （即本次点击）且首次可能弹系统「允许粘贴」确认；拒绝/读取失败/内容无效各给对应 Notice，
   *  失败时不动现有金额。 */
  async pasteAmountFromClipboard() {
    let raw = "";
    try {
      raw = await navigator.clipboard.readText();
    } catch {
      new import_obsidian15.Notice(t("entry.pasteFailed"));
      return;
    }
    const expr = sanitizeAmountPaste(raw);
    const r = evaluateAmount(expr);
    if (!expr || !r.ok || r.value <= 0) {
      new import_obsidian15.Notice(t("entry.pasteInvalid"));
      return;
    }
    this.syncAmount(expr);
  }
  /** 移动端轻扫按方向（+1 下一个 / -1 上一个）切交易类型 tab：在 TYPES 顺序内夹界、不循环。
   *  与点按 tab 同路径——switchType 内改 state.type 后 renderTypeButtons + rerender。 */
  stepType(dir) {
    const nextKey = stepKey(TYPES.map((tp) => tp.key), this.state.type, dir);
    if (!nextKey) return;
    this.switchType(nextKey, dir === 1 ? "right" : "left");
  }
  /** expense/income/loan 金额币种=所选账户币种 */
  accCurrency() {
    return this.accounts.find((a) => a.id === this.state.account)?.currency ?? this.baseCurrency;
  }
  /** transfer 转出账户币种（amount 所在币种） */
  fromCurrency() {
    return this.accounts.find((a) => a.id === this.state.fromAccount)?.currency ?? this.baseCurrency;
  }
  /** transfer 转入账户币种（toAmount 所在币种） */
  toCurrency() {
    return this.accounts.find((a) => a.id === this.state.toAccount)?.currency ?? this.baseCurrency;
  }
  /** 当前金额行的币种（金额标签 + 提交时 currency 用） */
  amountCurrency() {
    return this.state.type === "transfer" ? this.fromCurrency() : this.accCurrency();
  }
  /** 选中外币账户时按汇率表预填 rate（账户切换调用；transfer 无 rate；切回本位币清空） */
  applyRatePrefill() {
    if (this.state.type === "transfer") return;
    const cur = this.accCurrency();
    if (cur === this.baseCurrency) {
      this.state.rate = "";
      return;
    }
    const r = this.rates[cur]?.rate;
    this.state.rate = r != null ? String(r) : "";
  }
  /** expense/income/loan 外币时渲染 rate 输入行（汇率表预填、可改） */
  renderRateRow(wrap) {
    const cur = this.state.type === "transfer" ? this.fromCurrency() : this.accCurrency();
    if (cur === this.baseCurrency) return;
    const row = wrap.createDiv({ cls: "accounting-entry-row" });
    row.createEl("label", { text: t("entry.rateLabel"), cls: "accounting-entry-label" });
    const field = row.createDiv({ cls: "accounting-entry-input accounting-inline-field" });
    const input = field.createEl("input", { cls: "accounting-inline-text" });
    input.type = "text";
    input.inputMode = "decimal";
    input.value = this.state.rate;
    input.placeholder = t("entry.ratePlaceholder", { from: cur, to: this.baseCurrency });
    const hint = field.createEl("div", { cls: "accounting-entry-hint accounting-entry-hint-infield" });
    const updateHint = () => {
      const v = amountValueOr(this.state.rate);
      if (v > 0) hint.setText(t("entry.impliedRateHint", { from: cur, rate: round2(v), to: this.baseCurrency }));
      else hint.setText(t("entry.rateHint", { from: cur, to: this.baseCurrency }));
    };
    input.addEventListener("input", () => {
      this.state.rate = input.value;
      updateHint();
    });
    updateHint();
  }
  /** 转账「⇅ 交换」按钮：夹在转出/转入两行之间。行高 0 不占布局，按钮绝对定位浮在两行
   *  既有 12px 间隙上（中心对准间隙中点），水平对齐左侧标题文字列（同 .accounting-entry-label 宽度），纯符号无底色。
   *  交换即用户明确指定：touched 置位，后续切类型/推断不再覆盖。
   *  跨币种时 amount 记的是转出侧币种，需与 toAmount 对调——否则同一数值会被按新账户币种重新解释。 */
  renderSwapRow(wrap) {
    const row = wrap.createDiv({ cls: "accounting-entry-row accounting-entry-swap-row" });
    const btn = row.createEl("button", { text: "\u21C5", cls: "accounting-entry-swap-btn" });
    btn.title = t("entry.swapAccounts");
    btn.setAttribute("aria-label", t("entry.swapAccounts"));
    btn.onclick = () => {
      const s = this.state;
      const cross = !!s.fromAccount && !!s.toAccount && this.fromCurrency() !== this.toCurrency();
      const from = s.fromAccount;
      s.fromAccount = s.toAccount;
      s.toAccount = from;
      this.fromTouched = true;
      this.toTouched = true;
      if (cross) {
        const amt = s.amount;
        s.amount = s.toAmount;
        s.toAmount = amt;
        this.syncAmount(s.amount);
      }
      this.rerender();
    };
  }
  /** transfer 跨币种时渲染转入金额输入行 + 只读隐含汇率 */
  renderToAmountRow(wrap) {
    if (!this.state.fromAccount || !this.state.toAccount) return;
    const fc = this.fromCurrency();
    const tc = this.toCurrency();
    if (fc === tc) return;
    const row = wrap.createDiv({ cls: "accounting-entry-row" });
    row.createEl("label", { text: t("entry.toAmountLabel"), cls: "accounting-entry-label" });
    const field = row.createDiv({ cls: "accounting-entry-input accounting-inline-field" });
    const input = field.createEl("input", { cls: "accounting-inline-text", attr: { "data-field": "toAmount" } });
    input.type = "text";
    input.inputMode = "decimal";
    input.value = this.state.toAmount;
    input.placeholder = t("entry.toAmountPlaceholder", { cur: tc });
    const hint = field.createEl("div", { cls: "accounting-entry-hint accounting-entry-hint-infield" });
    const updateHint = () => {
      const amt = amountValueOr(this.state.amount);
      const toAmt = amountValueOr(this.state.toAmount);
      if (amt > 0 && toAmt > 0) {
        hint.setText(t("entry.impliedRateHint", { from: fc, rate: round2(toAmt / amt), to: tc }));
        hint.show();
      } else {
        hint.hide();
      }
    };
    input.addEventListener("input", () => {
      this.state.toAmount = input.value;
      updateHint();
    });
    updateHint();
  }
  renderFields() {
    const wrap = this.fieldContainer;
    const s = this.state;
    const includeHidden = !this.isCopy;
    this.settlePreviewEl = null;
    this.fromNoteHintEl = null;
    const showCatGrid = s.type === "expense" || s.type === "income";
    const top = wrap.createDiv({ cls: `accounting-entry-fields-top${showCatGrid ? "" : " accounting-entry-fields-top-fill"}` });
    const mid = showCatGrid ? wrap.createDiv({ cls: "accounting-entry-fields-scroll" }) : null;
    const bot = wrap.createDiv({ cls: "accounting-entry-fields-bottom" });
    const amountRow = top.createDiv({ cls: "accounting-entry-row" });
    const amountCur = this.amountCurrency();
    const amountForeign = amountCur !== this.baseCurrency;
    amountRow.createEl("label", { text: t("entry.amount"), cls: "accounting-entry-label" });
    const amountStack = amountRow.createDiv({ cls: "accounting-amount-stack" });
    if (amountForeign) amountStack.createDiv({ cls: "accounting-amount-cur", text: amountCur });
    const amountInput = amountStack.createEl("input", { cls: `accounting-entry-input accounting-amount-display${amountForeign ? " accounting-amount-has-cur" : ""}` });
    amountInput.type = "text";
    amountInput.inputMode = import_obsidian15.Platform.isMobile ? "none" : "decimal";
    amountInput.value = amountBoxDisplay(s.amount);
    amountInput.placeholder = "0.00";
    this.amountInputEl = amountInput;
    amountInput.addEventListener("focus", () => {
      amountInput.value = s.amount;
    });
    amountInput.addEventListener("blur", () => {
      amountInput.placeholder = "0.00";
      amountInput.value = amountBoxDisplay(s.amount);
    });
    amountInput.addEventListener("input", () => this.syncAmount(amountInput.value));
    amountInput.addEventListener("paste", (ev) => this.onAmountPaste(ev, amountInput));
    this.fromNoteHintEl = amountStack.createDiv({ cls: "accounting-entry-from-note", text: t("entry.fromNote") });
    this.fromNoteHintEl.hide();
    this.updateFromNoteHint();
    if (s.type === "expense" || s.type === "income") {
      const flowType = s.type;
      this.accountSelectRow(top, t("entry.field.account"), s.account, includeHidden, (v) => {
        this.accountTouched = true;
        s.account = v;
        if (!this.categoryTouched) {
          const c = inferDefaultCategory(this.transactions, this.categories, { type: flowType, account: v });
          if (c) s.category = c;
        }
        this.applyRatePrefill();
        this.rerender();
      }, void 0, "account");
      if (!this.accountTouched && s.account && s.account === this.noteAccountMatch()) {
        top.createDiv({ cls: "accounting-entry-from-note", text: t("entry.fromNote") });
      }
      const cats = rankCategoriesByUsage(this.transactions, this.categories, s.type);
      if (mid) this.categoryGridRow(mid, cats, s.category, (v) => {
        this.categoryTouched = true;
        s.category = v;
      }, "category");
      this.renderRateRow(top);
    } else if (s.type === "transfer") {
      this.accountSelectRow(top, t("entry.field.fromAccount"), s.fromAccount, includeHidden, (v) => {
        this.fromTouched = true;
        s.fromAccount = v;
        if (!this.toTouched) {
          const counter = inferCounterpartyAccount(this.transactions, this.accounts, v);
          if (counter && counter !== v) s.toAccount = counter;
        }
        this.rerender();
      }, void 0, "fromAccount");
      this.renderSwapRow(top);
      this.accountSelectRow(top, t("entry.field.toAccount"), s.toAccount, includeHidden, (v) => {
        this.toTouched = true;
        s.toAccount = v;
        this.rerender();
      }, void 0, "toAccount");
      this.renderToAmountRow(top);
    } else {
      const dirOptions = this.repeatOn ? [
        { value: "lend", label: t("entry.direction.lend") },
        { value: "borrow", label: t("entry.direction.borrow") }
      ] : [
        { value: "lend", label: t("entry.direction.lend") },
        { value: "borrow", label: t("entry.direction.borrow") },
        { value: "collect", label: t("entry.direction.collect") },
        { value: "repay", label: t("entry.direction.repay") }
      ];
      this.selectRow(top, t("entry.field.direction"), s.direction, dirOptions, (v) => {
        s.direction = v;
        this.rerender();
      });
      this.accountSelectRow(top, t("entry.field.selfAccount"), s.account, includeHidden, (v) => {
        this.accountTouched = true;
        s.account = v;
        this.applyRatePrefill();
        this.rerender();
      }, void 0, "account");
      if (!this.accountTouched && s.account && s.account === this.noteAccountMatch()) {
        top.createDiv({ cls: "accounting-entry-from-note", text: t("entry.fromNote") });
      }
      this.renderPersonField(top);
      this.renderRateRow(top);
      const mismatch = this.loanCurrencyMismatch();
      if (mismatch) {
        const hint = top.createDiv({ cls: "accounting-entry-row" });
        hint.createEl("div", { text: t("entry.loanCurrencyMismatch", { ac: mismatch.ac, pc: mismatch.pc }), cls: "accounting-error" });
      }
      if ((s.direction === "collect" || s.direction === "repay") && s.person) {
        this.renderSettleRow(top);
      }
    }
    const noteRow = (showCatGrid ? bot : top).createDiv({
      cls: `accounting-entry-row${showCatGrid ? "" : " accounting-entry-note-row-fill"}`
    });
    noteRow.createEl("label", { text: t("entry.field.note"), cls: "accounting-entry-label" });
    const noteTextarea = noteRow.createEl("textarea", { cls: "accounting-entry-input accounting-entry-textarea" });
    noteTextarea.value = s.note;
    noteTextarea.placeholder = t("entry.notePlaceholder");
    noteTextarea.rows = 1;
    noteTextarea.addEventListener("input", (ev) => {
      s.note = noteTextarea.value;
      if (s.amount.trim() === "") {
        const ex = extractAmountFromNote(s.note);
        if (ex) this.syncAmount(ex);
      }
      if (!this.accountTouched && !this.originalTxId && this.recurringMode === "none" && s.type !== "transfer" && !ev.isComposing) {
        const id = matchAccountFromNote(s.note, this.accounts.filter((a) => a.active));
        if (id && id !== s.account) {
          const caret = noteTextarea.selectionStart ?? s.note.length;
          s.account = id;
          if (!this.categoryTouched && (s.type === "expense" || s.type === "income")) {
            const c = inferDefaultCategory(this.transactions, this.categories, { type: s.type, account: id });
            if (c) s.category = c;
          }
          this.applyRatePrefill();
          this.rerender();
          const ta = this.fieldContainer.querySelector("textarea");
          if (ta) {
            ta.focus();
            ta.setSelectionRange(caret, caret);
          }
          return;
        }
      }
      this.updateFromNoteHint();
    });
    {
      const timeRow = bot.createDiv({ cls: "accounting-entry-row" });
      timeRow.createEl("label", { text: t("entry.time"), cls: "accounting-entry-label" });
      const timeBox = timeRow.createDiv({ cls: "accounting-entry-input accounting-inline-field" });
      if (this.repeatOn) {
        const summaryBox = timeBox.createDiv({ cls: "accounting-inline-main accounting-entry-repeat-summary" });
        summaryBox.setText(recurringRuleSummary(this.schedule, (iso) => formatDateDisplay(iso, getLocale())));
        summaryBox.onclick = () => this.openRecurringEdit();
      } else {
        const timeField = createDateField({
          kind: "datetime-local",
          value: s.ts,
          cls: "accounting-inline-main",
          onChange: (iso) => {
            s.ts = iso;
          }
        });
        timeBox.appendChild(timeField);
      }
      const toggle = timeBox.createEl("button", {
        text: this.repeatOn ? t("entry.repeating") : t("entry.notRepeating"),
        cls: `accounting-inline-btn${this.repeatOn ? " accounting-entry-toggle-active" : ""}`
      });
      toggle.onclick = () => this.openRecurringEdit();
    }
    if (this.submitBtnEl) this.submitBtnEl.disabled = !!this.loanCurrencyMismatch();
    if (this.againBtnEl) {
      const baseNew = !this.originalTxId && this.recurringMode === "none" && !this.drillDown;
      if (!baseNew) {
        this.againBtnEl.hide();
        this.againBtnEl.disabled = false;
      } else {
        this.againBtnEl.show();
        this.againBtnEl.disabled = this.repeatOn;
      }
    }
  }
  accountSelectRow(parent, label, value, includeHidden, onChange, typeFilter, fieldKey) {
    const row = parent.createDiv({ cls: "accounting-entry-row" });
    row.createEl("label", { text: label, cls: "accounting-entry-label" });
    const field = row.createDiv({ cls: "accounting-entry-input accounting-inline-field" });
    const sel = field.createEl("select", { cls: "accounting-entry-input accounting-inline-main", attr: fieldKey ? { "data-field": fieldKey } : void 0 });
    const placeholder = sel.createEl("option", { text: t("account.selectPlaceholder") });
    placeholder.value = "";
    if (!value) placeholder.selected = true;
    fillAccountOptions(sel, this.accounts, value, includeHidden, this.accountTypeSettings, typeFilter, this.baseCurrency);
    sel.addEventListener("change", () => onChange(sel.value));
    if (value) {
      const acc = this.accounts.find((a) => a.id === value);
      if (acc) {
        const bal = this.balancesMap().get(value) ?? 0;
        field.createDiv({ cls: "accounting-entry-account-bal", text: formatAmountPlain(bal) });
      }
    }
    return row;
  }
  /** 分类宫格：4 列圆底 emoji + 名称（图标映射见 categoryIcons.ts），装在独立区块内
   *  （淡底圆角卡片，见 .accounting-entry-cat-grid）。点格即选中并标 touched；
   *  点选中格可取消选择（回到未选态，提交校验照旧拦截）。fieldKey 供提交失败定位（revealField）。 */
  categoryGridRow(parent, cats, value, onChange, fieldKey) {
    const row = parent.createDiv({ cls: "accounting-entry-row accounting-entry-cat-row" });
    row.createEl("label", { text: t("entry.field.category"), cls: "accounting-entry-label" });
    const grid = row.createDiv({ cls: "accounting-entry-cat-grid", attr: fieldKey ? { "data-field": fieldKey } : void 0 });
    for (const c of cats) {
      const cell = grid.createDiv({ cls: "accounting-entry-cat-cell" + (c.name === value ? " is-selected" : "") });
      cell.createDiv({ cls: "accounting-entry-cat-icon", text: categoryIconOf(c.name, c.flow, c.icon) });
      cell.createDiv({ cls: "accounting-entry-cat-name", text: c.name });
      cell.onclick = () => {
        const wasSelected = cell.hasClass("is-selected");
        grid.querySelectorAll(".accounting-entry-cat-cell.is-selected").forEach((el) => el.removeClass("is-selected"));
        if (!wasSelected) cell.addClass("is-selected");
        this.categoryTouched = true;
        onChange(wasSelected ? "" : c.name);
      };
    }
  }
  selectRow(parent, label, value, options, onChange, fieldKey) {
    const row = parent.createDiv({ cls: "accounting-entry-row" });
    row.createEl("label", { text: label, cls: "accounting-entry-label" });
    const sel = row.createEl("select", { cls: "accounting-entry-input", attr: fieldKey ? { "data-field": fieldKey } : void 0 });
    for (const opt of options) {
      const o = sel.createEl("option", { text: opt.label });
      o.value = opt.value;
      if (opt.value === value) o.selected = true;
    }
    sel.addEventListener("change", () => onChange(sel.value));
    return row;
  }
  renderPersonField(wrap) {
    const includeHidden = !this.isCopy;
    const row = wrap.createDiv({ cls: "accounting-entry-row" });
    row.createEl("label", { text: t("txDetail.counterparty"), cls: "accounting-entry-label" });
    const ctrl = row.createDiv({ cls: "accounting-entry-input accounting-inline-field" });
    if (this.addingPerson) {
      const nameInput = ctrl.createEl("input", { cls: "accounting-inline-text", attr: { "data-field": "person" } });
      nameInput.type = "text";
      nameInput.placeholder = t("entry.personNamePlaceholder");
      nameInput.value = this.newPersonName;
      nameInput.addEventListener("input", () => {
        this.newPersonName = nameInput.value;
      });
      const curSel = ctrl.createEl("select", { cls: "accounting-inline-cur" });
      for (const c of this.personCurrencyOptions()) {
        const o = curSel.createEl("option", { text: c });
        o.value = c;
        if (c === this.state.personCurrency) o.selected = true;
      }
      curSel.addEventListener("change", () => this.state.personCurrency = curSel.value);
      const cancel = ctrl.createEl("button", { text: "\u2715", cls: "accounting-inline-btn" });
      cancel.title = t("common.cancel");
      cancel.setAttribute("aria-label", t("common.cancel"));
      cancel.onclick = () => {
        this.addingPerson = false;
        this.newPersonName = "";
        this.rerender();
      };
    } else {
      const sel = ctrl.createEl("select", { cls: "accounting-entry-input accounting-inline-main", attr: { "data-field": "person" } });
      const placeholder = sel.createEl("option", { text: t("account.selectPlaceholder") });
      placeholder.value = "";
      if (!this.state.person) placeholder.selected = true;
      fillAccountOptions(sel, this.accounts, this.state.person, includeHidden, this.accountTypeSettings, "person", this.baseCurrency);
      sel.addEventListener("change", () => {
        this.state.person = sel.value;
        this.rerender();
      });
    }
    if (!this.addingPerson && this.state.person) {
      const personAcc = this.accounts.find((a) => a.id === this.state.person);
      if (personAcc) {
        const out = this.outstandingOf(this.state.person);
        const tag = out > 0 ? t("entry.receivable") : out < 0 ? t("entry.payable") : t("entry.nonePerson");
        ctrl.createDiv({ cls: "accounting-entry-account-bal", text: `${formatAmountPlain(Math.abs(out))} ${tag}` });
      }
    }
    if (!this.addingPerson) {
      const toggle = ctrl.createEl("button", { text: "\uFF0B", cls: "accounting-inline-btn" });
      toggle.onclick = () => {
        this.addingPerson = true;
        this.newPersonName = "";
        this.state.personCurrency = this.accCurrency();
        this.rerender();
      };
    }
  }
  /** 新建对方账户的币种候选：常用币种（汇率表 key）∪ 现有账户已用 ∪ 本位币，去重排序。 */
  personCurrencyOptions() {
    return currencyOptions(this.rates, this.accounts, this.baseCurrency);
  }
  /** 借贷币种冲突：己方账户币种 ≠ 对方 person 币种时返回 {ac, pc}，否则 null（loan 单金额不支持跨币种）。 */
  loanCurrencyMismatch() {
    if (this.state.type !== "loan" || !this.state.account || !this.state.person) return null;
    const ac = this.accCurrency();
    const pc = this.accounts.find((a) => a.id === this.state.person)?.currency ?? this.baseCurrency;
    return ac !== pc ? { ac, pc } : null;
  }
  /** 当前各账户余额（computeBalances 全量；transactions/accounts 引用不变则复用缓存）。账户余额提示与 outstanding 共享同一份。 */
  balancesMap() {
    if (this.balancesCache?.txs === this.transactions && this.balancesCache?.accs === this.accounts) {
      return this.balancesCache.map;
    }
    const map = computeBalances(this.transactions, this.accounts);
    this.balancesCache = { txs: this.transactions, accs: this.accounts, map };
    return map;
  }
  /** 预测本笔提交后哪些资产类账户余额<0（软警告，不禁用保存）。编辑时 baseline 排除本笔（this.originalTxId）以撤回旧值。 */
  overdraftWarnings() {
    const s = this.state;
    const txs = this.originalTxId ? this.transactions.filter((tx) => tx.id !== this.originalTxId) : this.transactions;
    return predictOverdraft(this.accounts, computeBalances(txs, this.accounts), {
      type: s.type,
      amount: amountValueOr(s.amount),
      account: s.account,
      fromAccount: s.fromAccount,
      toAccount: s.toAccount,
      toAmount: amountValueOr(s.toAmount) || void 0,
      person: s.person,
      direction: s.direction
    }, this.accountTypeSettings);
  }
  /** 透支软警告状态：每账户上一轮是否已透支（只在「不透支→透支」的越过零点沿提示一次）+ 全局冷却戳。 */
  odWasNegative = /* @__PURE__ */ new Map();
  odLastToastAt = 0;
  /** 透支软警告（Notice 浮出 2s 自愈，不禁保存、零布局影响）：金额/账户变化时调用。
   *  沿触发：仅账户由不透支变为透支的瞬间提示，持续为负不重复；全局 4s 冷却兜底表达式
   *  打字中途反复穿越零点的抖动。弹窗打开时的既有透支不提示（打开路径不调本方法）。
   *  ⚠ 回正复位必须显式做：overdraftWarnings 只返回仍为负的账户，改正后警告集为空、
   *  负标记不会自行清零——遍历范围 = 当前警告 ∪ 上轮负值账户，缺位者一律复位。 */
  maybeOverdraftToast() {
    const warnings = this.overdraftWarnings();
    const byId = new Map(warnings.map((w) => [w.accountId, w]));
    const fresh = [];
    const ids = /* @__PURE__ */ new Set([...byId.keys(), ...this.odWasNegative.keys()]);
    for (const id of ids) {
      const was = this.odWasNegative.get(id) ?? false;
      const w = byId.get(id);
      this.odWasNegative.set(id, w !== void 0);
      if (w && !was) fresh.push(w);
    }
    if (fresh.length === 0) return;
    const now = Date.now();
    if (now - this.odLastToastAt < 4e3) return;
    this.odLastToastAt = now;
    for (const w of fresh) {
      const acc = this.accounts.find((a) => a.id === w.accountId);
      new import_obsidian15.Notice(t("entry.overdraftToast", { account: acc?.name ?? "", amount: formatMoney(w.wouldBe, acc?.currency ?? this.baseCurrency) }), 2e3);
    }
  }
  /** 对方人账户当前已签余额（>0 应收 / <0 应付），移动端仅新建无需排除本对。 */
  outstandingOf(personId) {
    return this.balancesMap().get(personId) ?? 0;
  }
  /** 收款/还款的「结清」勾选行 + 实时预览（对方未结、差额核销、部分归还后余额）。 */
  renderSettleRow(wrap) {
    const s = this.state;
    const row = wrap.createDiv({ cls: "accounting-entry-row" });
    row.createEl("label", { text: t("entry.settle"), cls: "accounting-entry-label" });
    const cb = row.createEl("input", { cls: "accounting-entry-checkbox" });
    cb.type = "checkbox";
    cb.checked = s.settle;
    cb.addEventListener("change", () => {
      s.settle = cb.checked;
      this.updateSettlePreview();
    });
    this.settlePreviewEl = row.createDiv({ cls: "accounting-entry-hint" });
    this.updateSettlePreview();
  }
  updateSettlePreview() {
    const el = this.settlePreviewEl;
    if (!el) return;
    const s = this.state;
    const dir = s.direction;
    if (dir !== "collect" && dir !== "repay" || !s.person) {
      el.setText("");
      return;
    }
    if (!s.settle) {
      el.setText(t("entry.settleHint"));
      return;
    }
    const outstanding = this.outstandingOf(s.person);
    const pc = this.accounts.find((a) => a.id === s.person)?.currency ?? this.baseCurrency;
    const paid = amountValueOr(s.amount);
    try {
      const o = deriveSettlementDiff(outstanding, paid, dir, settlementLabels());
      el.setText(o.kind === "exact" ? t("entry.settleExact") : t("entry.settleWriteoff", { amount: formatMoney(o.amount, pc), category: o.category, flow: o.type === "expense" ? t("tx.type.expense") : t("tx.type.income") }));
    } catch {
      el.setText("");
    }
  }
  /** 「← 来自备注」来源提示：金额非空且等于备注识别值时显示（用户改值后自动消失）。 */
  updateFromNoteHint() {
    const el = this.fromNoteHintEl;
    if (!el) return;
    const s = this.state;
    const show = s.amount.trim() !== "" && s.amount.trim() === extractAmountFromNote(s.note);
    if (show) el.show();
    else el.hide();
  }
  /** 当前备注的账户模糊匹配 id（active 账户；识别不出为 null）。渲染来源提示与备注联动共用。 */
  noteAccountMatch() {
    return matchAccountFromNote(this.state.note, this.accounts.filter((a) => a.active));
  }
  settleSignError(direction, outstanding) {
    switch (validateCollectRepayDirection(outstanding, direction)) {
      case "shouldRepay":
        return t("entry.err.shouldRepay");
      case "shouldCollect":
        return t("entry.err.shouldCollect");
      default:
        return t("entry.err.noOutstanding");
    }
  }
  /** 结清对写入：方向/符号校验 → saveSettlement（派生前 ensureCategories + core 共享构造）。 */
  async submitSettlement(amount, direction) {
    const s = this.state;
    const outstanding = this.outstandingOf(s.person);
    try {
      deriveSettlementDiff(outstanding, amount, direction, settlementLabels());
    } catch {
      this.showError(this.settleSignError(direction, outstanding));
      return;
    }
    const entryCurrency = this.accCurrency();
    const rateRes = evaluateAmount(s.rate);
    const rateVal = rateRes.ok && rateRes.value > 0 ? round2(rateRes.value) : void 0;
    const collect = {
      amount,
      currency: entryCurrency,
      rate: entryCurrency !== this.baseCurrency ? rateVal : void 0,
      account: s.account,
      person: s.person,
      direction,
      ts: datetimeLocalToISO(s.ts),
      note: s.note.trim() || void 0
    };
    try {
      await saveSettlement(this.adapter, this.accounts, this.categories, {
        collect,
        outstanding,
        paid: amount,
        direction
      });
    } catch (e) {
      this.showError(t("entry.saveFailed", { msg: formatError(e) }));
      return;
    }
    this.onSubmitted();
    this.close();
  }
  showError(msg, fieldKey) {
    this.errorEl.empty();
    this.errorEl.createEl("div", { text: msg, cls: "accounting-error" });
    if (fieldKey) this.revealField(fieldKey);
  }
  /** 提交失败定位：把首个未过字段滚入可视区并就地红闪（notification-style §3.4 贴位 + §5「在哪」）。
   *  滚动走字段滚动区最短距离（不用 scrollIntoView 居中——会连带滚外层，见 keyboardAvoidance 同款注释）；
   *  红闪复用 flashAmountError 的类切换定时器（WKWebView 不用 CSS 动画）。 */
  revealField(key) {
    const el = this.fieldContainer?.querySelector(`[data-field="${key}"]`);
    if (!(el instanceof HTMLElement)) return;
    const sc = this.fieldContainer?.querySelector(".accounting-entry-fields-scroll");
    if (sc) {
      const er = el.getBoundingClientRect();
      const cr = sc.getBoundingClientRect();
      const MARGIN = 12;
      let to = null;
      if (er.top < cr.top) to = sc.scrollTop + (er.top - cr.top - MARGIN);
      else if (er.bottom > cr.bottom) to = sc.scrollTop + (er.bottom - cr.bottom + MARGIN);
      if (to != null) sc.scrollTo({ top: to, behavior: "auto" });
    }
    flashAmountError(el);
  }
  /** 保存前落库「新建对方」（原「添加」按钮的职责前移到保存）：借贷内联输入里填了名字，
   *  就在提交记账时创建对方账户并选中它。名字为空/重名 → 就地报错并定位到对方行，返回 false。
   *  仅借贷类型生效——切走类型后遗留的新建档不落库（避免记支出时凭空建出对方账户）。 */
  async commitNewPerson() {
    if (!this.addingPerson || this.state.type !== "loan") return true;
    const name = this.newPersonName.trim();
    if (!name) {
      this.showError(t("entry.err.personOrCreate"), "person");
      return false;
    }
    if (accountNameExists(this.accounts, name)) {
      this.showError(t("account.err.nameExists"), "person");
      return false;
    }
    const acc = this.adapter.newPersonAccount(name, this.state.personCurrency);
    this.accounts = [...this.accounts, acc];
    try {
      await this.adapter.writeMeta({ accounts: this.accounts, categories: this.categories });
    } catch (e) {
      this.accounts = this.accounts.filter((a) => a.id !== acc.id);
      this.showError(t("entry.saveFailed", { msg: formatError(e) }), "person");
      return false;
    }
    this.state.person = acc.id;
    this.addingPerson = false;
    this.newPersonName = "";
    return true;
  }
  /** 提交周期账规则（校验 → 写 recurring.json → 生成到期交易）。
   *  stay=true（编辑弹窗「应用」路径，2026-12-22 定稿）：落盘后**留在本页**继续编辑——
   *  应用即保存，但不重开设置页、不关窗；后续改动再按「保存」走 stay=false 完整收尾。 */
  async submitRecurring(stay = false) {
    const s = this.state;
    const amtRes = evaluateAmount(s.amount);
    if (!amtRes.ok || amtRes.value <= 0) {
      if (this.amountInputEl) flashAmountError(this.amountInputEl);
      return;
    }
    const amount = round2(amtRes.value);
    const entryCurrency = this.amountCurrency();
    const rateRes = evaluateAmount(s.rate);
    const rateVal = rateRes.ok && rateRes.value > 0 ? round2(rateRes.value) : void 0;
    if (!this.schedule.name.trim()) {
      this.showError(t("entry.err.ruleName"), "ruleName");
      if (this.recurringMode !== "none") this.openRecurringEdit();
      return;
    }
    if (s.type === "expense" || s.type === "income") {
      if (!s.account) return this.showError(t("entry.err.account"), "account");
      if (!s.category) return this.showError(t("entry.err.category"), "category");
    } else if (s.type === "transfer") {
      if (!s.fromAccount) return this.showError(t("entry.err.fromAccount"), "fromAccount");
      if (!s.toAccount) return this.showError(t("entry.err.toAccount"), "toAccount");
      if (s.fromAccount === s.toAccount) return this.showError(t("entry.err.sameAccount"), "fromAccount");
    } else {
      if (!s.account) return this.showError(t("entry.err.selfAccount"), "account");
      if (!s.person) return this.showError(t("entry.err.personOrCreate"), "person");
    }
    const rule = entryToRule(
      {
        type: s.type,
        amount,
        currency: entryCurrency,
        rate: s.type !== "transfer" && entryCurrency !== this.baseCurrency ? rateVal : void 0,
        account: s.account,
        category: s.category,
        fromAccount: s.fromAccount,
        toAccount: s.toAccount,
        person: s.person,
        direction: s.direction,
        note: s.note
      },
      this.schedule,
      this.recurring?.editing
    );
    const err = validateRecurringRule(rule);
    if (err) return this.showError(t(err));
    try {
      const rules = await this.adapter.readRecurringRules();
      const updated = this.recurring?.editing ? rules.map((r) => r.id === this.recurring.editing.id ? rule : r) : [...rules, rule];
      await this.adapter.writeRecurringRules(updated);
      const events = await this.adapter.loadLog();
      const existingIds = new Set(events.filter((e) => e.op === "upsert").map((e) => e.id));
      const generated = generateDueRecurringEvents([rule], existingIds, /* @__PURE__ */ new Date());
      if (generated.length > 0) {
        await this.adapter.appendEvents(generated);
      }
      new import_obsidian15.Notice(
        generated.length > 0 ? t("entry.ruleSavedGenerated", { n: generated.length }) : t("entry.ruleSavedNoDue"),
        2e3
      );
    } catch (e) {
      return this.showError(t("entry.ruleSaveFailed", { msg: formatError(e) }));
    }
    if (stay) return;
    if (this.onRecurringSaved) this.onRecurringSaved();
    else this.onSubmitted();
    this.close();
  }
  /** keepOpen=true（「再记」）：保存成功后留在当前页连续记账，只清金额，其余字段保持；
   *  结清路径（submitSettlement）不透传、照常关闭——结清后往来已平，无继续记语义。 */
  async submit(keepOpen = false) {
    const s = this.state;
    const amtRes = evaluateAmount(s.amount);
    if (!amtRes.ok || amtRes.value <= 0) {
      if (this.amountInputEl) flashAmountError(this.amountInputEl);
      return;
    }
    const amount = round2(amtRes.value);
    const wasAddingPerson = this.addingPerson;
    if (!await this.commitNewPerson()) return;
    if (this.repeatOn) {
      return this.submitRecurring();
    }
    const entryCurrency = this.amountCurrency();
    const rateRes = evaluateAmount(s.rate);
    const rateVal = rateRes.ok && rateRes.value > 0 ? round2(rateRes.value) : void 0;
    const toAmtRes = evaluateAmount(s.toAmount);
    const toAmountVal = toAmtRes.ok && toAmtRes.value > 0 ? round2(toAmtRes.value) : void 0;
    const base = {
      id: this.isCopy ? newTxId() : this.originalTxId || newTxId(),
      type: s.type,
      ts: datetimeLocalToISO(s.ts),
      amount,
      currency: entryCurrency,
      note: s.note.trim() || void 0
    };
    if (s.type === "expense" || s.type === "income") {
      if (!s.account) return this.showError(t("entry.err.account"), "account");
      if (!s.category) return this.showError(t("entry.err.category"), "category");
      base.account = s.account;
      base.category = s.category;
      if (entryCurrency !== this.baseCurrency) base.rate = rateVal;
    } else if (s.type === "transfer") {
      if (!s.fromAccount) return this.showError(t("entry.err.fromAccount"), "fromAccount");
      if (!s.toAccount) return this.showError(t("entry.err.toAccount"), "toAccount");
      if (s.fromAccount === s.toAccount) return this.showError(t("entry.err.sameAccount"), "fromAccount");
      if (this.fromCurrency() !== this.toCurrency()) {
        if (toAmountVal == null) return this.showError(t("entry.err.crossTransferAmount"), "toAmount");
        base.toAmount = toAmountVal;
      }
      base.fromAccount = s.fromAccount;
      base.toAccount = s.toAccount;
    } else {
      if (!s.account) return this.showError(t("entry.err.selfAccount"), "account");
      if (!s.person) return this.showError(t("entry.err.personOrCreate"), "person");
      if ((s.direction === "collect" || s.direction === "repay") && s.settle) {
        return this.submitSettlement(amount, s.direction);
      }
      if (s.direction === "collect" || s.direction === "repay") {
        const outstanding = this.outstandingOf(s.person);
        if (validateCollectRepayDirection(outstanding, s.direction)) {
          return this.showError(this.settleSignError(s.direction, outstanding));
        }
      }
      base.account = s.account;
      base.person = s.person;
      base.direction = s.direction;
      if (entryCurrency !== this.baseCurrency) base.rate = rateVal;
    }
    const now = nowISO();
    const ev = { ...base, op: "upsert", createdAt: now, updatedAt: now, source: "manual" };
    await this.adapter.appendEvents([ev]);
    if (ev.type === "transfer" && ev.fromAccount && ev.toAccount) {
      saveLastTransferPair({ fromAccount: ev.fromAccount, toAccount: ev.toAccount });
    }
    if (!keepOpen) {
      this.onSubmitted(ev.id, ev.account ?? ev.fromAccount);
      return this.close();
    }
    if (wasAddingPerson && !this.addingPerson) this.rerender();
    this.syncAmount("");
    this.errorEl.empty();
    new import_obsidian15.Notice(t("entry.saved"), 2e3);
  }
  /** 走 Obsidian 原生关闭：pop 全局 keymap scope（Modal.open 时 push 的 Escape/Tab 捕获）并恢复焦点，
   *  再由基类回调 onClose。默认关闭动画已被 inline animation/transition:none 中和，仍是即时摘除——
   *  若绕过 super.close() 只 detach 容器，scope 不弹、焦点不恢复，会导致关闭后 Obsidian 笔记无法正常编辑。 */
  close() {
    if (this.closing) return;
    this.closing = true;
    super.close();
  }
  onClose() {
    this.keyboardAvoidance?.dispose();
    this.keyboardAvoidance = void 0;
    this.swipeTabs?.dispose();
    this.swipeTabs = void 0;
    this.contentEl.style.maxHeight = "";
    this.contentEl.empty();
  }
};

// src/reportModal.ts
var import_obsidian16 = require("obsidian");
var RANGE_OPTIONS = [
  { key: "thisMonth", i18nKey: "report.range.thisMonth" },
  { key: "last1m", i18nKey: "report.range.last1m" },
  { key: "last3m", i18nKey: "report.range.last3m" },
  { key: "thisYear", i18nKey: "report.range.thisYear" },
  { key: "last6y", i18nKey: "report.range.last6y" },
  { key: "all", i18nKey: "report.range.all" }
];
var VIEW_OPTIONS = [
  { key: "trend", i18nKey: "report.view.trend" },
  { key: "category", i18nKey: "report.view.category" }
];
var lastReportView = "trend";
var TOP_N = 5;
var ReportModal = class extends InstantCloseModal {
  constructor(app, adapter, navCtx, slide, onSwitchLedger, onOpened) {
    super(app);
    this.adapter = adapter;
    this.navCtx = navCtx;
    this.slide = slide;
    this.onSwitchLedger = onSwitchLedger;
    this.onOpened = onOpened;
  }
  opened = false;
  closing = false;
  transactions = [];
  loadFailed = false;
  range = "last1m";
  /** 二级视图：trend=收支趋势（默认）；category=收支分类；初值取上次记住的视图 */
  view = lastReportView;
  viewTabs;
  /** 账户元数据（净值序列归集用）；reloadData 时从 accounts.json 读取 */
  accounts = [];
  /** 汇率表（多币种折算到本位币）；reloadData 时从 rates.json 读取，缺失为空表（各币种按 1 回退） */
  rates = {};
  /** 支出/收入分类是否展开（默认折叠到 TOP_N，点「展开其他」逐项显示，不再合并为「其他」） */
  expandedExpense = false;
  expandedIncome = false;
  /** 本位币（聚合折算目标 + 金额符号；reloadData 时从 ledger.json 读取，默认 CNY） */
  baseCurrency = "CNY";
  /** 在挂载到 DOM 前就预设全屏类与禁用 Obsidian 默认 modal-pop 动画，避免「先上跳再滑入」。 */
  open() {
    presetModalChrome(this.modalEl, this.containerEl);
    super.open();
  }
  async onOpen() {
    this.opened = true;
    prepareModalContainer(this.containerEl);
    this.modalEl.addClass("accounting-fullscreen");
    this.onOpened?.();
    const sc = slideClass(this.slide);
    if (sc) this.contentEl.addClass(sc);
    if (this.onSwitchLedger) {
      const ledgerAlias = await this.adapter.readActiveLedgerAlias();
      mountLedgerPill(this.modalEl, this.app, this.adapter, ledgerAlias, (name) => {
        this.onSwitchLedger?.(name, () => this.close());
      });
      this.contentEl.addClass("accounting-has-ledger-pill");
    }
    await this.reloadData();
  }
  /**
   * 重新从磁盘读取日志并渲染。仅在外部可能改动数据时调用——
   * 分类下钻到流水列表编辑/删除后回调本页时数据已变，必须重读；时间段/展开切换不会改数据，用 render()。
   */
  async reloadData() {
    const [log, base, meta, rates] = await Promise.allSettled([
      this.adapter.loadLog(),
      this.adapter.readBaseCurrency(),
      this.adapter.readMeta(),
      this.adapter.readRates()
    ]);
    if (log.status === "fulfilled") {
      this.transactions = foldEvents(log.value);
      this.loadFailed = false;
    } else {
      this.transactions = [];
      this.loadFailed = true;
    }
    this.baseCurrency = base.status === "fulfilled" ? base.value : "CNY";
    this.accounts = meta.status === "fulfilled" ? meta.value.accounts : [];
    this.rates = rates.status === "fulfilled" ? rates.value : {};
    this.render();
  }
  /** 用已缓存的 transactions 重渲染（时间段/展开切换用，不读磁盘）。 */
  render() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("accounting-report-modal");
    this.renderNav();
    if (this.loadFailed) {
      contentEl.createEl("div", {
        text: t("txList.loadFailed"),
        cls: "accounting-empty"
      });
      return;
    }
    this.renderViewSwitch();
    if (this.transactions.length === 0) {
      contentEl.createEl("div", {
        text: t("report.emptyNoTx"),
        cls: "accounting-empty"
      });
      return;
    }
    this.renderReport(contentEl);
  }
  /** 二级视图切换：复用设置页 tab 栏 + 轻扫，挂载/摘除细节见 mountViewTabs（两 Modal 共享）。 */
  renderViewSwitch() {
    if (!this.viewTabs) {
      this.viewTabs = mountViewTabs({
        modalEl: this.modalEl,
        contentEl: this.contentEl,
        views: VIEW_OPTIONS.map((o) => ({ key: o.key, label: t(o.i18nKey) })),
        current: () => this.view,
        onSwitch: (key, dir) => this.switchView(key, dir)
      });
    }
    this.viewTabs.setView(this.view);
  }
  switchView(key, dir) {
    if (this.view === key) return;
    this.view = key;
    lastReportView = key;
    this.render();
    if (dir) playViewEnter(this.contentEl, dir);
  }
  /** 统一底部导航条（current='report'）。 */
  renderNav() {
    renderNavBar(this.modalEl, "report", this.navCtx, () => this.close());
  }
  /** 当前 tab 正文：时间段选择器两 tab 共享（分类条与趋势图/净值趋势同区间口径）。 */
  renderReport(container) {
    const earliest = earliestDataDate(this.transactions);
    const { start, end } = rangeBounds(this.range, earliest);
    this.renderRangeSelector(container);
    if (this.view === "category") {
      const incomeSlices = categoryBreakdown(this.transactions, { flow: "income", start, end, base: this.baseCurrency, accounts: this.accounts });
      this.renderCategoryBars(container, t("report.incomeCategory"), incomeSlices, "income", this.expandedIncome, earliest);
      const expenseSlices = categoryBreakdown(this.transactions, { flow: "expense", start, end, base: this.baseCurrency, accounts: this.accounts });
      this.renderCategoryBars(container, t("report.expenseCategory"), expenseSlices, "expense", this.expandedExpense, earliest);
      return;
    }
    const totals = periodTotals(this.transactions, start, end, { base: this.baseCurrency, accounts: this.accounts });
    this.renderTotals(container, totals, earliest);
    const { points: trendPoints, gran: trendGran } = rangeTrend(this.transactions, this.range, { base: this.baseCurrency, earliestData: earliest, accounts: this.accounts });
    this.renderTrend(container, trendPoints, trendGran);
    const { points: nwPoints, gran: nwGran } = rangeNetWorthTrend(this.transactions, this.accounts, this.range, { base: this.baseCurrency, rates: this.rates, earliestData: earliest });
    this.renderNetWorthTrend(container, nwPoints, nwGran);
  }
  renderRangeSelector(container) {
    const box = container.createDiv({ cls: "accounting-filter-box" });
    const row = box.createDiv({ cls: "accounting-filter-row" });
    row.createSpan({ text: t("report.rangeLabel"), cls: "accounting-filter-label" });
    const controls = row.createDiv({ cls: "accounting-filter-controls" });
    for (const opt of RANGE_OPTIONS) {
      const active = this.range === opt.key;
      const btn = controls.createEl("button", {
        text: t(opt.i18nKey),
        cls: `accounting-filter-quick-btn${active ? " accounting-filter-btn-active" : ""}`
      });
      btn.onclick = () => {
        this.range = opt.key;
        this.render();
      };
    }
  }
  /** 收支结余三数字卡：整卡可点 → 下钻当前区间流水（收入/支出按类型、结余=整期全部），
   *  与趋势明细卡同一 drill 模式（role/tabindex/键盘触发，整卡热区）；区间 = 时间段选择器当前值。 */
  renderTotals(container, totals, earliest) {
    const cards = container.createDiv({ cls: "accounting-stat-cards" });
    const { start, end } = rangeDateBounds(this.range, earliest);
    const drill = (flow) => this.navCtx.openList(void 0, void 0, true, { category: "", uncategorized: false, flow, start, end }, () => this.reloadData());
    const clickable = (card, onClick) => {
      card.addClass("accounting-stat-card-link");
      card.setAttribute("title", t("report.trend.cardDrillHint"));
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.onclick = onClick;
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      });
    };
    clickable(renderStatCard(cards, t("report.stat.income"), formatMoneyInt(totals.income, this.baseCurrency), "accounting-stat-income"), () => drill("income"));
    clickable(renderStatCard(cards, t("report.stat.expense"), formatMoneyInt(totals.expense, this.baseCurrency), "accounting-stat-expense"), () => drill("expense"));
    const surplusCls = totals.surplus < 0 ? "accounting-stat-expense" : "accounting-stat-income";
    clickable(renderStatCard(cards, t("report.stat.surplus"), formatMoneyInt(totals.surplus, this.baseCurrency), surplusCls), () => drill("all"));
  }
  renderCategoryBars(container, title, slices, flow, expanded, earliest) {
    const section = container.createDiv({ cls: "accounting-section" });
    const head = section.createDiv({ cls: "accounting-group-head" });
    head.createEl("span", { text: title });
    const total = slices.reduce((s, x) => s + x.amount, 0);
    head.createEl("span", { text: formatMoney(total, this.baseCurrency) });
    if (slices.length === 0) {
      section.createEl("div", { text: t("report.noData"), cls: "accounting-empty-mini" });
      return;
    }
    const fillCls = flow === "expense" ? "accounting-bar-fill-expense" : "accounting-bar-fill-income";
    const shown = expanded ? slices : slices.slice(0, TOP_N);
    const { start, end } = rangeDateBounds(this.range, earliest);
    for (const s of shown) {
      const uncategorized = s.category === "";
      this.renderBar(section, uncategorized ? t("txList.uncategorized") : s.category, s.amount, s.percent, fillCls, () => {
        this.navCtx.openList(void 0, void 0, true, {
          category: uncategorized ? "" : s.category,
          uncategorized,
          flow,
          start,
          end
        }, () => this.reloadData());
      });
    }
    if (slices.length > TOP_N) {
      const restCount = slices.length - TOP_N;
      const toggle = section.createEl("button", {
        text: expanded ? t("report.collapse") : t("report.expandOthers", { n: restCount }),
        cls: "accounting-bar-toggle"
      });
      toggle.onclick = () => {
        if (flow === "expense") this.expandedExpense = !this.expandedExpense;
        else this.expandedIncome = !this.expandedIncome;
        this.render();
      };
    }
  }
  renderBar(parent, label, amount, percent, fillCls, onClick) {
    const row = parent.createDiv({ cls: "accounting-bar-row" });
    if (onClick) {
      row.addClass("accounting-bar-clickable");
      row.setAttribute("title", t("report.barClickHint"));
      row.setAttribute("role", "button");
      row.setAttribute("tabindex", "0");
      row.onclick = onClick;
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      });
    }
    const info = row.createDiv({ cls: "accounting-bar-info" });
    info.createEl("span", { text: label, cls: "accounting-bar-label" });
    const amountEl = info.createEl("span", { cls: "accounting-bar-amount" });
    amountEl.createSpan({ text: formatMoney(amount, this.baseCurrency) });
    if (percent > 0) {
      amountEl.createSpan({ text: ` ${(percent * 100).toFixed(0)}%`, cls: "accounting-bar-percent" });
    }
    const track = row.createDiv({ cls: "accounting-bar-track" });
    const fill = track.createDiv({ cls: `accounting-bar-fill ${fillCls}` });
    const widthPct = percent > 0 ? Math.max(percent * 100, 2) : 0;
    fill.style.width = `${widthPct.toFixed(2)}%`;
  }
  renderTrend(container, points, gran) {
    const section = container.createDiv({ cls: "accounting-section" });
    const head = section.createDiv({ cls: "accounting-group-head" });
    head.createEl("span", { text: gran === "year" ? t("report.trend.byYear") : t("report.trend.byMonth") });
    const legend = head.createEl("span", { cls: "accounting-trend-legend" });
    legend.createSpan({ text: t("report.stat.surplus"), cls: "accounting-trend-leg-surplus" });
    legend.createSpan({ text: t("report.stat.income"), cls: "accounting-trend-leg-income" });
    legend.createSpan({ text: t("report.stat.expense"), cls: "accounting-trend-leg-expense" });
    if (points.length === 0) {
      section.createEl("div", { text: t("report.noData"), cls: "accounting-empty-mini" });
      return;
    }
    const wrap = section.createDiv({ cls: "accounting-trend-chart-wrap", attr: { "data-no-swipe": "" } });
    const info = section.createDiv({ cls: "accounting-trend-info" });
    info.createEl("span", { text: t("report.trend.clickHint"), cls: "accounting-trend-info-hint" });
    this.renderTrendSvg(wrap, points, gran, container.clientWidth, (i) => {
      const p = points[i];
      if (!p) return;
      info.empty();
      const cells = info.createDiv({ cls: "accounting-trend-info-cells" });
      const { start, end } = this.bucketDrillRange(p.bucket, gran);
      const drill = (flow) => this.navCtx.openList(void 0, void 0, true, { category: "", uncategorized: false, flow, start, end }, () => this.reloadData());
      this.appendTrendInfoCell(cells, t("report.stat.income"), p.income, "income", () => drill("income"));
      this.appendTrendInfoCell(cells, t("report.stat.expense"), p.expense, "expense", () => drill("expense"));
      this.appendTrendInfoCell(cells, t("report.stat.surplus"), p.surplus, p.surplus < 0 ? "expense" : "income", () => drill("all"));
    });
  }
  /** 趋势明细行单个数字格（点击柱子后填充）。结余随正负上色（正=收入绿、负=支出红）。
   *  金额取整显示（formatMoneyInt，与上方三数字卡同口径）；onClick 非空时整格可点 →
   *  下钻该桶流水（对齐分类条 clickable 范式：role/tabindex/键盘触发）。 */
  appendTrendInfoCell(parent, label, amount, cls, onClick) {
    const cell = parent.createDiv({ cls: `accounting-trend-info-cell accounting-trend-info-${cls}` });
    cell.createEl("span", { text: label, cls: "accounting-trend-info-cell-label" });
    cell.createEl("span", { text: formatMoneyInt(amount, this.baseCurrency), cls: "accounting-trend-info-cell-value" });
    if (onClick) {
      cell.addClass("accounting-trend-info-cell-link");
      cell.setAttribute("title", t("report.trend.cardDrillHint"));
      cell.setAttribute("role", "button");
      cell.setAttribute("tabindex", "0");
      cell.onclick = onClick;
      cell.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      });
    }
  }
  /** 趋势桶 → 流水下钻区间（date 串、整天包含）：月桶 'YYYY-MM' → 当月首日~末日；年桶 'YYYY' → 全年。 */
  bucketDrillRange(bucket, gran) {
    if (gran === "year") return { start: `${bucket}-01-01`, end: `${bucket}-12-31` };
    const last = new Date(Number(bucket.slice(0, 4)), Number(bucket.slice(5, 7)), 0).getDate();
    return { start: `${bucket}-01`, end: `${bucket}-${String(last).padStart(2, "0")}` };
  }
  /**
   * 净值趋势（总资产/总负债/净资产三条线）：与 renderTrend 同区间/同粒度，但每点是「截止该桶末」的
   * 累计存量（时点），非期间流量。多币种按当前汇率折算（rangeNetWorthTrend 已折算到本位币）。
   */
  renderNetWorthTrend(container, points, gran) {
    const section = container.createDiv({ cls: "accounting-section" });
    const head = section.createDiv({ cls: "accounting-group-head" });
    head.createEl("span", { text: gran === "year" ? t("report.netWorth.byYear") : t("report.netWorth.byMonth") });
    const legend = head.createEl("span", { cls: "accounting-trend-legend" });
    legend.createSpan({ text: t("report.netWorth.totalAssets"), cls: "accounting-nw-leg-assets" });
    legend.createSpan({ text: t("report.netWorth.totalLiabilities"), cls: "accounting-nw-leg-liab" });
    legend.createSpan({ text: t("report.netWorth.netWorth"), cls: "accounting-nw-leg-net" });
    if (points.length === 0) {
      section.createEl("div", { text: t("report.noData"), cls: "accounting-empty-mini" });
      return;
    }
    const wrap = section.createDiv({ cls: "accounting-trend-chart-wrap", attr: { "data-no-swipe": "" } });
    const info = section.createDiv({ cls: "accounting-trend-info" });
    info.createEl("span", { text: t("report.netWorth.clickHint"), cls: "accounting-trend-info-hint" });
    this.renderNetWorthSvg(wrap, points, gran, container.clientWidth, (i) => {
      const p = points[i];
      if (!p) return;
      info.empty();
      const cells = info.createDiv({ cls: "accounting-trend-info-cells" });
      this.appendNwInfoCell(cells, t("report.netWorth.totalAssets"), p.totalAssets, "assets");
      this.appendNwInfoCell(cells, t("report.netWorth.totalLiabilities"), p.totalLiabilities, "liab");
      this.appendNwInfoCell(cells, t("report.netWorth.netWorth"), p.netWorth, p.netWorth < 0 ? "liab" : "net");
    });
  }
  appendNwInfoCell(parent, label, amount, cls) {
    const cell = parent.createDiv({ cls: `accounting-trend-info-cell accounting-nw-info-${cls}` });
    cell.createEl("span", { text: label, cls: "accounting-trend-info-cell-label" });
    cell.createEl("span", { text: formatMoneyInt(amount, this.baseCurrency), cls: "accounting-trend-info-cell-value" });
  }
  /**
   * SVG 绘制净值图：总资产/总负债（线）+ 净资产（蓝柱，置于线下层）。零基线居中，正区 posH、负区 negH
   * （净资产可为负，资产/负债恒 >= 0）。每列透明点击热区，点击出明细格（复用 trend hit 样式）。
   */
  renderNetWorthSvg(parent, points, gran, availWidth, onSelect) {
    const NS = "http://www.w3.org/2000/svg";
    const axisW = 44;
    const minColW = 50;
    const maxColW = 80;
    const padL = axisW + 4;
    const padR = 4;
    const fillColW = (availWidth - padL - padR) / points.length;
    const colW = points.length <= 6 ? Math.min(Math.max(fillColW, minColW), maxColW) : minColW;
    const padT = 16;
    const posH = 179;
    const baselineY = padT + posH;
    const negH = 42;
    const labelH = 18;
    const W = padL + padR + points.length * colW;
    const H = baselineY + negH + labelH;
    const maxPos = Math.max(1, ...points.map((p) => Math.max(p.totalAssets, p.totalLiabilities, p.netWorth, 0)));
    const maxNeg = Math.max(1, ...points.map((p) => -Math.min(0, p.netWorth)));
    const xy = (i, v) => {
      const cx = padL + i * colW + colW / 2;
      const y = v >= 0 ? baselineY - v / maxPos * posH : baselineY + -v / maxNeg * negH;
      return [cx, y];
    };
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("xmlns", NS);
    svg.setAttribute("width", String(W));
    svg.setAttribute("height", String(H));
    svg.classList.add("accounting-trend-svg");
    const el = (tag) => document.createElementNS(NS, tag);
    const axis = el("line");
    axis.setAttribute("x1", String(padL));
    axis.setAttribute("x2", String(W));
    axis.setAttribute("y1", String(baselineY));
    axis.setAttribute("y2", String(baselineY));
    axis.setAttribute("class", "accounting-trend-axis");
    svg.appendChild(axis);
    this.appendSvgYAxis(svg, axisW, padL, W, padT, baselineY, negH, maxPos, points.some((p) => p.netWorth < 0) ? -maxNeg : void 0);
    const barW = Math.min(colW * 0.55, 30);
    points.forEach((p, i) => {
      const [cx, y] = xy(i, p.netWorth);
      const bar = el("rect");
      bar.setAttribute("x", String(cx - barW / 2));
      bar.setAttribute("y", String(Math.min(baselineY, y)));
      bar.setAttribute("width", String(barW));
      bar.setAttribute("height", String(Math.abs(baselineY - y)));
      bar.setAttribute("class", "accounting-nw-bar-net");
      svg.appendChild(bar);
    });
    const drawSeries = (key, lineCls, dotCls) => {
      const pts = points.map((p, i) => {
        const [cx, y] = xy(i, p[key]);
        return `${cx},${y}`;
      }).join(" ");
      const line = el("polyline");
      line.setAttribute("points", pts);
      line.setAttribute("class", lineCls);
      svg.appendChild(line);
      points.forEach((p, i) => {
        const [cx, y] = xy(i, p[key]);
        const c = el("circle");
        c.setAttribute("cx", String(cx));
        c.setAttribute("cy", String(y));
        c.setAttribute("r", "2.5");
        c.setAttribute("class", dotCls);
        svg.appendChild(c);
      });
    };
    drawSeries("totalAssets", "accounting-nw-line-assets", "accounting-nw-dot-assets");
    drawSeries("totalLiabilities", "accounting-nw-line-liab", "accounting-nw-dot-liab");
    points.forEach((p, i) => {
      if (!p.netWorth) return;
      const [cx, y] = xy(i, p.netWorth);
      const lbl = el("text");
      lbl.setAttribute("x", String(cx));
      lbl.setAttribute("y", String(p.netWorth >= 0 ? y - 4 : y + 12));
      lbl.setAttribute("text-anchor", "middle");
      lbl.setAttribute("class", "accounting-nw-bar-label");
      lbl.textContent = formatAxisAmount(p.netWorth, this.baseCurrency);
      svg.appendChild(lbl);
    });
    points.forEach((p, i) => {
      const cx = padL + i * colW + colW / 2;
      const lbl = el("text");
      lbl.setAttribute("x", String(cx));
      lbl.setAttribute("y", String(H - 4));
      lbl.setAttribute("text-anchor", "middle");
      lbl.setAttribute("class", "accounting-trend-axis-label");
      lbl.textContent = gran === "year" ? p.bucket : p.bucket.slice(5);
      svg.appendChild(lbl);
    });
    if (onSelect) {
      const hits = [];
      points.forEach((_p, i) => {
        const hit = el("rect");
        hit.setAttribute("x", String(padL + i * colW));
        hit.setAttribute("y", "0");
        hit.setAttribute("width", String(colW));
        hit.setAttribute("height", String(baselineY + negH));
        hit.setAttribute("class", "accounting-trend-hit");
        hit.addEventListener("click", () => {
          hits.forEach((h, j) => h.classList.toggle("accounting-trend-hit-active", j === i));
          onSelect(i);
        });
        svg.appendChild(hit);
        hits.push(hit);
      });
    }
    parent.appendChild(svg);
  }
  /**
   * SVG 绘制趋势：结余柱（正=蓝向上、负=红向下，柱端标金额）+ 收入虚线 + 支出实线。
   * 零基线居中分隔正负区；用 SVG 而非 CSS div 是因为折线（polyline）无法用纯 CSS 连接。
   * 手动 createElementNS 构建（Obsidian createEl 不支持 svg 命名空间）。
   */
  /**
   * SVG 左侧 Y 轴：正区均分 5 档刻度（0 / 25% / 50% / 75% / 100% = topValue），中间档配虚线网格
   * 便于读数；0 与顶部不重复画网格（0 即零基线、顶部即图上沿）。存在负值时在负区中点另加一档。
   * 刻度值右对齐到 axisW（紧凑金额，不含币种；精确值点节点查看明细格）。
   */
  appendSvgYAxis(svg, axisW, padL, W, padT, baselineY, negH, topValue, negBottomValue) {
    const NS = "http://www.w3.org/2000/svg";
    const posH = baselineY - padT;
    const mkText = (v, y) => {
      const t2 = document.createElementNS(NS, "text");
      t2.setAttribute("x", String(axisW));
      t2.setAttribute("y", String(y));
      t2.setAttribute("text-anchor", "end");
      t2.setAttribute("class", "accounting-trend-axis-label");
      t2.textContent = formatAxisAmount(v, this.baseCurrency);
      svg.appendChild(t2);
    };
    const mkGrid = (y) => {
      const l = document.createElementNS(NS, "line");
      l.setAttribute("x1", String(padL));
      l.setAttribute("x2", String(W));
      l.setAttribute("y1", String(y));
      l.setAttribute("y2", String(y));
      l.setAttribute("class", "accounting-trend-grid");
      svg.appendChild(l);
    };
    const fracs = [0, 0.25, 0.5, 0.75, 1];
    for (const f of fracs) {
      const y = baselineY - f * posH;
      if (f > 0 && f < 1) mkGrid(y);
      mkText(f * topValue, y + 3);
    }
    if (negBottomValue && negBottomValue < 0) {
      const yMid = baselineY + negH / 2;
      mkGrid(yMid);
      mkText(negBottomValue / 2, yMid + 3);
    }
  }
  renderTrendSvg(parent, points, gran, availWidth, onSelect) {
    const NS = "http://www.w3.org/2000/svg";
    const axisW = 44;
    const minColW = 50;
    const maxColW = 80;
    const padL = axisW + 4;
    const padR = 4;
    const fillColW = (availWidth - padL - padR) / points.length;
    const colW = points.length <= 6 ? Math.min(Math.max(fillColW, minColW), maxColW) : minColW;
    const padT = 16;
    const baselineY = padT + 179;
    const negH = 42;
    const labelH = 18;
    const W = padL + padR + points.length * colW;
    const H = baselineY + negH + labelH;
    const posH = baselineY - padT;
    const maxVal = Math.max(1, ...points.map((p) => Math.max(p.income, p.expense, Math.abs(p.surplus))));
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("xmlns", NS);
    svg.setAttribute("width", String(W));
    svg.setAttribute("height", String(H));
    svg.classList.add("accounting-trend-svg");
    const el = (tag) => document.createElementNS(NS, tag);
    const axis = el("line");
    axis.setAttribute("x1", String(padL));
    axis.setAttribute("x2", String(W));
    axis.setAttribute("y1", String(baselineY));
    axis.setAttribute("y2", String(baselineY));
    axis.setAttribute("class", "accounting-trend-axis");
    svg.appendChild(axis);
    this.appendSvgYAxis(svg, axisW, padL, W, padT, baselineY, negH, maxVal, points.some((p) => p.surplus < 0) ? -maxVal : void 0);
    points.forEach((p, i) => {
      const cx = padL + i * colW + colW / 2;
      const barW = Math.min(colW * 0.5, 30);
      if (p.surplus >= 0) {
        const h = p.surplus / maxVal * posH;
        const rect = el("rect");
        rect.setAttribute("x", String(cx - barW / 2));
        rect.setAttribute("y", String(baselineY - h));
        rect.setAttribute("width", String(barW));
        rect.setAttribute("height", String(Math.max(h, 1)));
        rect.setAttribute("class", "accounting-trend-bar-pos");
        svg.appendChild(rect);
        if (p.surplus > 0) {
          const txt = el("text");
          txt.setAttribute("x", String(cx));
          txt.setAttribute("y", String(baselineY - h - 3));
          txt.setAttribute("text-anchor", "middle");
          txt.setAttribute("class", "accounting-trend-value");
          txt.textContent = formatMoneyInt(p.surplus, this.baseCurrency);
          svg.appendChild(txt);
        }
      } else {
        const h = Math.abs(p.surplus) / maxVal * negH;
        const rect = el("rect");
        rect.setAttribute("x", String(cx - barW / 2));
        rect.setAttribute("y", String(baselineY));
        rect.setAttribute("width", String(barW));
        rect.setAttribute("height", String(Math.max(h, 1)));
        rect.setAttribute("class", "accounting-trend-bar-neg");
        svg.appendChild(rect);
        const txt = el("text");
        txt.setAttribute("x", String(cx));
        txt.setAttribute("y", String(baselineY + h + 11));
        txt.setAttribute("text-anchor", "middle");
        txt.setAttribute("class", "accounting-trend-value accounting-trend-value-neg");
        txt.textContent = formatMoneyInt(p.surplus, this.baseCurrency);
        svg.appendChild(txt);
      }
      const lbl = el("text");
      lbl.setAttribute("x", String(cx));
      lbl.setAttribute("y", String(H - 5));
      lbl.setAttribute("text-anchor", "middle");
      lbl.setAttribute("class", "accounting-trend-axis-label");
      lbl.textContent = gran === "year" ? p.bucket : p.bucket.slice(5);
      svg.appendChild(lbl);
    });
    const incomePts = points.map((p, i) => `${padL + i * colW + colW / 2},${baselineY - p.income / maxVal * posH}`).join(" ");
    const incLine = el("polyline");
    incLine.setAttribute("points", incomePts);
    incLine.setAttribute("class", "accounting-trend-line-income");
    svg.appendChild(incLine);
    const expensePts = points.map((p, i) => `${padL + i * colW + colW / 2},${baselineY - p.expense / maxVal * posH}`).join(" ");
    const expLine = el("polyline");
    expLine.setAttribute("points", expensePts);
    expLine.setAttribute("class", "accounting-trend-line-expense");
    svg.appendChild(expLine);
    points.forEach((p, i) => {
      const cx = padL + i * colW + colW / 2;
      const yi = baselineY - p.income / maxVal * posH;
      const ye = baselineY - p.expense / maxVal * posH;
      const di = el("circle");
      di.setAttribute("cx", String(cx));
      di.setAttribute("cy", String(yi));
      di.setAttribute("r", "2.5");
      di.setAttribute("class", "accounting-trend-dot-income");
      svg.appendChild(di);
      const de = el("circle");
      de.setAttribute("cx", String(cx));
      de.setAttribute("cy", String(ye));
      de.setAttribute("r", "2.5");
      de.setAttribute("class", "accounting-trend-dot-expense");
      svg.appendChild(de);
    });
    if (onSelect) {
      const hits = [];
      for (let i = 0; i < points.length; i++) {
        const hit = el("rect");
        hit.setAttribute("x", String(padL + i * colW));
        hit.setAttribute("y", "0");
        hit.setAttribute("width", String(colW));
        hit.setAttribute("height", String(H));
        hit.setAttribute("class", "accounting-trend-hit");
        hit.addEventListener("click", () => {
          hits.forEach((h, j) => h.classList.toggle("accounting-trend-hit-active", j === i));
          onSelect(i);
        });
        svg.appendChild(hit);
        hits.push(hit);
      }
    }
    parent.appendChild(svg);
  }
  /** 走 Obsidian 原生关闭：pop 全局 keymap scope（Modal.open 时 push 的 Escape/Tab 捕获）并恢复焦点，
   *  再由基类回调 onClose。默认关闭动画已被 inline animation/transition:none 中和，仍是即时摘除——
   *  若绕过 super.close() 只 detach 容器，scope 不弹、焦点不恢复，会导致关闭后 Obsidian 笔记无法正常编辑。 */
  close() {
    if (this.closing) return;
    this.closing = true;
    super.close();
  }
  onClose() {
    this.viewTabs?.dispose();
    this.viewTabs = void 0;
    this.contentEl.empty();
  }
};

// src/settingsModal.ts
var import_obsidian17 = require("obsidian");
var SettingsModal = class extends InstantCloseModal {
  constructor(app, settingsTab, navCtx, slide, onSwitchLedger, onOpened) {
    super(app);
    this.settingsTab = settingsTab;
    this.navCtx = navCtx;
    this.slide = slide;
    this.onSwitchLedger = onSwitchLedger;
    this.onOpened = onOpened;
  }
  opened = false;
  closing = false;
  /** 移动端左右轻扫切顶部设置 tab；onOpen 绑定、onClose 解绑。 */
  swipeTabs;
  /** 顶部账本切换胶囊（mountLedgerPill 返回）：reattach 就地切账本后摘旧挂新（换新 adapter + 新别名）。 */
  ledgerPillEl = null;
  /** 是否处于打开态（main.ts 切账本就地 reattach 前判定：关闭后回退到重开）。
   *  ⚠️ 不可叫 isOpen：Obsidian 新版把基类 Modal.isOpen 改为只读访问器，构造函数会赋值
   *  this.isOpen，子类同名 getter-only 访问器会让该赋值抛 TypeError（Modal 挂载前即炸、
   *  表现为「点设置无反应」）；自定义访问器必须避开基类属性名。 */
  get settingsOpen() {
    return this.opened;
  }
  /** 切账本就地刷新：重绑 navCtx（底部导航条用新 adapter）+ 各 panel refreshAllPanels 就地刷新数据；
   *  顶部账本胶囊摘旧挂新（新 adapter 的 activeLedger/别名均为新账本口径）。
   *  不 empty contentEl、不重建 Modal 容器，避免账本列表整页消失再重绘的闪屏。
   *  替代原先「关旧设置页 + new SettingsModal 重开」路径——仅设置页内部切账本走此就地路径。 */
  async reattach(navCtx) {
    this.navCtx = navCtx;
    this.mountNavBar();
    this.settingsTab.refreshAllPanels();
    await this.mountLedgerPill();
  }
  /** 挂底部导航条；「隐藏应用内设置页」开启时不挂（原生设置页按钮 / 内部流程打开的聚焦形态，
   *  关闭走右上角默认 ✕），并打 accounting-nonav 去掉为导航条预留的 52px 底部缓冲。
   *  onOpen 与切账本 reattach 共用；隐藏分支顺带摘掉已挂的旧导航条，保持幂等。 */
  mountNavBar() {
    if (isInAppSettingsHidden()) {
      this.modalEl.querySelectorAll(".accounting-nav-bar").forEach((el) => el.remove());
      this.modalEl.addClass("accounting-nonav");
      return;
    }
    renderNavBar(this.modalEl, "settings", this.navCtx, () => this.close());
  }
  /** 顶部账本切换胶囊：与其它四页同款同位（mountLedgerPill 挂 modalEl、绝对定位与右上角 ✕ 同线）。
   *  adapter 经 settingsTab.adapterFor() 每次现取（最新 dataSubdir，reattach 后即新账本口径）；
   *  点选回调走既有 onSwitchLedger（switchLedgerAndReopenSettings：在场 reattach 就地刷新，闭门则重开）。
   *  幂等：先摘旧胶囊再挂（reattach 重入不叠层）。 */
  async mountLedgerPill() {
    this.ledgerPillEl?.remove();
    this.ledgerPillEl = null;
    if (!this.onSwitchLedger) return;
    const adapter = this.settingsTab.adapterFor();
    const ledgerAlias = await adapter.readActiveLedgerAlias();
    this.ledgerPillEl = mountLedgerPill(this.modalEl, this.app, adapter, ledgerAlias, (name) => {
      this.onSwitchLedger?.(name, () => this.close());
    });
  }
  /** 在挂载到 DOM 前就预设全屏类与禁用 Obsidian 默认 modal-pop 动画，避免「先上跳再滑入」。 */
  open() {
    presetModalChrome(this.modalEl, this.containerEl);
    super.open();
  }
  async onOpen() {
    this.opened = true;
    document.querySelectorAll(".modal-container").forEach((c) => {
      if (c !== this.containerEl && c.querySelector(".accounting-settings-modal")) c.remove();
    });
    prepareModalContainer(this.containerEl);
    this.modalEl.addClass("accounting-fullscreen");
    this.onOpened?.();
    const sc = slideClass(this.slide);
    if (sc) this.contentEl.addClass(sc);
    this.contentEl.addClass("accounting-settings-modal");
    this.contentEl.addClass("accounting-has-ledger-pill");
    this.mountNavBar();
    const onSwitch = this.onSwitchLedger ? (newSubdir) => {
      this.onSwitchLedger(newSubdir, () => this.close());
    } : void 0;
    this.settingsTab.renderInto(this.contentEl, onSwitch, this.modalEl);
    this.swipeTabs = bindSwipeTabs({
      host: this.contentEl,
      ...VIEW_FLICK,
      onNext: () => this.settingsTab.switchTab(1),
      onPrev: () => this.settingsTab.switchTab(-1)
    });
    await this.mountLedgerPill();
  }
  /** 走 Obsidian 原生关闭：pop 全局 keymap scope（Modal.open 时 push 的 Escape/Tab 捕获）并恢复焦点，
   *  再由基类回调 onClose。默认关闭动画已被 inline animation/transition:none 中和，仍是即时摘除——
   *  若绕过 super.close() 只 detach 容器，scope 不弹、焦点不恢复，会导致关闭后 Obsidian 笔记无法正常编辑。 */
  close() {
    if (this.closing) return;
    this.closing = true;
    super.close();
  }
  onClose() {
    this.swipeTabs?.dispose();
    this.swipeTabs = void 0;
    this.contentEl.empty();
  }
};

// src/transactionListModal.ts
var import_obsidian21 = require("obsidian");

// src/accountMultiPicker.ts
var import_obsidian18 = require("obsidian");
function accountFilterLabel(ids, accounts, baseCurrency) {
  if (ids.length === 0) return t("txList.allAccounts");
  if (ids.length === 1) {
    const only = ids[0];
    const acc = only ? accounts.find((a) => a.id === only) : void 0;
    return acc ? formatAccountDisplayName(acc, baseCurrency) : t("txList.allAccounts");
  }
  return t("txList.selectedAccountsCount", { n: ids.length });
}
var AccountMultiPickerModal = class extends InstantCloseModal {
  constructor(app, opts) {
    super(app);
    this.opts = opts;
    this.draft = new Set(opts.selected);
  }
  /** 草稿选中集：与触发按钮所在页面解耦，点「完成」才回传 */
  draft;
  listEl;
  countEl;
  searchTerm = "";
  keyboardAvoidance;
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian18.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    const titleRow = contentEl.createDiv({ cls: "accounting-picker-title-row" });
    titleRow.createEl("div", { text: t("txList.accountFilterTitle"), cls: "accounting-action-title" });
    this.countEl = titleRow.createDiv({ cls: "accounting-picker-count" });
    const searchInput = contentEl.createEl("input", {
      type: "text",
      placeholder: t("txList.searchAccountPlaceholder"),
      cls: "accounting-search-input accounting-picker-search"
    });
    searchInput.addEventListener("input", () => {
      this.searchTerm = searchInput.value;
      this.renderList();
    });
    this.listEl = contentEl.createDiv({ cls: "accounting-picker-list" });
    const footer = contentEl.createDiv({ cls: "accounting-picker-footer" });
    const leftBtns = footer.createDiv({ cls: "accounting-picker-footer-left" });
    const allBtn = leftBtns.createEl("button", { text: t("common.all"), cls: "accounting-btn-secondary" });
    allBtn.onclick = () => this.setAll(true);
    const clearBtn = leftBtns.createEl("button", { text: t("common.clear"), cls: "accounting-btn-secondary" });
    clearBtn.onclick = () => this.setAll(false);
    const doneBtn = footer.createEl("button", { text: t("common.done"), cls: "accounting-btn-primary" });
    doneBtn.onclick = () => {
      this.opts.onConfirm(this.opts.accounts.filter((a) => this.draft.has(a.id)).map((a) => a.id));
      this.close();
    };
    this.renderList();
    bindEnterToBlur(contentEl);
    this.keyboardAvoidance = bindKeyboardAvoidance({ rootEl: contentEl, modalEl: this.modalEl, mode: "top" });
  }
  /** 全部/清除：直接改草稿并重绘（不关闭弹窗，用户可继续微调） */
  setAll(select) {
    this.draft = select ? new Set(this.opts.accounts.map((a) => a.id)) : /* @__PURE__ */ new Set();
    this.renderList();
  }
  /** 按当前搜索词重绘分组勾选列表（组内空组自动隐藏）+ 更新已选计数。 */
  renderList() {
    const term = this.searchTerm.trim().toLowerCase();
    const matched = term ? this.opts.accounts.filter((a) => a.name.toLowerCase().includes(term)) : this.opts.accounts;
    this.listEl.empty();
    const groups = groupAccountOptions(matched, this.opts.accountTypeSettings, true);
    if (groups.length === 0) {
      this.listEl.createEl("div", { text: t("balance.noMatch"), cls: "accounting-empty-mini" });
    }
    for (const g of groups) {
      this.listEl.createEl("div", { text: g.label, cls: "accounting-picker-group" });
      for (const a of g.items) {
        const row = this.listEl.createEl("label", { cls: "accounting-picker-row" });
        const cb = row.createEl("input", { cls: "accounting-checkbox" });
        cb.type = "checkbox";
        cb.checked = this.draft.has(a.id);
        cb.onchange = () => {
          if (cb.checked) this.draft.add(a.id);
          else this.draft.delete(a.id);
          this.updateCount();
        };
        row.createEl("span", { text: formatAccountDisplayName(a, this.opts.baseCurrency), cls: "accounting-picker-row-name" });
      }
    }
    this.updateCount();
  }
  updateCount() {
    this.countEl.setText(this.draft.size === 0 ? t("txList.allAccounts") : t("txList.selectedAccountsCount", { n: this.draft.size }));
  }
  close() {
    this.keyboardAvoidance?.dispose();
    this.keyboardAvoidance = void 0;
    super.close();
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/batchModifyModal.ts
var import_obsidian19 = require("obsidian");
var TYPES2 = [
  { key: "expense", i18nKey: "tx.type.expense" },
  { key: "income", i18nKey: "tx.type.income" },
  { key: "transfer", i18nKey: "tx.type.transfer" },
  { key: "loan", i18nKey: "tx.type.loan" }
];
var BatchModifyModal = class extends InstantCloseModal {
  constructor(app, adapter, transactions, baseUpdatedAtById, accounts, categories, accountTypeSettings, onDone) {
    super(app);
    this.adapter = adapter;
    this.transactions = transactions;
    this.baseUpdatedAtById = baseUpdatedAtById;
    this.accounts = accounts;
    this.categories = categories;
    this.accountTypeSettings = accountTypeSettings;
    this.onDone = onDone;
    this.originalType = this.transactions[0]?.type ?? "expense";
    this.state = {
      type: this.originalType,
      amount: "",
      account: "",
      category: "",
      fromAccount: "",
      toAccount: "",
      person: "",
      direction: "",
      ts: "",
      note: ""
    };
  }
  state;
  errorEl = null;
  fieldContainer = null;
  originalType;
  baseCurrency = "CNY";
  submitting = false;
  keyboardAvoidance;
  keyboardBound = false;
  async onOpen() {
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian19.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("accounting-modal");
    bindEnterToBlur(contentEl);
    try {
      this.baseCurrency = await this.adapter.readBaseCurrency();
    } catch {
    }
    this.renderView();
  }
  renderView() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl("h2", { text: t("batch.title", { n: this.transactions.length }) });
    const hint = contentEl.createDiv({ cls: "accounting-batch-hint" });
    hint.createEl("div", { text: t("batch.hint") });
    const typeChanged = this.state.type !== this.originalType;
    if (typeChanged) {
      hint.createEl("div", {
        text: t("batch.typeChangedWarn"),
        cls: "accounting-batch-warn"
      });
    }
    this.renderTypePills(contentEl);
    this.fieldContainer = contentEl.createDiv({ cls: "accounting-batch-fields" });
    this.renderFields();
    this.errorEl = contentEl.createDiv({ cls: "accounting-error" });
    this.errorEl.style.display = "none";
    this.bindKeyboardAvoidance();
    const footer = contentEl.createDiv({ cls: "accounting-batch-footer" });
    const submitBtn = footer.createEl("button", {
      text: t("batch.submitBtn", { n: this.transactions.length }),
      cls: "accounting-btn-primary"
    });
    submitBtn.onclick = () => this.submit();
    const cancelBtn = footer.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancelBtn.onclick = () => this.close();
  }
  renderTypePills(container) {
    const row = container.createDiv({ cls: "accounting-type-pills" });
    for (const tp of TYPES2) {
      const active = this.state.type === tp.key;
      const pill = row.createEl("button", {
        text: t(tp.i18nKey),
        cls: `accounting-type-pill${active ? " accounting-type-pill-active" : ""}`
      });
      pill.onclick = () => {
        this.state.type = tp.key;
        this.renderView();
      };
    }
  }
  renderFields() {
    const fc = this.fieldContainer;
    if (!fc) return;
    fc.empty();
    const s = this.state;
    const typeChanged = s.type !== this.originalType;
    const keepHint = typeChanged ? t("account.selectPlaceholder") : t("batch.keepHint");
    this.addField(fc, t("entry.amount"), (wrap) => {
      const input = wrap.createEl("input", {
        type: "text",
        value: s.amount,
        cls: "accounting-input",
        attr: { placeholder: t("batch.keepHint"), inputmode: "decimal" }
      });
      input.oninput = () => {
        s.amount = input.value;
      };
    });
    if (s.type === "expense" || s.type === "income") {
      const cats = this.categories.filter((c) => c.flow === (s.type === "expense" ? "expense" : "income")).slice().sort((a, b) => a.name.localeCompare(b.name, "zh"));
      this.addField(fc, t("entry.field.account"), (wrap) => {
        const sel = wrap.createEl("select", { cls: "accounting-input" });
        sel.createEl("option", { text: keepHint }).value = "";
        fillAccountOptions(sel, this.accounts, s.account, false, this.accountTypeSettings, void 0, this.baseCurrency);
        sel.onchange = () => {
          s.account = sel.value;
        };
      });
      this.addField(fc, t("entry.field.category"), (wrap) => {
        const sel = wrap.createEl("select", { cls: "accounting-input" });
        sel.createEl("option", { text: keepHint }).value = "";
        for (const c of cats) {
          const o = sel.createEl("option", { text: c.name });
          o.value = c.name;
          if (c.name === s.category) o.selected = true;
        }
        sel.onchange = () => {
          s.category = sel.value;
        };
      });
    } else if (s.type === "transfer") {
      this.addField(fc, t("entry.field.fromAccount"), (wrap) => {
        const sel = wrap.createEl("select", { cls: "accounting-input" });
        sel.createEl("option", { text: keepHint }).value = "";
        fillAccountOptions(sel, this.accounts, s.fromAccount, false, this.accountTypeSettings, void 0, this.baseCurrency);
        sel.onchange = () => {
          s.fromAccount = sel.value;
        };
      });
      this.addField(fc, t("entry.field.toAccount"), (wrap) => {
        const sel = wrap.createEl("select", { cls: "accounting-input" });
        sel.createEl("option", { text: keepHint }).value = "";
        fillAccountOptions(sel, this.accounts, s.toAccount, false, this.accountTypeSettings, void 0, this.baseCurrency);
        sel.onchange = () => {
          s.toAccount = sel.value;
        };
      });
    } else if (s.type === "loan") {
      this.addField(fc, t("entry.field.direction"), (wrap) => {
        const sel = wrap.createEl("select", { cls: "accounting-input" });
        sel.createEl("option", { text: keepHint }).value = "";
        const lend = sel.createEl("option", { text: t("entry.direction.lend") });
        lend.value = "lend";
        const borrow = sel.createEl("option", { text: t("entry.direction.borrow") });
        borrow.value = "borrow";
        if (s.direction === "lend") lend.selected = true;
        if (s.direction === "borrow") borrow.selected = true;
        sel.onchange = () => {
          s.direction = sel.value;
        };
      });
      this.addField(fc, t("entry.field.selfAccount"), (wrap) => {
        const sel = wrap.createEl("select", { cls: "accounting-input" });
        sel.createEl("option", { text: keepHint }).value = "";
        fillAccountOptions(sel, this.accounts, s.account, false, this.accountTypeSettings, void 0, this.baseCurrency);
        sel.onchange = () => {
          s.account = sel.value;
        };
      });
      this.addField(fc, t("batch.field.personAccount"), (wrap) => {
        const sel = wrap.createEl("select", { cls: "accounting-input" });
        sel.createEl("option", { text: keepHint }).value = "";
        for (const a of this.accounts.filter((a2) => a2.type === "person" && a2.active).slice().sort((a2, b) => a2.name.localeCompare(b.name, "zh"))) {
          const o = sel.createEl("option", { text: a.name });
          o.value = a.id;
          if (a.id === s.person) o.selected = true;
        }
        sel.onchange = () => {
          s.person = sel.value;
        };
      });
    }
    this.addField(fc, t("entry.field.ts"), (wrap) => {
      wrap.appendChild(createDateField({
        kind: "datetime-local",
        value: s.ts,
        cls: "accounting-input",
        onChange: (iso) => {
          s.ts = iso;
        }
      }));
    });
    this.addField(fc, t("entry.field.note"), (wrap) => {
      const ta = wrap.createEl("textarea", { cls: "accounting-input" });
      ta.value = s.note;
      ta.setAttr("rows", "2");
      ta.oninput = () => {
        s.note = ta.value;
      };
    });
  }
  addField(container, label, renderControl) {
    const wrap = container.createDiv({ cls: "accounting-batch-field" });
    wrap.createEl("div", { text: label, cls: "accounting-batch-field-label" });
    renderControl(wrap);
  }
  showError(msg) {
    if (!this.errorEl) return;
    this.errorEl.setText(msg);
    this.errorEl.style.display = "";
  }
  buildPatch() {
    const s = this.state;
    const patch = {};
    const typeChanged = s.type !== this.originalType;
    if (typeChanged) patch.type = s.type;
    if (s.amount.trim() !== "") {
      const amt = evaluateAmount(s.amount);
      if (!amt.ok || amt.value <= 0) {
        this.showError(t("batch.err.amount"));
        return null;
      }
      patch.amount = round2(amt.value);
    }
    if (s.account) patch.account = s.account;
    if (s.category) patch.category = s.category;
    if (s.fromAccount) patch.fromAccount = s.fromAccount;
    if (s.toAccount) patch.toAccount = s.toAccount;
    if (s.person) patch.person = s.person;
    if (s.direction) patch.direction = s.direction;
    if (s.ts) {
      const iso = datetimeLocalToISOStrict(s.ts);
      if (!iso) {
        this.showError(t("batch.err.tsFormat"));
        return null;
      }
      patch.ts = iso;
    }
    if (s.note.trim() !== "") patch.note = s.note.trim();
    if (Object.keys(patch).length === 0) {
      this.showError(t("batch.err.empty"));
      return null;
    }
    if (typeChanged) {
      if (s.type === "expense" || s.type === "income") {
        if (!s.account) {
          this.showError(t("batch.err.tcAccount"));
          return null;
        }
        if (!s.category) {
          this.showError(t("batch.err.tcCategory"));
          return null;
        }
      } else if (s.type === "transfer") {
        if (!s.fromAccount) {
          this.showError(t("batch.err.tcFromAccount"));
          return null;
        }
        if (!s.toAccount) {
          this.showError(t("batch.err.tcToAccount"));
          return null;
        }
        if (s.fromAccount === s.toAccount) {
          this.showError(t("entry.err.sameAccount"));
          return null;
        }
      } else if (s.type === "loan") {
        if (!s.account) {
          this.showError(t("batch.err.tcSelfAccount"));
          return null;
        }
        if (!s.person) {
          this.showError(t("batch.err.tcPerson"));
          return null;
        }
        if (!s.direction) {
          this.showError(t("batch.err.tcDirection"));
          return null;
        }
      }
    }
    return patch;
  }
  async submit() {
    if (this.submitting) return;
    const patch = this.buildPatch();
    if (!patch) return;
    this.submitting = true;
    try {
      await this.adapter.backup("pre-batch-modify");
      const fresh = await this.adapter.loadLog();
      const latestUpdatedAt = latestUpdatedAtById(fresh);
      for (const tx of this.transactions) {
        const current = latestUpdatedAt.get(tx.id);
        const base = this.baseUpdatedAtById.get(tx.id) ?? "";
        if (hasUpdatedSince(current, base)) {
          new import_obsidian19.Notice(t("txList.concurrencyConflict"));
          this.onDone();
          this.close();
          return;
        }
      }
      const folded = foldEvents(fresh);
      const ids = this.transactions.map((tx) => tx.id);
      const { events } = buildBatchUpsertEvents({
        folded,
        ids,
        patch,
        latestUpdatedAtById: latestUpdatedAt,
        now: nowISO()
      });
      if (events.length > 0) {
        await this.adapter.appendEvents(events);
      }
      new import_obsidian19.Notice(t("batch.updatedN", { n: events.length }), 2e3);
      this.onDone();
      this.close();
    } catch (e) {
      const msg = t("batch.failed", { msg: formatError(e) });
      this.showError(msg);
      new import_obsidian19.Notice(msg);
    } finally {
      this.submitting = false;
    }
  }
  onClose() {
    this.keyboardAvoidance?.dispose();
    this.keyboardAvoidance = void 0;
    this.contentEl.empty();
  }
  bindKeyboardAvoidance() {
    if (this.keyboardBound) return;
    this.keyboardBound = true;
    this.keyboardAvoidance = bindKeyboardAvoidance({
      rootEl: this.contentEl,
      modalEl: this.modalEl,
      mode: "top"
    });
  }
};

// src/transactionDetailModal.ts
var import_obsidian20 = require("obsidian");
var TransactionDetailModal = class extends InstantCloseModal {
  constructor(app, adapter, transaction, accounts, categories, allTransactions, onUpdated, navCtx) {
    super(app);
    this.adapter = adapter;
    this.accounts = accounts;
    this.categories = categories;
    this.allTransactions = allTransactions;
    this.onUpdated = onUpdated;
    this.navCtx = navCtx;
    this.state = transaction;
  }
  state;
  opened = false;
  closing = false;
  /** 此交易后各账户的历史余额快照（renderView 时一次性算出），账户行内联展示。 */
  snapshot = null;
  /** 本位币（默认 CNY），onOpen 时从账本读取，供外币折算展示 */
  baseCurrency = "CNY";
  async onOpen() {
    this.opened = true;
    this.modalEl.addClass("accounting-detail-sheet");
    if (!import_obsidian20.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    this.contentEl.addClass("accounting-modal");
    this.containerEl.addEventListener("click", this.onBackdropClick);
    try {
      this.baseCurrency = await this.adapter.readBaseCurrency();
    } catch {
    }
    this.renderView();
  }
  onBackdropClick = (e) => {
    if (!e.target?.closest(".modal")) {
      this.close();
    }
  };
  /** 滑下后再走 Obsidian 原生关闭（与开启的滑上对称，div transform 在 WKWebView 可靠）。
   *  走 super.close() 而非手搓 onClose()+detach：补 pop Modal.open 时 push 的全局 keymap scope +
   *  恢复焦点，避免关闭后 Obsidian 笔记无法正常编辑。 */
  close() {
    if (this.closing) return;
    this.closing = true;
    if (!this.opened) {
      super.close();
      return;
    }
    this.containerEl.removeEventListener("click", this.onBackdropClick);
    this.modalEl.addClass("accounting-detail-closing");
    setTimeout(() => {
      try {
        super.close();
      } catch (e) {
        console.error(e);
      }
    }, 200);
  }
  renderView() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createDiv({ cls: "accounting-detail-grabber" });
    const titleRow = contentEl.createDiv({ cls: "accounting-detail-title-row" });
    titleRow.createEl("h2", { text: t("txDetail.title") });
    this.renderDetailView();
  }
  /** 编辑/复制后就地刷新背后的列表实例（筛选拟保留）。 */
  afterDetailChange() {
    this.onUpdated();
  }
  /** 编辑/复制：详情抽屉不关，EntryModal 以聚焦模式叠在详情之上（右下角「‹ 返回」回详情、✕ 隐藏）；
   *  保存→就地刷新本详情（新交易）+ 刷新背后列表；取消（点返回）→详情原样保留。 */
  openEntry(isCopy) {
    const entry = new EntryModal(
      this.app,
      this.adapter,
      this.accounts,
      this.categories,
      async (newTxId2) => {
        this.afterDetailChange();
        if (newTxId2) await this.refreshFromLog(newTxId2);
      },
      this.state,
      isCopy,
      this.navCtx
    );
    entry.drillDown = true;
    entry.open();
  }
  /** 以最新日志就地刷新本详情：编辑后显示更新内容、复制后显示新交易；
   *  allTransactions 用最新折叠结果，账户行内联余额快照随最新日志重算。 */
  async refreshFromLog(txId) {
    let folded;
    try {
      folded = foldEvents(await this.adapter.loadLog());
    } catch (err) {
      console.error("\u5237\u65B0\u8BE6\u60C5\u52A0\u8F7D\u65E5\u5FD7\u5931\u8D25:", err);
      return;
    }
    const tx = folded.find((t2) => t2.id === txId);
    if (!tx) return;
    this.state = tx;
    this.allTransactions = folded;
    this.renderView();
  }
  renderDetailView() {
    const { contentEl } = this;
    const tx = this.state;
    this.snapshot = computeBalancesUpTo(this.allTransactions, this.accounts, tx.id);
    const detailEl = contentEl.createDiv({ cls: "accounting-detail-content" });
    this.addRow(detailEl, t("txDetail.type"), this.typeLabel(tx.type));
    this.addRow(detailEl, t("entry.field.ts"), this.formatTime(tx.ts));
    this.addRow(detailEl, t("entry.field.amount"), formatMoney(tx.amount, tx.currency));
    if (tx.rate != null && tx.currency !== this.baseCurrency) {
      this.addRow(detailEl, t("txDetail.rate"), `1 ${tx.currency} = ${tx.rate} ${this.baseCurrency}`);
      this.addRow(detailEl, t("txDetail.converted", { base: this.baseCurrency }), formatMoney(txBaseAmount(tx, this.baseCurrency), this.baseCurrency));
    }
    if (tx.type === "transfer" && tx.toAmount != null) {
      const fromCur = this.accounts.find((a) => a.id === tx.fromAccount)?.currency ?? this.baseCurrency;
      const toCur = this.accounts.find((a) => a.id === tx.toAccount)?.currency ?? this.baseCurrency;
      this.addRow(detailEl, t("txDetail.toAmount"), formatMoney(tx.toAmount, toCur));
      if (fromCur !== toCur && tx.amount > 0) {
        this.addRow(detailEl, t("txDetail.impliedRate"), `1 ${fromCur} = ${round2(tx.toAmount / tx.amount)} ${toCur}`);
      }
    }
    if (tx.type === "expense" || tx.type === "income") {
      this.addRow(detailEl, t("entry.field.account"), this.accountNameWithBalance(tx.account));
      this.addRow(detailEl, t("entry.field.category"), tx.category || "");
    } else if (tx.type === "transfer") {
      this.addRow(detailEl, t("entry.field.fromAccount"), this.accountNameWithBalance(tx.fromAccount));
      this.addRow(detailEl, t("entry.field.toAccount"), this.accountNameWithBalance(tx.toAccount));
    } else if (tx.type === "loan") {
      this.addRow(detailEl, t("entry.field.direction"), this.directionLabel(tx.direction));
      this.addRow(detailEl, t("entry.field.selfAccount"), this.accountNameWithBalance(tx.account));
      this.addRow(detailEl, t("txDetail.counterparty"), this.accountNameWithBalance(tx.person));
    }
    if (tx.note) {
      this.addRow(detailEl, t("entry.field.note"), tx.note);
    }
    const btnRow = contentEl.createDiv({ cls: "accounting-detail-buttons" });
    if (planConvertAdjustToOpeningBalance(this.accounts, this.allTransactions, tx.id, t("seed.category.adjust"))) {
      const convertRow = contentEl.createDiv({ cls: "accounting-detail-convert-row" });
      convertRow.createEl("button", { text: t("txDetail.convertOpening"), cls: "accounting-btn-secondary" }).onclick = () => {
        void this.convertToOpeningBalance();
      };
    }
    btnRow.createEl("button", { text: t("common.edit"), cls: "accounting-btn-secondary" }).onclick = () => {
      if (this.isSettlementLoan()) {
        alert(t("txDetail.settlementEditBlock"));
        return;
      }
      this.openEntry(false);
    };
    btnRow.createEl("button", { text: t("common.copy"), cls: "accounting-btn-secondary" }).onclick = () => {
      if (this.isSettlementLoan()) {
        alert(t("txDetail.settlementCopyBlock"));
        return;
      }
      this.openEntry(true);
    };
    btnRow.createEl("button", {
      text: t("common.delete"),
      // 弱化：与同排 secondary 键同视觉（2026-12-22 用户裁定「删除钮不比旁边显眼」），confirm 把关
      cls: "accounting-btn-secondary"
    }).onclick = async () => {
      await this.deleteTransaction();
    };
    btnRow.createEl("button", { text: t("common.close"), cls: "accounting-btn-secondary accounting-detail-sheet-close" }).onclick = () => this.close();
  }
  addRow(parent, label, value, desc) {
    const row = parent.createDiv({ cls: "accounting-detail-row" });
    const labelEl = row.createDiv({ cls: "accounting-detail-label" });
    labelEl.textContent = label;
    const valueEl = row.createDiv({ cls: "accounting-detail-value" });
    valueEl.textContent = value;
    if (desc) {
      const descEl = row.createDiv({ cls: "accounting-detail-desc" });
      descEl.textContent = desc;
    }
  }
  async deleteTransaction() {
    if (!confirm(t("txDetail.deleteConfirm"))) {
      return;
    }
    const now = nowISO();
    const idsToDelete = [this.state.id];
    if (this.state.linkId) {
      try {
        const folded = foldEvents(await this.adapter.loadLog());
        const partner = folded.find((tx) => tx.linkId === this.state.linkId && tx.id !== this.state.id);
        if (partner) idsToDelete.push(partner.id);
      } catch (err) {
        console.error("\u52A0\u8F7D\u65E5\u5FD7\u67E5\u627E\u7ED3\u6E05\u914D\u5BF9\u5931\u8D25:", err);
      }
    }
    const events = idsToDelete.map((id) => ({
      op: "delete",
      targetId: id,
      updatedAt: now,
      source: "manual"
    }));
    try {
      await this.adapter.appendEvents(events);
      this.close();
      this.afterDetailChange();
    } catch (err) {
      console.error("\u5220\u9664\u6D41\u6C34\u5931\u8D25:", err);
      this.showError(t("txDetail.deleteFailed"));
    }
  }
  /** 余额调整 → 期初余额：重读最新日志/元数据校验条件 → confirm 说明影响 → 备份 →
   *  写 openingBalance（updatedAt 刷新）+ 追加 delete 事件（追加式日志，不改历史行）。
   *  写序：先写 meta 再追加 delete；delete 失败时尽力回滚 meta，避免半完成态。 */
  async convertToOpeningBalance() {
    const adjustName = t("seed.category.adjust");
    try {
      const [events, meta] = await Promise.all([this.adapter.loadLog(), this.adapter.readMeta()]);
      const folded = foldEvents(events);
      const plan = planConvertAdjustToOpeningBalance(meta.accounts, folded, this.state.id, adjustName);
      const account = plan ? meta.accounts.find((a) => a.id === plan.accountId) : void 0;
      if (!plan || !account) {
        new import_obsidian20.Notice(t("txDetail.convertOpeningFailed"));
        return;
      }
      const msg = t("txDetail.convertOpeningConfirm", {
        account: formatAccountDisplayName(account, this.baseCurrency),
        balance: formatMoney(plan.openingBalance, account.currency)
      });
      if (!confirm(msg)) return;
      const now = nowISO();
      const updatedAccounts = meta.accounts.map((a) => a.id === plan.accountId ? { ...a, openingBalance: plan.openingBalance, updatedAt: now } : a);
      await this.adapter.backup("pre-convert-opening");
      await this.adapter.writeMeta({ accounts: updatedAccounts, categories: meta.categories });
      try {
        await this.adapter.appendEvents([{ op: "delete", targetId: this.state.id, updatedAt: now, source: "manual" }]);
      } catch (e) {
        try {
          await this.adapter.writeMeta({ accounts: meta.accounts, categories: meta.categories });
        } catch {
        }
        throw e;
      }
      new import_obsidian20.Notice(t("txDetail.convertOpeningDone"), 2e3);
      this.close();
      this.afterDetailChange();
    } catch (err) {
      console.error("\u8F6C\u4E3A\u671F\u521D\u4F59\u989D\u5931\u8D25:", err);
      this.showError(t("txDetail.convertOpeningFailed"));
    }
  }
  directionLabel(d) {
    switch (d) {
      case "lend":
        return t("entry.direction.lend");
      case "borrow":
        return t("entry.direction.borrow");
      case "collect":
        return t("entry.direction.collect");
      case "repay":
        return t("entry.direction.repay");
      default:
        return "\u2014";
    }
  }
  /** 结清类借贷（collect/repay）：移动端不支持编辑，避免破坏桌面端创建的结清对。 */
  isSettlementLoan() {
    return this.state.type === "loan" && (this.state.direction === "collect" || this.state.direction === "repay");
  }
  typeLabel(type) {
    const labels = {
      expense: t("tx.type.expense"),
      income: t("tx.type.income"),
      transfer: t("tx.type.transfer"),
      loan: t("tx.type.loan")
    };
    return labels[type] || type;
  }
  accountName(id) {
    if (!id) return "";
    const acc = this.accounts.find((a) => a.id === id);
    return acc ? formatAccountDisplayName(acc, this.baseCurrency) : id;
  }
  accountCurrency(id) {
    if (!id) return "CNY";
    return this.accounts.find((a) => a.id === id)?.currency ?? "CNY";
  }
  /** 账户名 + 内联「此交易后」余额：「招行储蓄（余额 ¥1,234.50）」。
   *  snapshot=null（target 不在日志，脏数据/已删）或账户 id 缺失 → 退化为仅名称，不报错。 */
  accountNameWithBalance(id) {
    const name = this.accountName(id);
    if (!name || !id || !this.snapshot) return name;
    const bal = this.snapshot.get(id);
    if (bal === void 0) return name;
    return `${name}${t("txDetail.balanceSuffix", { balance: formatMoney(bal, this.accountCurrency(id)) })}`;
  }
  formatTime(iso) {
    const d = new Date(iso);
    const pad = (x) => String(x).padStart(2, "0");
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  showError(msg) {
    const { contentEl } = this;
    const errorEl = contentEl.createDiv({ cls: "accounting-error" });
    errorEl.textContent = msg;
    setTimeout(() => errorEl.remove(), 3e3);
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/transactionListModal.ts
var SORT_OPTIONS = [
  { value: "time-desc", i18nKey: "txList.sort.timeDesc" },
  { value: "time-asc", i18nKey: "txList.sort.timeAsc" },
  { value: "amount-desc", i18nKey: "txList.sort.amountDesc" },
  { value: "amount-asc", i18nKey: "txList.sort.amountAsc" }
];
var PAGE_SIZE = 50;
function nextConflictNotice(prevSig, conflicts) {
  if (conflicts.length === 0) return { sig: "", notify: false };
  const sig = conflicts.map((c) => c.id).slice().sort().join(",");
  return { sig, notify: sig !== prevSig };
}
var TransactionListModal = class extends InstantCloseModal {
  constructor(app, adapter, presetAccountId, navCtx, slide, presetRecurringRuleId, drillDown, categoryDrill, onDataChanged, onSwitchLedger, onOpened) {
    super(app);
    this.adapter = adapter;
    this.navCtx = navCtx;
    this.slide = slide;
    this.drillDown = drillDown;
    this.categoryDrill = categoryDrill;
    this.onDataChanged = onDataChanged;
    this.onSwitchLedger = onSwitchLedger;
    this.onOpened = onOpened;
    const hasCategoryPreset = !!categoryDrill;
    const hasPreset = !!presetAccountId || !!presetRecurringRuleId || hasCategoryPreset;
    this.filter = {
      // preset 跳转（账户、周期账规则、报表分类）：使用传入范围或默认全部历史；否则默认近12月
      // 结束日 = 当天，配合「整天包含」语义把今天完整包进来
      start: categoryDrill?.start ?? (hasPreset ? "1970-01-01" : monthsAgoDateInput(12)),
      end: categoryDrill?.end ?? todayDateInput(),
      types: categoryDrill && categoryDrill.flow !== "all" ? [categoryDrill.flow] : [],
      keyword: "",
      accounts: presetAccountId ? [presetAccountId] : [],
      recurringRuleId: presetRecurringRuleId ?? "",
      category: categoryDrill?.uncategorized ? "" : categoryDrill?.category ?? "",
      uncategorized: categoryDrill?.uncategorized ?? false,
      quickActive: hasCategoryPreset ? null : hasPreset ? "all" : "year",
      // 报表下钻（分类条/趋势卡）默认金额高→低：分析视角先看大头；账户/周期账等其余入口保持时间序
      sort: categoryDrill ? "amount-desc" : "time-desc"
    };
  }
  accounts = [];
  accountTypeSettings = defaultAccountTypeSettings();
  categories = [];
  transactions = [];
  filteredTransactions = [];
  filter;
  recurringRules = [];
  /** 本位币（onOpen 读 ledger.json，失败兜底 CNY）；月分组全账户口径折算与月末余额币种用。 */
  baseCurrency = "CNY";
  accountById = /* @__PURE__ */ new Map();
  opened = false;
  closing = false;
  renderedCount = 0;
  listEl = null;
  sentinelEl = null;
  loadMoreObserver = null;
  selectMode = false;
  /** 月份分组批量展开态：null=默认（仅最新月 open）/ true=全展开 / false=全折叠；手动单月 toggle 不改此字段。 */
  allMonthsExpanded = null;
  /** 每个月分组的 <details> → 该月流水；懒渲染用：折叠月只在用户展开时才建行 DOM，避免「全部」时一次建数万节点卡顿。 */
  monthTxsByDetails = /* @__PURE__ */ new WeakMap();
  selectedIds = /* @__PURE__ */ new Set();
  updatedAtById = /* @__PURE__ */ new Map();
  deleting = false;
  /** 打平冲突（同 id 同 updatedAt）：折叠结果取决于文件顺序，行内 ⚠️ 标记 + 一次性 Notice 提示 */
  tiedConflicts = [];
  conflictIds = /* @__PURE__ */ new Set();
  /** 上次 Notice 时的冲突签名，用于「同集合不重复打扰」 */
  prevConflictSig = "";
  /** 在挂载到 DOM 前就预设全屏类与禁用 Obsidian 默认 modal-pop 动画，避免「先上跳再滑入」。 */
  open() {
    presetModalChrome(this.modalEl, this.containerEl);
    super.open();
  }
  async onOpen() {
    this.opened = true;
    prepareModalContainer(this.containerEl);
    this.modalEl.addClass("accounting-fullscreen");
    if (this.drillDown) this.modalEl.addClass("accounting-drilldown");
    this.onOpened?.();
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("accounting-transaction-modal");
    const sc = slideClass(this.slide);
    if (sc) contentEl.addClass(sc);
    if (!this.drillDown && this.onSwitchLedger) {
      const ledgerAlias = await this.adapter.readActiveLedgerAlias();
      mountLedgerPill(this.modalEl, this.app, this.adapter, ledgerAlias, (name) => {
        this.onSwitchLedger?.(name, () => this.close());
      });
      contentEl.addClass("accounting-has-ledger-pill");
    }
    try {
      const events = await this.adapter.loadLog();
      this.applyEvents(events);
      const meta = await this.adapter.readMeta();
      this.accounts = meta.accounts;
      this.accountById = new Map(this.accounts.map((a) => [a.id, a]));
      this.categories = meta.categories;
      this.recurringRules = await this.adapter.readRecurringRules();
      try {
        this.baseCurrency = await this.adapter.readBaseCurrency();
      } catch {
        this.baseCurrency = "CNY";
      }
      const storedTypes = await this.adapter.readAccountTypeSettings();
      this.accountTypeSettings = storedTypes ? normalizeAccountTypeSettings(storedTypes) : defaultAccountTypeSettings();
      if (this.transactions.length === 0) {
        this.renderNav();
        contentEl.createEl("h2", { text: t("nav.list") });
        contentEl.createEl("div", {
          text: t("txList.empty"),
          cls: "accounting-empty"
        });
        return;
      }
      this.applyFilter();
      this.render();
    } catch (err) {
      console.error("\u52A0\u8F7D\u6D41\u6C34\u5931\u8D25:", err);
      console.error("\u9519\u8BEF\u5806\u6808:", err instanceof Error ? err.stack : "\u65E0\u5806\u6808");
      contentEl.empty();
      this.renderNav();
      contentEl.createEl("h2", { text: t("nav.list") });
      contentEl.createEl("div", {
        text: t("txList.loadFailed"),
        cls: "accounting-empty"
      });
      contentEl.createEl("div", {
        text: t("txList.errorDetail", { msg: formatError(err) }),
        cls: "accounting-error"
      });
    }
  }
  render() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("accounting-transaction-modal");
    this.renderNav();
    this.renderFilters(contentEl);
    this.renderSortBar(contentEl);
    if (this.selectMode) this.renderBatchBar(contentEl);
    this.renderList(contentEl);
  }
  /** 顶层流水：底部导航条；drill-down（账户下钻/周期账查看）：聚焦模式，右下角「‹ 返回」回父页（无导航条、隐藏右上角✕）。 */
  renderNav() {
    renderNavOrBack(this.modalEl, "list", this.navCtx, () => this.close(), !!this.drillDown);
  }
  renderFilters(container) {
    const filterBox = container.createDiv({ cls: "accounting-filter-box" });
    const timeRow = filterBox.createDiv({ cls: "accounting-filter-row" });
    timeRow.createSpan({ text: t("txList.rangeTime"), cls: "accounting-filter-label" });
    const timeControls = timeRow.createDiv({ cls: "accounting-filter-controls" });
    const quickOptions = [
      { key: "year", label: t("txList.lastMonths", { n: 12 }), start: monthsAgoDateInput(12) },
      { key: "all", label: t("txList.allTime"), start: "1970-01-01" }
    ];
    for (const opt of quickOptions) {
      const active = this.filter.quickActive === opt.key;
      const btn = timeControls.createEl("button", {
        text: opt.label,
        cls: `accounting-filter-quick-btn${active ? " accounting-filter-btn-active" : ""}`
      });
      btn.onclick = () => {
        this.filter.start = opt.start;
        this.filter.end = todayDateInput();
        this.filter.quickActive = opt.key;
        this.applyFilter();
        this.render();
      };
    }
    const dateRangeWrap = timeControls.createDiv({ cls: "accounting-date-range-wrap" });
    const startInput = createDateField({
      kind: "date",
      value: this.filter.start,
      onChange: (iso) => {
        this.filter.start = iso;
        this.filter.quickActive = null;
        this.applyFilter();
        this.render();
      }
    });
    dateRangeWrap.appendChild(startInput);
    dateRangeWrap.createSpan({ text: "\u2013" });
    const endInput = createDateField({
      kind: "date",
      value: this.filter.end,
      onChange: (iso) => {
        this.filter.end = iso;
        this.filter.quickActive = null;
        this.applyFilter();
        this.render();
      }
    });
    dateRangeWrap.appendChild(endInput);
    const typeRow = filterBox.createDiv({ cls: "accounting-filter-row" });
    typeRow.createSpan({ text: t("txList.rangeType"), cls: "accounting-filter-label" });
    const typeWrap = typeRow.createDiv({ cls: "accounting-filter-controls" });
    const types = [
      { key: "expense", label: t("tx.type.expense") },
      { key: "income", label: t("tx.type.income") },
      { key: "transfer", label: t("tx.type.transfer") },
      { key: "loan", label: t("tx.type.loan") }
    ];
    const allBtn = typeWrap.createEl("button", {
      text: t("common.all"),
      cls: `accounting-filter-type-btn${this.filter.types.length === 0 ? " accounting-filter-btn-active" : ""}`
    });
    allBtn.onclick = () => {
      this.filter.types = [];
      this.applyFilter();
      this.render();
    };
    for (const tp of types) {
      const active = this.filter.types.includes(tp.key);
      const btn = typeWrap.createEl("button", {
        text: tp.label,
        cls: `accounting-filter-type-btn${active ? " accounting-filter-btn-active" : ""}`
      });
      btn.onclick = () => {
        if (active) {
          this.filter.types = this.filter.types.filter((x) => x !== tp.key);
        } else {
          this.filter.types.push(tp.key);
        }
        this.applyFilter();
        this.render();
      };
    }
    const comboRow = filterBox.createDiv({ cls: "accounting-filter-row" });
    comboRow.createSpan({ text: t("txList.rangeAccountNote"), cls: "accounting-filter-label" });
    const comboControls = comboRow.createDiv({ cls: "accounting-filter-controls" });
    const accountBtn = comboControls.createEl("button", {
      text: accountFilterLabel(this.filter.accounts, this.accounts, this.baseCurrency),
      cls: "accounting-filter-account-btn",
      attr: { "aria-label": t("txList.accountFilterTitle") }
    });
    accountBtn.onclick = () => {
      new AccountMultiPickerModal(this.app, {
        accounts: this.accounts,
        accountTypeSettings: this.accountTypeSettings,
        baseCurrency: this.baseCurrency,
        selected: this.filter.accounts,
        onConfirm: (ids) => {
          this.filter.accounts = ids;
          this.applyFilter();
          this.render();
        }
      }).open();
    };
    const searchWrap = comboControls.createDiv({ cls: "accounting-search-wrap" });
    const keywordInput = searchWrap.createEl("input", {
      type: "text",
      value: this.filter.keyword,
      placeholder: t("txList.searchPlaceholder"),
      cls: "accounting-search-input"
    });
    const commitSearch = () => {
      this.filter.keyword = keywordInput.value;
      this.applyFilter();
      this.render();
    };
    keywordInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") commitSearch();
    });
    keywordInput.addEventListener("blur", commitSearch);
    const keywordClear = searchWrap.createEl("button", {
      text: "\xD7",
      cls: `accounting-search-clear${this.filter.keyword ? "" : " accounting-search-clear-hidden"}`
    });
    keywordClear.setAttribute("aria-label", t("txList.ariaClearKeyword"));
    keywordClear.onclick = () => {
      keywordInput.value = "";
      this.filter.keyword = "";
      this.applyFilter();
      this.render();
    };
    if (this.hasActiveFilter()) {
      const clearAllBtn = comboControls.createEl("button", {
        text: t("common.clear"),
        cls: "accounting-filter-clear-all"
      });
      clearAllBtn.setAttribute("aria-label", t("txList.ariaClearAllFilters"));
      clearAllBtn.onclick = () => {
        this.resetFilter();
        this.applyFilter();
        this.render();
      };
    }
    if (this.filter.recurringRuleId) {
      const ruleName = this.recurringRules.find((r) => r.id === this.filter.recurringRuleId)?.name ?? t("txList.recurringDefault");
      filterBox.createDiv({
        text: `${t("txList.recurringPrefix")}${ruleName}${t("txList.countSuffix", { n: this.filteredTransactions.length })}`,
        cls: "accounting-recurring-stats"
      });
    }
    if (this.filter.category || this.filter.uncategorized) {
      const catName = this.filter.uncategorized ? t("txList.uncategorized") : this.filter.category;
      filterBox.createDiv({
        text: `${t("txList.categoryDrillPrefix")}${catName}${t("txList.countSuffix", { n: this.filteredTransactions.length })}`,
        cls: "accounting-recurring-stats"
      });
    }
  }
  /** 排序栏：独立于筛选卡片（排序是 ordering 而非筛选维度），置于卡片下方、「排序」+档位钮同一行；
   *  档位钮盒模型与右侧图标钮/新建账户按钮统一（--ac-control-h-compact 高，样式见 styles.css）。 */
  renderSortBar(container) {
    const bar = container.createDiv({ cls: "accounting-sort-bar" });
    bar.createSpan({ text: t("txList.sortLabel"), cls: "accounting-sort-label" });
    const curKey = SORT_OPTIONS.find((o) => o.value === this.filter.sort)?.i18nKey;
    const cur = curKey ? t(curKey) : "";
    const btn = bar.createSpan({ cls: "accounting-sort-btn", attr: { role: "button", tabindex: "0" } });
    btn.createSpan({ text: cur });
    btn.createSpan({ text: "\u25BE", cls: "accounting-sort-caret" });
    const open = () => this.openSortMenu(btn);
    btn.onclick = open;
    btn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
    const createSelectBtn = (pushRight) => {
      const selectBtn = bar.createEl("button", { cls: "accounting-batch-toggle accounting-batch-toggle--icon" });
      if (pushRight) selectBtn.addClass("accounting-sort-right");
      const syncSelectBtn = () => {
        (0, import_obsidian21.setIcon)(selectBtn, this.selectMode ? "check" : "list-checks");
        const label = this.selectMode ? t("common.done") : t("txList.select");
        selectBtn.title = label;
        selectBtn.setAttribute("aria-label", label);
      };
      syncSelectBtn();
      selectBtn.onclick = () => {
        this.selectMode = !this.selectMode;
        if (!this.selectMode) this.selectedIds.clear();
        this.render();
      };
    };
    const isTimeSort = this.filter.sort === "time-desc" || this.filter.sort === "time-asc";
    if (!isTimeSort) {
      createSelectBtn(true);
      return;
    }
    if (this.filteredTransactions.length === 0) {
      createSelectBtn(true);
      return;
    }
    const setExpandIcon = (btn2, expanded) => {
      (0, import_obsidian21.setIcon)(btn2, expanded ? "chevrons-down-up" : "chevrons-up-down");
      const label = expanded ? t("txList.collapseAll") : t("txList.expandAll");
      btn2.title = label;
      btn2.setAttribute("aria-label", label);
    };
    const expandBtn = bar.createEl("button", { cls: "accounting-collapse-toggle accounting-collapse-toggle--icon" });
    expandBtn.addClass("accounting-sort-right");
    setExpandIcon(expandBtn, this.allMonthsExpanded === true);
    expandBtn.onclick = () => {
      const groups = this.contentEl.querySelectorAll("details.accounting-month-group");
      if (groups.length === 0) return;
      const wantExpand = this.allMonthsExpanded !== true;
      this.allMonthsExpanded = wantExpand;
      groups.forEach((d) => {
        const det = d;
        det.open = wantExpand;
        if (wantExpand) this.ensureMonthRows(det);
      });
      setExpandIcon(expandBtn, wantExpand);
    };
    createSelectBtn(false);
  }
  /** 多选操作栏：全选（覆盖全部 filtered）· 取消 · 已选 N 条 · 批量修改/删除；操作组 margin-left:auto 固定靠右。 */
  renderBatchBar(container) {
    const bar = container.createDiv({ cls: "accounting-batch-bar" });
    const selected = this.selectedTxs();
    const typeSet = new Set(selected.map((tx) => tx.type));
    const canBatch = selected.length > 0 && typeSet.size === 1;
    const allBtn = bar.createEl("button", { text: t("txList.selectAll"), cls: "accounting-batch-sec" });
    allBtn.onclick = () => {
      this.selectedIds = new Set(this.filteredTransactions.map((tx) => tx.id));
      this.render();
    };
    const clearBtn = bar.createEl("button", { text: t("common.cancel"), cls: "accounting-batch-sec" });
    clearBtn.onclick = () => {
      this.selectedIds.clear();
      this.render();
    };
    bar.createSpan({ text: t("txList.selectedN", { n: selected.length }), cls: "accounting-batch-count" });
    const batchBtn = bar.createEl("button", {
      text: t("txList.batchModify"),
      cls: `accounting-batch-go${canBatch ? "" : " accounting-batch-go-disabled"}`
    });
    if (!canBatch) {
      batchBtn.setAttribute("disabled", "true");
      batchBtn.setAttribute("title", typeSet.size > 1 ? t("txList.batchModifyOnlySameType") : t("txList.selectFirst"));
    } else {
      batchBtn.onclick = () => this.openBatchModify();
    }
    const delDisabled = selected.length === 0;
    const delBtn = bar.createEl("button", {
      text: t("txList.batchDelete"),
      cls: "accounting-batch-go accounting-batch-go-danger"
    });
    if (delDisabled) {
      delBtn.setAttribute("disabled", "true");
      delBtn.setAttribute("title", t("txList.selectFirst"));
    } else {
      delBtn.onclick = () => this.openBatchDelete();
    }
  }
  /** 选中集合对应的 Transaction[]（按 filteredTransactions 顺序，保证稳定）。 */
  selectedTxs() {
    if (this.selectedIds.size === 0) return [];
    return this.filteredTransactions.filter((tx) => this.selectedIds.has(tx.id));
  }
  openBatchModify() {
    const selected = this.selectedTxs();
    if (selected.length === 0) return;
    new BatchModifyModal(
      this.app,
      this.adapter,
      selected,
      this.updatedAtById,
      this.accounts,
      this.categories,
      this.accountTypeSettings,
      () => this.onBatchDone()
    ).open();
  }
  /** 批量修改完成回调：刷新列表、清选择、退出多选。 */
  async onBatchDone() {
    this.selectedIds.clear();
    this.selectMode = false;
    await this.reloadAndRender();
  }
  /** 批量删除选中流水：展开结清对端、二次确认、写前备份 + 全有或全无并发检测 + 追加 delete 事件。 */
  async openBatchDelete() {
    if (this.deleting) return;
    const selected = this.selectedTxs();
    if (selected.length === 0) return;
    const { ids, partnerExtra } = planBatchDeleteTargets(selected, this.transactions);
    const msg = partnerExtra > 0 ? t("txList.batchDeleteConfirmPartner", { selected: selected.length, partner: partnerExtra, total: ids.length }) : t("txList.batchDeleteConfirm", { n: selected.length });
    if (!confirm(msg)) return;
    this.deleting = true;
    try {
      await this.adapter.backup("pre-batch-delete");
      const fresh = await this.adapter.loadLog();
      const latestUpdatedAt = latestUpdatedAtById(fresh);
      for (const id of ids) {
        if (hasUpdatedSince(latestUpdatedAt.get(id), this.updatedAtById.get(id) ?? "")) {
          new import_obsidian21.Notice(t("txList.concurrencyConflict"));
          await this.reloadAndRender();
          return;
        }
      }
      const now = nowISO();
      const events = ids.map((id) => ({ op: "delete", targetId: id, updatedAt: now, source: "manual" }));
      await this.adapter.appendEvents(events);
      new import_obsidian21.Notice(t("txList.deletedN", { n: events.length }));
      await this.onBatchDone();
    } catch (e) {
      const m = t("txList.batchDeleteFailed", { msg: formatError(e) });
      new import_obsidian21.Notice(m);
    } finally {
      this.deleting = false;
    }
  }
  /** 排序下拉菜单：浮于 document.body（fixed，不受 .modal-content transform 影响），锚定按钮下方；点选项应用并重渲，点遮罩关闭。 */
  openSortMenu(anchor) {
    this.closeSortMenu();
    const overlay = document.body.createEl("div", { cls: "accounting-sort-overlay" });
    overlay.onclick = () => this.closeSortMenu();
    const rect = anchor.getBoundingClientRect();
    const menu = overlay.createEl("div", { cls: "accounting-sort-menu" });
    menu.onclick = (e) => e.stopPropagation();
    const MENU_W = 150;
    const left = Math.min(rect.left, Math.max(8, window.innerWidth - 8 - MENU_W));
    menu.style.left = `${left}px`;
    menu.style.top = `${rect.bottom + 4}px`;
    for (const opt of SORT_OPTIONS) {
      const active = opt.value === this.filter.sort;
      const item = menu.createEl("div", {
        cls: `accounting-sort-item${active ? " accounting-sort-item-active" : ""}`,
        text: t(opt.i18nKey)
      });
      item.onclick = (e) => {
        e.stopPropagation();
        this.filter.sort = opt.value;
        this.closeSortMenu();
        this.applyFilter();
        this.render();
      };
    }
  }
  closeSortMenu() {
    document.body.querySelectorAll(".accounting-sort-overlay").forEach((el) => el.detach());
  }
  renderList(container) {
    this.teardownObserver();
    const listEl = container.createDiv({ cls: "accounting-transaction-list" });
    this.listEl = listEl;
    if (this.filteredTransactions.length === 0) {
      listEl.createEl("div", {
        text: this.filter.recurringRuleId ? t("txList.emptyRecurring") : t("txList.emptyFiltered"),
        cls: "accounting-empty"
      });
      return;
    }
    const isTimeSort = this.filter.sort === "time-desc" || this.filter.sort === "time-asc";
    if (isTimeSort) {
      listEl.classList.add("accounting-transaction-list--grouped");
      this.renderMonthGroups(listEl);
      return;
    }
    this.renderedCount = 0;
    this.appendChunk();
    if (this.renderedCount < this.filteredTransactions.length) {
      this.setupInfiniteScroll();
    }
  }
  /**
   * 时间序按月分组渲染：每月一个可折叠 `<details>`，标题=月份+笔数+收入/支出/净额（+单账户月末累计余额）。
   * 原生 `<details>` 单月 toggle 免 JS state；批量「展开/折叠」由 allMonthsExpanded 字段驱动（render 重建按其复位 open，默认仅最新月）。
   * 懒渲染：折叠的 `<details>` 子节点虽不可见但仍占 DOM，故初始只为 open 的月份建行；折叠月在用户展开时（toggle 事件 / 展开按钮）才补建，
   * 把「全部」默认场景的 DOM 量从 O(N) 降到 O(最新月)，避免一次同步建数万节点卡顿。
   */
  renderMonthGroups(listEl) {
    const accountId = this.singleAccountId();
    const singleAccount = !!accountId;
    const balanceByTxId = singleAccount ? computeRunningBalanceForAccount(this.transactions, this.accounts, accountId) : null;
    const groups = buildMonthGroups(this.filteredTransactions, {
      sort: this.filter.sort === "time-desc" ? "time-desc" : "time-asc",
      base: this.baseCurrency,
      singleAccount,
      accountId,
      balanceByTxId
    });
    const latestYm = groups.reduce((m, g) => g.ym > m ? g.ym : m, "");
    const fmtInt = (n) => {
      const sign = n < 0 ? "-" : "";
      return sign + Math.round(Math.abs(n)).toLocaleString("zh-CN", { maximumFractionDigits: 0 });
    };
    for (const g of groups) {
      const details = listEl.createEl("details", { cls: "accounting-month-group" });
      const shouldOpen = this.allMonthsExpanded === true ? true : this.allMonthsExpanded === false ? false : g.ym === latestYm;
      details.open = shouldOpen;
      this.monthTxsByDetails.set(details, g.txs);
      const head = details.createEl("summary", { cls: "accounting-collapsible-head accounting-month-head" });
      const label = head.createDiv({ cls: "accounting-month-label" });
      label.createSpan({ text: formatMonthDisplay(g.ym, getLocale()) });
      label.createSpan({ text: `(${g.txs.length})`, cls: "accounting-month-count" });
      const totals = head.createDiv({ cls: "accounting-month-totals" });
      const inLabel = singleAccount ? t("txList.monthIn") : t("txList.monthIncome");
      const outLabel = singleAccount ? t("txList.monthOut") : t("txList.monthExpense");
      totals.createSpan({ text: `${inLabel} ${fmtInt(g.income)}`, cls: "accounting-amount-positive" });
      totals.createSpan({ text: `${outLabel} ${fmtInt(g.expense)}`, cls: "accounting-amount-negative" });
      if (!singleAccount) {
        totals.createSpan({ text: `${t("txList.monthNet")} ${fmtInt(g.net)}`, cls: g.net < 0 ? "accounting-amount-negative" : "accounting-amount-positive" });
      }
      if (g.endBalance != null) {
        totals.createSpan({
          text: t("txList.balancePrefix", { amount: fmtInt(g.endBalance) }),
          cls: g.endBalance < 0 ? "accounting-amount-negative" : "accounting-month-balance",
          attr: { title: t("txList.monthBalanceTitle", { account: this.accountById.get(accountId)?.name ?? accountId }) }
        });
      }
      if (shouldOpen) {
        this.renderMonthRows(details);
      } else {
        details.addEventListener("toggle", () => {
          if (details.open) this.ensureMonthRows(details);
        });
      }
    }
  }
  /** 立即把某月所有流水行挂到其 <details>（首次渲染）。 */
  renderMonthRows(details) {
    const txs = this.monthTxsByDetails.get(details);
    if (!txs) return;
    for (const tx of txs) this.renderTransaction(details, tx);
    details.dataset.rendered = "1";
  }
  /** 幂等补建：仅在该月尚未渲染过时建行（折叠→展开的懒入口：toggle 事件 / 展开按钮）。 */
  ensureMonthRows(details) {
    if (details.dataset.rendered) return;
    this.renderMonthRows(details);
  }
  /** 追加下一批流水到列表尾部；首批与滚动触达预载区时复用。加载到顶即收尾观察者。 */
  appendChunk() {
    const listEl = this.listEl;
    if (!listEl) return;
    const total = this.filteredTransactions.length;
    const end = Math.min(this.renderedCount + PAGE_SIZE, total);
    for (let i = this.renderedCount; i < end; i++) {
      const tx = this.filteredTransactions[i];
      if (!tx) break;
      this.renderTransaction(listEl, tx);
    }
    this.renderedCount = end;
    if (this.renderedCount >= total) {
      this.teardownObserver();
    } else if (this.sentinelEl) {
      listEl.appendChild(this.sentinelEl);
    }
  }
  /** 列表尾部放哨兵，进入 root 下方 300px 预载区即追加下一批，直到全部加载完。 */
  setupInfiniteScroll() {
    const listEl = this.listEl;
    if (!listEl) return;
    const sentinel = listEl.createDiv({ cls: "accounting-load-more", text: t("txList.loadMore") });
    this.sentinelEl = sentinel;
    this.loadMoreObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) this.appendChunk();
        }
      },
      { root: listEl, rootMargin: "0px 0px 300px 0px" }
    );
    this.loadMoreObserver.observe(sentinel);
  }
  /** 断开滚动观察者并清空列表引用；filter 重渲、关闭弹窗时调用，避免泄漏与误触发。 */
  teardownObserver() {
    if (this.loadMoreObserver) {
      this.loadMoreObserver.disconnect();
      this.loadMoreObserver = null;
    }
    if (this.sentinelEl) {
      this.sentinelEl.remove();
      this.sentinelEl = null;
    }
    this.listEl = null;
  }
  renderTransaction(container, tx) {
    const selected = this.selectedIds.has(tx.id);
    const row = container.createDiv({ cls: `accounting-transaction-row${this.selectMode ? " accounting-tx-select-mode" : ""}${selected ? " accounting-tx-selected" : ""}` });
    row.onclick = () => {
      if (this.selectMode) {
        if (this.selectedIds.has(tx.id)) {
          this.selectedIds.delete(tx.id);
        } else {
          this.selectedIds.add(tx.id);
        }
        this.render();
        return;
      }
      new TransactionDetailModal(
        this.app,
        this.adapter,
        tx,
        this.accounts,
        this.categories,
        this.transactions,
        () => this.reloadAndRender(),
        this.navCtx
      ).open();
    };
    if (this.selectMode) {
      const check = row.createDiv({ cls: `accounting-tx-check${selected ? " accounting-tx-check-on" : ""}` });
      check.createSpan({ text: selected ? "\u2713" : "" });
    }
    const left = row.createDiv({ cls: "accounting-tx-left" });
    left.createEl("span", {
      text: this.typeLabel(tx.type),
      cls: `accounting-tx-type accounting-tx-${tx.type}`
    });
    if (this.conflictIds.has(tx.id)) {
      left.createEl("span", {
        text: "\u26A0\uFE0F",
        cls: "accounting-tx-conflict-mark",
        attr: { title: t("tiedConflict.badgeTip"), "aria-label": t("tiedConflict.badgeTip") }
      });
    }
    const middle = row.createDiv({ cls: "accounting-tx-middle" });
    const detail = middle.createDiv({ cls: "accounting-tx-detail" });
    if (tx.type === "expense" || tx.type === "income") {
      const acc = tx.account ? this.accountById.get(tx.account) : void 0;
      detail.appendText(acc ? acc.name : tx.account ?? "");
      detail.appendText(" \xB7 ");
      detail.createEl("span", { text: tx.category || "", cls: "accounting-tx-cat" });
    } else {
      detail.appendText(this.formatDetail(tx));
    }
    middle.createEl("div", {
      text: this.formatTime(tx.ts),
      cls: "accounting-tx-note"
    });
    const right = row.createDiv({ cls: "accounting-tx-right" });
    right.createEl("span", {
      text: formatMoney(tx.amount, tx.currency),
      cls: `accounting-tx-amount ${this.amountClass(tx)}`
    });
  }
  /** 恰好选中 1 个账户时的该 id；0 选（全部）或多选返回空串（多选无单账户对账语义）。 */
  singleAccountId() {
    return this.filter.accounts.length === 1 ? this.filter.accounts[0] ?? "" : "";
  }
  /** 是否有任意筛选项生效（决定是否显示统一「清除」按钮；对齐桌面 hasFilter）。 */
  hasActiveFilter() {
    const f = this.filter;
    return f.types.length > 0 || f.accounts.length > 0 || !!f.keyword || !!f.recurringRuleId || !!f.category || f.uncategorized || f.quickActive !== "year" || f.start !== monthsAgoDateInput(12) || f.end !== todayDateInput();
  }
  /** 重置所有筛选项到默认（近12月 + 全部类型/账户 + 无关键词 + 无周期账；对齐桌面 clearAll）。 */
  resetFilter() {
    this.filter = {
      start: monthsAgoDateInput(12),
      end: todayDateInput(),
      types: [],
      keyword: "",
      accounts: [],
      recurringRuleId: "",
      category: "",
      uncategorized: false,
      quickActive: "year",
      sort: this.filter.sort
      // 排序非筛选维度，清除时保留（对齐桌面 clearAll 不动 sort）
    };
  }
  applyFilter() {
    this.filteredTransactions = filterAndSortTransactions(this.transactions, {
      types: this.filter.types,
      // 多选账户走 core `accounts`（并集命中四个账户字段）；非空时忽略单选的 `account`（移动端恒传空串）
      account: "",
      accounts: this.filter.accounts.length > 0 ? this.filter.accounts : void 0,
      category: this.filter.category,
      uncategorized: this.filter.uncategorized ? true : void 0,
      recurringRuleId: this.filter.recurringRuleId,
      minAmount: null,
      maxAmount: null,
      from: this.filter.start,
      to: this.filter.end,
      query: this.filter.keyword,
      sort: this.filter.sort
    });
  }
  /** 应用 freshly-loaded 事件：折叠交易 + 更新 updatedAt 索引 + 检测打平冲突（行角标 + 一次性 Notice）。 */
  applyEvents(events) {
    this.updatedAtById = latestUpdatedAtById(events);
    this.transactions = foldEvents(events);
    this.tiedConflicts = detectTiedConflicts(events);
    this.conflictIds = new Set(this.tiedConflicts.map((c) => c.id));
    const { sig, notify } = nextConflictNotice(this.prevConflictSig, this.tiedConflicts);
    if (notify) {
      new import_obsidian21.Notice(t("tiedConflict.notice", { count: this.tiedConflicts.length }), 5e3);
    }
    this.prevConflictSig = sig;
  }
  async reloadAndRender() {
    try {
      const [events, meta] = await Promise.all([this.adapter.loadLog(), this.adapter.readMeta()]);
      this.applyEvents(events);
      this.accounts = meta.accounts;
      this.categories = meta.categories;
      this.accountById = new Map(this.accounts.map((a) => [a.id, a]));
      this.applyFilter();
      this.render();
      this.onDataChanged?.();
    } catch (err) {
      console.error("\u91CD\u65B0\u52A0\u8F7D\u6D41\u6C34\u5931\u8D25:", err);
    }
  }
  typeLabel(type) {
    const labels = {
      expense: t("tx.type.expense"),
      income: t("tx.type.income"),
      transfer: t("tx.type.transfer"),
      loan: t("tx.type.loan")
    };
    return labels[type];
  }
  formatTime(iso) {
    return formatLocalTimestamp(iso, getLocale());
  }
  formatDetail(tx) {
    const accountName = (id) => {
      if (!id) return "";
      const acc = this.accountById.get(id);
      return acc ? formatAccountDisplayName(acc, this.baseCurrency) : id;
    };
    switch (tx.type) {
      case "expense":
      case "income":
        return `${accountName(tx.account)} \xB7 ${tx.category || ""}`;
      case "transfer":
        return `${accountName(tx.fromAccount)} \u2192 ${accountName(tx.toAccount)}`;
      case "loan": {
        const dir = tx.direction === "lend" ? t("txList.loanDir.lend") : tx.direction === "borrow" ? t("txList.loanDir.borrow") : tx.direction === "collect" ? t("txList.loanDir.collect") : t("txList.loanDir.repay");
        return `${dir} \xB7 ${accountName(tx.person)}`;
      }
      default:
        return "";
    }
  }
  /** 金额颜色（与桌面端 amountTone 同语义）：支出红/收入绿/转账青（内部流转中性）；
   *  借贷 borrow/collect = 钱进己方（正向），lend/repay = 钱出己方（负向）。 */
  amountClass(tx) {
    if (tx.type === "expense") return "accounting-amount-negative";
    if (tx.type === "transfer") return "accounting-amount-transfer";
    if (tx.type === "income") return "accounting-amount-positive";
    return loanCashIn(tx.direction) ? "accounting-amount-positive" : "accounting-amount-negative";
  }
  /** 走 Obsidian 原生关闭：pop 全局 keymap scope（Modal.open 时 push 的 Escape/Tab 捕获）并恢复焦点，
   *  再由基类回调 onClose。默认关闭动画已被 inline animation/transition:none 中和，仍是即时摘除——
   *  若绕过 super.close() 只 detach 容器，scope 不弹、焦点不恢复，会导致关闭后 Obsidian 笔记无法正常编辑。 */
  close() {
    if (this.closing) return;
    this.closing = true;
    super.close();
  }
  onClose() {
    this.closeSortMenu();
    this.teardownObserver();
    this.contentEl.empty();
  }
};

// src/navActions.ts
function openList(app, adapter, navCtx, presetAccountId, slide, presetRecurringRuleId, drillDown, drill, onDataChanged, onSwitchLedger, onOpened) {
  new TransactionListModal(app, adapter, presetAccountId, navCtx, slide, presetRecurringRuleId, drillDown, drill, onDataChanged, onSwitchLedger, onOpened).open();
}
async function openEntry(app, adapter, afterSubmit, navCtx, slide, onSwitchLedger, onRecurringSaved, onOpened, presetAccountId) {
  const meta = await adapter.readMeta();
  new EntryModal(
    app,
    adapter,
    meta.accounts,
    meta.categories,
    (_newTxId, savedAccountId) => {
      afterSubmit?.();
      openList(app, adapter, navCtx, savedAccountId, void 0);
    },
    void 0,
    true,
    navCtx,
    slide,
    onSwitchLedger,
    void 0,
    onRecurringSaved,
    onOpened,
    presetAccountId
  ).open();
}
function openBalance(app, adapter, navCtx, slide, onSwitchLedger, onOpened) {
  new BalanceModal(app, adapter, navCtx, slide, onSwitchLedger, onOpened).open();
}
function openReport(app, adapter, navCtx, slide, onSwitchLedger, onOpened) {
  new ReportModal(app, adapter, navCtx, slide, onSwitchLedger, onOpened).open();
}
function openSettings(app, settingsTab, navCtx, slide, onSwitchLedger, onOpened) {
  const modal = new SettingsModal(app, settingsTab, navCtx, slide, onSwitchLedger, onOpened);
  modal.open();
  return modal;
}
async function openEntryRecurring(app, adapter, mode, onDone) {
  const meta = await adapter.readMeta();
  new EntryModal(
    app,
    adapter,
    meta.accounts,
    meta.categories,
    () => {
    },
    void 0,
    true,
    void 0,
    void 0,
    void 0,
    mode,
    onDone
  ).open();
}

// src/nativeSettingTab.ts
var import_obsidian22 = require("obsidian");
var AccountingNativeSettingTab = class extends import_obsidian22.PluginSettingTab {
  constructor(app, host) {
    super(app, host);
    this.host = host;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    new import_obsidian22.Setting(containerEl).setName(t("nativeSettings.version.label")).setDesc(`v${this.host.manifest.version}`);
    new import_obsidian22.Setting(containerEl).setName(t("nativeSettings.hideInApp.label")).setDesc(t("nativeSettings.hideInApp.desc")).addToggle((toggle) => {
      toggle.setValue(this.host.settings.hideInAppSettings).onChange(async (value) => {
        this.host.settings.hideInAppSettings = value;
        setInAppSettingsHidden(value);
        try {
          await this.host.saveSettings();
        } catch (e) {
          new import_obsidian22.Notice(t("entry.saveFailed", { msg: formatError(e) }));
        }
      });
    });
    new import_obsidian22.Setting(containerEl).setName(t("nativeSettings.openInApp.label")).setDesc(t("nativeSettings.openInApp.desc")).addButton((btn) => {
      btn.setButtonText(t("nativeSettings.openInApp.btn")).onClick(() => this.host.openSettings());
    });
  }
};

// src/onboardingModal.ts
var import_obsidian23 = require("obsidian");

// src/currencyPicker.ts
function createCurrencyPicker(parent, opts) {
  const wrap = parent.createDiv({ cls: "accounting-currency-picker" });
  const input = wrap.createEl("input", { cls: "accounting-ledger-input accounting-currency-picker-input" });
  input.type = "text";
  input.placeholder = opts.placeholder ?? t("settings.currency.searchPlaceholder");
  input.value = opts.value ? `${currencyDisplayName(opts.value, getLocale())} ${opts.value}` : "";
  input.setAttribute("autocomplete", "off");
  const dropdown = createDiv({ cls: "accounting-currency-picker-dropdown" });
  document.body.appendChild(dropdown);
  dropdown.style.display = "none";
  const excludeSet = new Set((opts.exclude ?? []).map((c) => c.toUpperCase()));
  const currentUpper = (opts.value ?? "").toUpperCase();
  let open = false;
  let flat = [];
  let hi = 0;
  function sections(text) {
    const term = text.trim();
    if (term) {
      const items = filterCurrencies(term, getLocale(), opts.used).filter((c) => !excludeSet.has(c.code));
      return [{ label: t("settings.currency.searchResults", { n: items.length }), items }];
    }
    return orderedCurrencyCatalog(getLocale(), opts.used).map((g) => ({ label: t(g.labelKey, { count: g.count }), items: g.items.filter((c) => !excludeSet.has(c.code)) })).filter((g) => g.items.length > 0);
  }
  function paint() {
    dropdown.querySelectorAll("[data-idx]").forEach((el) => {
      const he = el;
      he.classList.toggle("is-active", Number(he.dataset.idx) === hi);
    });
    const active = dropdown.querySelector(`[data-idx="${hi}"]`);
    active?.scrollIntoView({ block: "nearest" });
  }
  function render() {
    dropdown.empty();
    const gs = sections(input.value);
    flat = gs.flatMap((g) => g.items);
    if (flat.length === 0) {
      dropdown.createEl("div", { text: t("settings.currency.noMatch"), cls: "accounting-currency-picker-empty" });
      return;
    }
    for (const g of gs) {
      dropdown.createEl("div", { text: g.label, cls: "accounting-currency-picker-group" });
      for (const c of g.items) {
        const idx = flat.indexOf(c);
        const item = dropdown.createDiv({ cls: "accounting-currency-picker-item" });
        item.dataset.idx = String(idx);
        item.createEl("span", { text: c.name, cls: "accounting-currency-picker-cn" });
        item.createEl("span", { text: c.code, cls: "accounting-currency-picker-code" });
        if (c.code === currentUpper) item.createEl("span", { text: "\u2713", cls: "accounting-currency-picker-check" });
        item.addEventListener("mousedown", (e) => {
          e.preventDefault();
          pick(c.code);
        });
        item.addEventListener("mouseenter", () => {
          hi = idx;
          paint();
        });
      }
    }
    paint();
  }
  function position() {
    const r = input.getBoundingClientRect();
    dropdown.style.left = `${r.left}px`;
    dropdown.style.top = `${r.bottom + 4}px`;
    dropdown.style.width = `${r.width}px`;
  }
  const displayValue = () => opts.value ? `${currencyDisplayName(opts.value, getLocale())} ${opts.value}` : "";
  function openPanel() {
    if (open) return;
    open = true;
    hi = 0;
    input.value = "";
    render();
    position();
    dropdown.style.display = "block";
  }
  function close() {
    if (!open) return;
    open = false;
    dropdown.style.display = "none";
    input.value = displayValue();
  }
  function pick(code) {
    input.value = `${currencyDisplayName(code, getLocale())} ${code}`;
    close();
    input.blur();
    opts.onPick(code);
  }
  input.addEventListener("focus", openPanel);
  input.addEventListener("input", () => {
    if (!open) openPanel();
    else {
      render();
      position();
    }
    hi = 0;
    paint();
  });
  input.addEventListener("keydown", (e) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault();
        openPanel();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      hi = Math.min(hi + 1, flat.length - 1);
      paint();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      hi = Math.max(hi - 1, 0);
      paint();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const c = flat[hi];
      if (c) pick(c.code);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
      opts.onDismiss?.();
    }
  });
  const onFollow = () => {
    if (!input.isConnected) {
      destroy();
      return;
    }
    if (open) position();
  };
  const onDoc = (e) => {
    if (!input.isConnected) {
      destroy();
      return;
    }
    const node = e.target;
    if (!wrap.contains(node) && !dropdown.contains(node)) {
      close();
      opts.onDismiss?.();
    }
  };
  document.addEventListener("mousedown", onDoc);
  window.addEventListener("scroll", onFollow, true);
  window.addEventListener("resize", onFollow);
  function destroy() {
    document.removeEventListener("mousedown", onDoc);
    window.removeEventListener("scroll", onFollow, true);
    window.removeEventListener("resize", onFollow);
    dropdown.remove();
    wrap.remove();
  }
  return { input, destroy };
}

// src/createLedgerForm.ts
function renderCreateLedgerForm(container, existing, handlers, opts = {}) {
  container.empty();
  bindEnterToBlur(container);
  container.createEl("h2", { text: opts.title ?? t("ledger.create.title") });
  const nameInput = container.createEl("input", { type: "text", cls: "accounting-ledger-input" });
  nameInput.placeholder = t("ledger.create.namePlaceholder");
  nameInput.autofocus = true;
  const aliasInput = container.createEl("input", { type: "text", cls: "accounting-ledger-input" });
  aliasInput.placeholder = t("ledger.create.aliasPlaceholder");
  container.createEl("div", { text: t("settings.currency.baseLabel"), cls: "accounting-ledger-card-title" });
  const baseHolder = container.createDiv();
  const defaultBase = getLocale().toLowerCase().startsWith("zh") ? "CNY" : "USD";
  let baseCurrency = defaultBase;
  const basePicker = createCurrencyPicker(baseHolder, {
    value: defaultBase,
    onPick: (code) => {
      baseCurrency = code;
    }
  });
  const errorEl = container.createEl("div", { cls: "accounting-ledger-error" });
  const actions = container.createDiv("accounting-modal-actions");
  const cancelBtn = actions.createEl("button", { text: opts.cancelText ?? t("common.cancel"), cls: "accounting-btn-secondary" });
  cancelBtn.onclick = () => {
    basePicker.destroy();
    handlers.onCancel();
  };
  const submitBtn = actions.createEl("button", { text: opts.submitText ?? t("ledger.create.submitBtn"), cls: "accounting-btn-primary" });
  submitBtn.disabled = true;
  const update = () => {
    const err = validateLedgerName(nameInput.value, existing);
    errorEl.setText(err ? t(err) : "");
    submitBtn.disabled = err !== null || !nameInput.value.trim();
  };
  nameInput.oninput = update;
  submitBtn.onclick = async () => {
    const name = nameInput.value.trim();
    const alias = aliasInput.value.trim();
    const ok2 = await handlers.onSubmit(name, alias, baseCurrency);
    if (ok2) {
      basePicker.destroy();
    } else {
      update();
    }
  };
  update();
  setTimeout(() => nameInput.focus(), 0);
}

// src/onboardingModal.ts
function defaultBaseCurrency() {
  return getLocale().toLowerCase().startsWith("zh") ? "CNY" : "USD";
}
var OnboardingModal = class extends InstantCloseModal {
  constructor(app, adapter, onComplete, onLocaleChange) {
    super(app);
    this.adapter = adapter;
    this.onComplete = onComplete;
    this.onLocaleChange = onLocaleChange;
  }
  currentStep = "main";
  /** 用户在关闭前的选择；null 表示未做选择（直接关闭→跳过）。onClose 据此单点回调，避免重复触发。 */
  result = null;
  /** 步骤内容容器；render 方法只清空/填充此容器，保留顶部语言下拉。 */
  bodyEl;
  async onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    contentEl.addClass("accounting-modal");
    if (!import_obsidian23.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    this.renderLangSelect(contentEl);
    this.bodyEl = contentEl.createDiv("accounting-onboarding-body");
    await this.renderMainStep();
    const closeWrap = contentEl.createDiv("accounting-modal-close");
    closeWrap.createEl("button", { text: t("common.close"), cls: "accounting-btn-secondary" }).onclick = () => this.close();
  }
  /** 语言下拉：setLocale + onLocaleChange 持久化 + 用新 locale 重渲染当前步骤与下拉文案。 */
  renderLangSelect(el) {
    const wrap = el.createDiv("accounting-onboarding-lang");
    const select = wrap.createEl("select", { cls: "accounting-input" });
    const fillOptions = () => {
      select.empty();
      select.appendChild(new Option(t("settings.language.zh"), "zh"));
      select.appendChild(new Option(t("settings.language.en"), "en"));
      select.value = getLocale();
    };
    fillOptions();
    select.onchange = async () => {
      const next = select.value;
      setLocale(next);
      try {
        await this.onLocaleChange(next);
      } catch {
      }
      this.bodyEl.empty();
      if (this.currentStep === "create") {
        await this.renderCreateForm();
      } else {
        await this.renderMainStep();
      }
      fillOptions();
    };
  }
  /** 渲染主步骤：根据是否有现有账本显示不同界面 */
  async renderMainStep() {
    this.bodyEl.empty();
    this.currentStep = "main";
    const existing = await this.adapter.listLedgers();
    if (existing.length === 0) {
      this.renderEmptyState();
    } else {
      await this.renderLedgerSelection(existing);
    }
  }
  /** 创建示例账本并关闭：空状态与有账本列表共用，避免逻辑重复 */
  async createSampleAndClose() {
    try {
      const folder = await this.adapter.createSampleLedger(SAMPLE_LEDGER_NAME, t("seed.sampleAlias"), defaultBaseCurrency());
      this.result = { action: "selected", ledger: folder };
      this.close();
    } catch (e) {
      new import_obsidian23.Notice(t("onboarding.createSampleFailed", { msg: formatError(e) }));
    }
  }
  /** 无账本时：提供示例账本创建和手动创建两个选项 */
  renderEmptyState() {
    this.bodyEl.empty();
    this.currentStep = "main";
    const titleEl = this.bodyEl.createEl("h2", { text: t("onboarding.welcome") });
    titleEl.addClass("accounting-modal-title");
    this.bodyEl.createEl("p", {
      text: t("onboarding.emptyDesc"),
      cls: "accounting-onboarding-desc"
    });
    const sampleBtn = this.bodyEl.createEl("button", {
      text: t("onboarding.createSample"),
      cls: "accounting-btn accounting-btn-primary accounting-btn-block"
    });
    sampleBtn.onclick = () => this.createSampleAndClose();
    this.bodyEl.createEl("p", { text: t("onboarding.or"), cls: "accounting-onboarding-sep" });
    const createBtn = this.bodyEl.createEl("button", {
      text: t("onboarding.createNew"),
      cls: "accounting-btn accounting-btn-secondary accounting-btn-block"
    });
    createBtn.onclick = () => this.renderCreateForm();
  }
  /** 渲染现有账本选择列表 */
  async renderLedgerSelection(existing) {
    this.bodyEl.empty();
    this.currentStep = "main";
    const titleEl = this.bodyEl.createEl("h2", { text: t("onboarding.selectLedger") });
    titleEl.addClass("accounting-modal-title");
    const listEl = this.bodyEl.createDiv("accounting-onboarding-folder-list");
    for (const folder of existing.sort()) {
      const label = await this.adapter.readLedgerAlias(folder);
      const itemEl = listEl.createEl("button", {
        text: label,
        cls: "accounting-btn accounting-btn-secondary accounting-btn-block"
      });
      itemEl.onclick = () => {
        this.result = { action: "selected", ledger: folder };
        this.close();
      };
    }
    const createBtn = this.bodyEl.createEl("button", {
      text: "+ " + t("onboarding.createNew"),
      cls: "accounting-btn accounting-btn-primary accounting-btn-block"
    });
    createBtn.onclick = () => this.renderCreateForm();
    const sampleBtn = this.bodyEl.createEl("button", {
      text: t("onboarding.createSample"),
      cls: "accounting-btn accounting-btn-secondary accounting-btn-block"
    });
    sampleBtn.onclick = () => this.createSampleAndClose();
  }
  /** 渲染创建新账本表单：复用 renderCreateLedgerForm（与设置页一致：名称 + 别名 + 即时校验） */
  async renderCreateForm() {
    this.currentStep = "create";
    const existing = await this.adapter.listLedgers();
    renderCreateLedgerForm(
      this.bodyEl,
      existing,
      {
        onSubmit: async (name, alias, baseCurrency) => {
          try {
            const folder = await this.adapter.createLedger(name, alias || void 0, baseCurrency);
            new import_obsidian23.Notice(t("onboarding.createdNotif", { name: alias || ObsidianDataAdapter.formatLedgerName(folder) }));
            this.result = { action: "created", ledger: folder };
            this.close();
            return true;
          } catch (e) {
            new import_obsidian23.Notice(t("onboarding.createFailed", { msg: formatError(e) }));
            return false;
          }
        },
        onCancel: () => void this.renderMainStep()
      },
      { title: t("onboarding.createNew"), cancelText: t("onboarding.back"), submitText: t("onboarding.createSubmit") }
    );
  }
  onClose() {
    const { contentEl } = this;
    contentEl.empty();
    this.onComplete(this.result ?? { action: "skipped" });
  }
};

// src/settings.ts
var import_obsidian26 = require("obsidian");

// src/rateHistoryModal.ts
var import_obsidian24 = require("obsidian");
var SOURCE_KEYS = {
  manual: "settings.currency.srcManual",
  online: "settings.currency.srcOnline",
  rebase: "settings.currency.srcRebase"
};
function changeText(ch) {
  if (ch.old && ch.new) return `${ch.old.rate} \u2192 ${ch.new.rate}`;
  if (ch.new) return `\u2192 ${ch.new.rate}`;
  if (ch.old) return `${ch.old.rate} \u2192`;
  return "";
}
var RateHistoryModal = class extends InstantCloseModal {
  constructor(app, adapter) {
    super(app);
    this.adapter = adapter;
  }
  async onOpen() {
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian24.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    const { contentEl } = this;
    contentEl.empty();
    bindEnterToBlur(contentEl);
    contentEl.createEl("h2", { text: t("settings.currency.historyTitle") }).addClass("accounting-modal-title");
    const list = contentEl.createDiv({ cls: "accounting-rate-history-list" });
    let entries = [];
    try {
      entries = await this.adapter.readRateHistory();
    } catch {
    }
    if (entries.length === 0) {
      list.createDiv({ text: t("settings.currency.historyEmpty"), cls: "accounting-rate-history-empty" });
    } else {
      for (const e of entries) {
        const item = list.createDiv({ cls: "accounting-rate-history-item" });
        const head = item.createDiv({ cls: "accounting-rate-history-head" });
        head.createSpan({ text: new Date(e.ts).toLocaleString(), cls: "accounting-rate-history-time" });
        head.createSpan({ text: t(SOURCE_KEYS[e.source] ?? SOURCE_KEYS.manual), cls: "accounting-rate-history-src" });
        for (const ch of e.changes) {
          const row = item.createDiv({ cls: "accounting-rate-history-change" });
          row.createSpan({ text: ch.currency, cls: "accounting-rate-history-cur" });
          row.createSpan({ text: changeText(ch), cls: "accounting-rate-history-delta" });
        }
      }
    }
    const closeWrap = contentEl.createDiv({ cls: "accounting-modal-close" });
    const closeBtn = closeWrap.createEl("button", { text: t("common.close"), cls: "accounting-btn-secondary" });
    closeBtn.onclick = () => this.close();
  }
};

// src/iconPickerModal.ts
var import_obsidian25 = require("obsidian");
var CATEGORY_ICON_CHOICES = [
  // 餐饮
  "\u{1F35C}",
  "\u{1F35A}",
  "\u{1F374}",
  "\u{1F372}",
  "\u{1F355}",
  "\u{1F354}",
  "\u{1F370}",
  "\u2615",
  "\u{1F375}",
  "\u{1F37A}",
  // 购物
  "\u{1F6D2}",
  "\u{1F3F7}\uFE0F",
  "\u{1F455}",
  "\u{1F45F}",
  "\u{1F484}",
  "\u{1F9F8}",
  "\u{1F4F1}",
  "\u{1F4BB}",
  "\u{1F3AE}",
  "\u{1F3B2}",
  // 交通
  "\u{1F695}",
  "\u{1F68C}",
  "\u{1F687}",
  "\u2708\uFE0F",
  "\u{1F682}",
  "\u26FD",
  "\u{1F6B2}",
  "\u{1F6F5}",
  // 居住
  "\u{1F3E0}",
  "\u{1F3E1}",
  "\u{1F6CB}\uFE0F",
  "\u{1F527}",
  "\u{1F4A1}",
  "\u{1F6BF}",
  "\u{1F9F9}",
  "\u{1F3D8}\uFE0F",
  // 娱乐
  "\u{1F3AC}",
  "\u{1F3A4}",
  "\u26BD",
  "\u{1F3C0}",
  "\u{1F3A3}",
  "\u{1F3A2}",
  // 健康 / 教育
  "\u{1F3E5}",
  "\u{1F48A}",
  "\u{1F9B7}",
  "\u{1F489}",
  "\u{1F4AA}",
  "\u{1F9D8}",
  "\u{1F4DA}",
  "\u{1F393}",
  "\u270F\uFE0F",
  "\u{1F4DD}",
  "\u{1F4D6}",
  "\u{1F392}",
  // 金钱
  "\u{1F4B0}",
  "\u{1F4B5}",
  "\u{1F4B3}",
  "\u{1F4C8}",
  "\u{1F4C9}",
  "\u{1F3E6}",
  "\u{1FA99}",
  "\u{1F4B8}",
  "\u{1F9E7}",
  "\u2696\uFE0F",
  "\u{1F48E}",
  "\u{1F6E1}\uFE0F",
  // 人情 / 通用
  "\u{1F381}",
  "\u{1F382}",
  "\u{1F91D}",
  "\u{1F64F}",
  "\u{1F431}",
  "\u{1F436}",
  "\u{1F331}",
  "\u{1F4E6}",
  "\u2B50",
  "\u{1F525}",
  "\u{1F4BC}",
  "\u{1F3DB}\uFE0F"
];
var IconPickerModal = class extends InstantCloseModal {
  constructor(app, flow, categoryName, current, onSave) {
    super(app);
    this.flow = flow;
    this.categoryName = categoryName;
    this.current = current;
    this.onSave = onSave;
  }
  input;
  previewEl;
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian25.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    contentEl.addClass("accounting-icon-picker");
    bindEnterToBlur(contentEl);
    contentEl.createEl("h2", { text: t("settings.category.iconTitle", { name: this.categoryName }) });
    this.previewEl = contentEl.createDiv({ cls: "accounting-icon-preview" });
    this.renderPreview(this.current);
    this.input = contentEl.createEl("input", { type: "text", cls: "accounting-ledger-input", attr: { placeholder: t("settings.category.iconPlaceholder") } });
    this.input.value = this.current ?? "";
    this.input.addEventListener("input", () => this.renderPreview(normalizeCategoryIcon(this.input.value)));
    const grid = contentEl.createDiv({ cls: "accounting-icon-grid" });
    for (const emoji of CATEGORY_ICON_CHOICES) {
      const cell = grid.createEl("button", { text: emoji, cls: "accounting-icon-cell" });
      cell.setAttribute("aria-label", emoji);
      cell.onclick = () => {
        this.input.value = emoji;
        this.renderPreview(emoji);
      };
    }
    const actions = contentEl.createDiv("accounting-modal-actions");
    const clearBtn = actions.createEl("button", { text: t("common.clear"), cls: "accounting-btn-secondary" });
    clearBtn.onclick = () => void this.finish(void 0);
    const cancelBtn = actions.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancelBtn.onclick = () => this.close();
    const saveBtn = actions.createEl("button", { text: t("common.save"), cls: "accounting-btn-primary" });
    saveBtn.onclick = () => void this.finish(normalizeCategoryIcon(this.input.value));
    setTimeout(() => this.input.focus(), 0);
  }
  /** 预览：分类名 + 按草稿值解析后的实际显示图标（空值走查表/兜底） */
  renderPreview(draft) {
    this.previewEl.setText(`${categoryIconOf(this.categoryName, this.flow, draft)} ${this.categoryName}`);
  }
  /** 保存/清除：写 normalized（undefined=清除）→ 关窗 → 回调（先 close 再 await，与其他子弹窗一致） */
  async finish(icon) {
    this.close();
    await this.onSave(icon);
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/settings.ts
var FEEDBACK_EMAIL = "honeyledger@163.com";
function kindOfLabel(type) {
  if (type === "person") return t("accountKind.dynamic");
  return type === "credit" || type === "loan" ? t("accountKind.liability") : t("accountKind.asset");
}
var TABS = [
  { key: "ledger", labelKey: "settings.tab.general" },
  { key: "recurring", labelKey: "settings.tab.recurring" },
  { key: "category", labelKey: "settings.tab.category" },
  { key: "currency", labelKey: "settings.tab.currency" },
  { key: "about", labelKey: "settings.tab.about" }
];
var AccountingSettings = class {
  constructor(app, plugin, adapter) {
    this.app = app;
    this.plugin = plugin;
    this.injectedAdapter = adapter;
  }
  injectedAdapter;
  /** 当前激活的 tab；实例级，跨设置页开关/切账本保持（同一实例），App 重启回默认 'ledger'。 */
  activeTab = "ledger";
  /** renderInto 内 setActiveTab 闭包的句柄，供 switchTab（移动端轻扫）复用同一套切 tab 逻辑。 */
  applyActiveTab;
  /** panels 容器（renderInto 创建，切 tab 只切显隐不重建）：切 tab 后对它播方向性滑入动画
   *  （playViewEnter，与账户/报表页同款）。renderInto 重开时重新赋值，旧引用随 empty() 失效。 */
  panelsEl = null;
  /** 各 panel 的就地刷新闭包（renderInto 时按 panel 注册）。
   *  切账本时不再整页重开 Modal：调 refreshAllPanels() 让各 panel 用最新 dataSubdir（currentAdapter 实时读）
   *  就地重新加载，保留 DOM 骨架、避免列表空窗闪屏。 */
  refreshers = [];
  /** 优先用最新的 dataSubdir 重建 adapter（切换账本后立即生效），
   *  无 vault（测试环境）则回退到构造时注入的 adapter。 */
  currentAdapter() {
    const vault2 = this.app?.vault;
    if (vault2) {
      return new ObsidianDataAdapter(vault2, this.plugin.settings.dataSubdir);
    }
    return this.injectedAdapter;
  }
  /** 最新 dataSubdir 的 adapter（公开给 SettingsModal：顶部账本胶囊挂载/reattach 后重挂用）。
   *  每次调用都重建——就地切账本（reattach 不重建 Modal）后拿到的即新账本口径。 */
  adapterFor() {
    return this.currentAdapter();
  }
  /** 把设置页正文渲染进任意容器（全屏「设置」Modal 的 contentEl），幂等（先 empty）。
   *  4 个 panel 一次性渲染进 DOM，靠 `.accounting-settings-panel-active` 切显隐（切 tab 不重渲染、
   *  不丢各 panel 已加载数据）；当前 tab 存实例字段 activeTab，跨开关/切账本保持。
   *  tabsHost 指定 tab 栏挂载容器（SettingsModal 传 modalEl：tab 栏成为 .modal-content 之前的
   *  流内固定行，不随正文滚动，规避 iOS WKWebView sticky 漂移；缺省挂 containerEl 顶部）。
   *  onSwitchLedger 由调用方（SettingsModal）注入：切账本时先关旧弹窗再用新 dataSubdir 重开，
   *  与记账页 `LedgerSwitchModal→close→onSwitchLedger` 同一模式。省略时回退到仅改设置 + 提示重开。 */
  renderInto(containerEl, onSwitchLedger, tabsHost) {
    containerEl.empty();
    this.refreshers = [];
    const tabsEl = (tabsHost ?? containerEl).createDiv("accounting-settings-tabs");
    if (tabsHost) {
      tabsHost.insertBefore(tabsEl, containerEl);
    }
    const panelsEl = containerEl.createDiv("accounting-settings-panels");
    this.panelsEl = panelsEl;
    const setActiveTab = (tab) => {
      this.activeTab = tab;
      tabsEl.querySelectorAll(".accounting-settings-tab").forEach((btn) => {
        btn.classList.toggle("accounting-settings-tab-active", btn.getAttribute("data-tab") === tab);
      });
      panelsEl.querySelectorAll(".accounting-settings-panel").forEach((panel) => {
        panel.classList.toggle(
          "accounting-settings-panel-active",
          panel.getAttribute("data-tab") === tab
        );
      });
    };
    this.applyActiveTab = setActiveTab;
    for (const { key, labelKey } of TABS) {
      const tabBtn = tabsEl.createEl("button", { text: t(labelKey), cls: "accounting-settings-tab" });
      tabBtn.setAttribute("data-tab", key);
      tabBtn.onclick = () => {
        const to = TABS.findIndex((o) => o.key === key);
        const from = TABS.findIndex((o) => o.key === this.activeTab);
        const changed = to !== from;
        setActiveTab(key);
        if (changed && this.panelsEl) playViewEnter(this.panelsEl, clickDir(to, from));
      };
    }
    const generalPanel = this.createPanel(panelsEl, "ledger");
    this.renderGeneralSettings(generalPanel);
    this.renderLedgerPanel(generalPanel, onSwitchLedger);
    this.renderBackupPanel(generalPanel);
    this.renderRecurringListView(this.createPanel(panelsEl, "recurring"));
    const categoryPanel = this.createPanel(panelsEl, "category");
    this.renderCategoryListView(categoryPanel);
    this.renderAccountTagView(categoryPanel);
    this.renderAccountTypeView(categoryPanel);
    this.renderCurrencyPanel(this.createPanel(panelsEl, "currency"));
    this.renderAboutPanel(this.createPanel(panelsEl, "about"));
    setActiveTab(this.activeTab);
  }
  /** 保存周期账规则后回到设置页「周期账」tab。
   *  周期账新建/编辑是全屏聚焦 Modal（accounting-fullscreen）叠加在设置页之上；iOS 关闭这种全屏 Modal 后，
   *  下层全屏设置页不会自动恢复可见（对比流水→详情的「底部抽屉」叠加可正常回退）。故保存后显式重开设置页
   *  并落到周期账 tab：先清理可能残留的旧设置页容器避免两层叠加，再用 navCtx.openSettings 重开（activeTab='recurring'
   *  会让 onOpen→renderInto→setActiveTab 落到周期账 tab，且顺带刷新规则列表）。 */
  showRecurring() {
    this.activeTab = "recurring";
    this.plugin.navCtx(this.currentAdapter()).openSettings();
  }
  /** 移动端左右轻扫按方向（+1 下一个 / -1 上一个）切设置 tab：在 tab 栏顺序（模块级 TABS）内
   *  夹界、不循环。复用 renderInto 内的 setActiveTab 闭包（= this.applyActiveTab），仅切显隐、
   *  不重渲染 panel；切完对 panels 容器播方向性滑入（+1 → 'right'，与账户/报表页轻扫同语义）。 */
  switchTab(dir) {
    const nextTab = stepKey(TABS.map((o) => o.key), this.activeTab, dir);
    if (!nextTab) return;
    this.applyActiveTab?.(nextTab);
    if (this.panelsEl) playViewEnter(this.panelsEl, dir === 1 ? "right" : "left");
  }
  /** 切账本就地刷新：遍历各 panel 的 refresh 闭包（currentAdapter 实时读最新 dataSubdir），
   *  不重建 DOM 骨架、不重开 Modal——避免账本列表整页消失再重绘的闪屏。
   *  与 renderInto 的区别：renderInto 重建整个 contentEl（empty + 5 panel 骨架），用于首次挂载/重开；
   *  本方法只让各 panel 用新 adapter 重新加载自己的数据，保留 tab 结构与各 panel 容器。 */
  refreshAllPanels() {
    for (const r of this.refreshers) void r();
  }
  /** 创建一个 panel 容器（带 data-tab 标识 + 显隐类钩子）。 */
  createPanel(parent, tab) {
    const panel = parent.createDiv("accounting-settings-panel");
    panel.setAttribute("data-tab", tab);
    return panel;
  }
  /** 通用设置 panel：插件级开关（不依赖账本数据）。当前含「启动自动打开记账」+「重新运行账本引导」。 */
  renderGeneralSettings(panel) {
    const cardEl = panel.createDiv("accounting-ledger-card");
    const headEl = cardEl.createDiv("accounting-ledger-card-head");
    headEl.createEl("span", { text: t("settings.general.startupTitle"), cls: "accounting-ledger-card-title" });
    const bodyEl = cardEl.createDiv("accounting-ledger-list");
    const langRow = bodyEl.createDiv("accounting-settings-row accounting-language-row");
    langRow.createEl("span", { text: t("settings.language.label"), cls: "accounting-currency-online-label accounting-language-label" });
    const langSelect = langRow.createEl("select", { cls: "accounting-ledger-input accounting-language-select" });
    const langOpts = [
      { value: "zh", labelKey: "settings.language.zh" },
      { value: "en", labelKey: "settings.language.en" }
    ];
    for (const o of langOpts) {
      const opt = langSelect.createEl("option", { value: o.value, text: t(o.labelKey) });
      if (o.value === getLocale()) opt.selected = true;
    }
    langSelect.onchange = async () => {
      const next = langSelect.value;
      this.plugin.settings.locale = next;
      setLocale(next);
      try {
        await this.plugin.saveSettings();
      } catch (e) {
        new import_obsidian26.Notice(t("entry.saveFailed", { msg: formatError(e) }));
      }
      this.plugin.navCtx(this.currentAdapter()).openSettings();
    };
    const row = bodyEl.createDiv("accounting-settings-row accounting-startup-toggle");
    row.createEl("span", { text: t("settings.startup.toggleLabel"), cls: "accounting-currency-online-label accounting-startup-toggle-label" });
    const cb = row.createEl("input", { cls: "accounting-checkbox" });
    cb.type = "checkbox";
    cb.checked = !!this.plugin.settings.autoOpenOnStartup;
    cb.onchange = async () => {
      this.plugin.settings.autoOpenOnStartup = cb.checked;
      try {
        await this.plugin.saveSettings();
        new import_obsidian26.Notice(cb.checked ? t("settings.startup.on") : t("settings.startup.off"));
      } catch (e) {
        new import_obsidian26.Notice(t("entry.saveFailed", { msg: formatError(e) }));
      }
    };
    const resetActions = bodyEl.createDiv("accounting-ledger-card-actions accounting-general-actions");
    const resetBtn = resetActions.createEl("button", {
      text: t("settings.startup.rerunOnboarding"),
      cls: "accounting-btn accounting-btn-secondary accounting-reset-onboarding"
    });
    resetBtn.onclick = () => {
      void this.handleResetOnboarding();
    };
  }
  /** 关于 panel：应用名 / 版本 / 核心库版本 / 反馈邮箱（版本号从版本源动态读取，不硬编码）。 */
  renderAboutPanel(panel) {
    const cardEl = panel.createDiv("accounting-ledger-card");
    const headEl = cardEl.createDiv("accounting-ledger-card-head");
    headEl.createEl("span", { text: t("settings.tab.about"), cls: "accounting-ledger-card-title" });
    const bodyEl = cardEl.createDiv("accounting-ledger-list");
    const row = (label, value, link = false) => {
      const r = bodyEl.createDiv("accounting-about-row");
      r.createEl("span", { text: label, cls: "accounting-about-label" });
      if (link) {
        const a = r.createEl("a", { text: value, cls: "accounting-about-value accounting-about-link", href: `mailto:${FEEDBACK_EMAIL}` });
      } else {
        r.createEl("span", { text: value, cls: "accounting-about-value" });
      }
    };
    row(t("settings.about.app"), t("settings.about.appName"));
    row(t("settings.about.version"), `v${this.plugin.manifest.version}`);
    row(t("settings.about.feedback"), FEEDBACK_EMAIL, true);
    const diagCardEl = panel.createDiv("accounting-ledger-card");
    const diagHeadEl = diagCardEl.createDiv("accounting-ledger-card-head");
    diagHeadEl.createEl("span", { text: t("settings.about.diaglog"), cls: "accounting-ledger-card-title" });
    appendHeaderHelp(diagHeadEl, { detail: t("settings.about.diaglogDesc") });
    const diagBodyEl = diagCardEl.createDiv("accounting-ledger-list");
    const diagActionsEl = diagBodyEl.createDiv("accounting-ledger-card-actions");
    const diagBtn = diagActionsEl.createEl("button", {
      text: t("settings.about.diaglogBtn"),
      cls: "accounting-btn accounting-btn-secondary"
    });
    diagBtn.onclick = () => new DiagLogModal(this.app).open();
    const diagExportBtn = diagActionsEl.createEl("button", {
      text: t("diaglog.export"),
      cls: "accounting-btn accounting-btn-secondary"
    });
    diagExportBtn.onclick = async () => {
      try {
        const path = await exportPluginLog();
        new import_obsidian26.Notice(`${t("diaglog.exportDone")}: ${path}`);
      } catch {
        new import_obsidian26.Notice(t("diaglog.exportFail"));
      }
    };
  }
  /** 账本管理 panel：账本卡片（新建/刷新/切换/改名/删除）。 */
  renderLedgerPanel(panel, onSwitchLedger) {
    const ledgerCardEl = panel.createDiv("accounting-ledger-card");
    const ledgerHeadEl = ledgerCardEl.createDiv("accounting-ledger-card-head");
    ledgerHeadEl.createEl("span", { text: t("settings.ledger.title"), cls: "accounting-ledger-card-title" });
    const ledgerHeadActions = ledgerHeadEl.createDiv("accounting-ledger-head-actions");
    const createLedgerBtn = ledgerHeadActions.createEl("button", { text: t("settings.ledger.createBtn"), cls: "accounting-ledger-create" });
    const refreshLedgerBtn = ledgerHeadActions.createEl("button", { text: t("settings.refreshBtn"), cls: "accounting-ledger-refresh" });
    const ledgerListEl = ledgerCardEl.createDiv("accounting-ledger-list");
    const refreshLedgerList = async () => {
      const adapter = this.currentAdapter();
      try {
        const ledgers = await adapter.listLedgers();
        const ledgerWithAliases = await Promise.all(
          ledgers.map(async (name) => ({
            name,
            alias: await adapter.readLedgerAlias(name),
            hasPassword: await adapter.readLedgerPasswordMetaAt(name) !== null
          }))
        );
        ledgerListEl.empty();
        if (ledgerWithAliases.length === 0) {
          ledgerListEl.createEl("p", {
            text: t("settings.ledger.empty"),
            cls: "accounting-ledger-empty"
          });
          return;
        }
        for (const { name, alias, hasPassword } of ledgerWithAliases) {
          const isCurrent = name === this.plugin.settings.dataSubdir;
          const item = ledgerListEl.createDiv("accounting-ledger-item");
          if (isCurrent) item.classList.add("accounting-ledger-current");
          const info = item.createDiv("accounting-ledger-info");
          info.createEl("div", { text: alias, cls: "accounting-ledger-name" });
          info.createEl("div", { text: ObsidianDataAdapter.formatLedgerName(name), cls: "accounting-ledger-folder" });
          const actions = item.createDiv("accounting-ledger-actions");
          if (isCurrent) {
            actions.createEl("span", { text: t("entry.switchLedgerCurrent"), cls: "accounting-ledger-badge" });
          } else {
            info.classList.add("accounting-ledger-switchable");
            info.onclick = async () => {
              try {
                if (onSwitchLedger) {
                  onSwitchLedger(name);
                } else {
                  this.plugin.settings.dataSubdir = name;
                  await this.plugin.saveSettings();
                  new import_obsidian26.Notice(t("settings.ledger.switchedNotice", { alias }));
                  void refreshLedgerList();
                }
              } catch (error) {
                new import_obsidian26.Notice(t("settings.ledger.switchFailed", { msg: formatError(error) }));
              }
            };
          }
          const renameBtn = actions.createEl("button", { text: t("settings.ledger.renameBtn"), cls: "accounting-ledger-rename" });
          renameBtn.onclick = () => {
            void this.openRenameAliasModal(name, alias, refreshLedgerList);
          };
          const pwdBtn = actions.createEl("button", {
            text: hasPassword ? t("settings.password.changeBtn") : t("settings.password.setBtn"),
            cls: "accounting-ledger-rename"
          });
          pwdBtn.onclick = () => {
            void this.openLedgerPasswordModal(name, alias, hasPassword ? "change" : "set", refreshLedgerList);
          };
          if (!isCurrent) {
            const deleteBtn = actions.createEl("button", { text: t("settings.ledger.deleteBtn"), cls: "accounting-ledger-delete" });
            deleteBtn.onclick = () => {
              void this.handleDeleteLedger(name, alias, refreshLedgerList);
            };
          }
        }
      } catch (error) {
        ledgerListEl.empty();
        ledgerListEl.createEl("p", {
          text: t("settings.ledger.loadFailed", { msg: formatError(error) }),
          cls: "accounting-ledger-empty"
        });
      }
    };
    createLedgerBtn.onclick = () => {
      void this.openCreateLedgerModal(async (name, alias) => {
        if (onSwitchLedger) {
          onSwitchLedger(name);
        } else {
          this.plugin.settings.dataSubdir = name;
          await this.plugin.saveSettings();
          new import_obsidian26.Notice(t("settings.ledger.createdSwitchedNotice", { alias: alias || ObsidianDataAdapter.formatLedgerName(name) }));
          await refreshLedgerList();
        }
      });
    };
    refreshLedgerBtn.onclick = async () => {
      await refreshLedgerList();
      new import_obsidian26.Notice(t("settings.ledger.refreshedNotice"));
    };
    this.refreshers.push(refreshLedgerList);
    void refreshLedgerList();
  }
  /** 备份管理 panel：备份卡片（立即备份 / 查看备份）。 */
  renderBackupPanel(panel) {
    const backupCardEl = panel.createDiv("accounting-ledger-card");
    const backupHeadEl = backupCardEl.createDiv("accounting-ledger-card-head");
    backupHeadEl.createEl("span", { text: t("settings.backup.title"), cls: "accounting-ledger-card-title" });
    appendHeaderHelp(backupHeadEl, {
      detail: t("settings.backup.helpDetail")
    });
    const backupBodyEl = backupCardEl.createDiv("accounting-ledger-list accounting-backup-card-body");
    const backupActionsEl = backupBodyEl.createDiv("accounting-ledger-card-actions accounting-backup-card-actions");
    const createBackupBtn = backupActionsEl.createEl("button", { text: t("settings.backup.createBtn"), cls: "accounting-ledger-create" });
    const listBackupBtn = backupActionsEl.createEl("button", { text: t("settings.backup.listBtn"), cls: "accounting-ledger-refresh" });
    createBackupBtn.onclick = async () => {
      try {
        const backupPath = await this.currentAdapter().backup("manual");
        new import_obsidian26.Notice(t("settings.backup.createdNotice", { path: backupPath }));
      } catch (error) {
        new import_obsidian26.Notice(t("settings.backup.createFailed", { msg: formatError(error) }));
      }
    };
    listBackupBtn.onclick = () => {
      void this.showBackupList();
    };
    const autoSectionEl = backupBodyEl.createDiv("accounting-backup-auto");
    const loadBackupCfg = async () => {
      const adapter = this.currentAdapter();
      let cfg;
      try {
        cfg = await adapter.readBackupConfig();
      } catch (error) {
        autoSectionEl.empty();
        autoSectionEl.createEl("p", { text: t("settings.backup.loadFailed", { msg: formatError(error) }), cls: "accounting-ledger-empty" });
        return;
      }
      autoSectionEl.empty();
      const enableRow = autoSectionEl.createDiv("accounting-settings-row");
      const enableCb = enableRow.createEl("input", { cls: "accounting-checkbox" });
      enableCb.type = "checkbox";
      enableCb.checked = cfg.backupEnabled;
      enableRow.createEl("span", { text: t("settings.backup.autoEnable"), cls: "accounting-currency-online-label" });
      const optionsRow = autoSectionEl.createDiv("accounting-settings-row accounting-backup-options");
      const intervalGroup = optionsRow.createDiv("accounting-backup-option");
      intervalGroup.createEl("span", { text: t("settings.backup.autoInterval"), cls: "accounting-currency-online-label" });
      const intervalSel = intervalGroup.createEl("select", { cls: "accounting-ledger-input" });
      for (const d of [1, 3, 7, 14, 30]) {
        const opt = intervalSel.createEl("option", { value: String(d), text: t("settings.backup.intervalDays", { count: d }) });
        if (d === cfg.backupIntervalDays) opt.selected = true;
      }
      const keepGroup = optionsRow.createDiv("accounting-backup-option");
      keepGroup.createEl("span", { text: t("settings.backup.autoKeep"), cls: "accounting-currency-online-label" });
      const keepSel = keepGroup.createEl("select", { cls: "accounting-ledger-input" });
      for (const k of [3, 5, 7, 10, 15, 30]) {
        const opt = keepSel.createEl("option", { value: String(k), text: t("settings.backup.keepCount", { count: k }) });
        if (k === cfg.backupKeep) opt.selected = true;
      }
      const persist2 = async (next) => {
        try {
          await adapter.writeBackupConfig(next);
          new import_obsidian26.Notice(t("settings.backup.configSaved"));
        } catch (e) {
          new import_obsidian26.Notice(t("settings.backup.configSaveFailed", { msg: formatError(e) }));
        }
      };
      enableCb.onchange = () => void persist2({ ...cfg, backupEnabled: enableCb.checked });
      intervalSel.onchange = () => void persist2({ ...cfg, backupIntervalDays: Number(intervalSel.value) });
      keepSel.onchange = () => void persist2({ ...cfg, backupKeep: Number(keepSel.value) });
    };
    this.refreshers.push(loadBackupCfg);
    void loadBackupCfg();
  }
  /** 币种 panel：本位币下拉 + 汇率表编辑器（手动维护「1 外币 = rate 本位币」，随 iCloud 与桌面端同步）。 */
  renderCurrencyPanel(panel) {
    const cardEl = panel.createDiv("accounting-ledger-card");
    const headEl = cardEl.createDiv("accounting-ledger-card-head");
    headEl.createEl("span", { text: t("settings.currency.title"), cls: "accounting-ledger-card-title" });
    appendHeaderHelp(headEl, {
      detail: t("settings.currency.helpDetail")
    });
    const bodyEl = cardEl.createDiv("accounting-ledger-list");
    const refresh = async () => {
      const adapter = this.currentAdapter();
      try {
        const baseCurrency = await adapter.readBaseCurrency();
        const rates = await adapter.readRates();
        const accountCurrencies = Array.from(
          new Set((await adapter.readMeta()).accounts.map((a) => a.currency).filter(Boolean))
        );
        this.renderCurrencyBody(bodyEl, adapter, baseCurrency, rates, accountCurrencies, refresh);
      } catch (error) {
        bodyEl.empty();
        bodyEl.createEl("p", { text: t("settings.currency.loadFailed", { msg: formatError(error) }), cls: "accounting-ledger-empty" });
      }
    };
    this.refreshers.push(refresh);
    void refresh();
  }
  renderCurrencyBody(bodyEl, adapter, baseCurrency, rates, accountCurrencies, refresh) {
    bodyEl.empty();
    const baseRow = bodyEl.createDiv({ cls: "accounting-currency-base" });
    baseRow.createEl("span", { text: t("settings.currency.baseLabel"), cls: "accounting-ledger-card-title" });
    const baseHolder = baseRow.createDiv({ cls: "accounting-currency-base-sel" });
    createCurrencyPicker(baseHolder, {
      value: baseCurrency,
      used: accountCurrencies,
      onPick: async (cur) => {
        const oldBase = baseCurrency;
        if (cur === oldBase) return;
        try {
          const immediate = rebaseRateTable(rates, oldBase, cur, {}, nowISO());
          await adapter.writeBaseCurrency(cur);
          await adapter.writeRates(immediate, "rebase");
          new import_obsidian26.Notice(t("settings.currency.baseSetRefreshing", { cur }));
          await refresh();
          void (async () => {
            try {
              const url = `https://api.frankfurter.app/latest?from=${cur.toUpperCase()}`;
              const resp = await (0, import_obsidian26.requestUrl)({ url, method: "GET" });
              const fetched = parseRateResponse(resp.json, cur, nowISO());
              if (!fetched) return;
              await adapter.writeRates(rebaseRateTable(rates, oldBase, cur, fetched, nowISO()), "rebase");
              const cfg = await adapter.readRateConfig().catch(() => ({}));
              await adapter.writeRateConfig({ ...cfg, lastSuccess: nowISO() });
              new import_obsidian26.Notice(t("settings.currency.baseRefreshed", { cur }));
              await refresh();
            } catch {
            }
          })();
        } catch (error) {
          new import_obsidian26.Notice(t("settings.currency.setFailed", { msg: formatError(error) }));
        }
      }
    });
    bodyEl.createEl("div", { text: t("settings.currency.ratesTableTitle", { base: baseCurrency }), cls: "accounting-currency-section-title" });
    const usedSet = usedCurrencies(accountCurrencies, baseCurrency);
    const rows = rateRowsWithPending(rates, accountCurrencies, baseCurrency);
    const listEl = bodyEl.createDiv({ cls: "accounting-currency-rates" });
    bindEnterToBlur(listEl);
    let dirty = false;
    const setDirty = (d) => {
      dirty = d;
      saveBtn.setText(d ? t("settings.currency.saveRates") : t("settings.currency.saved"));
      saveBtn.disabled = !d;
      saveBtn.style.display = d ? "" : "none";
      cancelBtn.style.display = d ? "" : "none";
    };
    const renderList = () => {
      listEl.empty();
      if (rows.length === 0) {
        listEl.createEl("p", { text: t("settings.currency.noRates"), cls: "accounting-ledger-empty" });
      }
      for (const [i, r] of rows.entries()) {
        const inUse = usedSet.has(r.currency.trim().toUpperCase());
        const row = listEl.createDiv({ cls: "accounting-currency-rate-row" });
        row.createEl("span", { text: r.currency, cls: "accounting-currency-cur-readonly" });
        row.createEl("span", { text: "1 =" });
        const rateIn = row.createEl("input", { cls: "accounting-ledger-input accounting-currency-rate" });
        rateIn.type = "text";
        rateIn.inputMode = "decimal";
        rateIn.value = r.rate;
        rateIn.placeholder = inUse ? t("settings.currency.pendingRate") : "rate";
        rateIn.addEventListener("input", () => {
          r.rate = rateIn.value;
          setDirty(true);
        });
        const dateIn = createDateField({
          kind: "date",
          value: r.asOf,
          cls: "accounting-ledger-input accounting-currency-date",
          onChange: (iso) => {
            r.asOf = iso;
            setDirty(true);
          }
        });
        row.appendChild(dateIn);
        if (r.isNew) rateIn.focus();
        if (inUse) {
          row.createEl("span", { text: t("settings.currency.inUse"), cls: "accounting-currency-inuse" });
        } else {
          const delBtn = row.createEl("button", { text: t("common.delete"), cls: "accounting-ledger-delete" });
          delBtn.onclick = () => {
            rows.splice(i, 1);
            setDirty(true);
            renderList();
          };
        }
      }
    };
    renderList();
    const actions = bodyEl.createDiv({ cls: "accounting-ledger-card-actions accounting-currency-actions" });
    let addHolder = null;
    let addPicker = null;
    const closeAddPicker = () => {
      addPicker?.destroy();
      addPicker = null;
      addHolder?.remove();
      addHolder = null;
    };
    const addBtn = actions.createEl("button", { text: t("settings.currency.addBtn"), cls: "accounting-ledger-create" });
    addBtn.onclick = () => {
      if (addHolder) {
        closeAddPicker();
        return;
      }
      addHolder = createDiv({ cls: "accounting-currency-add-holder" });
      actions.before(addHolder);
      const used = rows.map((r) => r.currency.trim().toUpperCase()).filter(Boolean);
      addPicker = createCurrencyPicker(addHolder, {
        exclude: [...used, baseCurrency],
        used: accountCurrencies,
        placeholder: t("settings.currency.searchToAddPlaceholder"),
        onPick: (code) => {
          rows.push({ id: crypto.randomUUID(), currency: code, rate: "", asOf: todayDateStr(), isNew: true });
          setDirty(true);
          closeAddPicker();
          renderList();
        },
        // 未选定而点击外部 → 收起整个加币种框（移动端不残留空搜索行）
        onDismiss: closeAddPicker
      });
      addPicker.input.focus();
    };
    const saveBtn = actions.createEl("button", { text: t("settings.currency.saved"), cls: "accounting-currency-save" });
    saveBtn.disabled = true;
    const cancelBtn = actions.createEl("button", { text: t("common.cancel"), cls: "accounting-currency-cancel" });
    cancelBtn.style.display = "none";
    cancelBtn.onclick = () => {
      closeAddPicker();
      void refresh();
    };
    setDirty(false);
    saveBtn.onclick = async () => {
      const { invalid, duplicates, missingRate, emptyRows, baseRows } = validateRateRows(rows, baseCurrency, usedSet);
      if (emptyRows > 0) {
        new import_obsidian26.Notice(t("settings.currency.errEmptyRows", { n: emptyRows }), 5e3);
        return;
      }
      if (invalid.length > 0) {
        new import_obsidian26.Notice(t("settings.currency.errInvalid", { list: invalid.join(", ") }), 5e3);
        return;
      }
      if (baseRows.length > 0) {
        new import_obsidian26.Notice(t("settings.currency.errBaseRow", { base: baseCurrency }), 5e3);
        return;
      }
      if (missingRate.length > 0) {
        new import_obsidian26.Notice(t("settings.currency.errMissingRate", { list: missingRate.join(", ") }), 5e3);
        return;
      }
      if (duplicates.length > 0) {
        new import_obsidian26.Notice(t("settings.currency.errDuplicates", { list: duplicates.join(", ") }), 5e3);
        return;
      }
      try {
        await adapter.writeRates(rateRowsToTable(rows, baseCurrency));
        new import_obsidian26.Notice(t("settings.currency.savedNotice"));
        setDirty(false);
        await refresh();
      } catch (error) {
        new import_obsidian26.Notice(t("entry.saveFailed", { msg: formatError(error) }), 5e3);
      }
    };
    const onlineEl = bodyEl.createDiv({ cls: "accounting-currency-online" });
    const renderOnline = (cfg) => {
      onlineEl.empty();
      const btnRow = onlineEl.createDiv({ cls: "accounting-currency-online-row" });
      const autoCb = btnRow.createEl("input", { cls: "accounting-checkbox" });
      autoCb.type = "checkbox";
      autoCb.checked = !!cfg.autoRefresh;
      const refreshDays = normalizeRateRefreshDays(cfg.refreshDays);
      btnRow.createEl("span", { text: t("settings.currency.autoRefreshLabel"), cls: "accounting-currency-online-label" });
      const freq = btnRow.createDiv({ cls: "accounting-rate-freq" });
      freq.createSpan({ text: t("settings.currency.freqEvery"), cls: "accounting-currency-online-label" });
      const dec = freq.createEl("button", { text: "\u2212", cls: "accounting-rate-freq-btn", attr: { "aria-label": "-1" } });
      const val = freq.createSpan({ text: String(refreshDays), cls: "accounting-rate-freq-val" });
      const inc = freq.createEl("button", { text: "+", cls: "accounting-rate-freq-btn", attr: { "aria-label": "+1" } });
      freq.createSpan({ text: t("settings.currency.freqUnit"), cls: "accounting-currency-online-label" });
      const syncFreqDisabled = () => freq.toggleClass("accounting-rate-freq--disabled", !autoCb.checked);
      const bumpFreq = async (delta) => {
        const nextDays = Math.min(RATE_REFRESH_DAYS_MAX, Math.max(RATE_REFRESH_DAYS_MIN, refreshDays + delta));
        if (nextDays === refreshDays) return;
        val.setText(String(nextDays));
        try {
          await adapter.writeRateConfig({ ...cfg, refreshDays: nextDays });
          cfg.refreshDays = nextDays;
        } catch (e) {
          new import_obsidian26.Notice(t("entry.saveFailed", { msg: formatError(e) }));
          val.setText(String(refreshDays));
        }
      };
      dec.onclick = () => void bumpFreq(-1);
      inc.onclick = () => void bumpFreq(1);
      syncFreqDisabled();
      autoCb.onchange = async () => {
        syncFreqDisabled();
        const next = { ...cfg, autoRefresh: autoCb.checked || void 0 };
        try {
          await adapter.writeRateConfig(next);
        } catch (e) {
          new import_obsidian26.Notice(t("entry.saveFailed", { msg: formatError(e) }));
        }
      };
      const onlineActions = btnRow.createDiv({ cls: "accounting-currency-online-actions" });
      const histBtn = onlineActions.createEl("button", { text: t("settings.currency.historyBtn"), cls: "accounting-ledger-refresh" });
      histBtn.onclick = () => new RateHistoryModal(this.app, adapter).open();
      const btn = onlineActions.createEl("button", { text: t("settings.currency.refreshBtn"), cls: "accounting-ledger-refresh" });
      btn.onclick = async () => {
        btn.disabled = true;
        btn.setText(t("settings.currency.refreshing"));
        try {
          const url = `https://api.frankfurter.app/latest?from=${baseCurrency.toUpperCase()}`;
          const resp = await (0, import_obsidian26.requestUrl)({ url, method: "GET" });
          const fetched = parseRateResponse(resp.json, baseCurrency, nowISO());
          if (!fetched) {
            new import_obsidian26.Notice(t("settings.currency.parseFailed"));
            return;
          }
          const currentVisible = rows.map((r) => r.currency.trim().toUpperCase()).filter((c) => c && c !== baseCurrency);
          const { merged, updated } = mergeRatesByVisible(rates, fetched, currentVisible);
          if (updated === 0) {
            new import_obsidian26.Notice(t("settings.currency.noCaredCurrency"));
            return;
          }
          await adapter.writeRates(merged, "online");
          const next = { ...cfg, lastSuccess: nowISO() };
          await adapter.writeRateConfig(next);
          new import_obsidian26.Notice(t("settings.currency.refreshedN", { n: updated }));
          await refresh();
        } catch (e) {
          new import_obsidian26.Notice(t("settings.currency.refreshFailed", { msg: formatError(e) }));
        } finally {
          btn.disabled = false;
          btn.setText(t("settings.currency.refreshBtn"));
        }
      };
      if (cfg.lastSuccess) {
        const timeRow = onlineEl.createDiv({ cls: "accounting-currency-online-row" });
        const rateDate = latestRateDate(rates);
        timeRow.createEl("span", {
          text: rateDate ? t("settings.currency.rateDateAndRefreshed", { date: formatDateDisplay(rateDate, getLocale()), time: formatLocalTimestamp(cfg.lastSuccess, getLocale()) }) : formatLocalTimestamp(cfg.lastSuccess, getLocale()),
          cls: "accounting-currency-online-label"
        });
      }
    };
    void adapter.readRateConfig().then(renderOnline).catch(() => renderOnline({}));
  }
  /** 新建账本：自定义 Modal + 即时校验；确认后 createLedger，切换动作交由 onDone 完成
   *  （与「切换」同模式：关旧设置页 + 用新 dataSubdir 重开，整个记账上下文刷新到新账本）。 */
  async openCreateLedgerModal(onDone) {
    const adapter = this.currentAdapter();
    const existing = await adapter.listLedgers();
    const modal = new CreateLedgerModal(this.app, existing, async (name, alias, baseCurrency) => {
      try {
        const folder = await adapter.createLedger(name, alias || void 0, baseCurrency);
        await onDone(folder, alias);
      } catch (error) {
        new import_obsidian26.Notice(t("settings.ledger.createFailed", { msg: formatError(error) }));
      }
    });
    modal.open();
  }
  /** 改账本别名：仅改 ledger.json，不改文件夹名 */
  async openRenameAliasModal(folder, currentAlias, onDone) {
    const adapter = this.currentAdapter();
    const modal = new RenameLedgerAliasModal(this.app, folder, currentAlias, async (alias) => {
      try {
        await adapter.writeLedgerAlias(folder, alias);
        new import_obsidian26.Notice(t("settings.ledger.aliasUpdated", { alias: alias || ObsidianDataAdapter.formatLedgerName(folder) }));
        await onDone();
      } catch (error) {
        new import_obsidian26.Notice(t("settings.ledger.renameFailed", { msg: formatError(error) }));
      }
    });
    modal.open();
  }
  /** 账本密码：设置/修改（经自定义 Modal，禁用 prompt）。change 模式新密码留空=删除密码（须先验证当前密码，防无验证清除）。 */
  async openLedgerPasswordModal(folder, alias, mode, onDone) {
    const adapter = this.currentAdapter();
    const modal = new LedgerPasswordModal(
      this.app,
      { mode, alias },
      async (values) => {
        try {
          if (mode === "set") {
            await adapter.writeLedgerPasswordMetaAt(folder, await buildLedgerPasswordMeta(values.new));
            new import_obsidian26.Notice(t("settings.password.toastSet"));
          } else {
            const meta = await adapter.readLedgerPasswordMetaAt(folder);
            if (!meta) return t("settings.password.toastFailed", { msg: "" });
            if (!await verifyLedgerPassword(values.old ?? "", meta.passwordHash)) {
              return t("settings.password.wrongOld");
            }
            if (values.new.trim().length === 0) {
              await adapter.writeLedgerPasswordMetaAt(folder, null);
              new import_obsidian26.Notice(t("settings.password.toastRemoved"));
            } else {
              await adapter.writeLedgerPasswordMetaAt(folder, await buildLedgerPasswordMeta(values.new));
              new import_obsidian26.Notice(t("settings.password.toastChanged"));
            }
          }
          await onDone();
          return null;
        } catch (error) {
          return t("settings.password.toastFailed", { msg: formatError(error) });
        }
      },
      () => void 0
    );
    modal.open();
  }
  /** 重新运行账本引导：清除 onboardingCompleted 标记，下次启动时重新显示引导 */
  async handleResetOnboarding() {
    if (!confirm(t("settings.onboarding.resetConfirm"))) return;
    try {
      this.plugin.settings.onboardingCompleted = false;
      await this.plugin.saveSettings();
      new import_obsidian26.Notice(t("settings.onboarding.resetDone"));
    } catch (error) {
      new import_obsidian26.Notice(t("settings.onboarding.resetFailed", { msg: formatError(error) }));
    }
  }
  /** 删除账本：两步 confirm，递归删整目录 */
  async handleDeleteLedger(folder, alias, onDone) {
    if (!confirm(t("settings.ledger.deleteConfirm1", { alias }))) return;
    if (!confirm(t("settings.ledger.deleteConfirm2", { alias }))) return;
    const adapter = this.currentAdapter();
    try {
      await adapter.deleteLedger(folder);
      new import_obsidian26.Notice(t("settings.ledger.deletedNotice", { alias }));
      await onDone();
    } catch (error) {
      new import_obsidian26.Notice(t("settings.ledger.deleteFailed", { msg: formatError(error) }));
    }
  }
  /** 显示备份列表弹窗 */
  async showBackupList() {
    const adapter = this.currentAdapter();
    try {
      const backups = await adapter.listBackups();
      const modal = new BackupModal(this.app, backups, async (backupName, action) => {
        if (action === "restore") {
          await this.handleRestoreBackup(adapter, backupName);
          modal.close();
        } else if (action === "delete") {
          const ok2 = await this.handleDeleteBackup(adapter, backupName);
          if (ok2) modal.refresh(await adapter.listBackups());
        }
      });
      modal.open();
    } catch (error) {
      new import_obsidian26.Notice(t("settings.backup.loadListFailed", { msg: formatError(error) }));
    }
  }
  /** 处理恢复备份（两步确认；adapter.restoreBackup 内部自动创建 pre-restore 兜底） */
  async handleRestoreBackup(adapter, backupName) {
    if (!confirm(t("settings.backup.restoreConfirm1", { name: backupName }))) return;
    if (!confirm(t("settings.backup.restoreConfirm2", { name: backupName }))) return;
    try {
      await adapter.restoreBackup(backupName);
      new import_obsidian26.Notice(t("settings.backup.restoredNotice", { name: backupName }));
    } catch (error) {
      new import_obsidian26.Notice(t("settings.backup.restoreFailed", { msg: formatError(error) }));
    }
  }
  /** 处理删除备份（单步确认） */
  async handleDeleteBackup(adapter, backupName) {
    if (!confirm(t("settings.backup.deleteConfirm", { name: backupName }))) return false;
    try {
      await adapter.deleteBackup(backupName);
      new import_obsidian26.Notice(t("settings.backup.deletedNotice", { name: backupName }));
      return true;
    } catch (error) {
      new import_obsidian26.Notice(t("settings.backup.deleteFailed", { msg: formatError(error) }));
      return false;
    }
  }
  /** 渲染周期账列表视图 */
  renderRecurringListView(containerEl) {
    const cardEl = containerEl.createDiv("accounting-ledger-card");
    const headEl = cardEl.createDiv("accounting-ledger-card-head");
    headEl.createEl("span", { text: t("settings.recurring.title"), cls: "accounting-ledger-card-title" });
    const headActions = headEl.createDiv("accounting-ledger-head-actions");
    const createBtn = headActions.createEl("button", { text: t("settings.recurring.createBtn"), cls: "accounting-ledger-create" });
    const refreshBtn = headActions.createEl("button", { text: t("settings.refreshBtn"), cls: "accounting-ledger-refresh" });
    const listEl = cardEl.createDiv("accounting-ledger-list");
    const refreshRules = async () => {
      const adapter = this.currentAdapter();
      try {
        const rules = await adapter.readRecurringRules();
        const active = rules.filter((r) => r.active);
        const inactive = rules.filter((r) => !r.active);
        listEl.empty();
        if (active.length === 0 && inactive.length === 0) {
          listEl.createEl("p", {
            text: t("settings.recurring.empty"),
            cls: "accounting-ledger-empty"
          });
          return;
        }
        if (active.length > 0) {
          const sectionEl = listEl.createDiv("accounting-recurring-section");
          sectionEl.createEl("h3", { text: t("settings.recurring.active", { n: active.length }) });
          for (const rule of active) {
            await this.renderRuleItem(sectionEl, rule, adapter, refreshRules);
          }
        }
        if (inactive.length > 0) {
          const sectionEl = listEl.createDiv("accounting-recurring-section");
          const details = sectionEl.createEl("details", { cls: "accounting-details" });
          details.createEl("summary", { text: t("settings.recurring.inactiveSummary", { n: inactive.length }), cls: "accounting-collapsible-head" });
          for (const rule of inactive) {
            await this.renderRuleItem(details, rule, adapter, refreshRules);
          }
        }
      } catch (error) {
        listEl.empty();
        listEl.createEl("p", {
          text: t("settings.recurring.loadFailed", { msg: formatError(error) }),
          cls: "accounting-ledger-empty"
        });
      }
    };
    createBtn.onclick = () => {
      void openEntryRecurring(this.app, this.currentAdapter(), {}, () => {
        this.showRecurring();
      });
    };
    refreshBtn.onclick = async () => {
      await refreshRules();
      new import_obsidian26.Notice(t("settings.recurring.refreshedNotice"));
    };
    this.refreshers.push(refreshRules);
    void refreshRules();
  }
  /** 渲染单个周期账规则项 */
  async renderRuleItem(containerEl, rule, adapter, refreshRules) {
    const itemEl = containerEl.createDiv("accounting-ledger-item");
    const infoEl = itemEl.createDiv("accounting-ledger-info");
    const titleEl = infoEl.createDiv("accounting-ledger-name");
    titleEl.createEl("span", { text: rule.name, cls: "accounting-ledger-name-text" });
    const typeBadge = titleEl.createEl("span", {
      text: this.typeLabel(rule.type),
      cls: "accounting-ledger-badge"
    });
    if (!rule.active) {
      titleEl.createEl("span", { text: t("settings.recurring.paused"), cls: "accounting-ledger-badge accounting-ledger-badge-muted" });
    }
    const periodEl = infoEl.createDiv("accounting-ledger-recurring-line");
    periodEl.createEl("span", { text: `${this.periodText(rule)} \xB7 ${formatMoney(rule.amount, rule.currency || "CNY")}` });
    const accountInfo = await this.ruleAccountInfo(adapter, rule);
    if (accountInfo) periodEl.createEl("span", { text: `\xB7 ${accountInfo}` });
    if (rule.category) {
      periodEl.createEl("span", { text: `\xB7 ${rule.category}` });
    }
    const bottomEl = infoEl.createDiv("accounting-ledger-next");
    if (rule.active) {
      const next = nextOccurrence(rule, /* @__PURE__ */ new Date());
      if (next) {
        bottomEl.createEl("span", { text: t("settings.recurring.nextPeriodLabel") });
        bottomEl.createEl("span", { text: formatDateDisplay(formatDateOnly(next), getLocale()), cls: "accounting-ledger-next-date" });
      } else if (validateRecurringRule(rule) === null) {
        bottomEl.createEl("span", { text: t("settings.recurring.endedLabel") });
        if (rule.endDate) {
          bottomEl.createEl("span", { text: formatDateDisplay(rule.endDate, getLocale()), cls: "accounting-ledger-next-date" });
        }
      }
    }
    const actionsEl = bottomEl.createDiv("accounting-ledger-actions");
    const viewBtn = actionsEl.createEl("button", {
      cls: "accounting-ledger-switch"
    });
    (0, import_obsidian26.setIcon)(viewBtn, "eye");
    viewBtn.setAttribute("aria-label", t("settings.recurring.viewTxAria"));
    viewBtn.onclick = () => {
      openList(this.app, adapter, this.plugin.navCtx(adapter), void 0, void 0, rule.id, true);
    };
    const toggleBtn = actionsEl.createEl("button", {
      cls: "accounting-ledger-switch"
    });
    (0, import_obsidian26.setIcon)(toggleBtn, rule.active ? "pause" : "play");
    toggleBtn.onclick = async () => {
      try {
        const rules = await adapter.readRecurringRules();
        const updated = rules.map((r) => r.id === rule.id ? { ...r, active: !r.active } : r);
        await adapter.writeRecurringRules(updated);
        new import_obsidian26.Notice(rule.active ? t("settings.recurring.paused") : t("settings.recurring.enabledNotice"));
        void refreshRules();
      } catch (error) {
        new import_obsidian26.Notice(t("settings.recurring.toggleFailed", { msg: formatError(error) }));
      }
    };
    const editBtn = actionsEl.createEl("button", {
      cls: "accounting-ledger-rename"
    });
    (0, import_obsidian26.setIcon)(editBtn, "pencil");
    editBtn.onclick = () => {
      void openEntryRecurring(this.app, this.currentAdapter(), { editing: rule }, () => {
        this.showRecurring();
      });
    };
    const deleteBtn = actionsEl.createEl("button", {
      cls: "accounting-ledger-delete"
    });
    (0, import_obsidian26.setIcon)(deleteBtn, "trash-2");
    deleteBtn.onclick = async () => {
      if (!confirm(t("settings.recurring.deleteConfirm", { name: rule.name }))) return;
      try {
        const rules = await adapter.readRecurringRules();
        await adapter.writeRecurringRules(rules.filter((r) => r.id !== rule.id));
        new import_obsidian26.Notice(t("settings.recurring.deletedNotice"));
        void refreshRules();
      } catch (error) {
        new import_obsidian26.Notice(t("settings.recurring.deleteFailed", { msg: formatError(error) }));
      }
    };
  }
  typeLabel(type) {
    switch (type) {
      case "expense":
        return t("tx.type.expense");
      case "income":
        return t("tx.type.income");
      case "transfer":
        return t("tx.type.transfer");
      case "loan":
        return t("tx.type.loan");
    }
  }
  periodText(rule) {
    if (rule.period === "monthly") {
      return t("settings.recurring.monthlyDay", { day: rule.dayOfMonth ?? 0 });
    } else if (rule.period === "weekly") {
      const weekdayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
      const key = weekdayKeys[rule.dayOfWeek ?? 0] ?? "sun";
      return t("settings.recurring.weeklyDay", { day: t(`settings.recurring.weekday.${key}`) });
    } else if (rule.period === "yearly") {
      return t("settings.recurring.yearlyDay", { month: rule.monthOfYear ?? 0, day: rule.dayOfYear ?? 0 });
    }
    return "";
  }
  async getAccountName(adapter, accountId) {
    try {
      const meta = await adapter.readMeta();
      const account = meta.accounts.find((a) => a.id === accountId);
      if (!account) return accountId;
      const baseCurrency = await adapter.readBaseCurrency();
      return formatAccountDisplayName(account, baseCurrency);
    } catch {
      return accountId;
    }
  }
  /** 按规则类型解析账户显示文本：转账/借贷显示「来源 → 去向」，收支显示单个账户名。 */
  async ruleAccountInfo(adapter, rule) {
    if (rule.type === "transfer") {
      const from = rule.fromAccount ? await this.getAccountName(adapter, rule.fromAccount) : "";
      const to = rule.toAccount ? await this.getAccountName(adapter, rule.toAccount) : "";
      return [from, to].filter(Boolean).join(" \u2192 ");
    }
    if (rule.type === "loan") {
      const a = rule.account ? await this.getAccountName(adapter, rule.account) : "";
      const p = rule.person ? await this.getAccountName(adapter, rule.person) : "";
      const [from, to] = loanCashIn(rule.direction) ? [p, a] : [a, p];
      return [from, to].filter(Boolean).join(" \u2192 ");
    }
    return rule.account ? await this.getAccountName(adapter, rule.account) : "";
  }
  /** 渲染分类管理列表视图：支出/收入各自独立成块（每块自己的新增入口、可见列表、已隐藏折叠区）。复用 core planRename/planMerge 规划。 */
  renderCategoryListView(containerEl) {
    const rootEl = containerEl.createDiv("accounting-cat-page");
    const collapsed = { expense: true, income: true, accountTag: true };
    const byName2 = (a, b) => a.name.localeCompare(b.name, "zh");
    const refreshCategories = async () => {
      const adapter = this.currentAdapter();
      try {
        const [meta, events] = await Promise.all([adapter.readMeta(), adapter.loadLog()]);
        const categories = meta.categories;
        const folded = foldEvents(events);
        const refCountOf = (name) => folded.filter((tx) => tx.category === name).length;
        rootEl.empty();
        this.renderCategoryFlowBlock(rootEl, {
          flow: "expense",
          title: t("settings.category.expenseTitle"),
          placeholder: t("settings.category.expensePlaceholder"),
          addLabel: t("settings.category.expenseAdd"),
          categories,
          refCountOf,
          byName: byName2,
          refreshCategories,
          collapsed: collapsed.expense,
          onToggleCollapse: (next) => {
            collapsed.expense = next;
          }
        });
        this.renderCategoryFlowBlock(rootEl, {
          flow: "income",
          title: t("settings.category.incomeTitle"),
          placeholder: t("settings.category.incomePlaceholder"),
          addLabel: t("settings.category.incomeAdd"),
          categories,
          refCountOf,
          byName: byName2,
          refreshCategories,
          collapsed: collapsed.income,
          onToggleCollapse: (next) => {
            collapsed.income = next;
          }
        });
      } catch (error) {
        rootEl.empty();
        rootEl.createEl("p", { text: t("settings.category.loadFailed", { msg: formatError(error) }), cls: "accounting-ledger-empty" });
      }
    };
    this.refreshers.push(refreshCategories);
    void refreshCategories();
  }
  /**
   * 渲染账户标签管理卡片（「分类」tab，与桌面端 AccountTags 同口径）：
   * 列表 = 托管条目（flow='accountTag'）∪ 账户在用标签（core accountTagList 派生，不写迁移）；
   * 改名/合并复用 core planRenameAccountTag/planMergeAccountTag（仅改写 accounts 元数据，无事件无备份）。
   */
  renderAccountTagView(containerEl) {
    const rootEl = containerEl.createDiv();
    let collapsed = true;
    const refreshTags = async () => {
      const adapter = this.currentAdapter();
      try {
        const { accounts, categories } = await adapter.readMeta();
        const rows = accountTagList(categories, accounts);
        const visible = rows.filter((r) => !r.hidden);
        const hidden = rows.filter((r) => r.hidden);
        rootEl.empty();
        const cardEl = rootEl.createDiv(`accounting-ledger-card accounting-cat-flow-card accounting-cat-flow-tag${collapsed ? " accounting-cat-collapsed" : ""}`);
        const headEl = cardEl.createDiv("accounting-ledger-card-head");
        headEl.createEl("span", { cls: "accounting-cat-toggle" });
        headEl.createEl("span", { text: t("settings.accountTag.title"), cls: "accounting-ledger-card-title" });
        headEl.createEl("span", { text: String(visible.length), cls: "accounting-ledger-badge accounting-ledger-badge-muted" });
        const headActions = headEl.createDiv("accounting-ledger-head-actions");
        const createBtn = headActions.createEl("button", { text: t("settings.accountTag.add"), cls: "accounting-ledger-create" });
        const refreshBtn = headActions.createEl("button", { text: t("settings.refreshBtn"), cls: "accounting-ledger-refresh" });
        headEl.addEventListener("click", (e) => {
          if (e.target.closest("button")) return;
          const next = !cardEl.classList.contains("accounting-cat-collapsed");
          cardEl.classList.toggle("accounting-cat-collapsed", next);
          collapsed = next;
        });
        const listEl = cardEl.createDiv("accounting-ledger-list");
        if (visible.length === 0) {
          listEl.createEl("div", { text: t("settings.category.emptyTitle", { title: t("settings.accountTag.title") }), cls: "accounting-cat-group-empty" });
        }
        for (const row of visible) this.renderAccountTagItem(listEl, row, rows, refreshTags);
        if (hidden.length > 0) {
          const details = cardEl.createEl("details", { cls: "accounting-cat-hidden-section" });
          const summary = details.createEl("summary", { cls: "accounting-cat-hidden-head accounting-collapsible-head" });
          summary.createEl("span", { text: t("settings.category.hiddenLabel") });
          summary.createEl("span", { text: String(hidden.length), cls: "accounting-ledger-badge accounting-ledger-badge-muted" });
          summary.createEl("span", { text: t("settings.accountTag.hiddenNote"), cls: "accounting-cat-hidden-note" });
          for (const row of hidden) this.renderHiddenAccountTagItem(details, row, refreshTags);
        }
        createBtn.onclick = () => {
          new CreateCategoryModal(this.app, "accountTag", t("settings.accountTag.title"), t("settings.accountTag.placeholder"), async (name) => {
            try {
              await this.handleAddAccountTag(name);
              new import_obsidian26.Notice(t("settings.accountTag.addedNotice", { name }));
              await refreshTags();
            } catch (error) {
              new import_obsidian26.Notice(t("settings.category.addFailed", { msg: formatError(error) }));
            }
          }).open();
        };
        refreshBtn.onclick = async () => {
          await refreshTags();
          new import_obsidian26.Notice(t("settings.category.refreshedNotice", { title: t("settings.accountTag.title") }));
        };
      } catch (error) {
        rootEl.empty();
        rootEl.createEl("p", { text: t("settings.category.loadFailed", { msg: formatError(error) }), cls: "accounting-ledger-empty" });
      }
    };
    this.refreshers.push(refreshTags);
    void refreshTags();
  }
  /** 可见标签行：重命名 / 合并 / 删除（真删除：清空账户标签 + 删托管条目）。 */
  renderAccountTagItem(containerEl, row, allRows, refresh) {
    const itemEl = containerEl.createDiv("accounting-ledger-item");
    const infoEl = itemEl.createDiv("accounting-ledger-info");
    const nameEl = infoEl.createEl("div", { cls: "accounting-ledger-name" });
    nameEl.createEl("span", { text: row.name });
    nameEl.createEl("span", { text: t("settings.accountTag.usage", { n: row.usage }), cls: "accounting-cat-tag-usage" });
    const actionsEl = itemEl.createDiv("accounting-ledger-actions accounting-cat-actions");
    const renameBtn = actionsEl.createEl("button", { text: "\u270E", cls: "accounting-ledger-rename" });
    renameBtn.setAttribute("aria-label", t("settings.category.renameAria"));
    renameBtn.onclick = () => {
      const pseudo = { id: row.id ?? "", name: row.name, flow: "accountTag" };
      new RenameCategoryModal(this.app, pseudo, async (newName) => {
        try {
          const { retagged } = await this.handleRenameAccountTag(row.name, newName);
          new import_obsidian26.Notice(retagged > 0 ? t("settings.accountTag.renamedNotice", { n: retagged }) : t("settings.category.renamedShort"));
          await refresh();
        } catch (error) {
          new import_obsidian26.Notice(t("settings.category.renameFailed", { msg: formatError(error) }));
        }
      }, t("settings.accountTag.renameTitle")).open();
    };
    const targets = allRows.filter((r) => r.name !== row.name);
    const mergeBtn = actionsEl.createEl("button", { text: "\u2934", cls: "accounting-ledger-merge" });
    mergeBtn.setAttribute("aria-label", t("settings.accountTag.mergeAria"));
    mergeBtn.onclick = () => {
      if (targets.length === 0) {
        new import_obsidian26.Notice(t("settings.accountTag.mergeNoTargets"));
        return;
      }
      const pseudoTargets = targets.map((r) => ({ id: r.name, name: r.name, flow: "accountTag", ...r.hidden ? { active: false } : {} }));
      const pseudo = { id: row.id ?? "", name: row.name, flow: "accountTag" };
      new MergeCategoryModal(this.app, pseudo, pseudoTargets, row.usage, async (toName) => {
        try {
          const { retagged } = await this.handleMergeAccountTag(row.name, toName);
          new import_obsidian26.Notice(retagged > 0 ? t("settings.accountTag.mergedNotice", { n: retagged }) : t("settings.category.mergedShort"));
          await refresh();
        } catch (error) {
          new import_obsidian26.Notice(t("settings.category.mergeFailed", { msg: formatError(error) }));
        }
      }, {
        title: t("settings.accountTag.mergeTitle"),
        intro: t("settings.accountTag.mergeIntro", { name: row.name }),
        errNoTarget: t("settings.accountTag.mergeErrNoTarget"),
        confirmNoteUsed: (n, target) => t("settings.accountTag.mergeConfirmUsed", { n, target, from: row.name }),
        confirmNoteEmpty: () => t("settings.accountTag.mergeConfirmEmpty", { from: row.name })
      }).open();
    };
    const deleteBtn = actionsEl.createEl("button", { text: "\u{1F5D1}", cls: "accounting-ledger-delete" });
    deleteBtn.setAttribute("aria-label", t("settings.accountTag.deleteAria"));
    deleteBtn.onclick = async () => {
      try {
        await this.handleDeleteAccountTag(row);
        await refresh();
      } catch (error) {
        new import_obsidian26.Notice(t("settings.category.deleteFailed", { msg: formatError(error) }));
      }
    };
  }
  /** 已隐藏标签行：恢复；未被引用时允许彻底删除。 */
  renderHiddenAccountTagItem(containerEl, row, refresh) {
    const itemEl = containerEl.createDiv("accounting-ledger-item");
    const infoEl = itemEl.createDiv("accounting-ledger-info");
    const nameEl = infoEl.createDiv("accounting-ledger-folder accounting-cat-tag-name-row");
    nameEl.createEl("span", { text: row.name });
    nameEl.createEl("span", { text: t("settings.accountTag.usage", { n: row.usage }), cls: "accounting-cat-tag-usage" });
    const actionsEl = itemEl.createDiv("accounting-ledger-actions accounting-cat-actions");
    const restoreBtn = actionsEl.createEl("button", { text: t("settings.category.restoreBtn"), cls: "accounting-ledger-restore" });
    restoreBtn.onclick = async () => {
      try {
        await this.handleRestoreAccountTag(row);
        new import_obsidian26.Notice(t("settings.category.restoredNotice", { name: row.name }));
        await refresh();
      } catch (error) {
        new import_obsidian26.Notice(t("settings.category.restoreFailed", { msg: formatError(error) }));
      }
    };
    if (row.usage === 0 && row.id) {
      const delBtn = actionsEl.createEl("button", { text: "\u{1F5D1}", cls: "accounting-ledger-delete" });
      delBtn.setAttribute("aria-label", t("settings.accountTag.purgeAria"));
      delBtn.onclick = async () => {
        try {
          await this.handleDeleteAccountTag(row);
          await refresh();
        } catch (error) {
          new import_obsidian26.Notice(t("settings.category.deleteFailed", { msg: formatError(error) }));
        }
      };
    }
  }
  /** 单个 flow 分类区块：新增入口 + 可见列表 + 该 flow 的已隐藏折叠区。 */
  renderCategoryFlowBlock(rootEl, opts) {
    const { flow, title, placeholder, addLabel, categories, refCountOf, byName: byName2, refreshCategories, collapsed, onToggleCollapse } = opts;
    const all = categories.filter((c) => c.flow === flow);
    const visible = all.filter((c) => c.active !== false).slice().sort(byName2);
    const hidden = all.filter((c) => c.active === false).slice().sort(byName2);
    const cardEl = rootEl.createDiv(`accounting-ledger-card accounting-cat-flow-card accounting-cat-flow-${flow}${collapsed ? " accounting-cat-collapsed" : ""}`);
    const headEl = cardEl.createDiv("accounting-ledger-card-head");
    headEl.createEl("span", { cls: "accounting-cat-toggle" });
    headEl.createEl("span", { text: title, cls: "accounting-ledger-card-title" });
    headEl.createEl("span", { text: String(visible.length), cls: "accounting-ledger-badge accounting-ledger-badge-muted" });
    const headActions = headEl.createDiv("accounting-ledger-head-actions");
    const createBtn = headActions.createEl("button", { text: addLabel, cls: "accounting-ledger-create" });
    const refreshBtn = headActions.createEl("button", { text: t("settings.refreshBtn"), cls: "accounting-ledger-refresh" });
    headEl.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      const next = !cardEl.classList.contains("accounting-cat-collapsed");
      cardEl.classList.toggle("accounting-cat-collapsed", next);
      onToggleCollapse(next);
    });
    const listEl = cardEl.createDiv("accounting-ledger-list");
    if (visible.length === 0) {
      listEl.createEl("div", { text: t("settings.category.emptyTitle", { title }), cls: "accounting-cat-group-empty" });
    }
    for (const c of visible) this.renderCategoryItem(listEl, c, refCountOf(c.name), categories, refreshCategories);
    if (hidden.length > 0) {
      const details = cardEl.createEl("details", { cls: "accounting-cat-hidden-section" });
      const summary = details.createEl("summary", { cls: "accounting-cat-hidden-head accounting-collapsible-head" });
      summary.createEl("span", { text: t("settings.category.hiddenLabel") });
      summary.createEl("span", { text: String(hidden.length), cls: "accounting-ledger-badge accounting-ledger-badge-muted" });
      summary.createEl("span", {
        text: t("settings.category.hiddenNote"),
        cls: "accounting-cat-hidden-note"
      });
      for (const c of hidden) this.renderHiddenCategoryItem(details, c, refCountOf(c.name), refreshCategories);
    }
    createBtn.onclick = () => {
      new CreateCategoryModal(this.app, flow, title, placeholder, async (name, _flow, icon) => {
        try {
          await this.handleAddCategory(name, flow, icon);
          new import_obsidian26.Notice(t("settings.category.addedNotice", { name }));
          await refreshCategories();
        } catch (error) {
          new import_obsidian26.Notice(t("settings.category.addFailed", { msg: formatError(error) }));
        }
      }).open();
    };
    refreshBtn.onclick = async () => {
      await refreshCategories();
      new import_obsidian26.Notice(t("settings.category.refreshedNotice", { title }));
    };
  }
  /** 可见分类行：重命名 / 合并 / 删除（删除双态：被引用→隐藏，未引用→物理删） */
  renderCategoryItem(containerEl, cat, refCount, allCategories, refresh) {
    const itemEl = containerEl.createDiv("accounting-ledger-item");
    const infoEl = itemEl.createDiv("accounting-ledger-info");
    const nameEl = infoEl.createDiv({ cls: "accounting-ledger-name" });
    const flow = cat.flow;
    if (flow === "expense" || flow === "income") {
      const iconBtn = nameEl.createEl("button", { text: categoryIconOf(cat.name, flow, cat.icon), cls: "accounting-cat-icon-btn" });
      iconBtn.setAttribute("aria-label", t("settings.category.iconAria"));
      iconBtn.onclick = () => {
        new IconPickerModal(this.app, flow, cat.name, cat.icon, async (icon) => {
          try {
            await this.handleSetCategoryIcon(cat.id, icon);
            await refresh();
          } catch (error) {
            new import_obsidian26.Notice(t("settings.category.iconSaveFailed", { msg: formatError(error) }));
          }
        }).open();
      };
      nameEl.createEl("span", { text: ` ${cat.name}` });
    } else {
      nameEl.setText(`${categoryIconOf(cat.name, cat.flow, cat.icon)} ${cat.name}`);
    }
    const actionsEl = itemEl.createDiv("accounting-ledger-actions accounting-cat-actions");
    const renameBtn = actionsEl.createEl("button", { text: "\u270E", cls: "accounting-ledger-rename" });
    renameBtn.setAttribute("aria-label", t("settings.category.renameAria"));
    renameBtn.onclick = () => {
      new RenameCategoryModal(this.app, cat, async (newName) => {
        try {
          const { rewritten } = await this.handleRenameCategory(cat.id, newName);
          new import_obsidian26.Notice(rewritten > 0 ? t("settings.category.renamedNotice", { n: rewritten }) : t("settings.category.renamedShort"));
          await refresh();
        } catch (error) {
          new import_obsidian26.Notice(t("settings.category.renameFailed", { msg: formatError(error) }));
        }
      }).open();
    };
    const targets = allCategories.filter((x) => x.flow === cat.flow && x.id !== cat.id).sort((a, b) => a.name.localeCompare(b.name, "zh"));
    const mergeBtn = actionsEl.createEl("button", { text: "\u2934", cls: "accounting-ledger-merge" });
    mergeBtn.setAttribute("aria-label", t("settings.category.mergeAria"));
    mergeBtn.onclick = () => {
      if (targets.length === 0) {
        new import_obsidian26.Notice(t("settings.category.mergeNoTargets"));
        return;
      }
      new MergeCategoryModal(this.app, cat, targets, refCount, async (toId) => {
        try {
          const { rewritten } = await this.handleMergeCategory(cat.id, toId);
          new import_obsidian26.Notice(rewritten > 0 ? t("settings.category.mergedNotice", { n: rewritten }) : t("settings.category.mergedShort"));
          await refresh();
        } catch (error) {
          new import_obsidian26.Notice(t("settings.category.mergeFailed", { msg: formatError(error) }));
        }
      }).open();
    };
    const deleteBtn = actionsEl.createEl("button", { text: "\u{1F5D1}", cls: "accounting-ledger-delete" });
    deleteBtn.setAttribute("aria-label", t("settings.category.deleteAria"));
    deleteBtn.onclick = async () => {
      try {
        await this.handleDeleteCategory(cat, refCount);
        await refresh();
      } catch (error) {
        new import_obsidian26.Notice(t("settings.category.deleteFailed", { msg: formatError(error) }));
      }
    };
  }
  /** 已隐藏分类行：恢复；未被引用时允许彻底删除 */
  renderHiddenCategoryItem(containerEl, cat, refCount, refresh) {
    const itemEl = containerEl.createDiv("accounting-ledger-item");
    const infoEl = itemEl.createDiv("accounting-ledger-info");
    infoEl.createEl("div", { text: `${categoryIconOf(cat.name, cat.flow, cat.icon)} ${cat.name}`.trim(), cls: "accounting-ledger-folder" });
    const actionsEl = itemEl.createDiv("accounting-ledger-actions accounting-cat-actions");
    const restoreBtn = actionsEl.createEl("button", { text: t("settings.category.restoreBtn"), cls: "accounting-ledger-restore" });
    restoreBtn.onclick = async () => {
      try {
        await this.handleRestoreCategory(cat);
        new import_obsidian26.Notice(t("settings.category.restoredNotice", { name: cat.name }));
        await refresh();
      } catch (error) {
        new import_obsidian26.Notice(t("settings.category.restoreFailed", { msg: formatError(error) }));
      }
    };
    if (refCount === 0) {
      const delBtn = actionsEl.createEl("button", { text: "\u{1F5D1}", cls: "accounting-ledger-delete" });
      delBtn.setAttribute("aria-label", t("settings.category.purgeAria"));
      delBtn.onclick = async () => {
        try {
          await this.handleDeleteCategory(cat, 0);
          await refresh();
        } catch (error) {
          new import_obsidian26.Notice(t("settings.category.deleteFailed", { msg: formatError(error) }));
        }
      };
    }
  }
  /** 新增分类：仅写元数据（与桌面端 add 一致，不做撞名拦截）。icon 可选（规范化后非空才落字段）。 */
  async handleAddCategory(name, flow, icon) {
    const adapter = this.currentAdapter();
    const { accounts, categories } = await adapter.readMeta();
    const next = [...categories, { id: newCategoryId(), name, flow, ...icon ? { icon } : {} }];
    await adapter.writeMeta({ accounts, categories: next });
  }
  /** 设置/清除分类自定义图标（元数据就地改；icon=undefined 清除——JSON.stringify 丢 undefined 键，
   *  字段从 categories.json 消失即回退名字查表）。改名/合并走 core（spread 写回）icon 自然保留。 */
  async handleSetCategoryIcon(id, icon) {
    const adapter = this.currentAdapter();
    const { accounts, categories } = await adapter.readMeta();
    const next = categories.map((c) => c.id === id ? { ...c, icon } : c);
    await adapter.writeMeta({ accounts, categories: next });
  }
  /** 重命名分类：复用 core planRenameCategory（校验 + 重写规划）。抛错由调用方 Notice。 */
  async handleRenameCategory(id, newName) {
    const adapter = this.currentAdapter();
    const [meta, events] = await Promise.all([adapter.readMeta(), adapter.loadLog()]);
    const plan = planRenameCategory({ events, categories: meta.categories, id, newName, now: nowISO() });
    if (plan.events.length > 0) {
      await adapter.backup("pre-rename");
      await adapter.appendEvents(plan.events);
    }
    await adapter.writeMeta({ accounts: meta.accounts, categories: plan.categories });
    return { rewritten: plan.rewritten };
  }
  /** 合并分类：复用 core planMergeCategory。目标已二次确认；抛错由调用方 Notice。 */
  async handleMergeCategory(fromId, toId) {
    const adapter = this.currentAdapter();
    const [meta, events] = await Promise.all([adapter.readMeta(), adapter.loadLog()]);
    const plan = planMergeCategory({ events, categories: meta.categories, fromId, toId, now: nowISO() });
    if (plan.events.length > 0) {
      await adapter.backup("pre-merge");
      await adapter.appendEvents(plan.events);
    }
    await adapter.writeMeta({ accounts: meta.accounts, categories: plan.categories });
    return { rewritten: plan.rewritten };
  }
  /** 删除分类双态：被引用→隐藏（active:false）；未被引用→物理删。单步 confirm（与桌面端一致）。 */
  async handleDeleteCategory(cat, refCount) {
    const adapter = this.currentAdapter();
    const { accounts, categories } = await adapter.readMeta();
    if (refCount > 0) {
      if (!confirm(t("settings.category.deleteConfirmUsed", { name: cat.name, n: refCount }))) return;
      const next = categories.map((c) => c.id === cat.id ? { ...c, active: false } : c);
      await adapter.writeMeta({ accounts, categories: next });
      new import_obsidian26.Notice(t("settings.category.hiddenNotice", { name: cat.name }));
    } else {
      if (!confirm(t("settings.category.purgeConfirm", { name: cat.name }))) return;
      const next = categories.filter((c) => c.id !== cat.id);
      await adapter.writeMeta({ accounts, categories: next });
      new import_obsidian26.Notice(t("settings.category.deletedNotice", { name: cat.name }));
    }
  }
  /** 恢复隐藏分类：active 置为可见。 */
  async handleRestoreCategory(cat) {
    const adapter = this.currentAdapter();
    const { accounts, categories } = await adapter.readMeta();
    const next = categories.map((c) => c.id === cat.id ? { ...c, active: true } : c);
    await adapter.writeMeta({ accounts, categories: next });
  }
  // ===== 账户标签管理（「分类」tab，与桌面端 AccountTags 同口径；托管条目 ∪ 在用标签）=====
  /** 新建托管标签：core newAccountTagCategory 校验重名（托管 ∪ 在用），仅写元数据。 */
  async handleAddAccountTag(name) {
    const adapter = this.currentAdapter();
    const { accounts, categories } = await adapter.readMeta();
    const entry = newAccountTagCategory(categories, accounts, name);
    await adapter.writeMeta({ accounts, categories: [...categories, entry] });
  }
  /** 重命名标签：core planRenameAccountTag（retag + 托管条目改名 + 迁移 tag 组目标），一次 writeMeta，无事件无备份。 */
  async handleRenameAccountTag(from, to) {
    const adapter = this.currentAdapter();
    const { accounts, categories } = await adapter.readMeta();
    const targets = await adapter.readAccountTargets();
    const plan = planRenameAccountTag({ accounts, categories, targets, from, to, now: nowISO() });
    await adapter.writeMeta({ accounts: plan.accounts, categories: plan.categories });
    if (plan.targets) await adapter.writeAccountTargets(plan.targets);
    return { retagged: plan.retagged };
  }
  /** 合并标签：core planMergeAccountTag（retag 并入目标 + 删源条目 + 迁移 tag 组目标），一次 writeMeta。 */
  async handleMergeAccountTag(from, to) {
    const adapter = this.currentAdapter();
    const { accounts, categories } = await adapter.readMeta();
    const targets = await adapter.readAccountTargets();
    const plan = planMergeAccountTag({ accounts, categories, targets, from, to, now: nowISO() });
    await adapter.writeMeta({ accounts: plan.accounts, categories: plan.categories });
    if (plan.targets) await adapter.writeAccountTargets(plan.targets);
    return { retagged: plan.retagged };
  }
  /** 删除标签（真删除）：清空全部账户的该标签并删托管条目（若有）+ 移除该标签组目标，无事件无备份。confirm 明示受影响账户数。 */
  async handleDeleteAccountTag(row) {
    const adapter = this.currentAdapter();
    const { accounts, categories } = await adapter.readMeta();
    const message = row.usage > 0 ? t("settings.accountTag.deleteConfirmUsed", { name: row.name, n: row.usage }) : t("settings.accountTag.purgeConfirm", { name: row.name });
    if (!confirm(message)) return;
    const targets = await adapter.readAccountTargets();
    const plan = planDeleteAccountTag({ accounts, categories, targets, from: row.name, now: nowISO() });
    await adapter.writeMeta({ accounts: plan.accounts, categories: plan.categories });
    if (plan.targets) await adapter.writeAccountTargets(plan.targets);
    new import_obsidian26.Notice(row.usage > 0 ? t("settings.accountTag.deletedUsedNotice", { name: row.name, n: plan.retagged }) : t("settings.category.deletedNotice", { name: row.name }));
  }
  /** 恢复隐藏标签：active 置为可见（隐藏行必有托管条目）。 */
  async handleRestoreAccountTag(row) {
    const adapter = this.currentAdapter();
    const { accounts, categories } = await adapter.readMeta();
    if (!row.id) return;
    const next = categories.map((c) => c.id === row.id ? { ...c, active: true } : c);
    await adapter.writeMeta({ accounts, categories: next });
  }
  // ===== 账户类型管理（「分类」tab 第二段，与桌面端同 tab 对齐）=====
  /** 读取账户类型配置草稿：null/缺失回退 core 默认 → 经 normalizeAccountTypeSettings 归一化（类型 key 不可变）。 */
  async loadAccountTypeDraft() {
    const raw = await this.currentAdapter().readAccountTypeSettings();
    return normalizeAccountTypeSettings(raw ?? defaultAccountTypeSettings());
  }
  /** 保存账户类型配置：pre-account-types 备份 → 整文件覆盖写回（与桌面端一致）。 */
  async saveAccountTypeDraft(draft) {
    const adapter = this.currentAdapter();
    await adapter.backup("pre-account-types");
    await adapter.writeAccountTypeSettings(draft);
  }
  /**
   * 渲染「设置-分类」账户类型界面：拆两个卡片（与桌面端对齐）。
   *  1. 账户类型卡（accountTypes）：系统类型重命名 + 自定义类型新增/删除/改 kind + 启停。
   *  2. 账户类型组卡（accountType）：分组改名/增删/排序、类型归属/组内排序；类型行 label 只读（重命名/停用归「账户类型」卡）。
   * tap-based 编辑（不拖拽）：排序用上移/下移按钮，换组用 RegroupTypeModal。
   * 即时保存（与桌面端一致）：每次编辑直接写 account-types.json，无保存/取消 footer；
   * 破坏性操作（删类型/删分组/恢复默认）先 backup('pre-account-types') 再写。内联 label 输入 blur 提交（避免每击键写盘）。
   * 复用 core 默认值/归一化/编辑纯函数与既有 adapter 读写方法，不重新实现归一化、不新增 adapter 方法。
   */
  renderAccountTypeView(containerEl) {
    const typesCardEl = containerEl.createDiv("accounting-ledger-card accounting-cat-flow-card accounting-cat-collapsed");
    const typesHeadEl = typesCardEl.createDiv("accounting-ledger-card-head");
    typesHeadEl.createEl("span", { cls: "accounting-cat-toggle" });
    typesHeadEl.createEl("span", { text: t("settings.accountTypes.title"), cls: "accounting-ledger-card-title" });
    const typesBadgeEl = typesHeadEl.createEl("span", { cls: "accounting-ledger-badge accounting-ledger-badge-muted" });
    const typesHeadActions = typesHeadEl.createDiv("accounting-ledger-head-actions");
    const addTypeBtn = typesHeadActions.createEl("button", { text: t("settings.accountTypes.add"), cls: "accounting-ledger-create" });
    const resetTypesBtn = typesHeadActions.createEl("button", { text: t("settings.accountType.resetBtn"), cls: "accounting-ledger-refresh" });
    const typesBodyEl = typesCardEl.createDiv("accounting-ledger-list");
    const cardEl = containerEl.createDiv("accounting-ledger-card accounting-cat-flow-card accounting-cat-collapsed");
    const headEl = cardEl.createDiv("accounting-ledger-card-head");
    headEl.createEl("span", { cls: "accounting-cat-toggle" });
    headEl.createEl("span", { text: t("settings.accountType.title"), cls: "accounting-ledger-card-title" });
    const badgeEl = headEl.createEl("span", { cls: "accounting-ledger-badge accounting-ledger-badge-muted" });
    const headActions = headEl.createDiv("accounting-ledger-head-actions");
    const addGroupBtn = headActions.createEl("button", { text: t("settings.accountType.addGroupBtn"), cls: "accounting-ledger-create" });
    const resetGroupsBtn = headActions.createEl("button", { text: t("settings.accountType.resetBtn"), cls: "accounting-ledger-refresh" });
    const bodyEl = cardEl.createDiv("accounting-ledger-list");
    headEl.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      cardEl.classList.toggle("accounting-cat-collapsed");
    });
    typesHeadEl.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      typesCardEl.classList.toggle("accounting-cat-collapsed");
    });
    let draft = defaultAccountTypeSettings();
    let accountsCache = [];
    const countByType = (type) => {
      let active = 0;
      let total = 0;
      for (const a of accountsCache) {
        if (a.type !== type) continue;
        total++;
        if (a.active) active++;
      }
      return { active, total };
    };
    const persist2 = async (next, withBackup = false) => {
      try {
        if (withBackup) await this.saveAccountTypeDraft(next);
        else await this.currentAdapter().writeAccountTypeSettings(next);
      } catch (error) {
        new import_obsidian26.Notice(t("entry.saveFailed", { msg: formatError(error) }));
      }
    };
    const renderTypesBody = () => {
      typesBodyEl.empty();
      typesBadgeEl.setText(String(draft.types.length));
      const renderRow = (at, inactive2, parent = typesBodyEl) => {
        const row = parent.createDiv("accounting-at-type");
        const moveActions = row.createDiv("accounting-ledger-actions");
        const tUp = moveActions.createEl("button", { text: "\u2191" });
        tUp.disabled = moveTypeInList(draft, at.type, -1) === draft;
        tUp.setAttribute("aria-label", t("settings.accountType.moveUpTypeAria"));
        tUp.onclick = () => {
          draft = moveTypeInList(draft, at.type, -1);
          void persist2(draft);
          renderTypesBody();
          renderGroupsBody();
        };
        const tDown = moveActions.createEl("button", { text: "\u2193" });
        tDown.disabled = moveTypeInList(draft, at.type, 1) === draft;
        tDown.setAttribute("aria-label", t("settings.accountType.moveDownTypeAria"));
        tDown.onclick = () => {
          draft = moveTypeInList(draft, at.type, 1);
          void persist2(draft);
          renderTypesBody();
          renderGroupsBody();
        };
        const info = row.createDiv("accounting-at-type-info");
        const isSys = isSystemAccountType(at.type);
        const labelRow = info.createDiv("accounting-at-type-label-row");
        const labelIn = labelRow.createEl("input", { cls: "accounting-ledger-input" });
        labelIn.value = isSys ? displayTypeLabel2(at.type, at.label) : at.label;
        labelIn.addEventListener("blur", () => {
          const raw = labelIn.value.trim();
          if (raw && raw !== labelIn.defaultValue) {
            draft = setTypeLabel(draft, at.type, raw);
            void persist2(draft);
            renderGroupsBody();
          }
        });
        labelIn.addEventListener("keydown", (e) => {
          if (e.key === "Enter") labelIn.blur();
        });
        const { active: active2, total } = countByType(at.type);
        const accCount = labelRow.createEl("span", {
          text: `${active2}/${total}`,
          cls: "accounting-ledger-badge accounting-ledger-badge-muted"
        });
        accCount.title = t("settings.accountTypes.accountCountTip", { active: active2, total });
        const actions = row.createDiv("accounting-ledger-actions");
        if (isSys) {
          const kindSpan = actions.createEl("span", { text: kindOfLabel(at.type), cls: "accounting-at-kind" });
        } else {
          const kindSel = actions.createEl("select", { cls: "accounting-ledger-input accounting-at-kind-select" });
          kindSel.createEl("option", { text: t("accountKind.asset"), value: "asset" });
          kindSel.createEl("option", { text: t("accountKind.liability"), value: "liability" });
          kindSel.value = at.kind ?? "asset";
          kindSel.addEventListener("change", () => {
            draft = setTypeKind(draft, at.type, kindSel.value);
            void persist2(draft);
          });
        }
        if (inactive2) {
          const enableBtn = actions.createEl("button", { text: t("settings.accountType.enableBtn"), cls: "accounting-ledger-create" });
          enableBtn.onclick = () => {
            draft = setTypeActive(draft, at.type, true);
            void persist2(draft);
            renderTypesBody();
            renderGroupsBody();
          };
        } else {
          const stopBtn = actions.createEl("button", { text: t("settings.accountType.disableBtn") });
          stopBtn.onclick = () => {
            draft = setTypeActive(draft, at.type, false);
            void persist2(draft);
            renderTypesBody();
            renderGroupsBody();
          };
        }
        if (!isSys) {
          const delBtn = actions.createEl("button", { text: t("settings.accountTypes.delete"), cls: "accounting-ledger-delete" });
          delBtn.onclick = () => {
            if (!confirm(t("settings.accountTypes.deleteConfirm", { label: at.label }))) return;
            draft = removeType(draft, at.type);
            void persist2(draft, true);
            renderTypesBody();
            renderGroupsBody();
          };
        }
      };
      const active = draft.types.filter((at) => at.active !== false);
      const inactive = draft.types.filter((at) => at.active === false);
      for (const at of active) renderRow(at, false);
      if (inactive.length > 0) {
        const details = typesBodyEl.createEl("details");
        details.createEl("summary", { text: t("settings.accountType.inactiveSummary", { n: inactive.length }), cls: "accounting-collapsible-head" });
        for (const at of inactive) renderRow(at, true, details);
      }
    };
    const renderGroupsBody = () => {
      bodyEl.empty();
      badgeEl.setText(String(draft.types.filter((at) => at.active !== false).length));
      for (const group of draft.groups) {
        this.renderAccountTypeGroup(bodyEl, group, draft, {
          onGroupLabel: (label) => {
            draft = setGroupLabel(draft, group.id, label);
            void persist2(draft);
          },
          onMoveGroup: (dir) => {
            draft = moveGroup(draft, group.id, dir);
            void persist2(draft);
            renderGroupsBody();
          },
          onRemoveGroup: () => {
            if (draft.groups.length <= 1) return;
            const fallback = draft.groups.find((g) => g.id !== group.id);
            if (!confirm(t("settings.accountType.deleteGroupConfirm", { label: group.label, fallback: fallback?.label ?? t("settings.accountType.firstRemainingGroup") }))) return;
            draft = removeGroup(draft, group.id);
            void persist2(draft, true);
            renderGroupsBody();
          },
          onRegroup: (type, label) => {
            new RegroupTypeModal(this.app, label, group.id, draft.groups, async (groupId) => {
              draft = setTypeGroup(draft, type, groupId);
              void persist2(draft);
              renderGroupsBody();
            }).open();
          },
          onMoveType: (type, dir) => {
            draft = moveType(draft, type, dir);
            void persist2(draft);
            renderGroupsBody();
          }
        });
      }
    };
    const renderList = () => {
      renderGroupsBody();
      renderTypesBody();
    };
    const refresh = async () => {
      try {
        const [draftRaw, meta] = await Promise.all([
          this.loadAccountTypeDraft(),
          this.currentAdapter().readMeta()
        ]);
        draft = draftRaw;
        accountsCache = meta.accounts;
        renderList();
      } catch (error) {
        bodyEl.empty();
        bodyEl.createEl("p", { text: t("settings.accountType.loadFailed", { msg: formatError(error) }), cls: "accounting-ledger-empty" });
      }
    };
    addTypeBtn.onclick = () => {
      new CreateAccountTypeModal(this.app, draft.groups, async (label, kind, groupId) => {
        draft = addType(draft, { label, kind, groupId });
        void persist2(draft, true);
        renderTypesBody();
        renderGroupsBody();
      }).open();
    };
    addGroupBtn.onclick = () => {
      new CreateAccountTypeGroupModal(this.app, async (label) => {
        draft = addGroup(draft, label);
        void persist2(draft, true);
        renderGroupsBody();
        renderTypesBody();
      }).open();
    };
    resetTypesBtn.onclick = () => {
      if (!confirm(t("settings.accountTypes.resetConfirm"))) return;
      draft = normalizeAccountTypeSettings({ groups: draft.groups, types: defaultAccountTypeSettings().types });
      void persist2(draft, true);
      renderList();
    };
    resetGroupsBtn.onclick = () => {
      if (!confirm(t("settings.accountType.resetConfirm"))) return;
      draft = normalizeAccountTypeSettings({ groups: defaultAccountTypeSettings().groups, types: draft.types });
      void persist2(draft, true);
      renderList();
    };
    this.refreshers.push(refresh);
    void refresh();
  }
  /** 渲染单个类型分组区块：改名 + 类型计数 + 上移/下移 + 删除分组，组内类型行（label + 重分组/上移/下移）。 */
  renderAccountTypeGroup(parent, group, draft, cb) {
    const groupIdx = draft.groups.findIndex((g) => g.id === group.id);
    const groupTypes = draft.types.filter((at) => at.groupId === group.id && at.active !== false);
    const block = parent.createDiv("accounting-at-group");
    const head = block.createDiv("accounting-at-group-head");
    const nameInput = head.createEl("input", { cls: "accounting-ledger-input accounting-at-group-name" });
    nameInput.type = "text";
    nameInput.value = displayGroupLabel2(group.id, group.label);
    nameInput.addEventListener("blur", () => {
      const raw = nameInput.value.trim();
      if (raw && raw !== nameInput.defaultValue) cb.onGroupLabel(raw);
    });
    nameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") nameInput.blur();
    });
    head.createEl("span", { text: String(groupTypes.length), cls: "accounting-ledger-badge accounting-ledger-badge-muted" });
    const actions = head.createDiv("accounting-ledger-actions");
    const upBtn = actions.createEl("button", { text: "\u2191" });
    upBtn.disabled = groupIdx <= 0;
    upBtn.setAttribute("aria-label", t("settings.accountType.moveUpGroupAria"));
    upBtn.onclick = () => cb.onMoveGroup(-1);
    const downBtn = actions.createEl("button", { text: "\u2193" });
    downBtn.disabled = groupIdx >= draft.groups.length - 1;
    downBtn.setAttribute("aria-label", t("settings.accountType.moveDownGroupAria"));
    downBtn.onclick = () => cb.onMoveGroup(1);
    const delBtn = actions.createEl("button", { text: t("settings.accountType.deleteGroupBtn"), cls: "accounting-ledger-delete" });
    delBtn.disabled = draft.groups.length <= 1;
    delBtn.onclick = () => cb.onRemoveGroup();
    const typesEl = block.createDiv("accounting-at-types");
    if (groupTypes.length === 0) {
      typesEl.createEl("div", { text: t("settings.accountType.emptyGroup"), cls: "accounting-at-empty" });
    }
    groupTypes.forEach((at, i) => {
      const row = typesEl.createDiv("accounting-at-type");
      const moveActions = row.createDiv("accounting-ledger-actions");
      const tUp = moveActions.createEl("button", { text: "\u2191" });
      tUp.disabled = i <= 0;
      tUp.setAttribute("aria-label", t("settings.accountType.moveUpTypeAria"));
      tUp.onclick = () => cb.onMoveType(at.type, -1);
      const tDown = moveActions.createEl("button", { text: "\u2193" });
      tDown.disabled = i >= groupTypes.length - 1;
      tDown.setAttribute("aria-label", t("settings.accountType.moveDownTypeAria"));
      tDown.onclick = () => cb.onMoveType(at.type, 1);
      const info = row.createDiv("accounting-at-type-info");
      const labelEl = info.createEl("span", { text: displayTypeLabel2(at.type, at.label), cls: "accounting-at-type-label" });
      const rowActions = row.createDiv("accounting-ledger-actions");
      const regroupBtn = rowActions.createEl("button", { text: t("settings.accountType.regroupBtn") });
      regroupBtn.disabled = draft.groups.length <= 1;
      regroupBtn.setAttribute("aria-label", t("settings.accountType.regroupAria"));
      regroupBtn.onclick = () => cb.onRegroup(at.type, at.label);
    });
  }
};
var CreateLedgerModal = class extends InstantCloseModal {
  constructor(app, existing, onSubmit) {
    super(app);
    this.existing = existing;
    this.onSubmit = onSubmit;
  }
  onOpen() {
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian26.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    renderCreateLedgerForm(this.contentEl, this.existing, {
      onSubmit: async (name, alias, baseCurrency) => {
        try {
          await this.onSubmit(name, alias, baseCurrency);
        } finally {
          this.close();
        }
        return true;
      },
      onCancel: () => this.close()
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
var RenameLedgerAliasModal = class extends InstantCloseModal {
  constructor(app, folder, currentAlias, onSubmit) {
    super(app);
    this.folder = folder;
    this.currentAlias = currentAlias;
    this.onSubmit = onSubmit;
  }
  input;
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian26.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    bindEnterToBlur(contentEl);
    contentEl.createEl("h2", { text: t("settings.ledger.renameAliasTitle") });
    this.input = contentEl.createEl("input", { type: "text", cls: "accounting-ledger-input" });
    this.input.value = this.currentAlias;
    this.input.placeholder = this.folder;
    const actions = contentEl.createDiv("accounting-modal-actions");
    const cancelBtn = actions.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancelBtn.onclick = () => this.close();
    const submitBtn = actions.createEl("button", { text: t("common.save"), cls: "accounting-btn-primary" });
    submitBtn.onclick = async () => {
      const alias = this.input.value.trim();
      this.close();
      await this.onSubmit(alias);
    };
    setTimeout(() => this.input.focus(), 0);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var BackupModal = class extends InstantCloseModal {
  constructor(app, backups, onAction) {
    super(app);
    this.backups = backups;
    this.onAction = onAction;
  }
  onOpen() {
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian26.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    this.render();
  }
  onClose() {
    this.contentEl.empty();
  }
  /** 删除后由调用方传入新列表，重渲染 */
  refresh(backups) {
    this.backups = backups;
    this.render();
  }
  render() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl("h2", { text: t("settings.backup.modalTitle") });
    if (this.backups.length === 0) {
      contentEl.createEl("p", { text: t("settings.backup.empty") });
    } else {
      const list = contentEl.createDiv("accounting-backup-list");
      for (const backup of this.backups) {
        const item = list.createDiv("accounting-backup-item");
        const info = item.createDiv("accounting-backup-info");
        info.createEl("div", { text: backup.name, cls: "accounting-backup-name" });
        if (backup.mtime > 0) {
          info.createEl("div", {
            text: new Date(backup.mtime).toLocaleString(),
            cls: "accounting-backup-time"
          });
        }
        const actions = item.createDiv("accounting-backup-actions");
        const restoreBtn = actions.createEl("button", { text: t("settings.backup.restoreBtn") });
        restoreBtn.onclick = () => {
          void this.onAction(backup.name, "restore");
        };
        const deleteBtn = actions.createEl("button", { text: t("common.delete"), cls: "accounting-ledger-delete" });
        deleteBtn.onclick = () => {
          void this.onAction(backup.name, "delete");
        };
      }
    }
    const closeWrap = contentEl.createDiv("accounting-modal-close");
    const closeBtn = closeWrap.createEl("button", { text: t("common.close"), cls: "accounting-btn-secondary" });
    closeBtn.onclick = () => this.close();
  }
};
var CreateCategoryModal = class extends InstantCloseModal {
  constructor(app, flow, flowTitle, placeholder, onSubmit) {
    super(app);
    this.flow = flow;
    this.flowTitle = flowTitle;
    this.placeholder = placeholder;
    this.onSubmit = onSubmit;
  }
  nameInput;
  submitBtn;
  /** 图标草稿（undefined = 不自定义，走查表/兜底）；仅 expense/income 显示选择入口（accountTag 无图标语义） */
  icon;
  iconBtn = null;
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian26.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    bindEnterToBlur(contentEl);
    contentEl.createEl("h2", { text: t("settings.category.createTitle", { title: this.flowTitle }) });
    this.nameInput = contentEl.createEl("input", { type: "text", cls: "accounting-ledger-input" });
    this.nameInput.placeholder = this.placeholder;
    const flow = this.flow;
    if (flow === "expense" || flow === "income") {
      const iconRow = contentEl.createDiv({ cls: "accounting-cat-icon-row" });
      this.iconBtn = iconRow.createEl("button", { cls: "accounting-cat-icon-btn accounting-cat-icon-btn-lg" });
      this.iconBtn.setAttribute("aria-label", t("settings.category.iconAria"));
      this.iconBtn.onclick = () => {
        new IconPickerModal(this.app, flow, this.nameInput.value.trim() || this.placeholder, this.icon, (icon) => {
          this.icon = icon;
          this.renderIconBtn();
        }).open();
      };
      iconRow.createEl("span", { text: t("settings.category.iconPickHint"), cls: "accounting-cat-icon-hint" });
      this.renderIconBtn();
    }
    const actions = contentEl.createDiv("accounting-modal-actions");
    const cancelBtn = actions.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancelBtn.onclick = () => this.close();
    this.submitBtn = actions.createEl("button", { text: t("ledger.create.submitBtn"), cls: "accounting-btn-primary" });
    this.submitBtn.disabled = true;
    this.submitBtn.onclick = async () => {
      const name = this.nameInput.value.trim();
      if (!name) return;
      this.close();
      await this.onSubmit(name, this.flow, this.icon);
    };
    this.nameInput.oninput = () => {
      this.submitBtn.disabled = !this.nameInput.value.trim();
      this.renderIconBtn();
    };
    setTimeout(() => this.nameInput.focus(), 0);
  }
  /** 图标按钮显示 = 按名字草稿 + 图标草稿解析（与保存后实际显示一致） */
  renderIconBtn() {
    if (!this.iconBtn) return;
    this.iconBtn.setText(categoryIconOf(this.nameInput.value.trim(), this.flow, this.icon));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var RenameCategoryModal = class extends InstantCloseModal {
  constructor(app, cat, onSubmit, title) {
    super(app);
    this.cat = cat;
    this.onSubmit = onSubmit;
    this.title = title;
  }
  input;
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian26.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    bindEnterToBlur(contentEl);
    contentEl.createEl("h2", { text: this.title ?? t("settings.category.renameTitle") });
    this.input = contentEl.createEl("input", { type: "text", cls: "accounting-ledger-input" });
    this.input.value = this.cat.name;
    const actions = contentEl.createDiv("accounting-modal-actions");
    const cancelBtn = actions.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancelBtn.onclick = () => this.close();
    const submitBtn = actions.createEl("button", { text: t("common.save"), cls: "accounting-btn-primary" });
    submitBtn.onclick = async () => {
      const name = this.input.value.trim();
      if (!name || name === this.cat.name) {
        this.close();
        return;
      }
      this.close();
      await this.onSubmit(name);
    };
    setTimeout(() => {
      this.input.focus();
      this.input.select();
    }, 0);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var MergeCategoryModal = class extends InstantCloseModal {
  constructor(app, from, targets, refCount, onSubmit, opts) {
    super(app);
    this.from = from;
    this.targets = targets;
    this.refCount = refCount;
    this.onSubmit = onSubmit;
    this.opts = opts;
  }
  targetSelect;
  errorEl;
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian26.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    contentEl.createEl("h2", { text: this.opts?.title ?? t("settings.category.mergeTitle") });
    contentEl.createEl("div", {
      text: this.opts?.intro ?? t("settings.category.mergeIntro", { name: this.from.name }),
      cls: "accounting-ledger-folder"
    });
    this.targetSelect = contentEl.createEl("select", { cls: "accounting-ledger-input" });
    this.targetSelect.createEl("option", { value: "", text: t("settings.category.mergeTargetPlaceholder") });
    for (const tg of this.targets) {
      this.targetSelect.createEl("option", {
        value: tg.id,
        text: tg.active === false ? t("settings.category.mergeTargetHidden", { name: tg.name }) : tg.name
      });
    }
    this.errorEl = contentEl.createEl("div", { cls: "accounting-ledger-error" });
    const actions = contentEl.createDiv("accounting-modal-actions");
    const cancelBtn = actions.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancelBtn.onclick = () => this.close();
    const submitBtn = actions.createEl("button", { text: t("settings.category.mergeSubmitBtn"), cls: "accounting-btn-primary" });
    submitBtn.onclick = async () => {
      const toId = this.targetSelect.value;
      if (!toId) {
        this.errorEl.setText(this.opts?.errNoTarget ?? t("settings.category.mergeErrNoTarget"));
        return;
      }
      const target = this.targets.find((tg) => tg.id === toId);
      const note = this.refCount > 0 ? this.opts?.confirmNoteUsed?.(this.refCount, target?.name ?? "") ?? t("settings.category.mergeConfirmUsed", { n: this.refCount, target: target?.name ?? "", from: this.from.name }) : this.opts?.confirmNoteEmpty?.() ?? t("settings.category.mergeConfirmEmpty", { from: this.from.name });
      if (!confirm(note)) return;
      this.close();
      await this.onSubmit(toId);
    };
    setTimeout(() => this.targetSelect.focus(), 0);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var RegroupTypeModal = class extends InstantCloseModal {
  constructor(app, typeLabel, currentGroupId, groups, onSubmit) {
    super(app);
    this.typeLabel = typeLabel;
    this.currentGroupId = currentGroupId;
    this.groups = groups;
    this.onSubmit = onSubmit;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian26.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    contentEl.createEl("h2", { text: t("settings.accountType.regroupTitle") });
    contentEl.createEl("div", { text: t("settings.accountType.regroupIntro", { label: this.typeLabel }), cls: "accounting-ledger-folder" });
    const list = contentEl.createDiv("accounting-backup-list");
    for (const g of this.groups) {
      const isCurrent = g.id === this.currentGroupId;
      const item = list.createDiv("accounting-backup-item");
      item.createEl("div", { text: g.label || g.id, cls: "accounting-backup-name" });
      if (isCurrent) {
        item.createEl("span", { text: t("entry.switchLedgerCurrent"), cls: "accounting-ledger-badge accounting-ledger-badge-muted" });
      } else {
        item.createEl("span", { text: "\u203A", cls: "accounting-ledger-chevron" });
        item.classList.add("accounting-ledger-pickable");
        item.onclick = async () => {
          this.close();
          await this.onSubmit(g.id);
        };
      }
    }
    const closeWrap = contentEl.createDiv("accounting-modal-close");
    const closeBtn = closeWrap.createEl("button", { text: t("common.close"), cls: "accounting-btn-secondary" });
    closeBtn.onclick = () => this.close();
  }
  onClose() {
    this.contentEl.empty();
  }
};
var CreateAccountTypeModal = class extends InstantCloseModal {
  constructor(app, groups, onSubmit) {
    super(app);
    this.groups = groups;
    this.onSubmit = onSubmit;
  }
  labelInput;
  kindSelect;
  groupSelect;
  submitBtn;
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian26.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    bindEnterToBlur(contentEl);
    contentEl.createEl("h2", { text: t("settings.accountTypes.createTitle") });
    this.labelInput = contentEl.createEl("input", { type: "text", cls: "accounting-ledger-input" });
    this.labelInput.placeholder = t("settings.accountTypes.newPlaceholder");
    this.kindSelect = contentEl.createEl("select", { cls: "accounting-ledger-input" });
    this.kindSelect.createEl("option", { text: t("accountKind.asset"), value: "asset" });
    this.kindSelect.createEl("option", { text: t("accountKind.liability"), value: "liability" });
    this.groupSelect = contentEl.createEl("select", { cls: "accounting-ledger-input" });
    for (const g of this.groups) this.groupSelect.createEl("option", { text: displayGroupLabel2(g.id, g.label) || g.id, value: g.id });
    if (this.groups[0]) this.groupSelect.value = this.groups[0].id;
    const actions = contentEl.createDiv("accounting-modal-actions");
    const cancelBtn = actions.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancelBtn.onclick = () => this.close();
    this.submitBtn = actions.createEl("button", { text: t("ledger.create.submitBtn"), cls: "accounting-btn-primary" });
    this.submitBtn.disabled = true;
    this.submitBtn.onclick = async () => {
      const label = this.labelInput.value.trim();
      if (!label) return;
      this.close();
      await this.onSubmit(label, this.kindSelect.value, this.groupSelect.value);
    };
    this.labelInput.oninput = () => {
      this.submitBtn.disabled = !this.labelInput.value.trim();
    };
    setTimeout(() => this.labelInput.focus(), 0);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var CreateAccountTypeGroupModal = class extends InstantCloseModal {
  constructor(app, onSubmit) {
    super(app);
    this.onSubmit = onSubmit;
  }
  nameInput;
  submitBtn;
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("accounting-sub-modal");
    if (!import_obsidian26.Platform.isMobile) this.modalEl.addClass("accounting-desktop");
    bindEnterToBlur(contentEl);
    contentEl.createEl("h2", { text: t("settings.accountType.createTitle") });
    this.nameInput = contentEl.createEl("input", { type: "text", cls: "accounting-ledger-input" });
    this.nameInput.placeholder = t("settings.accountType.newGroupPlaceholder");
    const actions = contentEl.createDiv("accounting-modal-actions");
    const cancelBtn = actions.createEl("button", { text: t("common.cancel"), cls: "accounting-btn-secondary" });
    cancelBtn.onclick = () => this.close();
    this.submitBtn = actions.createEl("button", { text: t("ledger.create.submitBtn"), cls: "accounting-btn-primary" });
    this.submitBtn.disabled = true;
    this.submitBtn.onclick = async () => {
      const label = this.nameInput.value.trim();
      if (!label) return;
      this.close();
      await this.onSubmit(label);
    };
    this.nameInput.oninput = () => {
      this.submitBtn.disabled = !this.nameInput.value.trim();
    };
    setTimeout(() => this.nameInput.focus(), 0);
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/main.ts
var DEFAULT_SETTINGS = {
  dataSubdir: "data",
  autoOpenOnStartup: true,
  onboardingCompleted: false,
  locale: defaultLocale,
  accountGroupingMode: {},
  accountPlanGroupingMode: {},
  hideInAppSettings: false
};
var AccountingPlugin = class extends import_obsidian27.Plugin {
  settingsTab;
  /** 引导期间的背景设置页（应用主界面）；引导完成后按需刷新/关闭，避免双 Modal 堆叠。 */
  onboardingBackdrop = null;
  /** 当前已打开的设置页实例（设置页同时只存一个）。切账本时优先就地 reattach 它而非重开，消除整页闪屏。 */
  currentSettingsModal = null;
  /** 账本密码门禁：会话级已解锁账本（仅内存，切离即失效、不落盘不同步）。null=未解锁设密账本。 */
  unlockedLedger = null;
  /** 解锁失败退避计数（仅内存，会话内累计）。 */
  unlockFailures = 0;
  async onload() {
    await this.loadSettings();
    initLogger(this.app.vault);
    this.addSettingTab(new AccountingNativeSettingTab(this.app, this));
    this.addCommand({ id: "open-diaglog", name: t("cmd.diaglog"), icon: "scroll-text", callback: () => new DiagLogModal(this.app).open() });
    this.addCommand({
      id: "open",
      name: t("cmd.open"),
      icon: "coins",
      callback: () => this.openEntryFresh()
    });
    this.addRibbonIcon("coins", t("cmd.open"), () => this.openEntryFresh());
    this.registerObsidianProtocolHandler("honey-ledger-entry", () => {
      const go = () => void this.openEntryFresh();
      if (this.app.workspace.layoutReady) go();
      else this.app.workspace.onLayoutReady(go);
    });
    this.app.workspace.onLayoutReady(() => {
      void (async () => {
        try {
          await this.autoMigrateLedgerDirs();
        } catch (error) {
          pluginLogger.error("migrate", "\u81EA\u52A8\u8FC1\u79FB\u8D26\u672C\u5931\u8D25", { err: String(error) });
        }
        try {
          await this.selfHealActiveLedger();
        } catch (error) {
          pluginLogger.error("selfheal", "\u81EA\u6108\u5F53\u524D\u8D26\u672C\u5931\u8D25", { err: String(error) });
        }
        if (!this.settings.onboardingCompleted) {
          this.showOnboardingModal();
        } else if (this.settings.autoOpenOnStartup) {
          void this.openEntryFresh();
        }
      })();
    });
  }
  adapter() {
    return new ObsidianDataAdapter(this.app.vault, this.settings.dataSubdir, this);
  }
  /** 检测 vault 中是否已存在账本（任意子目录包含 transactions.jsonl） */
  async hasExistingLedger() {
    const adapter = this.adapter();
    const ledgers = await adapter.listLedgers();
    return ledgers.length > 0;
  }
  /** 显示首次启动引导：先打开设置页（应用主界面）作背景，再在其上弹出引导 Modal——
   *  避免引导孤立悬空在 Obsidian 笔记视图之上。命令/ribbon 已在 onload 注册，此处不 await。 */
  showOnboardingModal() {
    const adapter = this.adapter();
    this.onboardingBackdrop = this.openSettings();
    try {
      new OnboardingModal(
        this.app,
        adapter,
        (result) => {
          void this.handleOnboardingResult(result);
        },
        // 语言切换：setLocale（幂等，onboardingModal 内已先调）+ 持久化到 settings
        async (locale) => {
          this.settings.locale = locale;
          setLocale(locale);
          await this.saveSettings();
        }
      ).open();
    } catch (error) {
      pluginLogger.error("onboarding", "\u663E\u793A\u5F15\u5BFC Modal \u5931\u8D25", { err: String(error) });
    }
  }
  /** 引导完成：落盘标记与所选账本，并重建 settingsTab。
   *  账本变更时刷新背景设置页（新页叠在上层、旧背景页在下层 detach，无闪屏）。
   *  skipped（用户「关闭」引导）= 退出记账程序：不标完成、不建账本、不进主界面，
   *  只关背景设置页回 Obsidian，下次启动或点 ribbon 会重新引导。 */
  async handleOnboardingResult(result) {
    if (result.action === "skipped") {
      this.onboardingBackdrop?.close();
      this.onboardingBackdrop = null;
      return;
    }
    let ledgerChanged = false;
    try {
      this.settings.onboardingCompleted = true;
      if (result.ledger && result.ledger !== this.settings.dataSubdir) {
        this.settings.dataSubdir = result.ledger;
        ledgerChanged = true;
      }
      await this.saveSettings();
      if (ledgerChanged) {
        const adapter = new ObsidianDataAdapter(this.app.vault, this.settings.dataSubdir, this);
        this.settingsTab = new AccountingSettings(this.app, this, adapter);
      }
    } catch (error) {
      pluginLogger.error("onboarding", "\u5F15\u5BFC\u5B8C\u6210\u5904\u7406\u5931\u8D25", { err: String(error) });
    }
    if (ledgerChanged) {
      this.openSettings();
      this.onboardingBackdrop?.close();
    }
    this.onboardingBackdrop = null;
  }
  /** 自动把 vault 根下散落的历史账本目录收纳到 .honey-ledger/（幂等、静默；仅成功/失败给 Notice）。 */
  async autoMigrateLedgerDirs() {
    try {
      const adapter = this.adapter();
      const { migrated, failed } = await adapter.migrateLedgerDirs();
      if (migrated.length === 0 && failed.length === 0) return;
      if (migrated.length > 0) {
        new import_obsidian27.Notice(t("notice.migratedN", { n: migrated.length }));
        new import_obsidian27.Notice(t("notice.migratedDesktopHint"), 1e4);
      }
      if (failed.length > 0) {
        new import_obsidian27.Notice(t("notice.migrateFailed", { n: failed.length, list: failed.join(", ") }));
      }
    } catch (error) {
      console.error("\u81EA\u52A8\u8FC1\u79FB\u8D26\u672C\u5931\u8D25:", error);
    }
  }
  /** 自愈当前账本：若 dataSubdir 不在可用账本列表中（目录丢失 / transactions.jsonl 缺失 / 桌面端改名 / iCloud 未同步），
   *  且存在其它可用账本，则切到第一个并落盘，避免「有可用账本却没选中」的悬空状态。
   *  全量纠正并给 Notice 透明告知；正常状态下零影响。 */
  async selfHealActiveLedger() {
    const adapter = this.adapter();
    const ledgers = await adapter.listLedgers();
    if (ledgers.length === 0) return;
    const cur = this.settings.dataSubdir;
    if (cur && ledgers.includes(cur)) return;
    const target = ledgers[0];
    const alias = await adapter.readLedgerAlias(target);
    this.settings.dataSubdir = target;
    await this.saveSettings();
    this.settingsTab = new AccountingSettings(this.app, this, new ObsidianDataAdapter(this.app.vault, this.settings.dataSubdir, this));
    new import_obsidian27.Notice(t("notice.selfHealed", { alias }));
  }
  /** 导航上下文：三个目标的打开回调，注入到各 Modal 使其底部导航条可用。public 供设置页「查看」跳转复用。 */
  navCtx(adapter) {
    return {
      openList: (accountId, slide, drillDown, drill, onDataChanged, onOpened) => openList(this.app, adapter, this.navCtx(adapter), accountId, slide, void 0, drillDown, drill, onDataChanged, this.switchLedgerAndReopenList, onOpened),
      openEntry: (slide, presetAccountId, onOpened) => {
        void openEntry(this.app, adapter, void 0, this.navCtx(adapter), slide, this.switchLedgerAndReopen, () => this.settingsTab.showRecurring(), onOpened, presetAccountId);
      },
      openBalance: (slide, onOpened) => openBalance(this.app, adapter, this.navCtx(adapter), slide, this.switchLedgerAndReopenBalance, onOpened),
      openReport: (slide, onOpened) => openReport(this.app, adapter, this.navCtx(adapter), slide, this.switchLedgerAndReopenReport, onOpened),
      openSettings: (slide, onOpened) => {
        const modal = openSettings(this.app, this.settingsTab, this.navCtx(adapter), slide, this.switchLedgerAndReopenSettings, onOpened);
        this.currentSettingsModal = modal;
      }
    };
  }
  /** 从外部入口（命令/ribbon/启动/引导完成）打开记账界面：清会话级解锁态后走门禁，
   *  确保关闭记账界面再进设密账本会重新弹密码（design 选 A：记账界面退出即算离开，回账本必重输）。 */
  async openEntryFresh(onOpened) {
    if (!this.settings.onboardingCompleted) {
      this.showOnboardingModal();
      return;
    }
    this.unlockedLedger = null;
    await this.openEntry(onOpened);
  }
  async openEntry(onOpened) {
    if (!await this.ensureCurrentUnlocked()) return;
    const adapter = this.adapter();
    await openEntry(this.app, adapter, void 0, this.navCtx(adapter), void 0, this.switchLedgerAndReopen, () => this.settingsTab.showRecurring(), onOpened);
    void this.tryAutoRefreshRates(adapter);
    await this.runStartupBackfill(adapter);
    void this.tryAutoBackup(adapter);
  }
  /** 机会式自动备份：读配置 → 超间隔则 backup('auto') → 按 keep 清理最旧 auto。
   *  空账本 / 关闭 / 未到间隔均跳过；失败静默（仅诊断日志）。 */
  async tryAutoBackup(adapter) {
    try {
      const config = await adapter.readBackupConfig();
      if (!config.backupEnabled) return;
      const events = await adapter.loadLog();
      if (events.length === 0) return;
      let backups = await adapter.listBackups();
      const lastBackupMs = backups.reduce((m, b) => Math.max(m, b.mtime), 0);
      if (shouldAutoBackup({ lastBackupMs, nowMs: Date.now(), config })) {
        await adapter.backup("auto");
        backups = await adapter.listBackups();
      }
      const toPrune = selectAutoBackupsToPrune(backups, config.backupKeep);
      for (const p of toPrune) {
        await adapter.deleteBackup(p.name);
      }
    } catch (e) {
      pluginLogger.warn("backup", "\u81EA\u52A8\u5907\u4EFD\u5931\u8D25", { err: String(e) });
    }
  }
  /** 自动刷新汇率：autoRefresh 开启且距上次成功刷新已过设定间隔（默认 7 天）时后台刷新（静默，失败不提示） */
  async tryAutoRefreshRates(adapter) {
    try {
      const cfg = await adapter.readRateConfig();
      if (!isRateRefreshDue(cfg, Date.now())) return;
      const baseCurrency = await adapter.readBaseCurrency();
      const url = `https://api.frankfurter.app/latest?from=${baseCurrency.toUpperCase()}`;
      const resp = await (0, import_obsidian27.requestUrl)({ url, method: "GET" });
      const fetched = parseRateResponse(resp.json, baseCurrency, nowISO());
      if (!fetched) return;
      const rates = await adapter.readRates();
      const { merged, updated } = mergeRatesByVisible(rates, fetched, Object.keys(rates));
      if (updated === 0) return;
      await adapter.writeRates(merged, "online");
      await adapter.writeRateConfig({ ...cfg, lastSuccess: nowISO() });
      pluginLogger.info("rates", `\u81EA\u52A8\u5237\u65B0\u6C47\u7387\uFF1A\u5DF2\u66F4\u65B0 ${updated} \u4E2A\u5E01\u79CD`);
    } catch (e) {
      pluginLogger.warn("rates", "\u81EA\u52A8\u5237\u65B0\u6C47\u7387\u5931\u8D25", { err: String(e) });
    }
  }
  /** 启动回填：扫描周期账规则并自动生成到期交易（仅运行一次） */
  async runStartupBackfill(adapter) {
    try {
      const [rules, events] = await Promise.all([adapter.readRecurringRules(), adapter.loadLog()]);
      const existingIds = new Set(events.filter((e) => e.op === "upsert").map((e) => e.id));
      const generated = generateDueRecurringEvents(rules, existingIds, /* @__PURE__ */ new Date());
      if (generated.length > 0) {
        await adapter.appendEvents(generated);
        pluginLogger.info("backfill", `\u542F\u52A8\u56DE\u586B\uFF1A\u81EA\u52A8\u751F\u6210 ${generated.length} \u7B14\u5468\u671F\u8D26\u4EA4\u6613`);
      }
    } catch (error) {
      pluginLogger.error("backfill", "\u542F\u52A8\u56DE\u586B\u5468\u671F\u8D26\u5931\u8D25", { err: String(error) });
    }
  }
  /** 切换账本（实际执行）：更新当前 dataSubdir 并落盘、清解锁态（切离即失效，design D6 选 A）。
   *  目标页的重开由各调用方用新 adapter 完成（重建 navCtx），与记账页切换同一根基。 */
  doSwitchLedger(newSubdir) {
    this.settings.dataSubdir = newSubdir;
    this.unlockedLedger = newSubdir;
    void this.saveSettings();
  }
  /** 解锁弹窗（含失败退避）。成功返回 true；取消返回 false。
   *  fromEntry=true 表示从入口（openEntry/启动）进入、无已加载业务页 → 取消时打开账本选择 Modal 让用户换账本（对齐桌面 cancelUnlock）；
   *  fromEntry=false 表示切换途中、底层已有业务页 → 取消时停留原账本。 */
  async promptUnlock(alias, passwordHash, fromEntry = false) {
    if (this.unlockFailures > 0) {
      const delay = Math.min(this.unlockFailures, 5) * 1e3;
      await new Promise((r) => setTimeout(r, delay));
    }
    const result = await new Promise((resolve) => {
      new LedgerPasswordModal(
        this.app,
        { mode: "unlock", alias },
        async (values) => {
          const ok2 = await verifyLedgerPassword(values.new, passwordHash);
          if (!ok2) {
            this.unlockFailures += 1;
            return t("settings.password.wrong");
          }
          this.unlockFailures = 0;
          resolve({ password: values.new });
          return null;
        },
        () => resolve(null)
      ).open();
    });
    if (result === null && fromEntry) {
      this.openLedgerPickerAfterUnlockCancel();
    }
    return result !== null;
  }
  /** 解锁取消后（入口场景）打开账本选择 Modal：选定账本后走 gateAndSwitch（设密则再弹密码），不切换则停留。
   *  复用 LedgerSwitchModal（与顶部账本胶囊同一选择浮层）。 */
  openLedgerPickerAfterUnlockCancel() {
    const adapter = this.adapter();
    void (async () => {
      try {
        const names = await adapter.listLedgers();
        if (names.length === 0) return;
        const ledgers = await Promise.all(
          names.map(async (name) => ({ name, alias: await adapter.readLedgerAlias(name) }))
        );
        new LedgerSwitchModal(this.app, adapter.activeLedger, ledgers, (name) => {
          void this.gateAndSwitch(name).then((ok2) => {
            if (ok2) void this.openEntry();
          });
        }).open();
      } catch {
      }
    })();
  }
  /** 当前账本若设密且本会话未解锁 → 弹解锁框；返回是否可继续访问。
   *  由入口 openEntry/启动调用，取消时打开账本选择（对齐桌面 cancelUnlock）。 */
  async ensureCurrentUnlocked() {
    const cur = this.settings.dataSubdir;
    if (this.unlockedLedger === cur) return true;
    const adapter = this.adapter();
    const { meta, alias } = await adapter.readLedgerUnlockInfo(cur);
    if (!meta) {
      this.unlockedLedger = cur;
      return true;
    }
    const ok2 = await this.promptUnlock(alias, meta.passwordHash, true);
    if (ok2) this.unlockedLedger = cur;
    return ok2;
  }
  /** 门禁判定：目标设密且本会话未解锁 → 弹解锁框；返回是否可继续切换。 */
  async gateAndSwitch(newSubdir) {
    if (newSubdir === this.settings.dataSubdir) return true;
    const adapter = this.adapter();
    const { meta, alias } = await adapter.readLedgerUnlockInfo(newSubdir);
    if (!meta) {
      this.doSwitchLedger(newSubdir);
      return true;
    }
    if (this.unlockedLedger === newSubdir) return true;
    const ok2 = await this.promptUnlock(alias, meta.passwordHash);
    if (!ok2) return false;
    this.doSwitchLedger(newSubdir);
    return true;
  }
  /** 记一笔顶部切换账本：用新 dataSubdir 重开记一笔（新 adapter、新 navCtx）。onOpened 由胶囊路径传入：
   *  关旧页推迟到新页 onOpen（openEntry 异步 await readMeta），避免底层闪现（与导航条切换同模式）。 */
  switchLedgerAndReopen = async (newSubdir, onOpened) => {
    if (!await this.gateAndSwitch(newSubdir)) return;
    void this.openEntry(onOpened);
  };
  /** 流水页顶部切换账本：用新 dataSubdir 重开流水页（新 adapter、新 navCtx）。onOpened 由胶囊路径传入：
   *  关旧页推迟到新页 onOpen（与导航条切换同模式），避免底层闪现。 */
  switchLedgerAndReopenList = async (newSubdir, onOpened) => {
    if (!await this.gateAndSwitch(newSubdir)) return;
    const adapter = this.adapter();
    openList(this.app, adapter, this.navCtx(adapter), void 0, void 0, void 0, void 0, void 0, void 0, this.switchLedgerAndReopenList, onOpened);
  };
  /** 余额页顶部切换账本：用新 dataSubdir 重开余额页（新 adapter、新 navCtx）。onOpened 由胶囊路径传入：
   *  关旧页推迟到新页 onOpen（与导航条切换同模式），避免底层闪现。 */
  switchLedgerAndReopenBalance = async (newSubdir, onOpened) => {
    if (!await this.gateAndSwitch(newSubdir)) return;
    const adapter = this.adapter();
    openBalance(this.app, adapter, this.navCtx(adapter), void 0, this.switchLedgerAndReopenBalance, onOpened);
  };
  /** 报表页顶部切换账本：用新 dataSubdir 重开报表页（新 adapter、新 navCtx）。onOpened 由胶囊路径传入：
   *  关旧页推迟到新页 onOpen（与导航条切换同模式），避免底层闪现。 */
  switchLedgerAndReopenReport = async (newSubdir, onOpened) => {
    if (!await this.gateAndSwitch(newSubdir)) return;
    const adapter = this.adapter();
    openReport(this.app, adapter, this.navCtx(adapter), void 0, this.switchLedgerAndReopenReport, onOpened);
  };
  /** 设置页切换账本：在场则就地 reattach（重绑 navBar + 各 panel refresh），消除整页重开闪屏；
   *  无在场设置页才回退到重开。dataSubdir 已由 gateAndSwitch→doSwitchLedger 落盘，reattach 用最新 adapter。
   *  onOpened（关旧页回调）是「重开」模式语义，就地 reattach 下同一 Modal 不需要关自己，忽略。 */
  switchLedgerAndReopenSettings = async (newSubdir, onOpened) => {
    if (!await this.gateAndSwitch(newSubdir)) return;
    const modal = this.currentSettingsModal;
    if (modal?.settingsOpen) {
      await modal.reattach(this.navCtx(this.adapter()));
      return;
    }
    this.openSettings(onOpened);
  };
  /** 打开设置页（全屏 Modal）：每次用最新 dataSubdir 重建 adapter，导航条与切换账本回调均绑定到该新 adapter。
   *  返回实例，供引导背景页按需 close。public 供原生设置页「打开应用内设置页」按钮复用
   *  （隐藏应用内设置页入口后，这是唯一显式入口）。 */
  openSettings(onOpened) {
    const adapter = this.adapter();
    const modal = openSettings(this.app, this.settingsTab, this.navCtx(adapter), void 0, this.switchLedgerAndReopenSettings, onOpened);
    this.currentSettingsModal = modal;
    return modal;
  }
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    this.settings.dataSubdir = ObsidianDataAdapter.formatLedgerName(this.settings.dataSubdir || "");
    this.settings.locale = resolveLocale(this.settings.locale);
    setLocale(this.settings.locale);
    this.settings.accountGroupingMode = resolveAccountGroupingMap(this.settings.accountGroupingMode, this.settings.dataSubdir);
    initAccountGroupingMode(() => this.settings.dataSubdir, this.settings.accountGroupingMode, async (ledger, m) => {
      this.settings.accountGroupingMode = { ...this.settings.accountGroupingMode, [ledger]: m };
      await this.saveSettings();
    });
    this.settings.accountPlanGroupingMode = resolvePlanGroupingMap(this.settings.accountPlanGroupingMode, this.settings.dataSubdir);
    initPlanGrouping(() => this.settings.dataSubdir, this.settings.accountPlanGroupingMode, async (ledger, m) => {
      this.settings.accountPlanGroupingMode = { ...this.settings.accountPlanGroupingMode, [ledger]: m };
      await this.saveSettings();
    });
    setInAppSettingsHidden(this.settings.hideInAppSettings);
    const adapter = new ObsidianDataAdapter(this.app.vault, this.settings.dataSubdir, this);
    this.settingsTab = new AccountingSettings(this.app, this, adapter);
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
};
