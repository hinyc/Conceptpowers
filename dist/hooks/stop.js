#!/usr/bin/env node
import { createRequire as __cpCreateRequire } from 'node:module';
const require = __cpCreateRequire(import.meta.url);
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/init/scaffold.ts
import { mkdir as mkdir2, writeFile as writeFile2, access, stat as statDocument } from "node:fs/promises";

// src/paths.ts
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
var CP_REL = "docs/conceptpowers";
var REFERENCE_REL = `${CP_REL}/reference`;
var CASE_INSENSITIVE_FS = process.platform === "darwin" || process.platform === "win32";
function cpPaths(root) {
  const base = join(root, CP_REL);
  return {
    base,
    initFile: join(base, "init.json"),
    features: join(base, "features"),
    reference: join(base, "reference"),
    conceptsData: join(base, "concepts", "data"),
    conceptsViewer: join(base, "concepts", "viewer"),
    architecture: join(base, "architecture"),
    infra: join(base, "infra"),
    mappingCache: join(base, ".cache", "mapping.json"),
    cssTarget: join(base, "concepts", "viewer", "assets", "concept.css"),
    // 확정 개념이 검토 중으로 내려가기 직전의 승인본 보관소(개념 목록 data/와 섞이지 않게 따로 둔다)
    approvedDir: join(base, "concepts", ".approved"),
    alignmentDir: join(base, "concepts", ".alignment"),
    alignmentLock: join(base, "concepts", ".alignment", "alignment.lock.json"),
    // 예전 한 파일 이력(읽기 전용) — 새 기록은 alignmentHistoryDir에 기록마다 파일로 더한다.
    alignmentHistory: join(base, "concepts", ".alignment", "history.json"),
    alignmentHistoryDir: join(base, "concepts", ".alignment", "history"),
    alignmentLastCommit: join(base, "concepts", ".alignment", "last-commit"),
    pendingConflicts: join(base, "concepts", ".alignment", "pending-conflicts.json"),
    attestFile: join(base, "concepts", ".alignment", "attest.json"),
    testReviewFile: join(base, "concepts", ".alignment", "test-review.json"),
    noCodeFile: join(base, "concepts", ".alignment", "no-code.json"),
    referenceLock: join(base, "concepts", ".alignment", "reference.lock.json"),
    // 초록으로 올린 기록 — 누가(사람·자동 승인) 어느 지문을 확정했는지(human-owns-contract)
    settledFile: join(base, "concepts", ".alignment", "settled.json")
  };
}

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/external.js
var external_exports = {};
__export(external_exports, {
  BRAND: () => BRAND,
  DIRTY: () => DIRTY,
  EMPTY_PATH: () => EMPTY_PATH,
  INVALID: () => INVALID,
  NEVER: () => NEVER,
  OK: () => OK,
  ParseStatus: () => ParseStatus,
  Schema: () => ZodType,
  ZodAny: () => ZodAny,
  ZodArray: () => ZodArray,
  ZodBigInt: () => ZodBigInt,
  ZodBoolean: () => ZodBoolean,
  ZodBranded: () => ZodBranded,
  ZodCatch: () => ZodCatch,
  ZodDate: () => ZodDate,
  ZodDefault: () => ZodDefault,
  ZodDiscriminatedUnion: () => ZodDiscriminatedUnion,
  ZodEffects: () => ZodEffects,
  ZodEnum: () => ZodEnum,
  ZodError: () => ZodError,
  ZodFirstPartyTypeKind: () => ZodFirstPartyTypeKind,
  ZodFunction: () => ZodFunction,
  ZodIntersection: () => ZodIntersection,
  ZodIssueCode: () => ZodIssueCode,
  ZodLazy: () => ZodLazy,
  ZodLiteral: () => ZodLiteral,
  ZodMap: () => ZodMap,
  ZodNaN: () => ZodNaN,
  ZodNativeEnum: () => ZodNativeEnum,
  ZodNever: () => ZodNever,
  ZodNull: () => ZodNull,
  ZodNullable: () => ZodNullable,
  ZodNumber: () => ZodNumber,
  ZodObject: () => ZodObject,
  ZodOptional: () => ZodOptional,
  ZodParsedType: () => ZodParsedType,
  ZodPipeline: () => ZodPipeline,
  ZodPromise: () => ZodPromise,
  ZodReadonly: () => ZodReadonly,
  ZodRecord: () => ZodRecord,
  ZodSchema: () => ZodType,
  ZodSet: () => ZodSet,
  ZodString: () => ZodString,
  ZodSymbol: () => ZodSymbol,
  ZodTransformer: () => ZodEffects,
  ZodTuple: () => ZodTuple,
  ZodType: () => ZodType,
  ZodUndefined: () => ZodUndefined,
  ZodUnion: () => ZodUnion,
  ZodUnknown: () => ZodUnknown,
  ZodVoid: () => ZodVoid,
  addIssueToContext: () => addIssueToContext,
  any: () => anyType,
  array: () => arrayType,
  bigint: () => bigIntType,
  boolean: () => booleanType,
  coerce: () => coerce,
  custom: () => custom,
  date: () => dateType,
  datetimeRegex: () => datetimeRegex,
  defaultErrorMap: () => en_default,
  discriminatedUnion: () => discriminatedUnionType,
  effect: () => effectsType,
  enum: () => enumType,
  function: () => functionType,
  getErrorMap: () => getErrorMap,
  getParsedType: () => getParsedType,
  instanceof: () => instanceOfType,
  intersection: () => intersectionType,
  isAborted: () => isAborted,
  isAsync: () => isAsync,
  isDirty: () => isDirty,
  isValid: () => isValid,
  late: () => late,
  lazy: () => lazyType,
  literal: () => literalType,
  makeIssue: () => makeIssue,
  map: () => mapType,
  nan: () => nanType,
  nativeEnum: () => nativeEnumType,
  never: () => neverType,
  null: () => nullType,
  nullable: () => nullableType,
  number: () => numberType,
  object: () => objectType,
  objectUtil: () => objectUtil,
  oboolean: () => oboolean,
  onumber: () => onumber,
  optional: () => optionalType,
  ostring: () => ostring,
  pipeline: () => pipelineType,
  preprocess: () => preprocessType,
  promise: () => promiseType,
  quotelessJson: () => quotelessJson,
  record: () => recordType,
  set: () => setType,
  setErrorMap: () => setErrorMap,
  strictObject: () => strictObjectType,
  string: () => stringType,
  symbol: () => symbolType,
  transformer: () => effectsType,
  tuple: () => tupleType,
  undefined: () => undefinedType,
  union: () => unionType,
  unknown: () => unknownType,
  util: () => util,
  void: () => voidType
});

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/helpers/util.js
var util;
(function(util2) {
  util2.assertEqual = (_) => {
  };
  function assertIs(_arg) {
  }
  util2.assertIs = assertIs;
  function assertNever(_x) {
    throw new Error();
  }
  util2.assertNever = assertNever;
  util2.arrayToEnum = (items) => {
    const obj = {};
    for (const item of items) {
      obj[item] = item;
    }
    return obj;
  };
  util2.getValidEnumValues = (obj) => {
    const validKeys = util2.objectKeys(obj).filter((k) => typeof obj[obj[k]] !== "number");
    const filtered = {};
    for (const k of validKeys) {
      filtered[k] = obj[k];
    }
    return util2.objectValues(filtered);
  };
  util2.objectValues = (obj) => {
    return util2.objectKeys(obj).map(function(e) {
      return obj[e];
    });
  };
  util2.objectKeys = typeof Object.keys === "function" ? (obj) => Object.keys(obj) : (object) => {
    const keys = [];
    for (const key in object) {
      if (Object.prototype.hasOwnProperty.call(object, key)) {
        keys.push(key);
      }
    }
    return keys;
  };
  util2.find = (arr, checker) => {
    for (const item of arr) {
      if (checker(item))
        return item;
    }
    return void 0;
  };
  util2.isInteger = typeof Number.isInteger === "function" ? (val) => Number.isInteger(val) : (val) => typeof val === "number" && Number.isFinite(val) && Math.floor(val) === val;
  function joinValues(array, separator = " | ") {
    return array.map((val) => typeof val === "string" ? `'${val}'` : val).join(separator);
  }
  util2.joinValues = joinValues;
  util2.jsonStringifyReplacer = (_, value2) => {
    if (typeof value2 === "bigint") {
      return value2.toString();
    }
    return value2;
  };
})(util || (util = {}));
var objectUtil;
(function(objectUtil2) {
  objectUtil2.mergeShapes = (first, second) => {
    return {
      ...first,
      ...second
      // second overwrites first
    };
  };
})(objectUtil || (objectUtil = {}));
var ZodParsedType = util.arrayToEnum([
  "string",
  "nan",
  "number",
  "integer",
  "float",
  "boolean",
  "date",
  "bigint",
  "symbol",
  "function",
  "undefined",
  "null",
  "array",
  "object",
  "unknown",
  "promise",
  "void",
  "never",
  "map",
  "set"
]);
var getParsedType = (data) => {
  const t = typeof data;
  switch (t) {
    case "undefined":
      return ZodParsedType.undefined;
    case "string":
      return ZodParsedType.string;
    case "number":
      return Number.isNaN(data) ? ZodParsedType.nan : ZodParsedType.number;
    case "boolean":
      return ZodParsedType.boolean;
    case "function":
      return ZodParsedType.function;
    case "bigint":
      return ZodParsedType.bigint;
    case "symbol":
      return ZodParsedType.symbol;
    case "object":
      if (Array.isArray(data)) {
        return ZodParsedType.array;
      }
      if (data === null) {
        return ZodParsedType.null;
      }
      if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
        return ZodParsedType.promise;
      }
      if (typeof Map !== "undefined" && data instanceof Map) {
        return ZodParsedType.map;
      }
      if (typeof Set !== "undefined" && data instanceof Set) {
        return ZodParsedType.set;
      }
      if (typeof Date !== "undefined" && data instanceof Date) {
        return ZodParsedType.date;
      }
      return ZodParsedType.object;
    default:
      return ZodParsedType.unknown;
  }
};

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/ZodError.js
var ZodIssueCode = util.arrayToEnum([
  "invalid_type",
  "invalid_literal",
  "custom",
  "invalid_union",
  "invalid_union_discriminator",
  "invalid_enum_value",
  "unrecognized_keys",
  "invalid_arguments",
  "invalid_return_type",
  "invalid_date",
  "invalid_string",
  "too_small",
  "too_big",
  "invalid_intersection_types",
  "not_multiple_of",
  "not_finite"
]);
var quotelessJson = (obj) => {
  const json = JSON.stringify(obj, null, 2);
  return json.replace(/"([^"]+)":/g, "$1:");
};
var ZodError = class _ZodError extends Error {
  get errors() {
    return this.issues;
  }
  constructor(issues) {
    super();
    this.issues = [];
    this.addIssue = (sub) => {
      this.issues = [...this.issues, sub];
    };
    this.addIssues = (subs = []) => {
      this.issues = [...this.issues, ...subs];
    };
    const actualProto = new.target.prototype;
    if (Object.setPrototypeOf) {
      Object.setPrototypeOf(this, actualProto);
    } else {
      this.__proto__ = actualProto;
    }
    this.name = "ZodError";
    this.issues = issues;
  }
  format(_mapper) {
    const mapper = _mapper || function(issue) {
      return issue.message;
    };
    const fieldErrors = { _errors: [] };
    const processError = (error) => {
      for (const issue of error.issues) {
        if (issue.code === "invalid_union") {
          issue.unionErrors.map(processError);
        } else if (issue.code === "invalid_return_type") {
          processError(issue.returnTypeError);
        } else if (issue.code === "invalid_arguments") {
          processError(issue.argumentsError);
        } else if (issue.path.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < issue.path.length) {
            const el = issue.path[i];
            const terminal = i === issue.path.length - 1;
            if (!terminal) {
              curr[el] = curr[el] || { _errors: [] };
            } else {
              curr[el] = curr[el] || { _errors: [] };
              curr[el]._errors.push(mapper(issue));
            }
            curr = curr[el];
            i++;
          }
        }
      }
    };
    processError(this);
    return fieldErrors;
  }
  static assert(value2) {
    if (!(value2 instanceof _ZodError)) {
      throw new Error(`Not a ZodError: ${value2}`);
    }
  }
  toString() {
    return this.message;
  }
  get message() {
    return JSON.stringify(this.issues, util.jsonStringifyReplacer, 2);
  }
  get isEmpty() {
    return this.issues.length === 0;
  }
  flatten(mapper = (issue) => issue.message) {
    const fieldErrors = {};
    const formErrors = [];
    for (const sub of this.issues) {
      if (sub.path.length > 0) {
        const firstEl = sub.path[0];
        fieldErrors[firstEl] = fieldErrors[firstEl] || [];
        fieldErrors[firstEl].push(mapper(sub));
      } else {
        formErrors.push(mapper(sub));
      }
    }
    return { formErrors, fieldErrors };
  }
  get formErrors() {
    return this.flatten();
  }
};
ZodError.create = (issues) => {
  const error = new ZodError(issues);
  return error;
};

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/locales/en.js
var errorMap = (issue, _ctx) => {
  let message;
  switch (issue.code) {
    case ZodIssueCode.invalid_type:
      if (issue.received === ZodParsedType.undefined) {
        message = "Required";
      } else {
        message = `Expected ${issue.expected}, received ${issue.received}`;
      }
      break;
    case ZodIssueCode.invalid_literal:
      message = `Invalid literal value, expected ${JSON.stringify(issue.expected, util.jsonStringifyReplacer)}`;
      break;
    case ZodIssueCode.unrecognized_keys:
      message = `Unrecognized key(s) in object: ${util.joinValues(issue.keys, ", ")}`;
      break;
    case ZodIssueCode.invalid_union:
      message = `Invalid input`;
      break;
    case ZodIssueCode.invalid_union_discriminator:
      message = `Invalid discriminator value. Expected ${util.joinValues(issue.options)}`;
      break;
    case ZodIssueCode.invalid_enum_value:
      message = `Invalid enum value. Expected ${util.joinValues(issue.options)}, received '${issue.received}'`;
      break;
    case ZodIssueCode.invalid_arguments:
      message = `Invalid function arguments`;
      break;
    case ZodIssueCode.invalid_return_type:
      message = `Invalid function return type`;
      break;
    case ZodIssueCode.invalid_date:
      message = `Invalid date`;
      break;
    case ZodIssueCode.invalid_string:
      if (typeof issue.validation === "object") {
        if ("includes" in issue.validation) {
          message = `Invalid input: must include "${issue.validation.includes}"`;
          if (typeof issue.validation.position === "number") {
            message = `${message} at one or more positions greater than or equal to ${issue.validation.position}`;
          }
        } else if ("startsWith" in issue.validation) {
          message = `Invalid input: must start with "${issue.validation.startsWith}"`;
        } else if ("endsWith" in issue.validation) {
          message = `Invalid input: must end with "${issue.validation.endsWith}"`;
        } else {
          util.assertNever(issue.validation);
        }
      } else if (issue.validation !== "regex") {
        message = `Invalid ${issue.validation}`;
      } else {
        message = "Invalid";
      }
      break;
    case ZodIssueCode.too_small:
      if (issue.type === "array")
        message = `Array must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `more than`} ${issue.minimum} element(s)`;
      else if (issue.type === "string")
        message = `String must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `over`} ${issue.minimum} character(s)`;
      else if (issue.type === "number")
        message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
      else if (issue.type === "bigint")
        message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
      else if (issue.type === "date")
        message = `Date must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(issue.minimum))}`;
      else
        message = "Invalid input";
      break;
    case ZodIssueCode.too_big:
      if (issue.type === "array")
        message = `Array must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `less than`} ${issue.maximum} element(s)`;
      else if (issue.type === "string")
        message = `String must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `under`} ${issue.maximum} character(s)`;
      else if (issue.type === "number")
        message = `Number must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
      else if (issue.type === "bigint")
        message = `BigInt must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
      else if (issue.type === "date")
        message = `Date must be ${issue.exact ? `exactly` : issue.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(issue.maximum))}`;
      else
        message = "Invalid input";
      break;
    case ZodIssueCode.custom:
      message = `Invalid input`;
      break;
    case ZodIssueCode.invalid_intersection_types:
      message = `Intersection results could not be merged`;
      break;
    case ZodIssueCode.not_multiple_of:
      message = `Number must be a multiple of ${issue.multipleOf}`;
      break;
    case ZodIssueCode.not_finite:
      message = "Number must be finite";
      break;
    default:
      message = _ctx.defaultError;
      util.assertNever(issue);
  }
  return { message };
};
var en_default = errorMap;

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/errors.js
var overrideErrorMap = en_default;
function setErrorMap(map) {
  overrideErrorMap = map;
}
function getErrorMap() {
  return overrideErrorMap;
}

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/helpers/parseUtil.js
var makeIssue = (params) => {
  const { data, path, errorMaps, issueData } = params;
  const fullPath = [...path, ...issueData.path || []];
  const fullIssue = {
    ...issueData,
    path: fullPath
  };
  if (issueData.message !== void 0) {
    return {
      ...issueData,
      path: fullPath,
      message: issueData.message
    };
  }
  let errorMessage = "";
  const maps = errorMaps.filter((m) => !!m).slice().reverse();
  for (const map of maps) {
    errorMessage = map(fullIssue, { data, defaultError: errorMessage }).message;
  }
  return {
    ...issueData,
    path: fullPath,
    message: errorMessage
  };
};
var EMPTY_PATH = [];
function addIssueToContext(ctx, issueData) {
  const overrideMap = getErrorMap();
  const issue = makeIssue({
    issueData,
    data: ctx.data,
    path: ctx.path,
    errorMaps: [
      ctx.common.contextualErrorMap,
      // contextual error map is first priority
      ctx.schemaErrorMap,
      // then schema-bound map if available
      overrideMap,
      // then global override map
      overrideMap === en_default ? void 0 : en_default
      // then global default map
    ].filter((x) => !!x)
  });
  ctx.common.issues.push(issue);
}
var ParseStatus = class _ParseStatus {
  constructor() {
    this.value = "valid";
  }
  dirty() {
    if (this.value === "valid")
      this.value = "dirty";
  }
  abort() {
    if (this.value !== "aborted")
      this.value = "aborted";
  }
  static mergeArray(status, results) {
    const arrayValue = [];
    for (const s of results) {
      if (s.status === "aborted")
        return INVALID;
      if (s.status === "dirty")
        status.dirty();
      arrayValue.push(s.value);
    }
    return { status: status.value, value: arrayValue };
  }
  static async mergeObjectAsync(status, pairs) {
    const syncPairs = [];
    for (const pair of pairs) {
      const key = await pair.key;
      const value2 = await pair.value;
      syncPairs.push({
        key,
        value: value2
      });
    }
    return _ParseStatus.mergeObjectSync(status, syncPairs);
  }
  static mergeObjectSync(status, pairs) {
    const finalObject = {};
    for (const pair of pairs) {
      const { key, value: value2 } = pair;
      if (key.status === "aborted")
        return INVALID;
      if (value2.status === "aborted")
        return INVALID;
      if (key.status === "dirty")
        status.dirty();
      if (value2.status === "dirty")
        status.dirty();
      if (key.value !== "__proto__" && (typeof value2.value !== "undefined" || pair.alwaysSet)) {
        finalObject[key.value] = value2.value;
      }
    }
    return { status: status.value, value: finalObject };
  }
};
var INVALID = Object.freeze({
  status: "aborted"
});
var DIRTY = (value2) => ({ status: "dirty", value: value2 });
var OK = (value2) => ({ status: "valid", value: value2 });
var isAborted = (x) => x.status === "aborted";
var isDirty = (x) => x.status === "dirty";
var isValid = (x) => x.status === "valid";
var isAsync = (x) => typeof Promise !== "undefined" && x instanceof Promise;

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/helpers/errorUtil.js
var errorUtil;
(function(errorUtil2) {
  errorUtil2.errToObj = (message) => typeof message === "string" ? { message } : message || {};
  errorUtil2.toString = (message) => typeof message === "string" ? message : message?.message;
})(errorUtil || (errorUtil = {}));

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/types.js
var ParseInputLazyPath = class {
  constructor(parent, value2, path, key) {
    this._cachedPath = [];
    this.parent = parent;
    this.data = value2;
    this._path = path;
    this._key = key;
  }
  get path() {
    if (!this._cachedPath.length) {
      if (Array.isArray(this._key)) {
        this._cachedPath.push(...this._path, ...this._key);
      } else {
        this._cachedPath.push(...this._path, this._key);
      }
    }
    return this._cachedPath;
  }
};
var handleResult = (ctx, result) => {
  if (isValid(result)) {
    return { success: true, data: result.value };
  } else {
    if (!ctx.common.issues.length) {
      throw new Error("Validation failed but no issues detected.");
    }
    return {
      success: false,
      get error() {
        if (this._error)
          return this._error;
        const error = new ZodError(ctx.common.issues);
        this._error = error;
        return this._error;
      }
    };
  }
};
function processCreateParams(params) {
  if (!params)
    return {};
  const { errorMap: errorMap2, invalid_type_error, required_error, description } = params;
  if (errorMap2 && (invalid_type_error || required_error)) {
    throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);
  }
  if (errorMap2)
    return { errorMap: errorMap2, description };
  const customMap = (iss, ctx) => {
    const { message } = params;
    if (iss.code === "invalid_enum_value") {
      return { message: message ?? ctx.defaultError };
    }
    if (typeof ctx.data === "undefined") {
      return { message: message ?? required_error ?? ctx.defaultError };
    }
    if (iss.code !== "invalid_type")
      return { message: ctx.defaultError };
    return { message: message ?? invalid_type_error ?? ctx.defaultError };
  };
  return { errorMap: customMap, description };
}
var ZodType = class {
  get description() {
    return this._def.description;
  }
  _getType(input) {
    return getParsedType(input.data);
  }
  _getOrReturnCtx(input, ctx) {
    return ctx || {
      common: input.parent.common,
      data: input.data,
      parsedType: getParsedType(input.data),
      schemaErrorMap: this._def.errorMap,
      path: input.path,
      parent: input.parent
    };
  }
  _processInputParams(input) {
    return {
      status: new ParseStatus(),
      ctx: {
        common: input.parent.common,
        data: input.data,
        parsedType: getParsedType(input.data),
        schemaErrorMap: this._def.errorMap,
        path: input.path,
        parent: input.parent
      }
    };
  }
  _parseSync(input) {
    const result = this._parse(input);
    if (isAsync(result)) {
      throw new Error("Synchronous parse encountered promise.");
    }
    return result;
  }
  _parseAsync(input) {
    const result = this._parse(input);
    return Promise.resolve(result);
  }
  parse(data, params) {
    const result = this.safeParse(data, params);
    if (result.success)
      return result.data;
    throw result.error;
  }
  safeParse(data, params) {
    const ctx = {
      common: {
        issues: [],
        async: params?.async ?? false,
        contextualErrorMap: params?.errorMap
      },
      path: params?.path || [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    const result = this._parseSync({ data, path: ctx.path, parent: ctx });
    return handleResult(ctx, result);
  }
  "~validate"(data) {
    const ctx = {
      common: {
        issues: [],
        async: !!this["~standard"].async
      },
      path: [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    if (!this["~standard"].async) {
      try {
        const result = this._parseSync({ data, path: [], parent: ctx });
        return isValid(result) ? {
          value: result.value
        } : {
          issues: ctx.common.issues
        };
      } catch (err) {
        if (err?.message?.toLowerCase()?.includes("encountered")) {
          this["~standard"].async = true;
        }
        ctx.common = {
          issues: [],
          async: true
        };
      }
    }
    return this._parseAsync({ data, path: [], parent: ctx }).then((result) => isValid(result) ? {
      value: result.value
    } : {
      issues: ctx.common.issues
    });
  }
  async parseAsync(data, params) {
    const result = await this.safeParseAsync(data, params);
    if (result.success)
      return result.data;
    throw result.error;
  }
  async safeParseAsync(data, params) {
    const ctx = {
      common: {
        issues: [],
        contextualErrorMap: params?.errorMap,
        async: true
      },
      path: params?.path || [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    const maybeAsyncResult = this._parse({ data, path: ctx.path, parent: ctx });
    const result = await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult));
    return handleResult(ctx, result);
  }
  refine(check, message) {
    const getIssueProperties = (val) => {
      if (typeof message === "string" || typeof message === "undefined") {
        return { message };
      } else if (typeof message === "function") {
        return message(val);
      } else {
        return message;
      }
    };
    return this._refinement((val, ctx) => {
      const result = check(val);
      const setError = () => ctx.addIssue({
        code: ZodIssueCode.custom,
        ...getIssueProperties(val)
      });
      if (typeof Promise !== "undefined" && result instanceof Promise) {
        return result.then((data) => {
          if (!data) {
            setError();
            return false;
          } else {
            return true;
          }
        });
      }
      if (!result) {
        setError();
        return false;
      } else {
        return true;
      }
    });
  }
  refinement(check, refinementData) {
    return this._refinement((val, ctx) => {
      if (!check(val)) {
        ctx.addIssue(typeof refinementData === "function" ? refinementData(val, ctx) : refinementData);
        return false;
      } else {
        return true;
      }
    });
  }
  _refinement(refinement) {
    return new ZodEffects({
      schema: this,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: { type: "refinement", refinement }
    });
  }
  superRefine(refinement) {
    return this._refinement(refinement);
  }
  constructor(def) {
    this.spa = this.safeParseAsync;
    this._def = def;
    this.parse = this.parse.bind(this);
    this.safeParse = this.safeParse.bind(this);
    this.parseAsync = this.parseAsync.bind(this);
    this.safeParseAsync = this.safeParseAsync.bind(this);
    this.spa = this.spa.bind(this);
    this.refine = this.refine.bind(this);
    this.refinement = this.refinement.bind(this);
    this.superRefine = this.superRefine.bind(this);
    this.optional = this.optional.bind(this);
    this.nullable = this.nullable.bind(this);
    this.nullish = this.nullish.bind(this);
    this.array = this.array.bind(this);
    this.promise = this.promise.bind(this);
    this.or = this.or.bind(this);
    this.and = this.and.bind(this);
    this.transform = this.transform.bind(this);
    this.brand = this.brand.bind(this);
    this.default = this.default.bind(this);
    this.catch = this.catch.bind(this);
    this.describe = this.describe.bind(this);
    this.pipe = this.pipe.bind(this);
    this.readonly = this.readonly.bind(this);
    this.isNullable = this.isNullable.bind(this);
    this.isOptional = this.isOptional.bind(this);
    this["~standard"] = {
      version: 1,
      vendor: "zod",
      validate: (data) => this["~validate"](data)
    };
  }
  optional() {
    return ZodOptional.create(this, this._def);
  }
  nullable() {
    return ZodNullable.create(this, this._def);
  }
  nullish() {
    return this.nullable().optional();
  }
  array() {
    return ZodArray.create(this);
  }
  promise() {
    return ZodPromise.create(this, this._def);
  }
  or(option) {
    return ZodUnion.create([this, option], this._def);
  }
  and(incoming) {
    return ZodIntersection.create(this, incoming, this._def);
  }
  transform(transform) {
    return new ZodEffects({
      ...processCreateParams(this._def),
      schema: this,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: { type: "transform", transform }
    });
  }
  default(def) {
    const defaultValueFunc = typeof def === "function" ? def : () => def;
    return new ZodDefault({
      ...processCreateParams(this._def),
      innerType: this,
      defaultValue: defaultValueFunc,
      typeName: ZodFirstPartyTypeKind.ZodDefault
    });
  }
  brand() {
    return new ZodBranded({
      typeName: ZodFirstPartyTypeKind.ZodBranded,
      type: this,
      ...processCreateParams(this._def)
    });
  }
  catch(def) {
    const catchValueFunc = typeof def === "function" ? def : () => def;
    return new ZodCatch({
      ...processCreateParams(this._def),
      innerType: this,
      catchValue: catchValueFunc,
      typeName: ZodFirstPartyTypeKind.ZodCatch
    });
  }
  describe(description) {
    const This = this.constructor;
    return new This({
      ...this._def,
      description
    });
  }
  pipe(target) {
    return ZodPipeline.create(this, target);
  }
  readonly() {
    return ZodReadonly.create(this);
  }
  isOptional() {
    return this.safeParse(void 0).success;
  }
  isNullable() {
    return this.safeParse(null).success;
  }
};
var cuidRegex = /^c[^\s-]{8,}$/i;
var cuid2Regex = /^[0-9a-z]+$/;
var ulidRegex = /^[0-9A-HJKMNP-TV-Z]{26}$/i;
var uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i;
var nanoidRegex = /^[a-z0-9_-]{21}$/i;
var jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
var durationRegex = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
var emailRegex = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;
var _emojiRegex = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
var emojiRegex;
var ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv4CidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/;
var ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
var ipv6CidrRegex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
var base64urlRegex = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/;
var dateRegexSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
var dateRegex = new RegExp(`^${dateRegexSource}$`);
function timeRegexSource(args) {
  let secondsRegexSource = `[0-5]\\d`;
  if (args.precision) {
    secondsRegexSource = `${secondsRegexSource}\\.\\d{${args.precision}}`;
  } else if (args.precision == null) {
    secondsRegexSource = `${secondsRegexSource}(\\.\\d+)?`;
  }
  const secondsQuantifier = args.precision ? "+" : "?";
  return `([01]\\d|2[0-3]):[0-5]\\d(:${secondsRegexSource})${secondsQuantifier}`;
}
function timeRegex(args) {
  return new RegExp(`^${timeRegexSource(args)}$`);
}
function datetimeRegex(args) {
  let regex = `${dateRegexSource}T${timeRegexSource(args)}`;
  const opts = [];
  opts.push(args.local ? `Z?` : `Z`);
  if (args.offset)
    opts.push(`([+-]\\d{2}:?\\d{2})`);
  regex = `${regex}(${opts.join("|")})`;
  return new RegExp(`^${regex}$`);
}
function isValidIP(ip, version) {
  if ((version === "v4" || !version) && ipv4Regex.test(ip)) {
    return true;
  }
  if ((version === "v6" || !version) && ipv6Regex.test(ip)) {
    return true;
  }
  return false;
}
function isValidJWT(jwt, alg) {
  if (!jwtRegex.test(jwt))
    return false;
  try {
    const [header] = jwt.split(".");
    if (!header)
      return false;
    const base64 = header.replace(/-/g, "+").replace(/_/g, "/").padEnd(header.length + (4 - header.length % 4) % 4, "=");
    const decoded = JSON.parse(atob(base64));
    if (typeof decoded !== "object" || decoded === null)
      return false;
    if ("typ" in decoded && decoded?.typ !== "JWT")
      return false;
    if (!decoded.alg)
      return false;
    if (alg && decoded.alg !== alg)
      return false;
    return true;
  } catch {
    return false;
  }
}
function isValidCidr(ip, version) {
  if ((version === "v4" || !version) && ipv4CidrRegex.test(ip)) {
    return true;
  }
  if ((version === "v6" || !version) && ipv6CidrRegex.test(ip)) {
    return true;
  }
  return false;
}
var ZodString = class _ZodString extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = String(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.string) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.string,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    const status = new ParseStatus();
    let ctx = void 0;
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        if (input.data.length < check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: check.value,
            type: "string",
            inclusive: true,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        if (input.data.length > check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: check.value,
            type: "string",
            inclusive: true,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "length") {
        const tooBig = input.data.length > check.value;
        const tooSmall = input.data.length < check.value;
        if (tooBig || tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          if (tooBig) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: check.value,
              type: "string",
              inclusive: true,
              exact: true,
              message: check.message
            });
          } else if (tooSmall) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: check.value,
              type: "string",
              inclusive: true,
              exact: true,
              message: check.message
            });
          }
          status.dirty();
        }
      } else if (check.kind === "email") {
        if (!emailRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "email",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "emoji") {
        if (!emojiRegex) {
          emojiRegex = new RegExp(_emojiRegex, "u");
        }
        if (!emojiRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "emoji",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "uuid") {
        if (!uuidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "uuid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "nanoid") {
        if (!nanoidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "nanoid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cuid") {
        if (!cuidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cuid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cuid2") {
        if (!cuid2Regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cuid2",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "ulid") {
        if (!ulidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "ulid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "url") {
        try {
          new URL(input.data);
        } catch {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "url",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "regex") {
        check.regex.lastIndex = 0;
        const testResult = check.regex.test(input.data);
        if (!testResult) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "regex",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "trim") {
        input.data = input.data.trim();
      } else if (check.kind === "includes") {
        if (!input.data.includes(check.value, check.position)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { includes: check.value, position: check.position },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "toLowerCase") {
        input.data = input.data.toLowerCase();
      } else if (check.kind === "toUpperCase") {
        input.data = input.data.toUpperCase();
      } else if (check.kind === "startsWith") {
        if (!input.data.startsWith(check.value)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { startsWith: check.value },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "endsWith") {
        if (!input.data.endsWith(check.value)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { endsWith: check.value },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "datetime") {
        const regex = datetimeRegex(check);
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "datetime",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "date") {
        const regex = dateRegex;
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "date",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "time") {
        const regex = timeRegex(check);
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "time",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "duration") {
        if (!durationRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "duration",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "ip") {
        if (!isValidIP(input.data, check.version)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "ip",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "jwt") {
        if (!isValidJWT(input.data, check.alg)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "jwt",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cidr") {
        if (!isValidCidr(input.data, check.version)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cidr",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "base64") {
        if (!base64Regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "base64",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "base64url") {
        if (!base64urlRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "base64url",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  _regex(regex, validation, message) {
    return this.refinement((data) => regex.test(data), {
      validation,
      code: ZodIssueCode.invalid_string,
      ...errorUtil.errToObj(message)
    });
  }
  _addCheck(check) {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  email(message) {
    return this._addCheck({ kind: "email", ...errorUtil.errToObj(message) });
  }
  url(message) {
    return this._addCheck({ kind: "url", ...errorUtil.errToObj(message) });
  }
  emoji(message) {
    return this._addCheck({ kind: "emoji", ...errorUtil.errToObj(message) });
  }
  uuid(message) {
    return this._addCheck({ kind: "uuid", ...errorUtil.errToObj(message) });
  }
  nanoid(message) {
    return this._addCheck({ kind: "nanoid", ...errorUtil.errToObj(message) });
  }
  cuid(message) {
    return this._addCheck({ kind: "cuid", ...errorUtil.errToObj(message) });
  }
  cuid2(message) {
    return this._addCheck({ kind: "cuid2", ...errorUtil.errToObj(message) });
  }
  ulid(message) {
    return this._addCheck({ kind: "ulid", ...errorUtil.errToObj(message) });
  }
  base64(message) {
    return this._addCheck({ kind: "base64", ...errorUtil.errToObj(message) });
  }
  base64url(message) {
    return this._addCheck({
      kind: "base64url",
      ...errorUtil.errToObj(message)
    });
  }
  jwt(options) {
    return this._addCheck({ kind: "jwt", ...errorUtil.errToObj(options) });
  }
  ip(options) {
    return this._addCheck({ kind: "ip", ...errorUtil.errToObj(options) });
  }
  cidr(options) {
    return this._addCheck({ kind: "cidr", ...errorUtil.errToObj(options) });
  }
  datetime(options) {
    if (typeof options === "string") {
      return this._addCheck({
        kind: "datetime",
        precision: null,
        offset: false,
        local: false,
        message: options
      });
    }
    return this._addCheck({
      kind: "datetime",
      precision: typeof options?.precision === "undefined" ? null : options?.precision,
      offset: options?.offset ?? false,
      local: options?.local ?? false,
      ...errorUtil.errToObj(options?.message)
    });
  }
  date(message) {
    return this._addCheck({ kind: "date", message });
  }
  time(options) {
    if (typeof options === "string") {
      return this._addCheck({
        kind: "time",
        precision: null,
        message: options
      });
    }
    return this._addCheck({
      kind: "time",
      precision: typeof options?.precision === "undefined" ? null : options?.precision,
      ...errorUtil.errToObj(options?.message)
    });
  }
  duration(message) {
    return this._addCheck({ kind: "duration", ...errorUtil.errToObj(message) });
  }
  regex(regex, message) {
    return this._addCheck({
      kind: "regex",
      regex,
      ...errorUtil.errToObj(message)
    });
  }
  includes(value2, options) {
    return this._addCheck({
      kind: "includes",
      value: value2,
      position: options?.position,
      ...errorUtil.errToObj(options?.message)
    });
  }
  startsWith(value2, message) {
    return this._addCheck({
      kind: "startsWith",
      value: value2,
      ...errorUtil.errToObj(message)
    });
  }
  endsWith(value2, message) {
    return this._addCheck({
      kind: "endsWith",
      value: value2,
      ...errorUtil.errToObj(message)
    });
  }
  min(minLength, message) {
    return this._addCheck({
      kind: "min",
      value: minLength,
      ...errorUtil.errToObj(message)
    });
  }
  max(maxLength, message) {
    return this._addCheck({
      kind: "max",
      value: maxLength,
      ...errorUtil.errToObj(message)
    });
  }
  length(len, message) {
    return this._addCheck({
      kind: "length",
      value: len,
      ...errorUtil.errToObj(message)
    });
  }
  /**
   * Equivalent to `.min(1)`
   */
  nonempty(message) {
    return this.min(1, errorUtil.errToObj(message));
  }
  trim() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "trim" }]
    });
  }
  toLowerCase() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "toLowerCase" }]
    });
  }
  toUpperCase() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "toUpperCase" }]
    });
  }
  get isDatetime() {
    return !!this._def.checks.find((ch) => ch.kind === "datetime");
  }
  get isDate() {
    return !!this._def.checks.find((ch) => ch.kind === "date");
  }
  get isTime() {
    return !!this._def.checks.find((ch) => ch.kind === "time");
  }
  get isDuration() {
    return !!this._def.checks.find((ch) => ch.kind === "duration");
  }
  get isEmail() {
    return !!this._def.checks.find((ch) => ch.kind === "email");
  }
  get isURL() {
    return !!this._def.checks.find((ch) => ch.kind === "url");
  }
  get isEmoji() {
    return !!this._def.checks.find((ch) => ch.kind === "emoji");
  }
  get isUUID() {
    return !!this._def.checks.find((ch) => ch.kind === "uuid");
  }
  get isNANOID() {
    return !!this._def.checks.find((ch) => ch.kind === "nanoid");
  }
  get isCUID() {
    return !!this._def.checks.find((ch) => ch.kind === "cuid");
  }
  get isCUID2() {
    return !!this._def.checks.find((ch) => ch.kind === "cuid2");
  }
  get isULID() {
    return !!this._def.checks.find((ch) => ch.kind === "ulid");
  }
  get isIP() {
    return !!this._def.checks.find((ch) => ch.kind === "ip");
  }
  get isCIDR() {
    return !!this._def.checks.find((ch) => ch.kind === "cidr");
  }
  get isBase64() {
    return !!this._def.checks.find((ch) => ch.kind === "base64");
  }
  get isBase64url() {
    return !!this._def.checks.find((ch) => ch.kind === "base64url");
  }
  get minLength() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxLength() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
};
ZodString.create = (params) => {
  return new ZodString({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodString,
    coerce: params?.coerce ?? false,
    ...processCreateParams(params)
  });
};
function floatSafeRemainder(val, step) {
  const valDecCount = (val.toString().split(".")[1] || "").length;
  const stepDecCount = (step.toString().split(".")[1] || "").length;
  const decCount = valDecCount > stepDecCount ? valDecCount : stepDecCount;
  const valInt = Number.parseInt(val.toFixed(decCount).replace(".", ""));
  const stepInt = Number.parseInt(step.toFixed(decCount).replace(".", ""));
  return valInt % stepInt / 10 ** decCount;
}
var ZodNumber = class _ZodNumber extends ZodType {
  constructor() {
    super(...arguments);
    this.min = this.gte;
    this.max = this.lte;
    this.step = this.multipleOf;
  }
  _parse(input) {
    if (this._def.coerce) {
      input.data = Number(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.number) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.number,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    let ctx = void 0;
    const status = new ParseStatus();
    for (const check of this._def.checks) {
      if (check.kind === "int") {
        if (!util.isInteger(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: "integer",
            received: "float",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "min") {
        const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
        if (tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: check.value,
            type: "number",
            inclusive: check.inclusive,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
        if (tooBig) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: check.value,
            type: "number",
            inclusive: check.inclusive,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "multipleOf") {
        if (floatSafeRemainder(input.data, check.value) !== 0) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_multiple_of,
            multipleOf: check.value,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "finite") {
        if (!Number.isFinite(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_finite,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  gte(value2, message) {
    return this.setLimit("min", value2, true, errorUtil.toString(message));
  }
  gt(value2, message) {
    return this.setLimit("min", value2, false, errorUtil.toString(message));
  }
  lte(value2, message) {
    return this.setLimit("max", value2, true, errorUtil.toString(message));
  }
  lt(value2, message) {
    return this.setLimit("max", value2, false, errorUtil.toString(message));
  }
  setLimit(kind, value2, inclusive, message) {
    return new _ZodNumber({
      ...this._def,
      checks: [
        ...this._def.checks,
        {
          kind,
          value: value2,
          inclusive,
          message: errorUtil.toString(message)
        }
      ]
    });
  }
  _addCheck(check) {
    return new _ZodNumber({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  int(message) {
    return this._addCheck({
      kind: "int",
      message: errorUtil.toString(message)
    });
  }
  positive(message) {
    return this._addCheck({
      kind: "min",
      value: 0,
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  negative(message) {
    return this._addCheck({
      kind: "max",
      value: 0,
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  nonpositive(message) {
    return this._addCheck({
      kind: "max",
      value: 0,
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  nonnegative(message) {
    return this._addCheck({
      kind: "min",
      value: 0,
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  multipleOf(value2, message) {
    return this._addCheck({
      kind: "multipleOf",
      value: value2,
      message: errorUtil.toString(message)
    });
  }
  finite(message) {
    return this._addCheck({
      kind: "finite",
      message: errorUtil.toString(message)
    });
  }
  safe(message) {
    return this._addCheck({
      kind: "min",
      inclusive: true,
      value: Number.MIN_SAFE_INTEGER,
      message: errorUtil.toString(message)
    })._addCheck({
      kind: "max",
      inclusive: true,
      value: Number.MAX_SAFE_INTEGER,
      message: errorUtil.toString(message)
    });
  }
  get minValue() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxValue() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
  get isInt() {
    return !!this._def.checks.find((ch) => ch.kind === "int" || ch.kind === "multipleOf" && util.isInteger(ch.value));
  }
  get isFinite() {
    let max = null;
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "finite" || ch.kind === "int" || ch.kind === "multipleOf") {
        return true;
      } else if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      } else if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return Number.isFinite(min) && Number.isFinite(max);
  }
};
ZodNumber.create = (params) => {
  return new ZodNumber({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodNumber,
    coerce: params?.coerce || false,
    ...processCreateParams(params)
  });
};
var ZodBigInt = class _ZodBigInt extends ZodType {
  constructor() {
    super(...arguments);
    this.min = this.gte;
    this.max = this.lte;
  }
  _parse(input) {
    if (this._def.coerce) {
      try {
        input.data = BigInt(input.data);
      } catch {
        return this._getInvalidInput(input);
      }
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.bigint) {
      return this._getInvalidInput(input);
    }
    let ctx = void 0;
    const status = new ParseStatus();
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
        if (tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            type: "bigint",
            minimum: check.value,
            inclusive: check.inclusive,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
        if (tooBig) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            type: "bigint",
            maximum: check.value,
            inclusive: check.inclusive,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "multipleOf") {
        if (input.data % check.value !== BigInt(0)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_multiple_of,
            multipleOf: check.value,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  _getInvalidInput(input) {
    const ctx = this._getOrReturnCtx(input);
    addIssueToContext(ctx, {
      code: ZodIssueCode.invalid_type,
      expected: ZodParsedType.bigint,
      received: ctx.parsedType
    });
    return INVALID;
  }
  gte(value2, message) {
    return this.setLimit("min", value2, true, errorUtil.toString(message));
  }
  gt(value2, message) {
    return this.setLimit("min", value2, false, errorUtil.toString(message));
  }
  lte(value2, message) {
    return this.setLimit("max", value2, true, errorUtil.toString(message));
  }
  lt(value2, message) {
    return this.setLimit("max", value2, false, errorUtil.toString(message));
  }
  setLimit(kind, value2, inclusive, message) {
    return new _ZodBigInt({
      ...this._def,
      checks: [
        ...this._def.checks,
        {
          kind,
          value: value2,
          inclusive,
          message: errorUtil.toString(message)
        }
      ]
    });
  }
  _addCheck(check) {
    return new _ZodBigInt({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  positive(message) {
    return this._addCheck({
      kind: "min",
      value: BigInt(0),
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  negative(message) {
    return this._addCheck({
      kind: "max",
      value: BigInt(0),
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  nonpositive(message) {
    return this._addCheck({
      kind: "max",
      value: BigInt(0),
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  nonnegative(message) {
    return this._addCheck({
      kind: "min",
      value: BigInt(0),
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  multipleOf(value2, message) {
    return this._addCheck({
      kind: "multipleOf",
      value: value2,
      message: errorUtil.toString(message)
    });
  }
  get minValue() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxValue() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
};
ZodBigInt.create = (params) => {
  return new ZodBigInt({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodBigInt,
    coerce: params?.coerce ?? false,
    ...processCreateParams(params)
  });
};
var ZodBoolean = class extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = Boolean(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.boolean) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.boolean,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodBoolean.create = (params) => {
  return new ZodBoolean({
    typeName: ZodFirstPartyTypeKind.ZodBoolean,
    coerce: params?.coerce || false,
    ...processCreateParams(params)
  });
};
var ZodDate = class _ZodDate extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = new Date(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.date) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.date,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    if (Number.isNaN(input.data.getTime())) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_date
      });
      return INVALID;
    }
    const status = new ParseStatus();
    let ctx = void 0;
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        if (input.data.getTime() < check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            message: check.message,
            inclusive: true,
            exact: false,
            minimum: check.value,
            type: "date"
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        if (input.data.getTime() > check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            message: check.message,
            inclusive: true,
            exact: false,
            maximum: check.value,
            type: "date"
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return {
      status: status.value,
      value: new Date(input.data.getTime())
    };
  }
  _addCheck(check) {
    return new _ZodDate({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  min(minDate, message) {
    return this._addCheck({
      kind: "min",
      value: minDate.getTime(),
      message: errorUtil.toString(message)
    });
  }
  max(maxDate, message) {
    return this._addCheck({
      kind: "max",
      value: maxDate.getTime(),
      message: errorUtil.toString(message)
    });
  }
  get minDate() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min != null ? new Date(min) : null;
  }
  get maxDate() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max != null ? new Date(max) : null;
  }
};
ZodDate.create = (params) => {
  return new ZodDate({
    checks: [],
    coerce: params?.coerce || false,
    typeName: ZodFirstPartyTypeKind.ZodDate,
    ...processCreateParams(params)
  });
};
var ZodSymbol = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.symbol) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.symbol,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodSymbol.create = (params) => {
  return new ZodSymbol({
    typeName: ZodFirstPartyTypeKind.ZodSymbol,
    ...processCreateParams(params)
  });
};
var ZodUndefined = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.undefined) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.undefined,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodUndefined.create = (params) => {
  return new ZodUndefined({
    typeName: ZodFirstPartyTypeKind.ZodUndefined,
    ...processCreateParams(params)
  });
};
var ZodNull = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.null) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.null,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodNull.create = (params) => {
  return new ZodNull({
    typeName: ZodFirstPartyTypeKind.ZodNull,
    ...processCreateParams(params)
  });
};
var ZodAny = class extends ZodType {
  constructor() {
    super(...arguments);
    this._any = true;
  }
  _parse(input) {
    return OK(input.data);
  }
};
ZodAny.create = (params) => {
  return new ZodAny({
    typeName: ZodFirstPartyTypeKind.ZodAny,
    ...processCreateParams(params)
  });
};
var ZodUnknown = class extends ZodType {
  constructor() {
    super(...arguments);
    this._unknown = true;
  }
  _parse(input) {
    return OK(input.data);
  }
};
ZodUnknown.create = (params) => {
  return new ZodUnknown({
    typeName: ZodFirstPartyTypeKind.ZodUnknown,
    ...processCreateParams(params)
  });
};
var ZodNever = class extends ZodType {
  _parse(input) {
    const ctx = this._getOrReturnCtx(input);
    addIssueToContext(ctx, {
      code: ZodIssueCode.invalid_type,
      expected: ZodParsedType.never,
      received: ctx.parsedType
    });
    return INVALID;
  }
};
ZodNever.create = (params) => {
  return new ZodNever({
    typeName: ZodFirstPartyTypeKind.ZodNever,
    ...processCreateParams(params)
  });
};
var ZodVoid = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.undefined) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.void,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodVoid.create = (params) => {
  return new ZodVoid({
    typeName: ZodFirstPartyTypeKind.ZodVoid,
    ...processCreateParams(params)
  });
};
var ZodArray = class _ZodArray extends ZodType {
  _parse(input) {
    const { ctx, status } = this._processInputParams(input);
    const def = this._def;
    if (ctx.parsedType !== ZodParsedType.array) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.array,
        received: ctx.parsedType
      });
      return INVALID;
    }
    if (def.exactLength !== null) {
      const tooBig = ctx.data.length > def.exactLength.value;
      const tooSmall = ctx.data.length < def.exactLength.value;
      if (tooBig || tooSmall) {
        addIssueToContext(ctx, {
          code: tooBig ? ZodIssueCode.too_big : ZodIssueCode.too_small,
          minimum: tooSmall ? def.exactLength.value : void 0,
          maximum: tooBig ? def.exactLength.value : void 0,
          type: "array",
          inclusive: true,
          exact: true,
          message: def.exactLength.message
        });
        status.dirty();
      }
    }
    if (def.minLength !== null) {
      if (ctx.data.length < def.minLength.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: def.minLength.value,
          type: "array",
          inclusive: true,
          exact: false,
          message: def.minLength.message
        });
        status.dirty();
      }
    }
    if (def.maxLength !== null) {
      if (ctx.data.length > def.maxLength.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: def.maxLength.value,
          type: "array",
          inclusive: true,
          exact: false,
          message: def.maxLength.message
        });
        status.dirty();
      }
    }
    if (ctx.common.async) {
      return Promise.all([...ctx.data].map((item, i) => {
        return def.type._parseAsync(new ParseInputLazyPath(ctx, item, ctx.path, i));
      })).then((result2) => {
        return ParseStatus.mergeArray(status, result2);
      });
    }
    const result = [...ctx.data].map((item, i) => {
      return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i));
    });
    return ParseStatus.mergeArray(status, result);
  }
  get element() {
    return this._def.type;
  }
  min(minLength, message) {
    return new _ZodArray({
      ...this._def,
      minLength: { value: minLength, message: errorUtil.toString(message) }
    });
  }
  max(maxLength, message) {
    return new _ZodArray({
      ...this._def,
      maxLength: { value: maxLength, message: errorUtil.toString(message) }
    });
  }
  length(len, message) {
    return new _ZodArray({
      ...this._def,
      exactLength: { value: len, message: errorUtil.toString(message) }
    });
  }
  nonempty(message) {
    return this.min(1, message);
  }
};
ZodArray.create = (schema, params) => {
  return new ZodArray({
    type: schema,
    minLength: null,
    maxLength: null,
    exactLength: null,
    typeName: ZodFirstPartyTypeKind.ZodArray,
    ...processCreateParams(params)
  });
};
function deepPartialify(schema) {
  if (schema instanceof ZodObject) {
    const newShape = {};
    for (const key in schema.shape) {
      const fieldSchema = schema.shape[key];
      newShape[key] = ZodOptional.create(deepPartialify(fieldSchema));
    }
    return new ZodObject({
      ...schema._def,
      shape: () => newShape
    });
  } else if (schema instanceof ZodArray) {
    return new ZodArray({
      ...schema._def,
      type: deepPartialify(schema.element)
    });
  } else if (schema instanceof ZodOptional) {
    return ZodOptional.create(deepPartialify(schema.unwrap()));
  } else if (schema instanceof ZodNullable) {
    return ZodNullable.create(deepPartialify(schema.unwrap()));
  } else if (schema instanceof ZodTuple) {
    return ZodTuple.create(schema.items.map((item) => deepPartialify(item)));
  } else {
    return schema;
  }
}
var ZodObject = class _ZodObject extends ZodType {
  constructor() {
    super(...arguments);
    this._cached = null;
    this.nonstrict = this.passthrough;
    this.augment = this.extend;
  }
  _getCached() {
    if (this._cached !== null)
      return this._cached;
    const shape = this._def.shape();
    const keys = util.objectKeys(shape);
    this._cached = { shape, keys };
    return this._cached;
  }
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.object) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    const { status, ctx } = this._processInputParams(input);
    const { shape, keys: shapeKeys } = this._getCached();
    const extraKeys = [];
    if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
      for (const key in ctx.data) {
        if (!shapeKeys.includes(key)) {
          extraKeys.push(key);
        }
      }
    }
    const pairs = [];
    for (const key of shapeKeys) {
      const keyValidator = shape[key];
      const value2 = ctx.data[key];
      pairs.push({
        key: { status: "valid", value: key },
        value: keyValidator._parse(new ParseInputLazyPath(ctx, value2, ctx.path, key)),
        alwaysSet: key in ctx.data
      });
    }
    if (this._def.catchall instanceof ZodNever) {
      const unknownKeys = this._def.unknownKeys;
      if (unknownKeys === "passthrough") {
        for (const key of extraKeys) {
          pairs.push({
            key: { status: "valid", value: key },
            value: { status: "valid", value: ctx.data[key] }
          });
        }
      } else if (unknownKeys === "strict") {
        if (extraKeys.length > 0) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.unrecognized_keys,
            keys: extraKeys
          });
          status.dirty();
        }
      } else if (unknownKeys === "strip") {
      } else {
        throw new Error(`Internal ZodObject error: invalid unknownKeys value.`);
      }
    } else {
      const catchall = this._def.catchall;
      for (const key of extraKeys) {
        const value2 = ctx.data[key];
        pairs.push({
          key: { status: "valid", value: key },
          value: catchall._parse(
            new ParseInputLazyPath(ctx, value2, ctx.path, key)
            //, ctx.child(key), value, getParsedType(value)
          ),
          alwaysSet: key in ctx.data
        });
      }
    }
    if (ctx.common.async) {
      return Promise.resolve().then(async () => {
        const syncPairs = [];
        for (const pair of pairs) {
          const key = await pair.key;
          const value2 = await pair.value;
          syncPairs.push({
            key,
            value: value2,
            alwaysSet: pair.alwaysSet
          });
        }
        return syncPairs;
      }).then((syncPairs) => {
        return ParseStatus.mergeObjectSync(status, syncPairs);
      });
    } else {
      return ParseStatus.mergeObjectSync(status, pairs);
    }
  }
  get shape() {
    return this._def.shape();
  }
  strict(message) {
    errorUtil.errToObj;
    return new _ZodObject({
      ...this._def,
      unknownKeys: "strict",
      ...message !== void 0 ? {
        errorMap: (issue, ctx) => {
          const defaultError = this._def.errorMap?.(issue, ctx).message ?? ctx.defaultError;
          if (issue.code === "unrecognized_keys")
            return {
              message: errorUtil.errToObj(message).message ?? defaultError
            };
          return {
            message: defaultError
          };
        }
      } : {}
    });
  }
  strip() {
    return new _ZodObject({
      ...this._def,
      unknownKeys: "strip"
    });
  }
  passthrough() {
    return new _ZodObject({
      ...this._def,
      unknownKeys: "passthrough"
    });
  }
  // const AugmentFactory =
  //   <Def extends ZodObjectDef>(def: Def) =>
  //   <Augmentation extends ZodRawShape>(
  //     augmentation: Augmentation
  //   ): ZodObject<
  //     extendShape<ReturnType<Def["shape"]>, Augmentation>,
  //     Def["unknownKeys"],
  //     Def["catchall"]
  //   > => {
  //     return new ZodObject({
  //       ...def,
  //       shape: () => ({
  //         ...def.shape(),
  //         ...augmentation,
  //       }),
  //     }) as any;
  //   };
  extend(augmentation) {
    return new _ZodObject({
      ...this._def,
      shape: () => ({
        ...this._def.shape(),
        ...augmentation
      })
    });
  }
  /**
   * Prior to zod@1.0.12 there was a bug in the
   * inferred type of merged objects. Please
   * upgrade if you are experiencing issues.
   */
  merge(merging) {
    const merged = new _ZodObject({
      unknownKeys: merging._def.unknownKeys,
      catchall: merging._def.catchall,
      shape: () => ({
        ...this._def.shape(),
        ...merging._def.shape()
      }),
      typeName: ZodFirstPartyTypeKind.ZodObject
    });
    return merged;
  }
  // merge<
  //   Incoming extends AnyZodObject,
  //   Augmentation extends Incoming["shape"],
  //   NewOutput extends {
  //     [k in keyof Augmentation | keyof Output]: k extends keyof Augmentation
  //       ? Augmentation[k]["_output"]
  //       : k extends keyof Output
  //       ? Output[k]
  //       : never;
  //   },
  //   NewInput extends {
  //     [k in keyof Augmentation | keyof Input]: k extends keyof Augmentation
  //       ? Augmentation[k]["_input"]
  //       : k extends keyof Input
  //       ? Input[k]
  //       : never;
  //   }
  // >(
  //   merging: Incoming
  // ): ZodObject<
  //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
  //   Incoming["_def"]["unknownKeys"],
  //   Incoming["_def"]["catchall"],
  //   NewOutput,
  //   NewInput
  // > {
  //   const merged: any = new ZodObject({
  //     unknownKeys: merging._def.unknownKeys,
  //     catchall: merging._def.catchall,
  //     shape: () =>
  //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
  //     typeName: ZodFirstPartyTypeKind.ZodObject,
  //   }) as any;
  //   return merged;
  // }
  setKey(key, schema) {
    return this.augment({ [key]: schema });
  }
  // merge<Incoming extends AnyZodObject>(
  //   merging: Incoming
  // ): //ZodObject<T & Incoming["_shape"], UnknownKeys, Catchall> = (merging) => {
  // ZodObject<
  //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
  //   Incoming["_def"]["unknownKeys"],
  //   Incoming["_def"]["catchall"]
  // > {
  //   // const mergedShape = objectUtil.mergeShapes(
  //   //   this._def.shape(),
  //   //   merging._def.shape()
  //   // );
  //   const merged: any = new ZodObject({
  //     unknownKeys: merging._def.unknownKeys,
  //     catchall: merging._def.catchall,
  //     shape: () =>
  //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
  //     typeName: ZodFirstPartyTypeKind.ZodObject,
  //   }) as any;
  //   return merged;
  // }
  catchall(index) {
    return new _ZodObject({
      ...this._def,
      catchall: index
    });
  }
  pick(mask) {
    const shape = {};
    for (const key of util.objectKeys(mask)) {
      if (mask[key] && this.shape[key]) {
        shape[key] = this.shape[key];
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => shape
    });
  }
  omit(mask) {
    const shape = {};
    for (const key of util.objectKeys(this.shape)) {
      if (!mask[key]) {
        shape[key] = this.shape[key];
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => shape
    });
  }
  /**
   * @deprecated
   */
  deepPartial() {
    return deepPartialify(this);
  }
  partial(mask) {
    const newShape = {};
    for (const key of util.objectKeys(this.shape)) {
      const fieldSchema = this.shape[key];
      if (mask && !mask[key]) {
        newShape[key] = fieldSchema;
      } else {
        newShape[key] = fieldSchema.optional();
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => newShape
    });
  }
  required(mask) {
    const newShape = {};
    for (const key of util.objectKeys(this.shape)) {
      if (mask && !mask[key]) {
        newShape[key] = this.shape[key];
      } else {
        const fieldSchema = this.shape[key];
        let newField = fieldSchema;
        while (newField instanceof ZodOptional) {
          newField = newField._def.innerType;
        }
        newShape[key] = newField;
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => newShape
    });
  }
  keyof() {
    return createZodEnum(util.objectKeys(this.shape));
  }
};
ZodObject.create = (shape, params) => {
  return new ZodObject({
    shape: () => shape,
    unknownKeys: "strip",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
ZodObject.strictCreate = (shape, params) => {
  return new ZodObject({
    shape: () => shape,
    unknownKeys: "strict",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
ZodObject.lazycreate = (shape, params) => {
  return new ZodObject({
    shape,
    unknownKeys: "strip",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
var ZodUnion = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const options = this._def.options;
    function handleResults(results) {
      for (const result of results) {
        if (result.result.status === "valid") {
          return result.result;
        }
      }
      for (const result of results) {
        if (result.result.status === "dirty") {
          ctx.common.issues.push(...result.ctx.common.issues);
          return result.result;
        }
      }
      const unionErrors = results.map((result) => new ZodError(result.ctx.common.issues));
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union,
        unionErrors
      });
      return INVALID;
    }
    if (ctx.common.async) {
      return Promise.all(options.map(async (option) => {
        const childCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          },
          parent: null
        };
        return {
          result: await option._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: childCtx
          }),
          ctx: childCtx
        };
      })).then(handleResults);
    } else {
      let dirty = void 0;
      const issues = [];
      for (const option of options) {
        const childCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          },
          parent: null
        };
        const result = option._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: childCtx
        });
        if (result.status === "valid") {
          return result;
        } else if (result.status === "dirty" && !dirty) {
          dirty = { result, ctx: childCtx };
        }
        if (childCtx.common.issues.length) {
          issues.push(childCtx.common.issues);
        }
      }
      if (dirty) {
        ctx.common.issues.push(...dirty.ctx.common.issues);
        return dirty.result;
      }
      const unionErrors = issues.map((issues2) => new ZodError(issues2));
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union,
        unionErrors
      });
      return INVALID;
    }
  }
  get options() {
    return this._def.options;
  }
};
ZodUnion.create = (types, params) => {
  return new ZodUnion({
    options: types,
    typeName: ZodFirstPartyTypeKind.ZodUnion,
    ...processCreateParams(params)
  });
};
var getDiscriminator = (type) => {
  if (type instanceof ZodLazy) {
    return getDiscriminator(type.schema);
  } else if (type instanceof ZodEffects) {
    return getDiscriminator(type.innerType());
  } else if (type instanceof ZodLiteral) {
    return [type.value];
  } else if (type instanceof ZodEnum) {
    return type.options;
  } else if (type instanceof ZodNativeEnum) {
    return util.objectValues(type.enum);
  } else if (type instanceof ZodDefault) {
    return getDiscriminator(type._def.innerType);
  } else if (type instanceof ZodUndefined) {
    return [void 0];
  } else if (type instanceof ZodNull) {
    return [null];
  } else if (type instanceof ZodOptional) {
    return [void 0, ...getDiscriminator(type.unwrap())];
  } else if (type instanceof ZodNullable) {
    return [null, ...getDiscriminator(type.unwrap())];
  } else if (type instanceof ZodBranded) {
    return getDiscriminator(type.unwrap());
  } else if (type instanceof ZodReadonly) {
    return getDiscriminator(type.unwrap());
  } else if (type instanceof ZodCatch) {
    return getDiscriminator(type._def.innerType);
  } else {
    return [];
  }
};
var ZodDiscriminatedUnion = class _ZodDiscriminatedUnion extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.object) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const discriminator = this.discriminator;
    const discriminatorValue = ctx.data[discriminator];
    const option = this.optionsMap.get(discriminatorValue);
    if (!option) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union_discriminator,
        options: Array.from(this.optionsMap.keys()),
        path: [discriminator]
      });
      return INVALID;
    }
    if (ctx.common.async) {
      return option._parseAsync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
    } else {
      return option._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
    }
  }
  get discriminator() {
    return this._def.discriminator;
  }
  get options() {
    return this._def.options;
  }
  get optionsMap() {
    return this._def.optionsMap;
  }
  /**
   * The constructor of the discriminated union schema. Its behaviour is very similar to that of the normal z.union() constructor.
   * However, it only allows a union of objects, all of which need to share a discriminator property. This property must
   * have a different value for each object in the union.
   * @param discriminator the name of the discriminator property
   * @param types an array of object schemas
   * @param params
   */
  static create(discriminator, options, params) {
    const optionsMap = /* @__PURE__ */ new Map();
    for (const type of options) {
      const discriminatorValues = getDiscriminator(type.shape[discriminator]);
      if (!discriminatorValues.length) {
        throw new Error(`A discriminator value for key \`${discriminator}\` could not be extracted from all schema options`);
      }
      for (const value2 of discriminatorValues) {
        if (optionsMap.has(value2)) {
          throw new Error(`Discriminator property ${String(discriminator)} has duplicate value ${String(value2)}`);
        }
        optionsMap.set(value2, type);
      }
    }
    return new _ZodDiscriminatedUnion({
      typeName: ZodFirstPartyTypeKind.ZodDiscriminatedUnion,
      discriminator,
      options,
      optionsMap,
      ...processCreateParams(params)
    });
  }
};
function mergeValues(a, b) {
  const aType = getParsedType(a);
  const bType = getParsedType(b);
  if (a === b) {
    return { valid: true, data: a };
  } else if (aType === ZodParsedType.object && bType === ZodParsedType.object) {
    const bKeys = util.objectKeys(b);
    const sharedKeys = util.objectKeys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    for (const key of sharedKeys) {
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  } else if (aType === ZodParsedType.array && bType === ZodParsedType.array) {
    if (a.length !== b.length) {
      return { valid: false };
    }
    const newArray = [];
    for (let index = 0; index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  } else if (aType === ZodParsedType.date && bType === ZodParsedType.date && +a === +b) {
    return { valid: true, data: a };
  } else {
    return { valid: false };
  }
}
var ZodIntersection = class extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    const handleParsed = (parsedLeft, parsedRight) => {
      if (isAborted(parsedLeft) || isAborted(parsedRight)) {
        return INVALID;
      }
      const merged = mergeValues(parsedLeft.value, parsedRight.value);
      if (!merged.valid) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_intersection_types
        });
        return INVALID;
      }
      if (isDirty(parsedLeft) || isDirty(parsedRight)) {
        status.dirty();
      }
      return { status: status.value, value: merged.data };
    };
    if (ctx.common.async) {
      return Promise.all([
        this._def.left._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        }),
        this._def.right._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        })
      ]).then(([left, right]) => handleParsed(left, right));
    } else {
      return handleParsed(this._def.left._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      }), this._def.right._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      }));
    }
  }
};
ZodIntersection.create = (left, right, params) => {
  return new ZodIntersection({
    left,
    right,
    typeName: ZodFirstPartyTypeKind.ZodIntersection,
    ...processCreateParams(params)
  });
};
var ZodTuple = class _ZodTuple extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.array) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.array,
        received: ctx.parsedType
      });
      return INVALID;
    }
    if (ctx.data.length < this._def.items.length) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.too_small,
        minimum: this._def.items.length,
        inclusive: true,
        exact: false,
        type: "array"
      });
      return INVALID;
    }
    const rest = this._def.rest;
    if (!rest && ctx.data.length > this._def.items.length) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.too_big,
        maximum: this._def.items.length,
        inclusive: true,
        exact: false,
        type: "array"
      });
      status.dirty();
    }
    const items = [...ctx.data].map((item, itemIndex) => {
      const schema = this._def.items[itemIndex] || this._def.rest;
      if (!schema)
        return null;
      return schema._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
    }).filter((x) => !!x);
    if (ctx.common.async) {
      return Promise.all(items).then((results) => {
        return ParseStatus.mergeArray(status, results);
      });
    } else {
      return ParseStatus.mergeArray(status, items);
    }
  }
  get items() {
    return this._def.items;
  }
  rest(rest) {
    return new _ZodTuple({
      ...this._def,
      rest
    });
  }
};
ZodTuple.create = (schemas, params) => {
  if (!Array.isArray(schemas)) {
    throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
  }
  return new ZodTuple({
    items: schemas,
    typeName: ZodFirstPartyTypeKind.ZodTuple,
    rest: null,
    ...processCreateParams(params)
  });
};
var ZodRecord = class _ZodRecord extends ZodType {
  get keySchema() {
    return this._def.keyType;
  }
  get valueSchema() {
    return this._def.valueType;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.object) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const pairs = [];
    const keyType = this._def.keyType;
    const valueType = this._def.valueType;
    for (const key in ctx.data) {
      pairs.push({
        key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, key)),
        value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key], ctx.path, key)),
        alwaysSet: key in ctx.data
      });
    }
    if (ctx.common.async) {
      return ParseStatus.mergeObjectAsync(status, pairs);
    } else {
      return ParseStatus.mergeObjectSync(status, pairs);
    }
  }
  get element() {
    return this._def.valueType;
  }
  static create(first, second, third) {
    if (second instanceof ZodType) {
      return new _ZodRecord({
        keyType: first,
        valueType: second,
        typeName: ZodFirstPartyTypeKind.ZodRecord,
        ...processCreateParams(third)
      });
    }
    return new _ZodRecord({
      keyType: ZodString.create(),
      valueType: first,
      typeName: ZodFirstPartyTypeKind.ZodRecord,
      ...processCreateParams(second)
    });
  }
};
var ZodMap = class extends ZodType {
  get keySchema() {
    return this._def.keyType;
  }
  get valueSchema() {
    return this._def.valueType;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.map) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.map,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const keyType = this._def.keyType;
    const valueType = this._def.valueType;
    const pairs = [...ctx.data.entries()].map(([key, value2], index) => {
      return {
        key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, [index, "key"])),
        value: valueType._parse(new ParseInputLazyPath(ctx, value2, ctx.path, [index, "value"]))
      };
    });
    if (ctx.common.async) {
      const finalMap = /* @__PURE__ */ new Map();
      return Promise.resolve().then(async () => {
        for (const pair of pairs) {
          const key = await pair.key;
          const value2 = await pair.value;
          if (key.status === "aborted" || value2.status === "aborted") {
            return INVALID;
          }
          if (key.status === "dirty" || value2.status === "dirty") {
            status.dirty();
          }
          finalMap.set(key.value, value2.value);
        }
        return { status: status.value, value: finalMap };
      });
    } else {
      const finalMap = /* @__PURE__ */ new Map();
      for (const pair of pairs) {
        const key = pair.key;
        const value2 = pair.value;
        if (key.status === "aborted" || value2.status === "aborted") {
          return INVALID;
        }
        if (key.status === "dirty" || value2.status === "dirty") {
          status.dirty();
        }
        finalMap.set(key.value, value2.value);
      }
      return { status: status.value, value: finalMap };
    }
  }
};
ZodMap.create = (keyType, valueType, params) => {
  return new ZodMap({
    valueType,
    keyType,
    typeName: ZodFirstPartyTypeKind.ZodMap,
    ...processCreateParams(params)
  });
};
var ZodSet = class _ZodSet extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.set) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.set,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const def = this._def;
    if (def.minSize !== null) {
      if (ctx.data.size < def.minSize.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: def.minSize.value,
          type: "set",
          inclusive: true,
          exact: false,
          message: def.minSize.message
        });
        status.dirty();
      }
    }
    if (def.maxSize !== null) {
      if (ctx.data.size > def.maxSize.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: def.maxSize.value,
          type: "set",
          inclusive: true,
          exact: false,
          message: def.maxSize.message
        });
        status.dirty();
      }
    }
    const valueType = this._def.valueType;
    function finalizeSet(elements2) {
      const parsedSet = /* @__PURE__ */ new Set();
      for (const element of elements2) {
        if (element.status === "aborted")
          return INVALID;
        if (element.status === "dirty")
          status.dirty();
        parsedSet.add(element.value);
      }
      return { status: status.value, value: parsedSet };
    }
    const elements = [...ctx.data.values()].map((item, i) => valueType._parse(new ParseInputLazyPath(ctx, item, ctx.path, i)));
    if (ctx.common.async) {
      return Promise.all(elements).then((elements2) => finalizeSet(elements2));
    } else {
      return finalizeSet(elements);
    }
  }
  min(minSize, message) {
    return new _ZodSet({
      ...this._def,
      minSize: { value: minSize, message: errorUtil.toString(message) }
    });
  }
  max(maxSize, message) {
    return new _ZodSet({
      ...this._def,
      maxSize: { value: maxSize, message: errorUtil.toString(message) }
    });
  }
  size(size, message) {
    return this.min(size, message).max(size, message);
  }
  nonempty(message) {
    return this.min(1, message);
  }
};
ZodSet.create = (valueType, params) => {
  return new ZodSet({
    valueType,
    minSize: null,
    maxSize: null,
    typeName: ZodFirstPartyTypeKind.ZodSet,
    ...processCreateParams(params)
  });
};
var ZodFunction = class _ZodFunction extends ZodType {
  constructor() {
    super(...arguments);
    this.validate = this.implement;
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.function) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.function,
        received: ctx.parsedType
      });
      return INVALID;
    }
    function makeArgsIssue(args, error) {
      return makeIssue({
        data: args,
        path: ctx.path,
        errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
        issueData: {
          code: ZodIssueCode.invalid_arguments,
          argumentsError: error
        }
      });
    }
    function makeReturnsIssue(returns, error) {
      return makeIssue({
        data: returns,
        path: ctx.path,
        errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
        issueData: {
          code: ZodIssueCode.invalid_return_type,
          returnTypeError: error
        }
      });
    }
    const params = { errorMap: ctx.common.contextualErrorMap };
    const fn = ctx.data;
    if (this._def.returns instanceof ZodPromise) {
      const me = this;
      return OK(async function(...args) {
        const error = new ZodError([]);
        const parsedArgs = await me._def.args.parseAsync(args, params).catch((e) => {
          error.addIssue(makeArgsIssue(args, e));
          throw error;
        });
        const result = await Reflect.apply(fn, this, parsedArgs);
        const parsedReturns = await me._def.returns._def.type.parseAsync(result, params).catch((e) => {
          error.addIssue(makeReturnsIssue(result, e));
          throw error;
        });
        return parsedReturns;
      });
    } else {
      const me = this;
      return OK(function(...args) {
        const parsedArgs = me._def.args.safeParse(args, params);
        if (!parsedArgs.success) {
          throw new ZodError([makeArgsIssue(args, parsedArgs.error)]);
        }
        const result = Reflect.apply(fn, this, parsedArgs.data);
        const parsedReturns = me._def.returns.safeParse(result, params);
        if (!parsedReturns.success) {
          throw new ZodError([makeReturnsIssue(result, parsedReturns.error)]);
        }
        return parsedReturns.data;
      });
    }
  }
  parameters() {
    return this._def.args;
  }
  returnType() {
    return this._def.returns;
  }
  args(...items) {
    return new _ZodFunction({
      ...this._def,
      args: ZodTuple.create(items).rest(ZodUnknown.create())
    });
  }
  returns(returnType) {
    return new _ZodFunction({
      ...this._def,
      returns: returnType
    });
  }
  implement(func) {
    const validatedFunc = this.parse(func);
    return validatedFunc;
  }
  strictImplement(func) {
    const validatedFunc = this.parse(func);
    return validatedFunc;
  }
  static create(args, returns, params) {
    return new _ZodFunction({
      args: args ? args : ZodTuple.create([]).rest(ZodUnknown.create()),
      returns: returns || ZodUnknown.create(),
      typeName: ZodFirstPartyTypeKind.ZodFunction,
      ...processCreateParams(params)
    });
  }
};
var ZodLazy = class extends ZodType {
  get schema() {
    return this._def.getter();
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const lazySchema = this._def.getter();
    return lazySchema._parse({ data: ctx.data, path: ctx.path, parent: ctx });
  }
};
ZodLazy.create = (getter, params) => {
  return new ZodLazy({
    getter,
    typeName: ZodFirstPartyTypeKind.ZodLazy,
    ...processCreateParams(params)
  });
};
var ZodLiteral = class extends ZodType {
  _parse(input) {
    if (input.data !== this._def.value) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_literal,
        expected: this._def.value
      });
      return INVALID;
    }
    return { status: "valid", value: input.data };
  }
  get value() {
    return this._def.value;
  }
};
ZodLiteral.create = (value2, params) => {
  return new ZodLiteral({
    value: value2,
    typeName: ZodFirstPartyTypeKind.ZodLiteral,
    ...processCreateParams(params)
  });
};
function createZodEnum(values, params) {
  return new ZodEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodEnum,
    ...processCreateParams(params)
  });
}
var ZodEnum = class _ZodEnum extends ZodType {
  _parse(input) {
    if (typeof input.data !== "string") {
      const ctx = this._getOrReturnCtx(input);
      const expectedValues = this._def.values;
      addIssueToContext(ctx, {
        expected: util.joinValues(expectedValues),
        received: ctx.parsedType,
        code: ZodIssueCode.invalid_type
      });
      return INVALID;
    }
    if (!this._cache) {
      this._cache = new Set(this._def.values);
    }
    if (!this._cache.has(input.data)) {
      const ctx = this._getOrReturnCtx(input);
      const expectedValues = this._def.values;
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_enum_value,
        options: expectedValues
      });
      return INVALID;
    }
    return OK(input.data);
  }
  get options() {
    return this._def.values;
  }
  get enum() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  get Values() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  get Enum() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  extract(values, newDef = this._def) {
    return _ZodEnum.create(values, {
      ...this._def,
      ...newDef
    });
  }
  exclude(values, newDef = this._def) {
    return _ZodEnum.create(this.options.filter((opt) => !values.includes(opt)), {
      ...this._def,
      ...newDef
    });
  }
};
ZodEnum.create = createZodEnum;
var ZodNativeEnum = class extends ZodType {
  _parse(input) {
    const nativeEnumValues = util.getValidEnumValues(this._def.values);
    const ctx = this._getOrReturnCtx(input);
    if (ctx.parsedType !== ZodParsedType.string && ctx.parsedType !== ZodParsedType.number) {
      const expectedValues = util.objectValues(nativeEnumValues);
      addIssueToContext(ctx, {
        expected: util.joinValues(expectedValues),
        received: ctx.parsedType,
        code: ZodIssueCode.invalid_type
      });
      return INVALID;
    }
    if (!this._cache) {
      this._cache = new Set(util.getValidEnumValues(this._def.values));
    }
    if (!this._cache.has(input.data)) {
      const expectedValues = util.objectValues(nativeEnumValues);
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_enum_value,
        options: expectedValues
      });
      return INVALID;
    }
    return OK(input.data);
  }
  get enum() {
    return this._def.values;
  }
};
ZodNativeEnum.create = (values, params) => {
  return new ZodNativeEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodNativeEnum,
    ...processCreateParams(params)
  });
};
var ZodPromise = class extends ZodType {
  unwrap() {
    return this._def.type;
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.promise && ctx.common.async === false) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.promise,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const promisified = ctx.parsedType === ZodParsedType.promise ? ctx.data : Promise.resolve(ctx.data);
    return OK(promisified.then((data) => {
      return this._def.type.parseAsync(data, {
        path: ctx.path,
        errorMap: ctx.common.contextualErrorMap
      });
    }));
  }
};
ZodPromise.create = (schema, params) => {
  return new ZodPromise({
    type: schema,
    typeName: ZodFirstPartyTypeKind.ZodPromise,
    ...processCreateParams(params)
  });
};
var ZodEffects = class extends ZodType {
  innerType() {
    return this._def.schema;
  }
  sourceType() {
    return this._def.schema._def.typeName === ZodFirstPartyTypeKind.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    const effect = this._def.effect || null;
    const checkCtx = {
      addIssue: (arg) => {
        addIssueToContext(ctx, arg);
        if (arg.fatal) {
          status.abort();
        } else {
          status.dirty();
        }
      },
      get path() {
        return ctx.path;
      }
    };
    checkCtx.addIssue = checkCtx.addIssue.bind(checkCtx);
    if (effect.type === "preprocess") {
      const processed = effect.transform(ctx.data, checkCtx);
      if (ctx.common.async) {
        return Promise.resolve(processed).then(async (processed2) => {
          if (status.value === "aborted")
            return INVALID;
          const result = await this._def.schema._parseAsync({
            data: processed2,
            path: ctx.path,
            parent: ctx
          });
          if (result.status === "aborted")
            return INVALID;
          if (result.status === "dirty")
            return DIRTY(result.value);
          if (status.value === "dirty")
            return DIRTY(result.value);
          return result;
        });
      } else {
        if (status.value === "aborted")
          return INVALID;
        const result = this._def.schema._parseSync({
          data: processed,
          path: ctx.path,
          parent: ctx
        });
        if (result.status === "aborted")
          return INVALID;
        if (result.status === "dirty")
          return DIRTY(result.value);
        if (status.value === "dirty")
          return DIRTY(result.value);
        return result;
      }
    }
    if (effect.type === "refinement") {
      const executeRefinement = (acc) => {
        const result = effect.refinement(acc, checkCtx);
        if (ctx.common.async) {
          return Promise.resolve(result);
        }
        if (result instanceof Promise) {
          throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
        }
        return acc;
      };
      if (ctx.common.async === false) {
        const inner = this._def.schema._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inner.status === "aborted")
          return INVALID;
        if (inner.status === "dirty")
          status.dirty();
        executeRefinement(inner.value);
        return { status: status.value, value: inner.value };
      } else {
        return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((inner) => {
          if (inner.status === "aborted")
            return INVALID;
          if (inner.status === "dirty")
            status.dirty();
          return executeRefinement(inner.value).then(() => {
            return { status: status.value, value: inner.value };
          });
        });
      }
    }
    if (effect.type === "transform") {
      if (ctx.common.async === false) {
        const base = this._def.schema._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (!isValid(base))
          return INVALID;
        const result = effect.transform(base.value, checkCtx);
        if (result instanceof Promise) {
          throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
        }
        return { status: status.value, value: result };
      } else {
        return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((base) => {
          if (!isValid(base))
            return INVALID;
          return Promise.resolve(effect.transform(base.value, checkCtx)).then((result) => ({
            status: status.value,
            value: result
          }));
        });
      }
    }
    util.assertNever(effect);
  }
};
ZodEffects.create = (schema, effect, params) => {
  return new ZodEffects({
    schema,
    typeName: ZodFirstPartyTypeKind.ZodEffects,
    effect,
    ...processCreateParams(params)
  });
};
ZodEffects.createWithPreprocess = (preprocess, schema, params) => {
  return new ZodEffects({
    schema,
    effect: { type: "preprocess", transform: preprocess },
    typeName: ZodFirstPartyTypeKind.ZodEffects,
    ...processCreateParams(params)
  });
};
var ZodOptional = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType === ZodParsedType.undefined) {
      return OK(void 0);
    }
    return this._def.innerType._parse(input);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodOptional.create = (type, params) => {
  return new ZodOptional({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodOptional,
    ...processCreateParams(params)
  });
};
var ZodNullable = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType === ZodParsedType.null) {
      return OK(null);
    }
    return this._def.innerType._parse(input);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodNullable.create = (type, params) => {
  return new ZodNullable({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodNullable,
    ...processCreateParams(params)
  });
};
var ZodDefault = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    let data = ctx.data;
    if (ctx.parsedType === ZodParsedType.undefined) {
      data = this._def.defaultValue();
    }
    return this._def.innerType._parse({
      data,
      path: ctx.path,
      parent: ctx
    });
  }
  removeDefault() {
    return this._def.innerType;
  }
};
ZodDefault.create = (type, params) => {
  return new ZodDefault({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodDefault,
    defaultValue: typeof params.default === "function" ? params.default : () => params.default,
    ...processCreateParams(params)
  });
};
var ZodCatch = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const newCtx = {
      ...ctx,
      common: {
        ...ctx.common,
        issues: []
      }
    };
    const result = this._def.innerType._parse({
      data: newCtx.data,
      path: newCtx.path,
      parent: {
        ...newCtx
      }
    });
    if (isAsync(result)) {
      return result.then((result2) => {
        return {
          status: "valid",
          value: result2.status === "valid" ? result2.value : this._def.catchValue({
            get error() {
              return new ZodError(newCtx.common.issues);
            },
            input: newCtx.data
          })
        };
      });
    } else {
      return {
        status: "valid",
        value: result.status === "valid" ? result.value : this._def.catchValue({
          get error() {
            return new ZodError(newCtx.common.issues);
          },
          input: newCtx.data
        })
      };
    }
  }
  removeCatch() {
    return this._def.innerType;
  }
};
ZodCatch.create = (type, params) => {
  return new ZodCatch({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodCatch,
    catchValue: typeof params.catch === "function" ? params.catch : () => params.catch,
    ...processCreateParams(params)
  });
};
var ZodNaN = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.nan) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.nan,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return { status: "valid", value: input.data };
  }
};
ZodNaN.create = (params) => {
  return new ZodNaN({
    typeName: ZodFirstPartyTypeKind.ZodNaN,
    ...processCreateParams(params)
  });
};
var BRAND = Symbol("zod_brand");
var ZodBranded = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const data = ctx.data;
    return this._def.type._parse({
      data,
      path: ctx.path,
      parent: ctx
    });
  }
  unwrap() {
    return this._def.type;
  }
};
var ZodPipeline = class _ZodPipeline extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.common.async) {
      const handleAsync = async () => {
        const inResult = await this._def.in._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inResult.status === "aborted")
          return INVALID;
        if (inResult.status === "dirty") {
          status.dirty();
          return DIRTY(inResult.value);
        } else {
          return this._def.out._parseAsync({
            data: inResult.value,
            path: ctx.path,
            parent: ctx
          });
        }
      };
      return handleAsync();
    } else {
      const inResult = this._def.in._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
      if (inResult.status === "aborted")
        return INVALID;
      if (inResult.status === "dirty") {
        status.dirty();
        return {
          status: "dirty",
          value: inResult.value
        };
      } else {
        return this._def.out._parseSync({
          data: inResult.value,
          path: ctx.path,
          parent: ctx
        });
      }
    }
  }
  static create(a, b) {
    return new _ZodPipeline({
      in: a,
      out: b,
      typeName: ZodFirstPartyTypeKind.ZodPipeline
    });
  }
};
var ZodReadonly = class extends ZodType {
  _parse(input) {
    const result = this._def.innerType._parse(input);
    const freeze = (data) => {
      if (isValid(data)) {
        data.value = Object.freeze(data.value);
      }
      return data;
    };
    return isAsync(result) ? result.then((data) => freeze(data)) : freeze(result);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodReadonly.create = (type, params) => {
  return new ZodReadonly({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodReadonly,
    ...processCreateParams(params)
  });
};
function cleanParams(params, data) {
  const p = typeof params === "function" ? params(data) : typeof params === "string" ? { message: params } : params;
  const p2 = typeof p === "string" ? { message: p } : p;
  return p2;
}
function custom(check, _params = {}, fatal) {
  if (check)
    return ZodAny.create().superRefine((data, ctx) => {
      const r = check(data);
      if (r instanceof Promise) {
        return r.then((r2) => {
          if (!r2) {
            const params = cleanParams(_params, data);
            const _fatal = params.fatal ?? fatal ?? true;
            ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
          }
        });
      }
      if (!r) {
        const params = cleanParams(_params, data);
        const _fatal = params.fatal ?? fatal ?? true;
        ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
      }
      return;
    });
  return ZodAny.create();
}
var late = {
  object: ZodObject.lazycreate
};
var ZodFirstPartyTypeKind;
(function(ZodFirstPartyTypeKind2) {
  ZodFirstPartyTypeKind2["ZodString"] = "ZodString";
  ZodFirstPartyTypeKind2["ZodNumber"] = "ZodNumber";
  ZodFirstPartyTypeKind2["ZodNaN"] = "ZodNaN";
  ZodFirstPartyTypeKind2["ZodBigInt"] = "ZodBigInt";
  ZodFirstPartyTypeKind2["ZodBoolean"] = "ZodBoolean";
  ZodFirstPartyTypeKind2["ZodDate"] = "ZodDate";
  ZodFirstPartyTypeKind2["ZodSymbol"] = "ZodSymbol";
  ZodFirstPartyTypeKind2["ZodUndefined"] = "ZodUndefined";
  ZodFirstPartyTypeKind2["ZodNull"] = "ZodNull";
  ZodFirstPartyTypeKind2["ZodAny"] = "ZodAny";
  ZodFirstPartyTypeKind2["ZodUnknown"] = "ZodUnknown";
  ZodFirstPartyTypeKind2["ZodNever"] = "ZodNever";
  ZodFirstPartyTypeKind2["ZodVoid"] = "ZodVoid";
  ZodFirstPartyTypeKind2["ZodArray"] = "ZodArray";
  ZodFirstPartyTypeKind2["ZodObject"] = "ZodObject";
  ZodFirstPartyTypeKind2["ZodUnion"] = "ZodUnion";
  ZodFirstPartyTypeKind2["ZodDiscriminatedUnion"] = "ZodDiscriminatedUnion";
  ZodFirstPartyTypeKind2["ZodIntersection"] = "ZodIntersection";
  ZodFirstPartyTypeKind2["ZodTuple"] = "ZodTuple";
  ZodFirstPartyTypeKind2["ZodRecord"] = "ZodRecord";
  ZodFirstPartyTypeKind2["ZodMap"] = "ZodMap";
  ZodFirstPartyTypeKind2["ZodSet"] = "ZodSet";
  ZodFirstPartyTypeKind2["ZodFunction"] = "ZodFunction";
  ZodFirstPartyTypeKind2["ZodLazy"] = "ZodLazy";
  ZodFirstPartyTypeKind2["ZodLiteral"] = "ZodLiteral";
  ZodFirstPartyTypeKind2["ZodEnum"] = "ZodEnum";
  ZodFirstPartyTypeKind2["ZodEffects"] = "ZodEffects";
  ZodFirstPartyTypeKind2["ZodNativeEnum"] = "ZodNativeEnum";
  ZodFirstPartyTypeKind2["ZodOptional"] = "ZodOptional";
  ZodFirstPartyTypeKind2["ZodNullable"] = "ZodNullable";
  ZodFirstPartyTypeKind2["ZodDefault"] = "ZodDefault";
  ZodFirstPartyTypeKind2["ZodCatch"] = "ZodCatch";
  ZodFirstPartyTypeKind2["ZodPromise"] = "ZodPromise";
  ZodFirstPartyTypeKind2["ZodBranded"] = "ZodBranded";
  ZodFirstPartyTypeKind2["ZodPipeline"] = "ZodPipeline";
  ZodFirstPartyTypeKind2["ZodReadonly"] = "ZodReadonly";
})(ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {}));
var instanceOfType = (cls, params = {
  message: `Input not instance of ${cls.name}`
}) => custom((data) => data instanceof cls, params);
var stringType = ZodString.create;
var numberType = ZodNumber.create;
var nanType = ZodNaN.create;
var bigIntType = ZodBigInt.create;
var booleanType = ZodBoolean.create;
var dateType = ZodDate.create;
var symbolType = ZodSymbol.create;
var undefinedType = ZodUndefined.create;
var nullType = ZodNull.create;
var anyType = ZodAny.create;
var unknownType = ZodUnknown.create;
var neverType = ZodNever.create;
var voidType = ZodVoid.create;
var arrayType = ZodArray.create;
var objectType = ZodObject.create;
var strictObjectType = ZodObject.strictCreate;
var unionType = ZodUnion.create;
var discriminatedUnionType = ZodDiscriminatedUnion.create;
var intersectionType = ZodIntersection.create;
var tupleType = ZodTuple.create;
var recordType = ZodRecord.create;
var mapType = ZodMap.create;
var setType = ZodSet.create;
var functionType = ZodFunction.create;
var lazyType = ZodLazy.create;
var literalType = ZodLiteral.create;
var enumType = ZodEnum.create;
var nativeEnumType = ZodNativeEnum.create;
var promiseType = ZodPromise.create;
var effectsType = ZodEffects.create;
var optionalType = ZodOptional.create;
var nullableType = ZodNullable.create;
var preprocessType = ZodEffects.createWithPreprocess;
var pipelineType = ZodPipeline.create;
var ostring = () => stringType().optional();
var onumber = () => numberType().optional();
var oboolean = () => booleanType().optional();
var coerce = {
  string: (arg) => ZodString.create({ ...arg, coerce: true }),
  number: (arg) => ZodNumber.create({ ...arg, coerce: true }),
  boolean: (arg) => ZodBoolean.create({
    ...arg,
    coerce: true
  }),
  bigint: (arg) => ZodBigInt.create({ ...arg, coerce: true }),
  date: (arg) => ZodDate.create({ ...arg, coerce: true })
};
var NEVER = INVALID;

// src/schema/initConfig.ts
var LocaleSchema = external_exports.enum(["ko", "en"]);
var LEGACY_LOCALE = "ko";
var EnforcementSchema = external_exports.enum(["strict", "standard", "light"]);
var InitConfigSchema = external_exports.object({
  version: external_exports.string(),
  enabled: external_exports.literal(true),
  locale: LocaleSchema.default(LEGACY_LOCALE),
  versionCheck: external_exports.boolean().default(true),
  // 테스트 코드도 개념의 지배를 받는다 — 켜져 있으면(기본) 세션 시작 규칙에
  // "테스트 작성 전 대상 코드의 개념을 찾아 규칙 기반 시나리오를 도출하라"가 주입된다.
  conceptDrivenTests: external_exports.boolean().default(true),
  // 어떤 파일을 "검사(테스트)"로 볼지 정하는 이름 규칙 — concept-driven-tests의 두 문지기
  // (개념이 바뀌면 딸린 검사가 따라왔는지 / 검사 파일이 어떤 개념을 가리키는지)가 함께 쓴다.
  // 적지 않으면 흔히 쓰는 기본 규칙을 쓴다.
  testGlobs: external_exports.array(external_exports.string()).default([
    "tests/**",
    "test/**",
    "__tests__/**",
    "**/*.test.*",
    "**/*.spec.*",
    "**/*_test.*",
    "**/*_spec.*",
    "**/test_*.py"
  ]),
  enforcement: EnforcementSchema.default("standard"),
  // 참고자료 기준점(파일 이름·지문 목록)을 저장소에 올릴지(shared, 기본) 내 컴퓨터에만 둘지(local).
  // 내용은 어느 쪽에도 담기지 않는다 — 파일 이름까지 숨겨야 하면 local로 둔다.
  referenceLock: external_exports.enum(["local", "shared"]).default("shared"),
  // 커밋 게이트가 @concept 마커를 강제하지 않는 경로 글롭 — **재생성물·외부 코드만** 자동 제외한다.
  // 손으로 쓴 코드(utils/types/config/scripts 포함)는 마커가 있어야 하며, 개념이 없으면
  // `@concept:none`을 명시한다(조용히 건너뛰지 않는다). 마커를 생략할 수 있는 길은 사람이 이 설정에
  // 적는 두 가지뿐이다 — noConceptGlobs(폴더 단위)와 allowUntagged(프로젝트 전체).
  ignoreGlobs: external_exports.array(external_exports.string()).default([
    "docs/conceptpowers/**",
    // 플러그인 생성물(뷰어 등)
    "dist/**",
    "build/**",
    // 빌드 산출물
    "node_modules/**",
    // 외부 의존성
    "**/*.generated.*"
    // 코드 생성물
  ]),
  // 개념 없음 영역(concept-code-mapping) — 공통 UI처럼 따를 개념이 없는 손코드가 모인 폴더.
  // 그 안에서 표식이 없는 파일은 `@concept:none`을 단 것으로 친다. ignoreGlobs와 달리 감사에서
  // 빼지 않는다 — 표식을 달면 그 표식을 따르고, 태그 정합성 검사도 그대로 받는다.
  noConceptGlobs: external_exports.array(external_exports.string()).default([]),
  // 표시 생략 허용(concept-code-mapping) — 켜면 표식 없는 코드 파일을 프로젝트 전체에서 "없음"으로 친다.
  // 기본은 꺼짐이고 사람만 켠다(도구·에이전트는 켜지 않는다). 감사에서 빼지는 않으므로 단 표식은 그대로
  // 검사하며, 검사 파일은 이 값과 무관하게 실제 개념을 가리켜야 한다(concept-driven-tests).
  allowUntagged: external_exports.boolean().default(false),
  // 자동 승인 스위치(human-owns-contract) — 사람만 켜고 끈다. 켜져 있으면 개념을 쓴 쪽과 다른 승인 에이전트가
  // 개념 정착·코드무관 기록·검토 기록에서 사람의 확인을 대신한다. 기본은 켜짐이다 — 키가 없으면 true, 끄려면 false.
  // 키는 있는데 불리언이 아니면(깨진 값) 꺼짐이다 — 다른 항목의 검증을 깨뜨리지 않게 잘못된 값은 false로 받는다.
  // 새 init만 이 키를 true로 적고, 도구는 기존 init.json에 이 키를 써 넣지 않는다(ensureConfigDefaults).
  autoApprove: external_exports.boolean().default(true).catch(false)
});
function defaultIgnoreGlobs() {
  return InitConfigSchema.shape.ignoreGlobs.parse(void 0);
}
function parseInitConfig(input) {
  return InitConfigSchema.parse(input);
}

// src/i18n/messages.ts
var REFERENCE_PATHS_KO = [
  "# \uCC38\uACE0\uC790\uB8CC \uACBD\uB85C \u2014 \uAC1C\uB150\uC744 \uB9CC\uB4E4 \uB54C \uCC38\uACE0\uD560 \uBC14\uAE65 \uBB38\uC11C \uBAA9\uB85D\uC785\uB2C8\uB2E4.",
  "#",
  '# \uD55C \uC904\uC5D0 \uACBD\uB85C \uD558\uB098\uC529 \uC801\uC2B5\uB2C8\uB2E4. "#"\uC73C\uB85C \uC2DC\uC791\uD558\uB294 \uC904\uC740 \uC8FC\uC11D\uC774\uB77C \uBB34\uC2DC\uB418\uBBC0\uB85C,',
  "# \uC8FC\uC11D\uC774 \uC544\uB2CC \uC2E4\uC81C \uC904\uC744 \uB123\uAE30 \uC804\uAE4C\uC9C0 \uC774 \uD30C\uC77C\uC740 \uC544\uBB34\uAC83\uB3C4 \uB4F1\uB85D\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
  "#",
  "# \uC774 \uACBD\uB85C\uB4E4\uC740 \uAC1C\uB150\uC744 \uC815\uC758\xB7\uC5C5\uADF8\uB808\uC774\uB4DC\xB7\uAC80\uC99D\uD560 \uB54C\uB9CC(update-concepts \uC2A4\uD0AC) \uC77D\uACE0,",
  "# \uD3C9\uC18C \uCF54\uB4DC \uAC80\uD1A0 \uC911\uC5D0\uB294 \uC77D\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
  "# \uB3C4\uBA54\uC778 \uC6A9\uC5B4\uC9D1, \uBA85\uC138, \uACC4\uC57D\uC11C, \uAE30\uD68D \uBB38\uC11C \uB4F1\uC744 \uAC00\uB9AC\uD0A4\uAC8C \uD558\uC138\uC694.",
  "#",
  "# \uC5B4\uB5A4 \uD615\uD0DC\uB85C \uC801\uB098\uC694:",
  '#   \uC774 \uC800\uC7A5\uC18C \uBC16 -> \uC808\uB300 \uACBD\uB85C. \uD648 \uC544\uB798\uB77C\uBA74 "~/"\uB97C \uC4F0\uC138\uC694.',
  '#     \uC774 \uD30C\uC77C\uC740 \uCEE4\uBC0B\uB418\uBBC0\uB85C "/Users/<\uC774\uB984>/..."\uC740 \uB0B4 \uCEF4\uD4E8\uD130\uC5D0\uC11C\uB9CC \uD574\uC11D\uB429\uB2C8\uB2E4',
  "#     (\uB3D9\uB8CC\uC5D0\uAC8C\uB294 \uC5C6\uB294 \uACBD\uB85C\uB85C \uBCF4\uACE0\uB429\uB2C8\uB2E4).",
  "#       ~/Documents/domain-glossary/   \uD648 \uAE30\uC900 \uD3F4\uB354(\uC548\uC758 \uBAA8\uB4E0 \uD30C\uC77C, \uD558\uC704 \uD3F4\uB354 \uD3EC\uD568)",
  "#       /Volumes/team-share/specs      \uD648 \uBC16\uC758 \uC808\uB300 \uACBD\uB85C",
  "#   \uC774 \uC800\uC7A5\uC18C \uC548   -> \uC800\uC7A5\uC18C \uB8E8\uD2B8 \uAE30\uC900 \uC0C1\uB300 \uACBD\uB85C(\uD604\uC7AC \uC791\uC5C5 \uD3F4\uB354 \uAE30\uC900\uC774 \uC544\uB2D9\uB2C8\uB2E4).",
  "#       docs/legal/contract.pdf",
  "#",
  "# \uC9C1\uC811 \uACE0\uCE58\uC9C0 \uC54A\uC544\uB3C4 \uB429\uB2C8\uB2E4: /conceptpowers:update-concepts \uC5D0 \uACBD\uB85C\uB97C \uC54C\uB824\uC8FC\uBA74 \uC5EC\uAE30\uC5D0",
  "# \uB367\uBD99\uC774\uACE0, \uADF8 \uC704\uCE58\uC5D0 \uC77D\uC744 \uC790\uB8CC\uAC00 \uC5C6\uC73C\uBA74 \uC54C\uB824 \uC90D\uB2C8\uB2E4.",
  "#",
  "# \uC544\uB798 \uC608\uC2DC\uC758 \uC8FC\uC11D\uC744 \uD480\uC5B4 \uACE0\uCE58\uAC70\uB098, \uC9C1\uC811 \uCD94\uAC00\uD558\uC138\uC694:",
  "#   ~/work/product-specs/",
  "#   /absolute/path/to/domain-rules.md",
  ""
].join("\n");
var REFERENCE_PATHS_EN = [
  "# Reference paths \u2014 external documents to consult when authoring concepts.",
  "#",
  '# List one path per line. Lines starting with "#" are comments and are ignored,',
  "# so this file registers nothing until you add real (uncommented) entries.",
  "#",
  "# These are read ONLY while defining, upgrading, or verifying a concept",
  "# (the update-concepts skill) \u2014 never during ordinary code checks.",
  "# Point them at domain glossaries, specs, contracts, planning docs, and so on.",
  "#",
  "# Which form to use:",
  '#   OUTSIDE this repo -> an ABSOLUTE path. Prefer "~/" when it lives under your home,',
  '#     because this file is committed and "/Users/<you>/..." only resolves on your machine',
  "#     (teammates would see it reported as missing).",
  "#       ~/Documents/domain-glossary/   home-relative folder (all files inside, recursively)",
  "#       /Volumes/team-share/specs      absolute path outside home",
  "#   INSIDE this repo   -> a path relative to the REPO ROOT (never to your current directory).",
  "#       docs/legal/contract.pdf",
  "#",
  "# Or skip the editing: run /conceptpowers:update-concepts and give it the path \u2014 it appends the",
  "# entry here and warns if the location holds no readable material.",
  "#",
  "# Uncomment and edit the examples below, or add your own:",
  "#   ~/work/product-specs/",
  "#   /absolute/path/to/domain-rules.md",
  ""
].join("\n");

// src/concept/notationCore.ts
var LEGACY_CODES = {
  token: "E_TOKEN",
  nesting: "E_NESTING",
  reason: "E_EMPTY_REASON"
};
var NotationError = class extends Error {
  constructor(offset, expected, code, detail) {
    super(expected);
    this.offset = offset;
    this.expected = expected;
    this.code = code ?? LEGACY_CODES[expected] ?? "E_SYNTAX";
    this.detail = detail ?? (this.code === "E_SYNTAX" ? [expected] : []);
  }
  code;
  detail;
};
var PATTERNS = {
  1: /\s+|"[^"\\\u0000-\u001f]*(?:\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})[^"\\\u0000-\u001f]*)*"|@[a-z0-9]+(?:-[a-z0-9]+)*|[\p{L}_][\p{L}\p{M}\p{N}_]*|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+-]?\d+)?|->|!=|<=|>=|[.:(),=<>?{}[\]|]/uy,
  2: /\s+|"[^"\\\u0000-\u001f]*(?:\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})[^"\\\u0000-\u001f]*)*"|@[a-z0-9]+(?:-[a-z0-9]+)*|[\p{L}_][\p{L}\p{M}\p{N}_]*|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+-]?\d+)?|->|!=|<=|>=|[.:(),=<>?{}[\]|→≠≤≥∈]/uy
};
var NAME = /^[\p{L}_][\p{L}\p{M}\p{N}_]*$/u;
var MAX_DEPTH = 128;
function tokenize(text, version) {
  const pattern = new RegExp(PATTERNS[version]);
  const tokens = [];
  while (pattern.lastIndex < text.length) {
    const offset = pattern.lastIndex;
    const match = pattern.exec(text);
    if (!match) throw new NotationError(offset, "token");
    const value2 = match[0];
    if (value2.trim())
      tokens.push({ value: value2.startsWith('"') ? value2 : value2.normalize("NFC"), offset });
  }
  return tokens;
}
var stringIr = (raw) => JSON.stringify(JSON.parse(raw).normalize("NFC"));
var joinIr = (...parts) => parts.filter((p) => p !== "").join(" ");
var callIr = (head, args) => joinIr(head, "(", args.join(" , "), ")");
var COMPARISON_IR = {
  "=": "=",
  "<": "<",
  ">": ">",
  "!=": "\u2260",
  "\u2260": "\u2260",
  "<=": "\u2264",
  "\u2264": "\u2264",
  ">=": "\u2265",
  "\u2265": "\u2265",
  "\u2208": "#KW_IN"
};
var comparisonIr = (op) => Object.prototype.hasOwnProperty.call(COMPARISON_IR, op) ? COMPARISON_IR[op] : void 0;
function uniqueNames(names, slots) {
  return [...new Set(names.filter((n) => slots.includes(n.slot)).map((n) => n.name))];
}
var NotationCollector = class {
  calls = [];
  names = [];
  declared = [];
  constants = [];
  owned = false;
  name(name, offset, slot) {
    if (name !== void 0) this.names.push({ name, offset, slot });
  }
  result(tokens, ir, bound) {
    const names = [...this.names].sort((a, b) => a.offset - b.offset);
    return {
      owned: this.owned,
      normalized: tokens.map((t) => t.value).join(" "),
      references: tokens.filter((t) => t.value.startsWith("@")).map((t) => ({ slug: t.value.slice(1), offset: t.offset })),
      literals: tokens.filter((t) => t.value.startsWith('"')).map((t) => JSON.parse(t.value)),
      ir,
      calls: [...this.calls].sort((a, b) => a.offset - b.offset),
      predicates: names.filter((n) => n.slot === "predicate"),
      names,
      declared: [...this.declared],
      bound
    };
  }
};
var TokenParser = class {
  constructor(tokens, text) {
    this.tokens = tokens;
    this.text = text;
  }
  index = 0;
  depth = 0;
  out = new NotationCollector();
  peek(ahead = 0) {
    return this.tokens[this.index + ahead]?.value ?? "";
  }
  token() {
    return this.tokens[this.index];
  }
  offset() {
    return this.tokens[this.index]?.offset ?? this.text.length;
  }
  next() {
    return this.tokens[this.index++];
  }
  accept(value2) {
    if (this.peek() !== value2) return false;
    this.index++;
    return true;
  }
  expect(value2) {
    if (!this.accept(value2)) this.fail(value2);
  }
  // 입력의 중첩으로 호출 스택이 소진되기 전에 다른 문법 오류와 같은 방식으로 위치를 돌려준다.
  nested(parse) {
    if (++this.depth > MAX_DEPTH) throw new NotationError(this.offset(), "nesting");
    const result = parse();
    this.depth--;
    return result;
  }
  list(end, item) {
    if (this.accept(end)) return [];
    const items = [item()];
    while (this.accept(",")) items.push(item());
    this.expect(end);
    return items;
  }
  finish() {
    if (this.index < this.tokens.length) this.fail("end");
  }
};

// src/concept/notationV1.ts
var KEYWORDS = new Set(
  "concept atomic state actions purpose boundary allow restrict immutable operationalPrinciple sync when where then computed external if forbid always after success failure not and or in forall true false null".split(
    " "
  )
);
var COMPARISONS = /* @__PURE__ */ new Set(["=", "!=", "<", "<=", ">", ">=", "in"]);
var VALUES = /* @__PURE__ */ new Map([
  ["true", "#KW_TRUE"],
  ["false", "#KW_FALSE"],
  ["null", "#KW_NONE"]
]);
var V1Parser = class extends TokenParser {
  parse(kind) {
    const ir = this.field(kind);
    this.finish();
    return ir;
  }
  fail(expected) {
    throw new NotationError(this.offset(), expected);
  }
  field(kind) {
    switch (kind) {
      case "managed":
        return this.managed();
      case "typeParameters":
        return this.identifier();
      case "signatures":
        return this.signature();
      case "allow":
        return this.allow();
      case "restrict":
        return this.restrict();
      case "immutableRules":
        return this.immutable();
      case "operationalPrinciple":
        return this.principle();
      case "when":
        return this.event();
      case "where":
        return this.condition();
      case "then":
        return this.call("action");
    }
  }
  identifier() {
    const value2 = this.peek();
    if (!NAME.test(value2) || KEYWORDS.has(value2)) this.fail("identifier");
    return this.next().value;
  }
  qualified(call = false) {
    const offset = this.offset();
    if (this.peek().startsWith("@")) {
      const at2 = this.next().value;
      if (!call && this.peek() !== ".") return { ir: at2, offset, nameOffset: offset };
      this.expect(".");
      const nameOffset = this.offset();
      const name2 = this.identifier();
      return { ir: joinIr(at2, ".", name2), name: name2, target: at2, offset, nameOffset };
    }
    const name = this.identifier();
    return { ir: name, name, offset, nameOffset: offset };
  }
  type() {
    const parts = [];
    do {
      parts.push(this.typeAtom());
    } while (this.accept("->"));
    return { ir: parts.join(" \u2192 "), arrows: parts.length - 1 };
  }
  typeAtom() {
    let atom;
    if (this.accept("(")) {
      const inner = this.nested(() => this.type().ir);
      this.expect(")");
      atom = `( ${inner} )`;
    } else if (this.accept("{")) {
      const names = [this.identifier()];
      while (this.accept(",")) names.push(this.identifier());
      this.expect("}");
      this.out.constants.push(...names);
      atom = `{ ${names.join(" , ")} }`;
    } else atom = this.qualified().ir;
    while (this.peek() === "[" || this.peek() === "?") {
      if (this.accept("[")) {
        this.expect("]");
        atom += " [ ]";
      } else {
        this.expect("?");
        atom += " ?";
      }
    }
    return atom;
  }
  declaration() {
    const offset = this.offset();
    const name = this.identifier();
    this.expect(":");
    const type = this.type();
    return { name, offset, ir: `${name} : ${type.ir}`, arrows: type.arrows };
  }
  call(role) {
    const head = this.qualified(true);
    this.expect("(");
    const args = this.nested(() => this.list(")", () => this.argument()));
    this.out.calls.push({
      name: head.name ?? "",
      target: head.target,
      arity: args.length,
      offset: head.offset,
      nameOffset: head.nameOffset,
      role
    });
    return callIr(head.ir, args);
  }
  argument() {
    const value2 = this.expression();
    this.out.name(value2.name, value2.offset, "argument");
    return value2.ir;
  }
  operand() {
    const value2 = this.expression();
    this.out.name(value2.name, value2.offset, "operand");
    return value2.ir;
  }
  expression() {
    const value2 = this.peek();
    const offset = this.offset();
    if (/^(?:"|-?\d)/.test(value2) || VALUES.has(value2)) {
      this.index++;
      return { ir: value2.startsWith('"') ? stringIr(value2) : VALUES.get(value2) ?? value2, offset };
    }
    const start = this.index;
    const head = this.qualified();
    if (this.peek() === "(") {
      this.index = start;
      return { ir: this.call("read"), offset };
    }
    return { ir: head.ir, name: head.target ? void 0 : head.name, offset };
  }
  failure() {
    this.expect("failure");
    const reason = this.peek();
    if (!reason.startsWith('"') || !JSON.parse(reason).trim()) this.fail("reason");
    this.index++;
    return `#KW_FAILURE ${stringIr(reason)}`;
  }
  // 1판 `-> success`와 결과 없음은 2판의 결과 생략과 같은 내부 표시다.
  event() {
    const head = this.call("action");
    if (!this.accept("->")) return head;
    if (!this.accept("success")) return `${head} \u2192 ${this.failure()}`;
    if (!this.accept("(")) return head;
    const value2 = this.expression();
    this.out.name(value2.name, value2.offset, "result");
    this.expect(")");
    return `${head} \u2192 #KW_SUCCESS ( ${value2.ir} )`;
  }
  predicate() {
    let not = "";
    while (this.accept("not")) not += "#KW_NOT ";
    return not + this.predicateBody();
  }
  predicateBody() {
    if (this.accept("forall")) {
      const offset = this.offset();
      const name = this.identifier();
      this.out.name(name, offset, "forall");
      this.expect("in");
      const domain = this.operand();
      this.expect(":");
      return `#KW_FORALL ${name} #KW_IN ${domain} : ${this.nested(() => this.condition())}`;
    }
    if (this.accept("(")) {
      const inner = this.nested(() => this.condition());
      this.expect(")");
      return `( ${inner} )`;
    }
    const first = this.peek();
    const left = this.expression();
    if (COMPARISONS.has(this.peek())) {
      const op = this.next().value;
      const right = this.expression();
      this.out.name(left.name, left.offset, "operand");
      this.out.name(right.name, right.offset, "operand");
      return `${left.ir} ${op === "in" ? "#KW_IN" : comparisonIr(op)} ${right.ir}`;
    }
    if (/^["0-9-]/.test(first) || first === "null") this.fail("comparison");
    this.out.name(left.name, left.offset, "predicate");
    return left.ir;
  }
  conjunction() {
    const parts = [this.predicate()];
    while (this.accept("and")) parts.push(this.predicate());
    return parts.join(" #KW_AND ");
  }
  condition() {
    const parts = [this.conjunction()];
    while (this.accept("or")) parts.push(this.conjunction());
    return parts.join(" #KW_OR ");
  }
  stateKind() {
    if (this.accept("computed")) return "computed";
    return this.accept("external") ? "external" : "owned";
  }
  managed() {
    const state = this.stateKind();
    this.out.owned = state === "owned";
    const declaration = this.declaration();
    let ir = declaration.ir;
    if (state === "computed") {
      this.expect("=");
      ir = `#KW_COMPUTED ${declaration.ir} = ${this.operand()}`;
    } else if (state === "external") ir = `#KW_EXTERNAL ${declaration.ir}`;
    this.out.declared.push({
      name: declaration.name,
      kind: "state",
      state,
      arity: declaration.arrows,
      offset: declaration.offset,
      constants: [...this.out.constants]
    });
    return ir;
  }
  signature() {
    const offset = this.offset();
    const name = this.identifier();
    this.expect("(");
    const params = this.list(")", () => this.declaration().ir);
    this.expect("->");
    this.expect("success");
    let success = "#KW_SUCCESS";
    if (this.accept("(")) {
      success = `#KW_SUCCESS ( ${this.type().ir} )`;
      this.expect(")");
    }
    const branches = [success];
    while (this.accept("|")) branches.push(this.failure());
    this.out.declared.push({
      name,
      kind: "action",
      arity: params.length,
      offset,
      constants: [...this.out.constants]
    });
    return `${callIr(name, params)} \u2192 ${branches.join(" | ")}`;
  }
  allow() {
    const head = this.call("action");
    return this.accept("if") ? `${head} #KW_WHERE : ${this.condition()}` : head;
  }
  restrict() {
    if (this.accept("forbid")) {
      const head2 = this.call("action");
      return this.accept("if") ? `#KW_FORBID ${head2} #KW_WHERE : ${this.condition()}` : `#KW_FORBID ${head2}`;
    }
    const head = this.call("action");
    this.expect("if");
    const condition = this.condition();
    this.expect("->");
    return `${head} #KW_WHERE : ${condition} \u2192 ${this.failure()}`;
  }
  immutable() {
    let head = "#KW_ALWAYS";
    if (!this.accept("always")) {
      this.expect("after");
      head = `#KW_AFTER ${this.event()}`;
    }
    this.expect(":");
    return `${head} : ${this.condition()}`;
  }
  // 1판 `after E1: E2`는 2판 장면 `E1 뒤 E2`와 같은 꼴의 내부 표시다.
  principle() {
    this.expect("after");
    const first = this.event();
    this.expect(":");
    return `#KW_AFTER ${first} , ${this.event()}`;
  }
};
function parseNotationV1(kind, text) {
  const tokens = tokenize(text, 1);
  const parser = new V1Parser(tokens, text);
  const ir = parser.parse(kind);
  return parser.out.result(tokens, ir, []);
}

// src/concept/notationKeywords.ts
var WORDS = {
  ko: {
    KW_WHERE: "\uC870\uAC74",
    KW_COMPUTED: "\uACC4\uC0B0",
    KW_EXTERNAL: "\uC785\uB825",
    KW_FAILURE: "\uC2E4\uD328",
    KW_AFTER: "\uB4A4",
    KW_FORBID: "\uAE08\uC9C0",
    KW_ALWAYS: "\uD56D\uC0C1",
    KW_NOT: "\uC544\uB2D8",
    KW_AND: "\uADF8\uB9AC\uACE0",
    KW_OR: "\uB610\uB294",
    KW_FORALL: "\uBAA8\uB4E0",
    KW_TRUE: "\uCC38",
    KW_FALSE: "\uAC70\uC9D3",
    KW_NONE: "\uC5C6\uC74C"
  },
  en: {
    KW_WHERE: "where",
    KW_COMPUTED: "computed",
    KW_EXTERNAL: "external",
    KW_FAILURE: "failure",
    KW_AFTER: "after",
    KW_FORBID: "forbid",
    KW_ALWAYS: "always",
    KW_NOT: "not",
    KW_AND: "and",
    KW_OR: "or",
    KW_FORALL: "forall",
    KW_IN: "in",
    KW_TRUE: "true",
    KW_FALSE: "false",
    KW_NONE: "none"
  }
};
var NAMES = {
  ko: reverse(WORDS.ko),
  en: reverse(WORDS.en)
};
function reverse(table) {
  return new Map(Object.entries(table).map(([name, word]) => [word, name]));
}
var otherLanguage = (language) => language === "ko" ? "en" : "ko";
function keywordWord(language, name) {
  return WORDS[language][name];
}
function keywordName(language, word) {
  return NAMES[language].get(word);
}
function keywordSpelling(language, name) {
  return keywordWord(language, name) ?? (name === "KW_IN" ? "\u2208" : name);
}
var LEGACY_REPLACEMENT = {
  if: { ko: "\uC870\uAC74:", en: "where:" },
  null: { ko: "\uC5C6\uC74C", en: "none" },
  success: { ko: "\uC644\uB8CC", en: "done" }
};
function legacyReplacement(word, language) {
  return Object.prototype.hasOwnProperty.call(LEGACY_REPLACEMENT, word) ? LEGACY_REPLACEMENT[word][language] : void 0;
}

// src/concept/notationV2.ts
var STATE_HEADS = [
  ["KW_COMPUTED", "computed"],
  ["KW_EXTERNAL", "external"]
];
var CONSTANTS = ["KW_TRUE", "KW_FALSE", "KW_NONE"];
function lookahead(tokens, language) {
  const other = otherLanguage(language);
  for (const { value: value2, offset } of tokens) {
    if (value2.startsWith("@")) throw new NotationError(offset, value2, "E_AT_REFERENCE");
    const replacement = legacyReplacement(value2, language);
    if (replacement) throw new NotationError(offset, value2, "E_LEGACY_WORD", [value2, replacement]);
    const foreign = keywordName(other, value2);
    if (foreign)
      throw new NotationError(offset, value2, "E_KEYWORD_LANGUAGE", [
        value2,
        keywordSpelling(language, foreign),
        other,
        language
      ]);
  }
}
var V2Parser = class extends TokenParser {
  constructor(tokens, text, language, mode) {
    super(tokens, text);
    this.language = language;
    this.mode = mode;
  }
  branches;
  parse(kind) {
    const ir = this.field(kind);
    this.finish();
    if (this.branches) checkBranches(this.branches);
    return ir;
  }
  // 띄어 쓴 이름은 일반 문법 오류 대신 뒤 이름 자리에 알린다.
  fail(expected) {
    const token = this.token();
    const previous = this.tokens[this.index - 1];
    if (token && previous && this.isPlainName(token.value) && this.isPlainName(previous.value))
      throw new NotationError(token.offset, expected, "E_SPACE_IN_NAME");
    throw new NotationError(this.offset(), expected);
  }
  field(kind) {
    switch (kind) {
      case "managed":
        return this.managed();
      case "typeParameters":
        return this.name().name;
      case "signatures":
        return this.signature();
      case "allow":
        return this.where(this.call("action"));
      case "restrict":
        return this.restrict();
      case "immutableRules":
        return this.immutable();
      case "operationalPrinciple":
        return this.scene();
      case "when":
        return this.event().ir;
      case "where":
        return this.condition();
      case "then":
        return this.call("action");
    }
  }
  isPlainName(value2) {
    return NAME.test(value2) && !keywordName(this.language, value2);
  }
  isKw(name) {
    const word = keywordWord(this.language, name);
    return word !== void 0 && this.peek() === word;
  }
  acceptKw(name) {
    if (!this.isKw(name)) return false;
    this.index++;
    return true;
  }
  expectKw(name) {
    if (!this.acceptKw(name)) this.fail(keywordSpelling(this.language, name));
  }
  acceptArrow() {
    return this.accept("\u2192") || this.accept("->");
  }
  name() {
    const token = this.token();
    if (!token || !NAME.test(token.value)) this.fail("identifier");
    if (keywordName(this.language, token.value))
      throw new NotationError(token.offset, "identifier", "E_RESERVED_AS_NAME", [token.value]);
    this.index++;
    if (this.mode === "concept" && this.peek() === ".") {
      const member = this.peek(1);
      throw new NotationError(token.offset, "identifier", "E_DOTTED_NAME", [
        token.value,
        NAME.test(member) ? member : ""
      ]);
    }
    return { name: token.value, offset: token.offset };
  }
  target() {
    const first = this.name();
    const plain = { ir: first.name, name: first.name, offset: first.offset };
    if (this.mode !== "feature" || !this.accept(".")) return { ...plain, nameOffset: first.offset };
    const member = this.name();
    return {
      ir: `${first.name} . ${member.name}`,
      name: member.name,
      target: first.name,
      offset: first.offset,
      nameOffset: member.offset
    };
  }
  call(role) {
    return this.callFrom(this.target(), role);
  }
  callFrom(head, role) {
    this.expect("(");
    const args = this.nested(() => this.list(")", () => this.argument()));
    this.out.calls.push({
      name: head.name,
      target: head.target,
      arity: args.length,
      offset: head.offset,
      nameOffset: head.nameOffset,
      role
    });
    return callIr(head.ir, args);
  }
  argument() {
    const value2 = this.expression();
    this.out.name(value2.name, value2.offset, "argument");
    return value2.ir;
  }
  operand() {
    const value2 = this.expression();
    this.out.name(value2.name, value2.offset, "operand");
    return value2.ir;
  }
  expression() {
    const value2 = this.peek();
    const offset = this.offset();
    if (value2.startsWith('"') || /^-?\d/.test(value2)) {
      this.index++;
      return { ir: value2.startsWith('"') ? stringIr(value2) : value2, offset, literal: true };
    }
    const constant = CONSTANTS.find((name) => this.acceptKw(name));
    if (constant) return { ir: `#${constant}`, offset, literal: constant === "KW_NONE" };
    const head = this.target();
    if (this.peek() === "(") return { ir: this.callFrom(head, "read"), offset, literal: false };
    if (head.target !== void 0) this.fail("(");
    return { ir: head.name, name: head.name, offset, literal: false };
  }
  condition() {
    const parts = [this.conjunction()];
    while (this.acceptKw("KW_OR")) parts.push(this.conjunction());
    return parts.join(" #KW_OR ");
  }
  conjunction() {
    const parts = [this.negation()];
    while (this.acceptKw("KW_AND")) parts.push(this.negation());
    return parts.join(" #KW_AND ");
  }
  negation() {
    let not = "";
    while (this.acceptKw("KW_NOT")) not += "#KW_NOT ";
    return not + this.atomCondition();
  }
  atomCondition() {
    if (this.acceptKw("KW_FORALL")) return this.forall();
    if (this.accept("(")) {
      const inner = this.nested(() => this.condition());
      this.expect(")");
      return `( ${inner} )`;
    }
    const left = this.expression();
    const op = this.comparison();
    if (op) {
      const right = this.expression();
      this.out.name(left.name, left.offset, "operand");
      this.out.name(right.name, right.offset, "operand");
      return `${left.ir} ${op} ${right.ir}`;
    }
    if (left.literal) this.fail("comparison");
    this.out.name(left.name, left.offset, "predicate");
    return left.ir;
  }
  forall() {
    const variable = this.name();
    this.out.name(variable.name, variable.offset, "forall");
    if (!this.accept("\u2208") && !this.acceptKw("KW_IN"))
      this.fail(keywordSpelling(this.language, "KW_IN"));
    const domain = this.operand();
    this.expect(":");
    return `#KW_FORALL ${variable.name} #KW_IN ${domain} : ${this.nested(() => this.condition())}`;
  }
  comparison() {
    if (this.acceptKw("KW_IN")) return "#KW_IN";
    const op = comparisonIr(this.peek());
    if (op) this.index++;
    return op;
  }
  type() {
    const parts = [this.typeAtom()];
    while (this.acceptArrow()) parts.push(this.typeAtom());
    return { ir: parts.join(" \u2192 "), arrows: parts.length - 1 };
  }
  typeAtom() {
    let atom;
    if (this.accept("(")) {
      const inner = this.nested(() => this.type().ir);
      this.expect(")");
      atom = `( ${inner} )`;
    } else if (this.accept("{")) {
      const names = [this.name().name];
      while (this.accept(",")) names.push(this.name().name);
      this.expect("}");
      this.out.constants.push(...names);
      atom = `{ ${names.join(" , ")} }`;
    } else atom = this.name().name;
    while (this.peek() === "[" || this.peek() === "?") {
      if (this.accept("[")) {
        this.expect("]");
        atom += " [ ]";
      } else {
        this.index++;
        atom += " ?";
      }
    }
    return atom;
  }
  failure() {
    this.expectKw("KW_FAILURE");
    const reason = this.peek();
    if (!reason.startsWith('"') || !JSON.parse(reason).trim()) this.fail("reason");
    this.index++;
    return `#KW_FAILURE ${stringIr(reason)}`;
  }
  // 결과를 적지 않은 사건은 실패가 아닌 결과 아무것이나다.
  event() {
    const head = this.call("action");
    if (!this.acceptArrow()) return { ir: head, outcome: false };
    return { ir: `${head} \u2192 ${this.outcome()}`, outcome: true };
  }
  outcome() {
    if (this.isKw("KW_FAILURE")) return this.failure();
    const result = this.name();
    if (!this.accept("(")) return result.name;
    const value2 = this.expression();
    this.out.name(value2.name, value2.offset, "result");
    this.expect(")");
    return `${result.name} ( ${value2.ir} )`;
  }
  stateKind() {
    for (const [keyword, state] of STATE_HEADS) {
      if (!this.isKw(keyword)) continue;
      if (this.peek(1) === ":")
        throw new NotationError(this.offset(), "identifier", "E_RESERVED_AS_NAME", [this.peek()]);
      this.index++;
      return state;
    }
    return "owned";
  }
  managed() {
    const state = this.stateKind();
    this.out.owned = state === "owned";
    const name = this.name();
    this.expect(":");
    const type = this.type();
    let ir = `${name.name} : ${type.ir}`;
    if (state === "computed") {
      this.expect("=");
      ir = `#KW_COMPUTED ${ir} = ${this.operand()}`;
    } else if (state === "external") ir = `#KW_EXTERNAL ${ir}`;
    this.out.declared.push({
      name: name.name,
      kind: "state",
      state,
      arity: type.arrows,
      offset: name.offset,
      constants: [...this.out.constants]
    });
    return ir;
  }
  signature() {
    const name = this.name();
    this.expect("(");
    const params = this.list(")", () => this.parameter());
    if (!this.acceptArrow()) this.fail("\u2192");
    const branches = [this.branch()];
    while (this.accept("|")) branches.push(this.branch());
    this.branches = branches;
    this.out.declared.push({
      name: name.name,
      kind: "action",
      arity: params.length,
      offset: name.offset,
      constants: [...this.out.constants]
    });
    return `${callIr(name.name, params)} \u2192 ${branches.map((b) => b.ir).join(" | ")}`;
  }
  // 이름 다음이 `:`이면 `이름: 타입`, 아니면 타입만 쓴 매개변수다.
  parameter() {
    if (!NAME.test(this.peek()) || this.peek(1) !== ":") return this.type().ir;
    const name = this.name();
    this.expect(":");
    return `${name.name} : ${this.type().ir}`;
  }
  branch() {
    const offset = this.offset();
    if (this.isKw("KW_FAILURE")) {
      const ir2 = this.failure();
      const reason = JSON.parse(this.tokens[this.index - 1].value);
      return { ir: ir2, failure: true, key: `failure:${reason.normalize("NFC")}`, offset };
    }
    const result = this.name();
    let ir = result.name;
    if (this.accept("(")) {
      ir = `${result.name} ( ${this.type().ir} )`;
      this.expect(")");
    }
    return { ir, failure: false, key: `result:${result.name}`, offset };
  }
  where(head) {
    if (!this.acceptKw("KW_WHERE")) return head;
    this.expect(":");
    return `${head} #KW_WHERE : ${this.condition()}`;
  }
  restrict() {
    if (this.acceptKw("KW_FORBID")) return this.where(`#KW_FORBID ${this.call("action")}`);
    const head = this.call("action");
    this.expectKw("KW_WHERE");
    this.expect(":");
    const condition = this.condition();
    if (!this.acceptArrow()) this.fail("\u2192");
    return `${head} #KW_WHERE : ${condition} \u2192 ${this.failure()}`;
  }
  // ko는 사건 뒤에 `뒤`, en은 사건 앞에 `after`를 둔다. 내부 표시는 같다.
  immutable() {
    if (this.acceptKw("KW_ALWAYS")) {
      this.expect(":");
      return `#KW_ALWAYS : ${this.condition()}`;
    }
    const event = this.afterEvent();
    this.expect(":");
    return `#KW_AFTER ${event} : ${this.condition()}`;
  }
  afterEvent() {
    if (this.language === "en") {
      this.expectKw("KW_AFTER");
      return this.event().ir;
    }
    const event = this.event().ir;
    this.expectKw("KW_AFTER");
    return event;
  }
  // 앞 사건들이 적힌 순서대로 먼저 일어나고 마지막 사건이 지켜보는 장면이다 — 마지막 사건은 결과를 꼭 적는다.
  scene() {
    const events = this.language === "en" ? this.sceneEn() : this.sceneKo();
    if (!events[events.length - 1].outcome) this.fail("\u2192");
    const last = events.length - 1;
    return events.map((e, i) => i < last ? `#KW_AFTER ${e.ir}` : e.ir).join(" , ");
  }
  sceneKo() {
    const events = [this.event()];
    while (this.acceptKw("KW_AFTER")) events.push(this.event());
    return events;
  }
  sceneEn() {
    const events = [];
    while (this.acceptKw("KW_AFTER")) {
      events.push(this.event());
      this.expect(",");
    }
    return [...events, this.event()];
  }
};
function checkBranches(branches) {
  if (!branches.some((b) => !b.failure))
    throw new NotationError(branches[0].offset, "branch", "E_NO_SUCCESS_BRANCH");
  const seen = /* @__PURE__ */ new Set();
  for (const branch of branches) {
    if (seen.has(branch.key))
      throw new NotationError(branch.offset, "branch", "E_DUPLICATE_BRANCH");
    seen.add(branch.key);
  }
}
function boundNames(kind, mode, names) {
  if (mode !== "feature") return [];
  if (kind === "when") return uniqueNames(names, ["argument", "result"]);
  if (kind === "where") return uniqueNames(names, ["argument", "operand", "forall"]);
  return [];
}
function parseNotationV2(kind, text, language, mode) {
  const tokens = tokenize(text, 2);
  lookahead(tokens, language);
  const parser = new V2Parser(tokens, text, language, mode);
  const parsed = parser.out.result(tokens, parser.parse(kind), []);
  return { ...parsed, bound: boundNames(kind, mode, parsed.names) };
}

// src/concept/notationParser.ts
function parseNotation(kind, text, options = {}) {
  if (options.version === 2)
    return parseNotationV2(kind, text, options.language ?? "ko", options.mode ?? "concept");
  return parseNotationV1(kind, text);
}

// src/concept/notationMessages.ts
function particle(word, withFinal, withoutFinal) {
  const code = word.charCodeAt(word.length - 1);
  const hangul = code >= 44032 && code <= 55203;
  return word + (hangul && (code - 44032) % 28 !== 0 ? withFinal : withoutFinal);
}
var withTopic = (word) => particle(word, "\uC740", "\uB294");
var withObject = (word) => particle(word, "\uC744", "\uB97C");
var LABELS = {
  identifier: ["\uC2DD\uBCC4\uC790", "identifier"],
  end: ["\uC785\uB825 \uB05D", "end"],
  comparison: ["\uBE44\uAD50 \uC5F0\uC0B0\uC790", "comparison"]
};
var label = (expected, ko2) => {
  const pair = Object.prototype.hasOwnProperty.call(LABELS, expected) ? LABELS[expected] : void 0;
  return pair ? pair[ko2 ? 0 : 1] : expected;
};
var KO = {
  E_TOKEN: () => "\uC62C\uBC14\uB978 \uD1A0\uD070 \uD544\uC694",
  E_SYNTAX: ([x]) => `${label(x, true)} \uD544\uC694`,
  E_NESTING: () => "\uC911\uCCA9\uC774 \uB108\uBB34 \uAE4A\uC2B5\uB2C8\uB2E4",
  E_EMPTY_REASON: () => "\uC0AC\uC720 \uBB38\uC790\uC5F4 \uD544\uC694",
  E_RESERVED_AS_NAME: ([x]) => `\uC608\uC57D\uC5B4 ${withTopic(x)} \uC774\uB984\uC73C\uB85C \uC4F8 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4`,
  E_KEYWORD_LANGUAGE: ([x, y, table, doc]) => `${withTopic(x)} ${table} \uD45C\uC758 \uC608\uC57D\uC5B4\uC785\uB2C8\uB2E4 \u2014 \uC774 \uBB38\uC11C(${doc})\uB294 ${y}`,
  E_LEGACY_WORD: ([x, y]) => `1\uD310 \uB0B1\uB9D0 ${x} \u2014 2\uD310\uC740 ${x === "success" ? `\uACB0\uACFC \uC774\uB984(\uC608: ${y})` : y}`,
  E_AT_REFERENCE: () => "2\uD310\uC5D0\uB294 @\uC774\uB984\uD45C\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4 \u2014 \uAC1C\uB150 \uC0AC\uC774 \uC5F0\uACB0\uC740 \uAE30\uB2A5\uC758 \uB9DE\uBB3C\uB9BC\uC5D0 \uC801\uC2B5\uB2C8\uB2E4",
  E_LEGACY_PREFIX: () => "2\uD310\uC5D0\uB294 formal: \uC811\uB450\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4",
  E_DOTTED_NAME: ([x, y]) => `\uAC1C\uB150 \uBB38\uC11C\uC5D0\uB294 \uC810 \uBD99\uC740 \uC774\uB984(${x}.${y})\uC744 \uC4F8 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4 \u2014 \uAC1C\uB150 \uC0AC\uC774 \uC5F0\uACB0\uC740 \uAE30\uB2A5\uC758 \uB9DE\uBB3C\uB9BC\uC5D0 \uC801\uC2B5\uB2C8\uB2E4`,
  E_SPACE_IN_NAME: () => "\uC774\uB984\uC5D0\uB294 \uB744\uC5B4\uC4F0\uAE30\uB97C \uC4F8 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4 \u2014 \uBD99\uC5EC \uC501\uB2C8\uB2E4",
  E_NO_SUCCESS_BRANCH: () => "\uC2E4\uD328\uAC00 \uC544\uB2CC \uACB0\uACFC\uAC00 \uD558\uB098 \uC774\uC0C1 \uD544\uC694\uD569\uB2C8\uB2E4",
  E_DUPLICATE_BRANCH: () => "\uAC19\uC740 \uACB0\uACFC \uAC08\uB798\uAC00 \uB450 \uBC88 \uC788\uC2B5\uB2C8\uB2E4",
  E_PLAIN_NOT_CRITERION: () => "2\uD310 \uADDC\uCE59 \uCE78\uC758 \uD3C9\uBB38\uC740 \uD310\uC815 \uC774\uB984\uC758 \uAE30\uC900 \uC904(plain: \uC774\uB984: \uBB38\uC7A5)\uBFD0\uC785\uB2C8\uB2E4",
  E_VERSION: ([x]) => `\uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 \uD45C\uAE30 \uD310 ${x}\uC785\uB2C8\uB2E4 \u2014 notationVersion\uC740 1 \uB610\uB294 2\uC785\uB2C8\uB2E4`,
  E_LANGUAGE: () => '2\uD310 \uBB38\uC11C\uC5D0\uB294 notationLanguage("ko" \uB610\uB294 "en")\uAC00 \uD544\uC694\uD569\uB2C8\uB2E4',
  E_V1_FIELD: () => "1\uD310 \uBB38\uC11C\uC5D0\uB294 notationLanguage\xB7\uC5EC\uB7EC \uC904 \uC791\uB3D9 \uC6D0\uB9AC\uB97C \uC4F0\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4",
  E_ATOMIC_V2: () => "2\uD310 \uAC1C\uB150\uC5D0\uB294 atomic\uC774 \uC5C6\uC2B5\uB2C8\uB2E4 \u2014 \uBAA8\uB4E0 \uAC1C\uB150\uC740 \uB3C5\uB9BD\uC785\uB2C8\uB2E4",
  E_SYNC_IN_CONCEPT: () => "2\uD310 \uAC1C\uB150\uC5D0\uB294 \uB9DE\uBB3C\uB9BC(sync) \uCE78\uC774 \uC5C6\uC2B5\uB2C8\uB2E4 \u2014 \uAE30\uB2A5\uC758 \uB9DE\uBB3C\uB9BC\uC5D0 \uC801\uC2B5\uB2C8\uB2E4",
  E_CATEGORY_FEATURE: () => "2\uD310 \uAC1C\uB150\uC740 \uBD84\uB958 feature\uB97C \uC4F0\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4 \u2014 behavior\uB85C \uC501\uB2C8\uB2E4",
  E_DUPLICATE_NAME: () => "\uBE44\uC5B4 \uC788\uAC70\uB098 \uC911\uBCF5\uB41C \uC774\uB984\uC785\uB2C8\uB2E4",
  E_DUPLICATE_DECLARATION: ([x]) => `\uAC19\uC740 \uC774\uB984\uC758 \uC0C1\uD0DC\xB7\uD589\uB3D9\uC774 \uC774\uBBF8 \uC788\uC2B5\uB2C8\uB2E4: ${x}`,
  E_CRITERION_MISSING: ([x]) => `\uD310\uC815 \uC774\uB984 ${x}\uC758 \uAE30\uC900 \uC904\uC774 \uC5C6\uC2B5\uB2C8\uB2E4 \u2014 plain: ${x}: \uD55C \uBB38\uC7A5`,
  E_CRITERION_UNUSED: ([x]) => `\uAE30\uC900 \uC904 ${withObject(x)} \uBD80\uB974\uB294 \uD615\uC2DD \uD56D\uBAA9\uC774 \uC5C6\uC2B5\uB2C8\uB2E4`,
  E_CRITERION_DUPLICATE: ([x]) => `\uD310\uC815 \uC774\uB984 ${x}\uC758 \uAE30\uC900 \uC904\uC774 \uC774\uBBF8 \uC788\uC2B5\uB2C8\uB2E4`,
  E_CONCEPT_REFERENCE: ([x]) => `\uB2E4\uB978 \uAC1C\uB150 ${withObject(x)} \uAC00\uB9AC\uD0B5\uB2C8\uB2E4 \u2014 \uAC1C\uB150 \uC0AC\uC774 \uC5F0\uACB0\uC740 \uAE30\uB2A5\uC758 \uB9DE\uBB3C\uB9BC\uC5D0 \uC801\uC2B5\uB2C8\uB2E4. \uC774\uB984\uD45C\uC640 \uACB9\uCE5C \uC77C\uBC18 \uB0B1\uB9D0\uC774\uBA74 \uB73B\uC744 \uC720\uC9C0\uD574 \uBC14\uAFD4 \uC4F0\uC138\uC694`,
  W_ARITY: ([x, n, m]) => `${withTopic(x)} \uC778\uC790 ${n}\uAC1C\uB97C \uBC1B\uC2B5\uB2C8\uB2E4 (${m}\uAC1C)`,
  W_V1_PLAIN: () => "2\uD310\uC73C\uB85C \uC62E\uAE38 \uB54C \uD3C9\uBB38\uC744 \uD615\uC2DD\uC73C\uB85C \uC4F0\uACE0 \uD310\uB2E8 \uAE30\uC900\uB9CC \uC774\uB984\uC744 \uBD99\uC5EC \uD3C9\uBB38\uC73C\uB85C \uB0A8\uAE41\uB2C8\uB2E4",
  W_V1_ATOMIC: () => "2\uD310\uC73C\uB85C \uC62E\uAE38 \uB54C atomic \uCE78\uC744 \uC9C0\uC6C1\uB2C8\uB2E4",
  W_V1_SYNC: () => "2\uD310\uC73C\uB85C \uC62E\uAE38 \uB54C \uC0AC\uAC74 \uC5F0\uACB0\uC744 \uAE30\uB2A5\uC758 \uB9DE\uBB3C\uB9BC\uC5D0 \uC801\uACE0 sync \uCE78\uC744 \uC9C0\uC6C1\uB2C8\uB2E4",
  W_V1_CATEGORY_FEATURE: () => "2\uD310\uC73C\uB85C \uC62E\uAE38 \uB54C feature \uBD84\uB958\uB97C behavior\uB85C \uBC14\uAFC9\uB2C8\uB2E4",
  W_V1_REFERENCE: ([x, field = ""]) => {
    if (field.startsWith("relations.related["))
      return `2\uD310\uC73C\uB85C \uC62E\uAE38 \uB54C ${x} \uCC38\uC870\uB97C \uC9C0\uC6B0\uACE0 \uAD00\uB828 \uAC1C\uB150 \uBAA9\uB85D\uC744 \uBE44\uC6C1\uB2C8\uB2E4`;
    if (field === "actions.interaction")
      return `2\uD310\uC73C\uB85C \uC62E\uAE38 \uB54C ${x} \uC774\uB984\uD45C \uC5C6\uC774 \uC5ED\uD560 \uACBD\uACC4\uB9CC \uC801\uC2B5\uB2C8\uB2E4`;
    if (field.startsWith("actions.signatures["))
      return `2\uD310\uC73C\uB85C \uC62E\uAE38 \uB54C ${x} \uCC38\uC870\uB97C \uB3C5\uB9BD\uB41C \uD0C0\uC785\uC73C\uB85C \uBC14\uAFC9\uB2C8\uB2E4`;
    if (field.startsWith("description.") || field.startsWith("purpose."))
      return `2\uD310\uC73C\uB85C \uC62E\uAE38 \uB54C ${x} \uC774\uB984\uD45C \uC5C6\uC774 \uB73B\uC744 \uD480\uC5B4 \uC501\uB2C8\uB2E4`;
    return `2\uD310\uC73C\uB85C \uC62E\uAE38 \uB54C ${x} \uCC38\uC870\uB97C \uAE30\uB2A5\uC758 \uB9DE\uBB3C\uB9BC\uC73C\uB85C \uBE8D\uB2C8\uB2E4`;
  }
};
var EN = {
  E_TOKEN: () => "Expected token",
  E_SYNTAX: ([x]) => `Expected ${label(x, false)}`,
  E_NESTING: () => "Nesting is too deep",
  E_EMPTY_REASON: () => "Expected reason",
  E_RESERVED_AS_NAME: ([x]) => `Reserved word ${x} cannot be a name`,
  E_KEYWORD_LANGUAGE: ([x, y, table, doc]) => `${x} is a reserved word of the ${table} table \u2014 this document (${doc}) uses ${y}`,
  E_LEGACY_WORD: ([x, y]) => `Version 1 word ${x} \u2014 use ${x === "success" ? `a result name (e.g. ${y})` : y}`,
  E_AT_REFERENCE: () => "Version 2 has no @slug \u2014 connections between concepts belong in a feature's sync",
  E_LEGACY_PREFIX: () => "Version 2 has no formal: prefix",
  E_DOTTED_NAME: ([x, y]) => `A concept cannot use a dotted name (${x}.${y}) \u2014 connections between concepts belong in a feature's sync`,
  E_SPACE_IN_NAME: () => "Names cannot contain spaces",
  E_NO_SUCCESS_BRANCH: () => "Expected at least one non-failure result",
  E_DUPLICATE_BRANCH: () => "Duplicate result branch",
  E_PLAIN_NOT_CRITERION: () => "Plain entries in version 2 rule fields must be criterion lines (plain: name: sentence)",
  E_VERSION: ([x]) => `Unsupported notationVersion ${x} \u2014 use 1 or 2`,
  E_LANGUAGE: () => 'Version 2 documents require notationLanguage ("ko" or "en")',
  E_V1_FIELD: () => "Version 1 documents cannot use notationLanguage or a multi-line principle",
  E_ATOMIC_V2: () => "Version 2 concepts have no atomic flag",
  E_SYNC_IN_CONCEPT: () => "Version 2 concepts have no sync \u2014 put it in a feature",
  E_CATEGORY_FEATURE: () => "Version 2 concepts cannot use category feature \u2014 use behavior",
  E_DUPLICATE_NAME: () => "Empty or duplicate name",
  E_DUPLICATE_DECLARATION: ([x]) => `Duplicate state or action name: ${x}`,
  E_CRITERION_MISSING: ([x]) => `Judgment ${x} has no criterion line \u2014 plain: ${x}: one sentence`,
  E_CRITERION_UNUSED: ([x]) => `No formal entry uses criterion ${x}`,
  E_CRITERION_DUPLICATE: ([x]) => `Duplicate criterion line for ${x}`,
  E_CONCEPT_REFERENCE: ([x]) => `References concept ${x} \u2014 connections between concepts belong in a feature's sync. If an ordinary word matches the slug, rephrase it without changing its meaning`,
  W_ARITY: ([x, n, m]) => `${x} takes ${n} arguments (got ${m})`,
  W_V1_PLAIN: () => "When upgrading to version 2, formalize this entry and keep only named judgment criteria in prose",
  W_V1_ATOMIC: () => "Remove the atomic field when upgrading to version 2",
  W_V1_SYNC: () => "Remove the sync field after moving event links to a feature's syncs when upgrading to version 2",
  W_V1_CATEGORY_FEATURE: () => "Replace category feature with behavior when upgrading to version 2",
  W_V1_REFERENCE: ([x, field = ""]) => {
    if (field.startsWith("relations.related["))
      return `Remove ${x} and clear the related concepts list when upgrading to version 2`;
    if (field === "actions.interaction")
      return `Describe the boundary without the slug ${x} when upgrading to version 2`;
    if (field.startsWith("actions.signatures["))
      return `Replace the reference to ${x} with an independent type when upgrading to version 2`;
    if (field.startsWith("description.") || field.startsWith("purpose."))
      return `Rephrase without the slug ${x} when upgrading to version 2`;
    return `Move the reference to ${x} into a feature's sync when upgrading to version 2`;
  }
};
function notationMessage(code, detail, locale) {
  return (locale === "ko" ? KO : EN)[code](detail);
}

// src/concept/notationV2Checks.ts
var RULE_KINDS = /* @__PURE__ */ new Set([
  "managed",
  "allow",
  "restrict",
  "immutableRules",
  "operationalPrinciple"
]);
var CRITERION = /^(\s*)([\p{L}_][\p{L}\p{M}\p{N}_]*)\s*:([\s\S]*)$/u;
var at = (field, code, detail = []) => ({
  field,
  position: 1,
  code,
  detail
});
function parseCriterion(text, language) {
  const match = CRITERION.exec(text);
  const sentence = match?.[3].trim() ?? "";
  if (!match || !sentence || /[\r\n]/.test(sentence))
    throw new NotationError(0, "criterion", "E_PLAIN_NOT_CRITERION");
  const offset = match[1].length;
  const name = match[2].normalize("NFC");
  checkCriterionName(name, offset, language);
  return {
    name,
    offset,
    text: sentence,
    ir: `#KW_CRITERION ${name} : ${JSON.stringify(sentence.normalize("NFC"))}`
  };
}
function checkCriterionName(name, offset, language) {
  const replacement = legacyReplacement(name, language);
  if (replacement) throw new NotationError(offset, name, "E_LEGACY_WORD", [name, replacement]);
  const other = otherLanguage(language);
  const foreign = keywordName(other, name);
  if (foreign)
    throw new NotationError(offset, name, "E_KEYWORD_LANGUAGE", [
      name,
      keywordSpelling(language, foreign),
      other,
      language
    ]);
  if (keywordName(language, name))
    throw new NotationError(offset, name, "E_RESERVED_AS_NAME", [name]);
}
function duplicateIndexes(names) {
  const seen = /* @__PURE__ */ new Set();
  return names.flatMap((name, i) => {
    const key = name.trim().normalize("NFC");
    const duplicate = !key || seen.has(key);
    seen.add(key);
    return duplicate ? [i] : [];
  });
}
function documentIssuesV2(c) {
  const language = c.notationLanguage;
  return [
    ...language === "ko" || language === "en" ? [] : [at("notationLanguage", "E_LANGUAGE")],
    ...c.atomic === void 0 ? [] : [at("atomic", "E_ATOMIC_V2")],
    ...c.sync === void 0 ? [] : [at("sync", "E_SYNC_IN_CONCEPT")],
    ...c.category.flatMap(
      (category, i) => category === "feature" ? [at(`category[${i}]`, "E_CATEGORY_FEATURE")] : []
    ),
    ...duplicateIndexes(c.typeParameters ?? []).map(
      (i) => at(`typeParameters[${i}]`, "E_DUPLICATE_NAME")
    )
  ];
}
function v1FieldIssues(c) {
  return [
    ...c.notationLanguage === void 0 ? [] : [at("notationLanguage", "E_V1_FIELD")],
    ...Array.isArray(c.principle.operationalPrinciple) ? [at("principle.operationalPrinciple", "E_V1_FIELD")] : []
  ];
}
var position = (entry2, offset) => 1 + entry2.prefixLength + offset;
function declarationIssues(entries) {
  const seen = /* @__PURE__ */ new Set();
  return entries.flatMap(
    (entry2) => (entry2.parsed?.declared ?? []).flatMap((declaration) => {
      const duplicate = seen.has(declaration.name);
      seen.add(declaration.name);
      return duplicate ? [
        {
          field: entry2.field,
          position: position(entry2, declaration.offset),
          code: "E_DUPLICATE_DECLARATION",
          detail: [declaration.name]
        }
      ] : [];
    })
  );
}
var declarations = (entries) => entries.flatMap((e) => e.parsed?.declared ?? []);
var declaredOf = (entries) => ({
  names: new Set(declarations(entries).map((d) => d.name)),
  states: new Set(
    declarations(entries).filter((d) => d.kind === "state").map((d) => d.name)
  )
});
function judgmentsOf(entry2, declared) {
  const parsed = entry2.parsed;
  if (!parsed) return [];
  const placeholders = new Set(
    parsed.names.filter((n) => n.slot !== "operand" && n.slot !== "predicate").map((n) => n.name)
  );
  return [
    ...parsed.calls.filter((call) => call.target === void 0 && !declared.names.has(call.name)),
    ...parsed.predicates.filter((p) => !declared.states.has(p.name) && !placeholders.has(p.name))
  ].sort((a, b) => a.offset - b.offset).map(({ name, offset }) => ({ name, field: entry2.field, position: position(entry2, offset) }));
}
function firstJudgments(entries, declared) {
  const first = /* @__PURE__ */ new Map();
  for (const entry2 of entries.filter((e) => RULE_KINDS.has(e.kind)))
    for (const judgment of judgmentsOf(entry2, declared))
      if (!first.has(judgment.name)) first.set(judgment.name, judgment);
  return first;
}
function criterionIssues(entries) {
  const declared = declaredOf(entries);
  const judgments = firstJudgments(entries, declared);
  const criteria = entries.filter((e) => RULE_KINDS.has(e.kind) && e.criterion);
  const named = new Set(criteria.map((e) => e.criterion?.name));
  const missing = [...judgments.values()].filter((j) => !named.has(j.name)).map((j) => ({
    field: j.field,
    position: j.position,
    code: "E_CRITERION_MISSING",
    detail: [j.name]
  }));
  const seen = /* @__PURE__ */ new Set();
  const lines = criteria.flatMap((entry2) => {
    const { name, offset } = entry2.criterion;
    const duplicate = seen.has(name);
    seen.add(name);
    if (!duplicate && judgments.has(name) && !declared.names.has(name)) return [];
    const code = duplicate ? "E_CRITERION_DUPLICATE" : "E_CRITERION_UNUSED";
    return [{ field: entry2.field, position: position(entry2, offset), code, detail: [name] }];
  });
  return [...missing, ...lines];
}

// src/concept/notation.ts
var FORMAL = "formal: ";
var PLAIN = "plain: ";
function ruleValue(c, raw) {
  if (c.notationVersion === 2)
    return raw.startsWith(PLAIN) ? { formal: false, text: raw.slice(PLAIN.length) } : { formal: true, text: raw };
  if (c.notationVersion === 1) {
    if (raw.startsWith(FORMAL)) return { formal: true, text: raw.slice(FORMAL.length) };
    if (raw.startsWith(PLAIN)) return { formal: false, text: raw.slice(PLAIN.length) };
  }
  return { formal: false, text: raw };
}
function notationLanguageOf(c, fallback = "ko") {
  return c.notationLanguage === "ko" || c.notationLanguage === "en" ? c.notationLanguage : fallback;
}
var V1_CONTEXT = { version: 1, language: "ko" };
var formalValue = (raw) => ({ formal: true, text: raw });
var contextOf = (c, locale) => ({
  version: c.notationVersion,
  language: notationLanguageOf(c, locale)
});
function read(item, ctx) {
  if (ctx.version !== 2) return item.formal ? { parsed: parseNotation(item.kind, item.text) } : {};
  if (!item.formal) return { criterion: parseCriterion(item.text, ctx.language) };
  if (item.text.startsWith(FORMAL)) throw new NotationError(0, FORMAL, "E_LEGACY_PREFIX");
  return {
    parsed: parseNotation(item.kind, item.text, {
      version: 2,
      language: ctx.language,
      mode: "concept"
    })
  };
}
function entry(field, kind, raw, value2, ctx) {
  const item = {
    field,
    kind,
    ...value2,
    prefixLength: raw.length - value2.text.length
  };
  try {
    return { ...item, ...read(item, ctx) };
  } catch (error) {
    if (!(error instanceof NotationError)) throw error;
    return { ...item, error };
  }
}
function ruleEntries(c, locale = "ko") {
  const ctx = contextOf(c, locale);
  const rule = (field, kind, raw) => entry(field, kind, raw, ruleValue(c, raw), ctx);
  const list = (section, kind, items) => items.map((s, i) => rule(`${section}.${kind}[${i}]`, kind, s));
  return [
    ...list("state", "managed", c.state.managed),
    ...list("actions", "allow", c.actions.allow),
    ...list("actions", "restrict", c.actions.restrict),
    ...list("principle", "immutableRules", c.principle.immutableRules),
    ...principleEntries(c, (field, raw) => rule(field, "operationalPrinciple", raw))
  ];
}
function principleEntries(c, rule) {
  const principle = c.principle.operationalPrinciple;
  const field = "principle.operationalPrinciple";
  if (typeof principle !== "string") return principle.map((s, i) => rule(`${field}[${i}]`, s));
  if (c.notationVersion === 2 && !principle.trim()) return [];
  return [rule(field, principle)];
}
function syncEntries(c) {
  if (c.notationVersion === 2) return [];
  const formal = (field, kind, raw) => entry(field, kind, raw, formalValue(raw), V1_CONTEXT);
  return (c.sync ?? []).flatMap(({ when, where, then }, i) => [
    formal(`sync[${i}].when`, "when", when),
    ...where === void 0 ? [] : [formal(`sync[${i}].where`, "where", where)],
    ...then.map((s, j) => formal(`sync[${i}].then[${j}]`, "then", s))
  ]);
}
function notationEntries(c, locale = "ko") {
  const ctx = contextOf(c, locale);
  return [
    ...ruleEntries(c, locale),
    ...(c.actions.signatures ?? []).map(
      (s, i) => entry(`actions.signatures[${i}]`, "signatures", s, formalValue(s), ctx)
    ),
    ...syncEntries(c)
  ];
}
function typeParameterEntries(c, locale) {
  const ctx = contextOf(c, locale);
  return (c.typeParameters ?? []).map(
    (p, i) => entry(`typeParameters[${i}]`, "typeParameters", p, formalValue(p), ctx)
  );
}
var KO2 = new Map(
  Object.entries({
    token: "\uC62C\uBC14\uB978 \uD1A0\uD070",
    identifier: "\uC2DD\uBCC4\uC790",
    reason: "\uC0AC\uC720 \uBB38\uC790\uC5F4",
    end: "\uC785\uB825 \uB05D",
    comparison: "\uBE44\uAD50 \uC5F0\uC0B0\uC790"
  })
);
var toIssue = (raw, locale) => ({
  field: raw.field,
  position: raw.position,
  message: notationMessage(raw.code, raw.detail, locale),
  code: raw.code
});
var errorIssues = (entries) => entries.flatMap(
  ({ field, error, prefixLength }) => error ? [
    {
      field,
      position: 1 + prefixLength + error.offset,
      code: error.code,
      detail: error.detail
    }
  ] : []
);
function notationIssuesV2(c, locale) {
  const entries = notationEntries(c, locale);
  return [
    ...documentIssuesV2(c),
    ...errorIssues([...entries, ...typeParameterEntries(c, locale)]),
    ...declarationIssues(entries),
    ...entries.some((e) => e.error) ? [] : criterionIssues(entries)
  ];
}
function notationIssues(c, knownSlugs, locale = "ko") {
  const version = c.notationVersion;
  const coded = (issues) => issues.map((issue) => toIssue(issue, locale));
  if (version !== void 0 && version !== 1 && version !== 2)
    return coded([
      { field: "notationVersion", position: 1, code: "E_VERSION", detail: [String(version)] }
    ]);
  if (version === 2) return coded(notationIssuesV2(c, locale));
  return [...coded(v1FieldIssues(c)), ...legacyIssues(c, knownSlugs, locale)];
}
function legacyIssues(c, knownSlugs, locale) {
  const issues = [];
  const ko2 = locale === "ko";
  const known = knownSlugs && /* @__PURE__ */ new Set([c.slug, ...knownSlugs]);
  function unique(field, names, suffix = "") {
    for (const i of duplicateIndexes(names))
      issues.push({
        field: `${field}[${i}]${suffix}`,
        position: 1,
        message: ko2 ? "\uBE44\uC5B4 \uC788\uAC70\uB098 \uC911\uBCF5\uB41C \uC774\uB984\uC785\uB2C8\uB2E4" : "Empty or duplicate name"
      });
  }
  const parameters = c.typeParameters ?? [];
  unique("typeParameters", parameters);
  unique(
    "sync",
    (c.sync ?? []).map((s) => s.name),
    ".name"
  );
  for (const [i, s] of (c.sync ?? []).entries()) {
    if (!s.then.length)
      issues.push({
        field: `sync[${i}].then`,
        position: 1,
        message: ko2 ? "\uD638\uCD9C\uC774 \uD558\uB098 \uC774\uC0C1 \uD544\uC694\uD569\uB2C8\uB2E4" : "Expected at least one call"
      });
  }
  if (!c.notationVersion) {
    if (parameters.length || c.actions.signatures?.length || c.sync?.length)
      issues.push({
        field: "notationVersion",
        position: 1,
        message: ko2 ? "\uD615\uC2DD \uD45C\uAE30\uC5D0\uB294 notationVersion: 1\uC774 \uD544\uC694\uD569\uB2C8\uB2E4" : "Formal fields require notationVersion: 1"
      });
    return issues;
  }
  for (const item of [...notationEntries(c), ...typeParameterEntries(c, locale)]) {
    const { field, error, prefixLength, parsed } = item;
    if (error) {
      const message = error.expected === "nesting" ? ko2 ? "\uC911\uCCA9\uC774 \uB108\uBB34 \uAE4A\uC2B5\uB2C8\uB2E4" : "Nesting is too deep" : ko2 ? `${KO2.get(error.expected) ?? error.expected} \uD544\uC694` : `Expected ${error.expected}`;
      issues.push({ field, position: 1 + prefixLength + error.offset, message });
    }
    if (known)
      for (const ref of parsed?.references ?? []) {
        if (!known.has(ref.slug))
          issues.push({
            field,
            position: 1 + prefixLength + ref.offset,
            message: ko2 ? `\uB4F1\uB85D\uB418\uC9C0 \uC54A\uC740 \uAC1C\uB150 @${ref.slug}` : `Unknown concept @${ref.slug}`
          });
      }
  }
  return issues;
}
function describeNotationIssue(issue) {
  return `${issue.field}:${issue.position} \u2014 ${issue.message}`;
}

// src/store/conceptStore.ts
import { readFile as readFile3 } from "node:fs/promises";
import { join as join3, relative as relative2, resolve as resolve2 } from "node:path";

// src/util/atomicWrite.ts
import { writeFile, rename, mkdir, rm } from "node:fs/promises";
import { dirname as dirname2 } from "node:path";
var counter = 0;
async function writeFileAtomic(target, data) {
  await mkdir(dirname2(target), { recursive: true });
  const tmp = `${target}.${process.pid}.${counter++}.tmp`;
  try {
    await writeFile(tmp, data, { encoding: "utf8", flag: "wx" });
    await rename(tmp, target);
  } catch (error) {
    await rm(tmp, { force: true });
    throw error;
  }
}

// src/init/readConfig.ts
import { readFile } from "node:fs/promises";

// src/util/git.ts
import { execFile } from "node:child_process";
var SAFE_CONFIG = ["-c", "core.quotePath=false", "-c", "diff.relative=false"];
var GIT_MAX_BUFFER = 64 * 1024 * 1024;
function git(cwd, args, opts = {}) {
  return new Promise((resolveOutput, reject) => {
    const child = execFile(
      "git",
      [...SAFE_CONFIG, "--no-pager", ...args],
      {
        cwd,
        maxBuffer: GIT_MAX_BUFFER,
        env: opts.env ? { ...process.env, ...opts.env } : process.env,
        ...opts.timeout !== void 0 ? { timeout: opts.timeout } : {}
      },
      (error, stdout) => error ? reject(error) : resolveOutput(stdout)
    );
    if (opts.input !== void 0) child.stdin?.end(opts.input);
    else child.stdin?.end();
  });
}
async function tryGit(cwd, args, opts = {}) {
  try {
    return await git(cwd, args, opts);
  } catch {
    return null;
  }
}

// src/init/readConfig.ts
async function readInitConfig(root) {
  try {
    const raw = await readFile(cpPaths(root).initFile, "utf8");
    return parseInitConfig(JSON.parse(raw));
  } catch {
    return null;
  }
}
async function readProjectLocale(root) {
  try {
    const raw = JSON.parse(await readFile(cpPaths(root).initFile, "utf8"));
    const parsed = LocaleSchema.safeParse(raw?.locale);
    return parsed.success ? parsed.data : LEGACY_LOCALE;
  } catch {
    return LEGACY_LOCALE;
  }
}
async function readCommittedAutoApprove(root) {
  const raw = await tryGit(root, ["cat-file", "blob", `HEAD:./${CP_REL}/init.json`]);
  if (raw === null) return false;
  try {
    return parseInitConfig(JSON.parse(raw)).autoApprove === true;
  } catch {
    return false;
  }
}
async function readAutoApprove(root) {
  const [working, committed] = await Promise.all([
    readInitConfig(root),
    readCommittedAutoApprove(root)
  ]);
  return working?.autoApprove === true && committed;
}

// src/schema/concept.ts
var ConceptCategory = external_exports.enum(["feature", "behavior", "role", "permission", "term"]);
var SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
var RESERVED_SLUGS = /* @__PURE__ */ new Set(["constructor", "prototype", "__proto__", "none"]);
var SlugSchema = external_exports.string().regex(SLUG_RE, "slug must be kebab-case").refine((s) => !RESERVED_SLUGS.has(s), "slug must not be a reserved name");
var slug = SlugSchema;
var ConceptStatus = external_exports.enum(["green", "pending", "red"]);
var ConceptSourceKind = external_exports.enum(["code", "reference", "decision"]);
var ConceptSource = external_exports.object({
  kind: ConceptSourceKind,
  path: external_exports.string().default(""),
  locator: external_exports.string().default(""),
  supports: external_exports.string().default("")
}).refine((s) => s.kind === "decision" || s.path.trim() !== "", {
  message: "code/reference source requires a non-empty path"
}).refine((s) => s.kind !== "decision" || s.supports.trim() !== "", {
  message: "decision source requires a non-empty supports"
});
var StoredConcept = external_exports.object({
  atomic: external_exports.boolean().optional(),
  // 모르는 판(3 이상 등)도 읽는다 — 그 문서 하나의 결격(notationIssues)으로 알리고 개념 목록 읽기는 무너지지 않게.
  notationVersion: external_exports.number().optional(),
  // 2판 문서를 쓸 때의 프로젝트 언어(ko·en). 틀린 값도 읽고 검사는 notationIssues가 한다.
  notationLanguage: external_exports.string().optional(),
  typeParameters: external_exports.array(external_exports.string()).optional(),
  sync: external_exports.array(
    external_exports.object({
      name: external_exports.string(),
      when: external_exports.string(),
      where: external_exports.string().optional(),
      then: external_exports.array(external_exports.string())
    })
  ).optional(),
  slug,
  group: external_exports.string().regex(/^([a-z0-9]+(-[a-z0-9]+)*)(\/[a-z0-9]+(-[a-z0-9]+)*)*$/).or(external_exports.literal("")).default(""),
  category: external_exports.array(ConceptCategory).min(1, "category must have at least one item"),
  number: external_exports.number().int().positive().optional(),
  status: ConceptStatus.default("red"),
  title: external_exports.string().min(1),
  // 같은 개념을 부르는 다른 이름들. 찾아오는 데에만 쓰이고 개념을 가리키는 열쇠는
  // 언제나 slug다 — 없어도 개념은 성립하므로 기본값은 빈 배열이다.
  aliases: external_exports.array(external_exports.string().min(1, "alias must not be empty")).default([]),
  description: external_exports.object({
    definition: external_exports.string().min(1),
    analogy: external_exports.string().default(""),
    components: external_exports.array(external_exports.string()).default([]),
    example: external_exports.string().default("")
  }),
  // 이 개념이 스스로 관리하는 대상. 개념이 사라지면 함께 사라지는 것들이며,
  // 허용·제한 행동이 바꾸는 것이 바로 이 대상이다. 옛 본문에는 없던 칸이라 기본값은 비어 있다.
  state: external_exports.object({
    managed: external_exports.array(external_exports.string()).default([])
  }).default({}),
  purpose: external_exports.object({
    reason: external_exports.string().min(1).max(2e3),
    benefits: external_exports.array(external_exports.string()).default([]),
    vision: external_exports.string().default(""),
    painPoints: external_exports.array(external_exports.string()).default([])
  }),
  actions: external_exports.object({
    signatures: external_exports.array(external_exports.string()).optional(),
    allow: external_exports.array(external_exports.string()).default([]),
    restrict: external_exports.array(external_exports.string()).default([]),
    interaction: external_exports.string().default("")
  }),
  principle: external_exports.object({
    immutableRules: external_exports.array(external_exports.string()).default([]),
    // 작동 원리 — 이 개념이 목적을 이루는 전형적인 장면("이렇게 하면 이렇게 된다").
    // 1판은 시나리오 한 문장, 2판은 한 줄에 장면 하나인 배열(첫 줄이 목적 장면)이다.
    // 옛 본문에는 없던 칸이라 기본값은 빈 문자열이다. 1판 문서의 배열은 notationIssues가 결격으로 알린다.
    operationalPrinciple: external_exports.union([external_exports.string(), external_exports.array(external_exports.string())]).default(""),
    tradeoffs: external_exports.string().default(""),
    lifecycle: external_exports.array(external_exports.string()).default([])
  }),
  relations: external_exports.object({
    prev: external_exports.string().default(""),
    next: external_exports.string().default(""),
    related: external_exports.array(external_exports.string()).default([])
  }).default({}),
  codeLinks: external_exports.array(external_exports.string()).default([]),
  sources: external_exports.array(ConceptSource).default([])
});
function parseStoredConcept(input) {
  return StoredConcept.parse(input);
}
function conceptSchemaForWrite(knownSlugs, locale = "ko") {
  return StoredConcept.superRefine((c, ctx) => {
    for (const issue of notationIssues(c, knownSlugs, locale)) {
      ctx.addIssue({
        code: external_exports.ZodIssueCode.custom,
        path: [issue.field],
        message: describeNotationIssue(issue)
      });
    }
  }).transform((c) => {
    if (!c.typeParameters?.length) delete c.typeParameters;
    if (!c.actions.signatures?.length) delete c.actions.signatures;
    if (!c.sync?.length) delete c.sync;
    return c;
  });
}
var ConceptSchema = conceptSchemaForWrite();

// src/util/readJsonStrict.ts
import { readFile as readFile2 } from "node:fs/promises";
async function readJsonRecordStrict(file, schema, root, labels) {
  let raw;
  try {
    raw = await readFile2(file, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
  try {
    return schema.parse(JSON.parse(raw));
  } catch (error) {
    const locale = await readProjectLocale(root);
    const message = locale === "ko" ? `${labels.ko}\uC774 \uAE68\uC838 \uC788\uC5B4 \uC4F0\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4` : `The ${labels.en} is invalid and was left unchanged`;
    throw new Error(`${message} (${file}): ${error.message}`, { cause: error });
  }
}

// src/concept/pendingConflicts.ts
var PendingConflictsSchema = external_exports.record(external_exports.string(), external_exports.string());

// src/concept/implementationLeak.ts
var CODE_EXTENSIONS = "ts|tsx|js|jsx|mjs|cjs|json|md|css|scss|html|py|go|rs|java|kt|rb|php|sql|ya?ml|sh|toml";
var PATTERNS2 = [
  // 파일 경로 — 확장자로 끝난다 (앞에 폴더가 붙어도 통째로 잡는다)
  new RegExp(`(?:[A-Za-z0-9_.-]+/)*[A-Za-z0-9_.-]+\\.(?:${CODE_EXTENSIONS})\\b`, "g"),
  // 폴더 경로 — 확장자가 없으므로 슬래시 두 개 이상일 때만 경로로 본다
  // ("허용/금지"처럼 슬래시 하나로 짝을 이루는 우리말 표기를 잘못 잡지 않기 위해서다)
  /[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+){2,}/g,
  // 함수 호출 표기 — 여는 괄호 바로 앞이 영문 이름이고, 괄호 안이 영문일 때만
  // ("신호등(settled-status)"처럼 우리말 뒤에 붙은 괄호 설명은 호출 표기가 아니다)
  /[A-Za-z_$][A-Za-z0-9_$]*\([A-Za-z0-9_$,.'"\s-]*\)/g,
  // 붙여쓴 영문 이름 — 대문자 마디가 섞인 표기
  /[a-z][a-z0-9]*(?:[A-Z][A-Za-z0-9]*)+|[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+/g
];

// src/schema/alignment.ts
var Approver = external_exports.enum(["human", "auto-approver"]);
var ReferenceLockEntry = external_exports.object({
  hash: external_exports.string(),
  // sha256 앞 12 hex
  size: external_exports.number().int().nonnegative(),
  mtime: external_exports.string()
  // ISO
});
var ReferenceLock = external_exports.object({
  version: external_exports.literal(1).default(1),
  at: external_exports.string(),
  files: external_exports.record(external_exports.string(), ReferenceLockEntry).default({}),
  // 상한에 걸려 일부만 훑은 등록 경로(paths.md에 적힌 그대로)
  truncated: external_exports.array(external_exports.string()).default([])
});
var LockEntry = external_exports.object({ hash: external_exports.string(), at: external_exports.string() });
var AlignmentLock = external_exports.record(external_exports.string(), LockEntry);
var HistoryEntry = external_exports.object({
  slug: external_exports.string(),
  hash: external_exports.string(),
  prevHash: external_exports.string().default(""),
  reason: external_exports.string().max(1e3).default(""),
  at: external_exports.string(),
  ignored: external_exports.boolean().default(false),
  aligned: external_exports.boolean().default(false),
  // 코드무관 기록이 있는 무시함: 사유가 남은 정당한 예외를 설명 없는 강행과 구분한다.
  noCode: external_exports.boolean().default(false),
  note: external_exports.string().max(1e3).default("")
});
var History = external_exports.array(HistoryEntry);
var AttestEntry = external_exports.object({
  hash: external_exports.string(),
  result: external_exports.enum(["pass", "conflict"]),
  at: external_exports.string(),
  compared: external_exports.array(external_exports.string()).optional(),
  // check-consistency에서 비교한 대상 slug 목록
  note: external_exports.string().max(1e3).optional()
  // 판단 요약
});
var AttestLog = external_exports.record(external_exports.string(), AttestEntry);
var TestReviewEntry = external_exports.object({
  hash: external_exports.string(),
  result: external_exports.enum(["updated", "no-impact", "no-tests"]),
  at: external_exports.string(),
  tests: external_exports.array(external_exports.string()).optional(),
  // 검토·수정한 검사 파일 경로
  note: external_exports.string().max(1e3).optional(),
  // 판단 요약
  // 자동 승인이 사람 대신 남긴 기록에만 'auto-approver'를 적는다. 없으면 사람의 확인을 거친 기록이다(옛 기록 포함).
  by: Approver.optional()
});
var TestReviewLog = external_exports.record(external_exports.string(), TestReviewEntry);
var NoCodeEntry = external_exports.object({
  hash: external_exports.string(),
  note: external_exports.string().min(1).max(1e3),
  at: external_exports.string(),
  // 자동 승인이 사람 대신 남긴 기록에만 'auto-approver'를 적는다(검토 기록과 같은 규칙).
  by: Approver.optional()
});
var NoCodeLog = external_exports.record(external_exports.string(), NoCodeEntry);
var SettleEntry = external_exports.object({
  hash: external_exports.string(),
  by: Approver,
  from: external_exports.enum(["red", "pending"]),
  at: external_exports.string()
});
var SettleLog = external_exports.record(external_exports.string(), SettleEntry);

// src/drift/hash.ts
import { createHash } from "node:crypto";
var CONTRACT_HASH_VERSION = 5;
function fingerprint(version, serialized) {
  const digest = createHash("sha256").update(serialized).digest("hex").slice(0, 12);
  return `${version}:${digest}`;
}
function value(entry2, format) {
  if (!entry2.formal) return entry2.text;
  return entry2.parsed ? { formal: entry2.parsed[format] } : { invalid: entry2.text };
}
function conceptHash(c, version) {
  const entries = notationEntries(c);
  const list = (kind) => entries.filter((e) => e.kind === kind).map((e) => value(e, version === 4 ? "normalized" : "ir"));
  const sync = new Map(
    entries.filter((e) => version === 4 && e.field.startsWith("sync[")).map((e) => [e.field, value(e, "normalized")])
  );
  const contract = {
    definition: c.description.definition,
    components: c.description.components,
    managed: list("managed"),
    allow: list("allow"),
    restrict: list("restrict"),
    immutableRules: list("immutableRules"),
    // 5판은 표기 판에 상관없이 장면 목록을 쓴다.
    operationalPrinciple: version === 5 || c.notationVersion === 2 ? list("operationalPrinciple") : list("operationalPrinciple")[0],
    lifecycle: c.principle.lifecycle,
    reason: c.purpose.reason,
    atomic: version === 4 && c.atomic || void 0,
    typeParameters: c.typeParameters?.length ? c.typeParameters.map((t) => t.normalize("NFC")) : void 0,
    signatures: c.actions.signatures?.length ? list("signatures") : void 0,
    sync: version === 4 && c.sync?.length ? c.sync.map(({ then }, i) => ({
      when: sync.get(`sync[${i}].when`),
      where: sync.get(`sync[${i}].where`),
      then: then.map((_, j) => sync.get(`sync[${i}].then[${j}]`))
    })) : void 0
  };
  return fingerprint(version, JSON.stringify(contract));
}
function contractHash(c) {
  return conceptHash(c, CONTRACT_HASH_VERSION);
}
function contractHashV4(c) {
  return conceptHash(c, 4);
}
function sameContractHash(recorded, current, concept) {
  if (recorded === current) return true;
  if (!recorded.startsWith("3:") && !recorded.startsWith("4:")) return false;
  const legacy = "4:" + recorded.slice(2);
  if (current.startsWith("4:")) return current === legacy;
  return !!concept && current.startsWith("5:") && contractHashV4(concept) === legacy && contractHash(concept) === current;
}

// src/store/walkJson.ts
import { readdir } from "node:fs/promises";
import { join as join2 } from "node:path";
async function walkJson(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const out = [];
  for (const e of entries) {
    const full = join2(dir, e.name);
    if (e.isDirectory()) out.push(...await walkJson(full));
    else if (e.name.endsWith(".json")) out.push(full);
  }
  return out;
}

// src/store/conceptStore.ts
async function listConceptEntries(root) {
  const files = await walkJson(cpPaths(root).conceptsData);
  const entries = [];
  for (const f of files) {
    try {
      entries.push({
        concept: parseStoredConcept(JSON.parse(await readFile3(f, "utf8"))),
        rel: relative2(root, f)
      });
    } catch (error) {
      throw new Error(`Failed to parse concept file: ${f} \u2014 ${error.message}`);
    }
  }
  return entries;
}

// src/schema/feature.ts
var slug2 = SlugSchema;
var group = external_exports.string().regex(/^([a-z0-9]+(-[a-z0-9]+)*)(\/[a-z0-9]+(-[a-z0-9]+)*)*$/).or(external_exports.literal("")).default("");
var FeatureSyncSchema = external_exports.object({
  name: external_exports.string().default(""),
  when: external_exports.string(),
  where: external_exports.string().optional(),
  then: external_exports.array(external_exports.string()).default([])
});
var v2 = {
  notationLanguage: external_exports.enum(["ko", "en"]).optional(),
  purpose: external_exports.string().optional(),
  conceptNames: external_exports.record(slug2).optional(),
  syncs: external_exports.array(FeatureSyncSchema).optional(),
  operationalPrinciple: external_exports.array(external_exports.string()).optional(),
  status: ConceptStatus.optional(),
  sources: external_exports.array(ConceptSource).optional()
};
var FeatureSchema = external_exports.object({
  slug: slug2,
  group,
  title: external_exports.string().min(1),
  description: external_exports.string().default(""),
  concepts: external_exports.array(slug2).default([]),
  codePaths: external_exports.array(external_exports.string()).default([]),
  notationVersion: external_exports.literal(2).optional(),
  ...v2
}).superRefine((value2, ctx) => {
  if (value2.notationVersion === 2) {
    if (!value2.notationLanguage)
      ctx.addIssue({
        code: "custom",
        path: ["notationLanguage"],
        message: "E_LANGUAGE: notationLanguage must be ko or en"
      });
    return;
  }
  for (const field of Object.keys(v2)) {
    if (value2[field] !== void 0)
      ctx.addIssue({ code: "custom", path: [field], message: "Requires notationVersion: 2" });
  }
});

// src/mapping/scan.ts
import { readFile as readFile4 } from "node:fs/promises";
import { join as join4 } from "node:path";

// src/mapping/leadingComment.ts
var LEADING_COMMENT_LINE_RE = /^\s*(\/\/|\/\*|#|<!--)/;
var BLOCK_OPENER_RE = /^\s*(\/\*|<!--)/;
var CLOSER = { "/*": "*/", "<!--": "-->" };
function leadingCommentBlock(content) {
  const lines = content.split("\n");
  const kept = [];
  let openBlock = null;
  outer: for (const line of lines) {
    let pos = 0;
    let lineBuf = "";
    for (; ; ) {
      if (openBlock) {
        const closeAt = line.indexOf(CLOSER[openBlock], pos);
        if (closeAt === -1) {
          lineBuf += line.slice(pos);
          break;
        }
        const closeEnd = closeAt + CLOSER[openBlock].length;
        lineBuf += line.slice(pos, closeEnd);
        pos = closeEnd;
        openBlock = null;
        continue;
      }
      const rest = line.slice(pos);
      if (rest.trim() === "") {
        lineBuf += rest;
        break;
      }
      if (!LEADING_COMMENT_LINE_RE.test(rest)) {
        if (lineBuf !== "") kept.push(lineBuf);
        break outer;
      }
      const openMatch = rest.match(BLOCK_OPENER_RE);
      if (openMatch) {
        const opener = openMatch[1];
        const openStart = pos + (openMatch[0].length - opener.length);
        const closeAt = line.indexOf(CLOSER[opener], openStart + opener.length);
        if (closeAt === -1) {
          lineBuf += line.slice(pos);
          openBlock = opener;
          break;
        }
        const closeEnd = closeAt + CLOSER[opener].length;
        lineBuf += line.slice(pos, closeEnd);
        pos = closeEnd;
        continue;
      }
      lineBuf += rest;
      break;
    }
    kept.push(lineBuf);
  }
  return kept.join("\n");
}
var TRIVIAL_LINE = /^\s*(?:[;{}()[\],]*|export\s*\{\s*\}\s*;?|pass|\.\.\.|\/\/.*|#.*|\/\*.*\*\/)\s*$/;
var DOC_STRING = /("""|''')[\s\S]*?\1/g;
function hasCodeAfterLeadingComment(content) {
  const rest = content.slice(leadingCommentBlock(content).length).replace(DOC_STRING, "");
  return rest.split("\n").some((line) => !TRIVIAL_LINE.test(line));
}

// src/drift/safe.ts
function normalizeRel(p) {
  return p.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/{2,}/g, "/").replace(/^\/+/, "");
}

// src/util/glob.ts
var REGEX_SPECIAL = "\\^$.|?+()[]{}";
function globToRegExp(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") {
      if (glob[i + 1] === "*") {
        i++;
        if (glob[i + 1] === "/") {
          re += "(?:.*/)?";
          i++;
        } else {
          re += ".*";
        }
      } else {
        re += "[^/]*";
      }
    } else if (REGEX_SPECIAL.includes(c)) {
      re += "\\" + c;
    } else {
      re += c;
    }
  }
  return new RegExp("^" + re + "$");
}
function normalizeGlob(glob) {
  const raw = normalizeRel(glob.trim());
  const g = raw.replace(/\/+$/, "");
  if (!g) return [];
  if (g !== raw) return [`${g}/**`];
  return g.includes("*") ? [g] : [g, `${g}/**`];
}
function matchesAny(path, globs) {
  const p = normalizeRel(path);
  return globs.flatMap(normalizeGlob).some((g) => globToRegExp(g).test(p));
}

// src/mapping/scan.ts
var MappingSchema = external_exports.record(external_exports.string(), external_exports.array(external_exports.string()));
var TAG_RE = "@concept:([a-z0-9]+(?:-[a-z0-9]+)*)";
function conceptTagSlugs(text) {
  return [...text.matchAll(new RegExp(TAG_RE, "g"))].map((m) => m[1]);
}
var NO_CONCEPT_TAG = "none";
async function scanTags(root, files, ignoreGlobs = [], opts = {}) {
  const result = {};
  for (const rel of files) {
    if (matchesAny(rel, ignoreGlobs)) continue;
    let content;
    try {
      content = await readFile4(join4(root, rel), "utf8");
    } catch {
      continue;
    }
    if (opts.requireCode && !hasCodeAfterLeadingComment(content)) continue;
    const slugs = [];
    for (const slug3 of conceptTagSlugs(leadingCommentBlock(content))) {
      if (slug3 !== NO_CONCEPT_TAG) slugs.push(slug3);
    }
    if (slugs.length) result[rel] = slugs;
  }
  return result;
}
async function buildMapping(root, files, ignoreGlobs = [], opts = {}) {
  const tags = await scanTags(root, files, ignoreGlobs, opts);
  const mapping = {};
  for (const [file, slugs] of Object.entries(tags)) {
    for (const slug3 of slugs) mapping[slug3] = [...mapping[slug3] ?? [], file];
  }
  return mapping;
}
async function readMappingCache(root) {
  try {
    return MappingSchema.parse(JSON.parse(await readFile4(cpPaths(root).mappingCache, "utf8")));
  } catch {
    return {};
  }
}

// src/init/packageScript.ts
var VIEWER_SERVE = "docs/conceptpowers/concepts/viewer/serve.mjs";
var VIEWER_COMMAND = `node ${VIEWER_SERVE}`;

// src/init/referenceGitignore.ts
var CONTENT = [
  "# reference material stays local by default (may contain confidential documents)",
  "# only the external-path list (paths.md) is shared; README is regenerated locally",
  "*",
  "!.gitignore",
  "!paths.md",
  ""
].join("\n");

// src/init/scaffold.ts
async function isInitialized(root) {
  try {
    await access(cpPaths(root).initFile);
    return true;
  } catch {
    return false;
  }
}

// src/i18n/autoApprovedList.ts
var ko = {
  title: (n, signed, unsigned) => `[Conceptpowers] \uC790\uB3D9 \uC2B9\uC778 \uCF1C\uC9D0 \u2014 \uC774\uBC88 \uC791\uC5C5\uC5D0\uC11C \uC0AC\uB78C\uC5D0\uAC8C \uBB3B\uC9C0 \uC54A\uACE0 \uB0A8\uC740 \uD310\uB2E8 \uAE30\uB85D ${n}\uAC74 (\uC2B9\uC778 \uC5D0\uC774\uC804\uD2B8 \uC11C\uBA85 ${signed}\uAC74 \xB7 \uD655\uC778 \uD544\uC694 ${unsigned}\uAC74):`,
  settle: "\uC815\uCC29(\uAC80\uD1A0 \uC911 \u2192 \uCD08\uB85D)",
  approve: "\uC2B9\uC778(\uBE68\uAC15 \u2192 \uCD08\uB85D)",
  noCode: "\uCF54\uB4DC\uBB34\uAD00 \uAE30\uB85D",
  testReview: (result) => `\uD14C\uC2A4\uD2B8 \uAC80\uD1A0 \uAE30\uB85D(${result})`,
  signed: "[\uC2B9\uC778 \uC5D0\uC774\uC804\uD2B8]",
  unsigned: "[\uD655\uC778 \uD544\uC694]",
  noReason: "\uC0AC\uC720 \uC5C6\uC74C",
  code: "\uBC14\uB010 \uCF54\uB4DC",
  otherCode: "\uC774\uBC88 \uC791\uC5C5\uC5D0\uC11C \uBC14\uB010 \uADF8 \uBC16\uC758 \uCF54\uB4DC",
  more: (n) => `\uC678 ${n}\uAC1C`,
  footer: "\uB418\uB3CC\uB9AC\uAC70\uB098 \uB2E4\uC2DC \uBCFC \uAC83\uC774 \uC788\uC73C\uBA74 \uC54C\uB824 \uC8FC\uC138\uC694. \uAC1C\uB150\uBCC4 \uCC28\uC774: conceptpowers changed (\uC2B9\uC778\uBCF8\uACFC \uBE44\uAD50)"
};
var en = {
  title: (n, signed, unsigned) => `[Conceptpowers] Auto-approval on \u2014 ${n} record(s) left in this work without asking you (${signed} signed by the auto-approver \xB7 ${unsigned} needs review):`,
  settle: "settled (pending \u2192 green)",
  approve: "approved (red \u2192 green)",
  noCode: "no-code record",
  testReview: (result) => `test-review record (${result})`,
  signed: "[auto-approver]",
  unsigned: "[needs review]",
  noReason: "no reason",
  code: "changed code",
  otherCode: "Other code changed in this work",
  more: (n) => `${n} more`,
  footer: "Tell me if anything should be reverted or rechecked. Per-concept diff: conceptpowers changed (against the approved copy)"
};
var autoApprovedText = { ko, en };

// src/util/isMain.ts
import { realpathSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
function isMainModule(moduleUrl, argv1) {
  if (!argv1) return false;
  try {
    return realpathSync(fileURLToPath(moduleUrl)) === realpathSync(argv1);
  } catch {
    return moduleUrl === pathToFileURL(argv1).href;
  }
}

// src/util/exitAfterWrite.ts
function exitAfterWrite(text, code = 0) {
  if (!text) {
    process.exit(code);
    return;
  }
  process.stdout.write(text, () => process.exit(code));
}

// src/hooks/hookRoot.ts
import { dirname as dirname3, resolve as resolve3 } from "node:path";
async function initializedAncestor(start) {
  let current = resolve3(start);
  for (; ; ) {
    if (await isInitialized(current)) return current;
    const parent = dirname3(current);
    if (parent === current) return null;
    current = parent;
  }
}
async function findHookRoot(src) {
  const starts = [src.cwd, src.env.CLAUDE_PROJECT_DIR, src.processCwd].filter(
    (s) => typeof s === "string" && s.length > 0
  );
  for (const start of starts) {
    const found = await initializedAncestor(start);
    if (found) return found;
  }
  return src.processCwd;
}
var hookRootOf = (payloadCwd) => findHookRoot({ cwd: payloadCwd, env: process.env, processCwd: process.cwd() });

// src/concept/settleLog.ts
async function readSettleLog(root) {
  try {
    return await readSettleLogStrict(root);
  } catch {
    return {};
  }
}
function readSettleLogStrict(root) {
  return readJsonRecordStrict(cpPaths(root).settledFile, SettleLog, root, {
    ko: "\uC815\uCC29 \uAE30\uB85D \uD30C\uC77C",
    en: "settlement log"
  });
}

// src/concept/testReview.ts
import { readFile as readFile5 } from "node:fs/promises";
async function readTestReviewLog(root) {
  try {
    return TestReviewLog.parse(JSON.parse(await readFile5(cpPaths(root).testReviewFile, "utf8")));
  } catch {
    return {};
  }
}

// src/drift/noCode.ts
import { readFile as readFile6 } from "node:fs/promises";
async function readNoCodeLog(root) {
  try {
    return NoCodeLog.parse(JSON.parse(await readFile6(cpPaths(root).noCodeFile, "utf8")));
  } catch {
    return {};
  }
}

// src/drift/history.ts
import { readdir as readdir2, readFile as readFile7 } from "node:fs/promises";
import { join as join5 } from "node:path";
async function readLegacyHistory(root) {
  try {
    return History.parse(JSON.parse(await readFile7(cpPaths(root).alignmentHistory, "utf8")));
  } catch {
    return [];
  }
}
async function readRecordFiles(root) {
  const dir = cpPaths(root).alignmentHistoryDir;
  let names;
  try {
    names = (await readdir2(dir)).filter((name) => name.endsWith(".json")).sort();
  } catch {
    return [];
  }
  const entries = await Promise.all(
    names.map(async (name) => {
      try {
        return HistoryEntry.parse(JSON.parse(await readFile7(join5(dir, name), "utf8")));
      } catch {
        return null;
      }
    })
  );
  return entries.filter((entry2) => entry2 !== null);
}
async function readHistory(root) {
  const [legacy, records] = await Promise.all([readLegacyHistory(root), readRecordFiles(root)]);
  return [...legacy, ...records];
}

// src/audit/tracked.ts
async function listTrackedFiles(root) {
  const stdout = await git(root, ["ls-files", "-z"]);
  return stdout.split("\0").map((l) => l.trim()).filter(Boolean);
}

// src/audit/gaps.ts
import { join as join6, extname } from "node:path";
var CODE_EXT = /* @__PURE__ */ new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".mts",
  ".cts",
  ".py",
  ".go",
  ".rs",
  ".java",
  ".rb",
  ".php",
  ".kt",
  ".swift"
]);
function isCodeFile(rel) {
  return CODE_EXT.has(extname(rel).toLowerCase());
}

// src/mapping/currentTags.ts
async function currentCodeTags(root) {
  const ignoreGlobs = (await readInitConfig(root))?.ignoreGlobs ?? defaultIgnoreGlobs();
  try {
    const files = (await listTrackedFiles(root)).filter(
      (f) => isCodeFile(f) && !matchesAny(f, ignoreGlobs)
    );
    return await buildMapping(root, files, ignoreGlobs);
  } catch {
    return readMappingCache(root);
  }
}

// src/concept/changed.ts
function linkedFiles(slug3, versions, tags) {
  const links = versions.flatMap(
    (v) => v.codeLinks.map((l) => l.replace(/#.*$/, "").replace(/:\d.*$/, ""))
  );
  const fromTags = Object.prototype.hasOwnProperty.call(tags, slug3) ? tags[slug3] : [];
  return [...new Set([...links, ...fromTags].map(normalizeRel).filter(Boolean))];
}
function pickReason(history, slug3, hash, exactOnly, concept) {
  const changes = history.filter((e) => e.slug === slug3 && !e.aligned && !e.ignored && e.reason);
  const exact = [...changes].reverse().find((e) => sameContractHash(e.hash, hash, concept));
  return (exact ?? (exactOnly ? void 0 : changes[changes.length - 1]))?.reason ?? "";
}

// src/hooks/stop/autoApprovedRecords.ts
var within = (at2, p) => {
  const t = Date.parse(at2);
  return Number.isFinite(t) && t > p.since.getTime() && t <= p.until.getTime();
};
var approverOf = (e) => e.by ?? "human";
async function draftRecords(root, period, opts) {
  const [settled, reviews, noCode, history] = await Promise.all([
    readSettleLog(root),
    readTestReviewLog(root),
    readNoCodeLog(root),
    readHistory(root).catch(() => [])
  ]);
  const shown = (e) => within(e.at, period) && (opts.includeUnsigned === true || approverOf(e) === "auto-approver");
  const drafts = [];
  for (const [slug3, e] of Object.entries(settled)) {
    if (!shown(e)) continue;
    const command = e.from === "red" ? "approve" : "settle";
    const reason = pickReason(history, slug3, e.hash, false);
    drafts.push({ slug: slug3, command, by: approverOf(e), reason, at: e.at });
  }
  for (const [slug3, e] of Object.entries(noCode)) {
    if (shown(e)) {
      drafts.push({ slug: slug3, command: "attest-no-code", by: approverOf(e), reason: e.note, at: e.at });
    }
  }
  for (const [slug3, e] of Object.entries(reviews)) {
    if (shown(e)) {
      const base = { slug: slug3, command: "attest-test-review", by: approverOf(e) };
      drafts.push({ ...base, reason: e.note ?? "", result: e.result, at: e.at });
    }
  }
  return drafts.sort((a, b) => a.at.localeCompare(b.at) || a.slug.localeCompare(b.slug));
}
var splitPaths = (out) => (out ?? "").split(/[\0\n]/).map((p) => p.trim()).filter(Boolean);
async function workChangedCode(root, since) {
  const [diff, untracked, committed] = await Promise.all([
    tryGit(root, ["diff", "--name-only", "-z", "--relative", "HEAD"]),
    tryGit(root, ["ls-files", "-z", "--others", "--exclude-standard"]),
    tryGit(root, [
      "log",
      `--since=${since.toISOString()}`,
      "--name-only",
      "-z",
      "--format=",
      "--relative",
      "HEAD"
    ])
  ]);
  const files = [diff, untracked, committed].flatMap(splitPaths).map(normalizeRel);
  return [...new Set(files)].filter((f) => f && !f.startsWith(`${CP_REL}/`)).sort();
}
async function autoApprovedReport(root, period, opts = {}) {
  const drafts = await draftRecords(root, period, opts);
  if (drafts.length === 0) return { records: [], otherCode: [] };
  const [work, entries, tags] = await Promise.all([
    workChangedCode(root, period.since),
    listConceptEntries(root).catch(() => []),
    currentCodeTags(root).catch(() => ({}))
  ]);
  const changed = new Set(work);
  const concepts = new Map(entries.map((e) => [e.concept.slug, e.concept]));
  const linked = /* @__PURE__ */ new Set();
  const records = drafts.map((d) => {
    const concept = concepts.get(d.slug);
    const code = linkedFiles(d.slug, concept ? [concept] : [], tags).filter((f) => changed.has(f));
    code.forEach((f) => linked.add(f));
    return { ...d, code };
  });
  return { records, otherCode: work.filter((f) => !linked.has(f)) };
}

// src/hooks/stop/shownMark.ts
import { readFile as readFile8, stat } from "node:fs/promises";
import { join as join7 } from "node:path";
var MARK_FILE = join7("conceptpowers", "auto-approved-shown.json");
var KEEP_MS = 30 * 24 * 60 * 60 * 1e3;
var KEEP_SESSIONS = 100;
var Marks = external_exports.record(external_exports.string(), external_exports.string());
async function markPath(root) {
  const gitDir = await tryGit(root, ["rev-parse", "--absolute-git-dir"]);
  return gitDir ? join7(gitDir.trim(), MARK_FILE) : null;
}
async function readMarks(path) {
  try {
    const parsed = Marks.safeParse(JSON.parse(await readFile8(path, "utf8")));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}
async function transcriptBirth(transcriptPath) {
  if (!transcriptPath) return null;
  const s = await stat(transcriptPath).catch(() => null);
  return s && s.birthtimeMs > 0 ? new Date(s.birthtimeMs) : null;
}
async function lastShown(root, session, now) {
  const path = await markPath(root);
  if (!path) return null;
  const mark = (await readMarks(path))[session.sessionId];
  const at2 = mark ? Date.parse(mark) : NaN;
  if (Number.isFinite(at2)) return new Date(at2);
  return await transcriptBirth(session.transcriptPath) ?? now;
}
async function markShown(root, sessionId, at2) {
  const path = await markPath(root);
  if (!path) return;
  const marks = { ...await readMarks(path), [sessionId]: at2.toISOString() };
  const kept = Object.entries(marks).filter(([, iso]) => at2.getTime() - Date.parse(iso) < KEEP_MS).sort(([, a], [, b]) => b.localeCompare(a)).slice(0, KEEP_SESSIONS);
  await writeFileAtomic(path, JSON.stringify(Object.fromEntries(kept), null, 2) + "\n").catch(
    () => void 0
  );
}

// src/hooks/stop.ts
var MAX_REASON = 120;
var MAX_FILES = 10;
var clip = (text) => {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > MAX_REASON ? `${flat.slice(0, MAX_REASON - 1)}\u2026` : flat;
};
var fileList = (files, t) => {
  const shown = files.slice(0, MAX_FILES).join(", ");
  return files.length > MAX_FILES ? `${shown} (${t.more(files.length - MAX_FILES)})` : shown;
};
var commandLabel = (r, t) => ({
  settle: t.settle,
  approve: t.approve,
  "attest-no-code": t.noCode,
  "attest-test-review": t.testReview(r.result ?? "-")
})[r.command];
var byConcept = (records) => {
  const groups = /* @__PURE__ */ new Map();
  for (const r of records) groups.set(r.slug, [...groups.get(r.slug) ?? [], r]);
  return [...groups.values()];
};
function formatAutoApproved(report, t) {
  const { records } = report;
  if (records.length === 0) return null;
  const signed = records.filter((r) => r.by === "auto-approver").length;
  const lines = [t.title(records.length, signed, records.length - signed)];
  for (const group2 of byConcept(records)) {
    const { slug: slug3, code } = group2[0];
    lines.push(code.length > 0 ? `- ${slug3} (${t.code}: ${fileList(code, t)})` : `- ${slug3}`);
    for (const r of group2) {
      const who = r.by === "auto-approver" ? t.signed : t.unsigned;
      lines.push(
        `    ${r.command} \xB7 ${commandLabel(r, t)} ${who} \u2014 ${clip(r.reason) || t.noReason}`
      );
    }
  }
  if (report.otherCode.length > 0) lines.push(`${t.otherCode}: ${fileList(report.otherCode, t)}`);
  lines.push(t.footer);
  return lines.join("\n");
}
async function buildStopOutput(root, session, now = /* @__PURE__ */ new Date()) {
  if (!await isInitialized(root)) return null;
  const since = await lastShown(root, session, now);
  if (!since) return null;
  const includeUnsigned = await readAutoApprove(root).catch(() => false);
  const report = await autoApprovedReport(root, { since, until: now }, { includeUnsigned });
  const text = formatAutoApproved(report, autoApprovedText[await readProjectLocale(root)]);
  await markShown(root, session.sessionId, now);
  return text ? { systemMessage: text } : null;
}
var isMain = isMainModule(import.meta.url, process.argv[1]);
if (isMain) {
  let raw = "";
  process.stdin.on("data", (c) => raw += c);
  process.stdin.on("end", async () => {
    try {
      const payload = JSON.parse(raw || "{}");
      const root = await hookRootOf(payload.cwd);
      const out = await buildStopOutput(root, {
        sessionId: typeof payload.session_id === "string" ? payload.session_id : "default",
        transcriptPath: typeof payload.transcript_path === "string" ? payload.transcript_path : void 0
      });
      exitAfterWrite(out ? JSON.stringify(out) : null);
    } catch {
      exitAfterWrite(null);
    }
  });
}
export {
  buildStopOutput,
  formatAutoApproved
};
