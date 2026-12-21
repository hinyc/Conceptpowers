var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/viewer/serve.ts
import { createServer } from "node:http";
import { readFile as readFile9, realpath } from "node:fs/promises";
import { realpathSync as realpathSync2 } from "node:fs";
import { spawn } from "node:child_process";
import { extname as extname2, normalize, resolve as resolve4, sep as sep3 } from "node:path";
import { fileURLToPath as fileURLToPath2, pathToFileURL } from "node:url";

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
    const [header2] = jwt.split(".");
    if (!header2)
      return false;
    const base64 = header2.replace(/-/g, "+").replace(/_/g, "/").padEnd(header2.length + (4 - header2.length % 4) % 4, "=");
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

// src/store/conceptStore.ts
import { readFile as readFile4 } from "node:fs/promises";
import { join as join4, relative as relative2, resolve as resolve2 } from "node:path";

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
async function isGitRepo(cwd) {
  return await tryGit(cwd, ["rev-parse", "--git-dir"]) !== null;
}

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

// src/concept/notationParser.ts
var MAX_DEPTH = 128;
var NAME = /^[\p{L}_][\p{L}\p{M}\p{N}_]*$/u;
var KEYWORDS = new Set(
  "concept atomic state actions purpose boundary allow restrict immutable operationalPrinciple sync when where then computed external if forbid always after success failure not and or in forall true false null".split(
    " "
  )
);
var COMPARISONS = /* @__PURE__ */ new Set(["=", "!=", "<", "<=", ">", ">=", "in"]);
var NotationError = class extends Error {
  constructor(offset, expected) {
    super(expected);
    this.offset = offset;
    this.expected = expected;
  }
};
function tokenize(text) {
  const pattern = /\s+|"[^"\\\u0000-\u001f]*(?:\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})[^"\\\u0000-\u001f]*)*"|@[a-z0-9]+(?:-[a-z0-9]+)*|[\p{L}_][\p{L}\p{M}\p{N}_]*|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+-]?\d+)?|->|!=|<=|>=|[.:(),=<>?{}[\]|]/uy;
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
function parseNotation(kind, text) {
  const tokens = tokenize(text);
  let cursor = 0;
  const peek = () => tokens[cursor]?.value ?? "";
  function fail(expected) {
    throw new NotationError(tokens[cursor]?.offset ?? text.length, expected);
  }
  let depth = 0;
  function nested(parse) {
    if (++depth > MAX_DEPTH) fail("nesting");
    parse();
    depth--;
  }
  function accept(value2) {
    if (peek() !== value2) return false;
    cursor++;
    return true;
  }
  function expect(value2) {
    if (!accept(value2)) fail(value2);
  }
  function identifier() {
    if (!NAME.test(peek()) || KEYWORDS.has(peek())) fail("identifier");
    cursor++;
  }
  function qualified(call2 = false) {
    if (peek().startsWith("@")) {
      cursor++;
      if (!call2 && peek() !== ".") return;
      expect(".");
    }
    identifier();
  }
  function list(end, item) {
    if (accept(end)) return;
    item();
    while (accept(",")) item();
    expect(end);
  }
  function type() {
    do {
      if (accept("(")) {
        nested(type);
        expect(")");
      } else if (accept("{")) {
        identifier();
        while (accept(",")) identifier();
        expect("}");
      } else qualified();
      while (peek() === "[" || peek() === "?") {
        if (accept("[")) expect("]");
        else expect("?");
      }
    } while (accept("->"));
  }
  function declaration() {
    identifier();
    expect(":");
    type();
  }
  function call() {
    qualified(true);
    expect("(");
    nested(() => list(")", expression));
  }
  function expression() {
    if (/^(?:"|-?\d)/.test(peek()) || ["true", "false", "null"].includes(peek())) {
      cursor++;
      return;
    }
    const start = cursor;
    qualified();
    if (peek() === "(") {
      cursor = start;
      call();
    }
  }
  function failure() {
    expect("failure");
    if (!peek().startsWith('"') || !JSON.parse(peek()).trim()) fail("reason");
    cursor++;
  }
  function event() {
    call();
    if (!accept("->")) return;
    if (!accept("success")) return failure();
    if (accept("(")) {
      expression();
      expect(")");
    }
  }
  function predicate() {
    while (accept("not")) {
    }
    if (accept("forall")) {
      identifier();
      expect("in");
      expression();
      expect(":");
      nested(condition);
    } else if (accept("(")) {
      nested(condition);
      expect(")");
    } else {
      const first = peek();
      expression();
      if (COMPARISONS.has(peek())) {
        cursor++;
        expression();
      } else if (/^["0-9-]/.test(first) || first === "null") fail("comparison");
    }
  }
  function conjunction() {
    predicate();
    while (accept("and")) predicate();
  }
  function condition() {
    conjunction();
    while (accept("or")) conjunction();
  }
  let owned = false;
  switch (kind) {
    case "managed": {
      const computed = accept("computed");
      owned = !computed && !accept("external");
      declaration();
      if (computed) {
        expect("=");
        expression();
      }
      break;
    }
    case "typeParameters":
      identifier();
      break;
    case "signatures":
      identifier();
      expect("(");
      list(")", declaration);
      expect("->");
      expect("success");
      if (accept("(")) {
        type();
        expect(")");
      }
      while (accept("|")) failure();
      break;
    case "allow":
      call();
      if (accept("if")) condition();
      break;
    case "restrict":
      if (accept("forbid")) {
        call();
        if (accept("if")) condition();
      } else {
        call();
        expect("if");
        condition();
        expect("->");
        failure();
      }
      break;
    case "immutableRules":
      if (!accept("always")) {
        expect("after");
        event();
      }
      expect(":");
      condition();
      break;
    case "operationalPrinciple":
      expect("after");
      event();
      expect(":");
      event();
      break;
    case "when":
      event();
      break;
    case "where":
      condition();
      break;
    case "then":
      call();
      break;
  }
  if (cursor < tokens.length) fail("end");
  return {
    owned,
    normalized: tokens.map((t) => t.value).join(" "),
    references: tokens.filter((t) => t.value.startsWith("@")).map((t) => ({ slug: t.value.slice(1), offset: t.offset })),
    literals: tokens.filter((t) => t.value.startsWith('"')).map((t) => JSON.parse(t.value))
  };
}

// src/concept/notation.ts
var FORMAL = "formal: ";
var PLAIN = "plain: ";
function ruleValue(c, raw) {
  if (c.notationVersion === 1) {
    if (raw.startsWith(FORMAL)) return { formal: true, text: raw.slice(FORMAL.length) };
    if (raw.startsWith(PLAIN)) return { formal: false, text: raw.slice(PLAIN.length) };
  }
  return { formal: false, text: raw };
}
function escapeLegacyMarkers(before, next) {
  if (before.notationVersion || !next.notationVersion) return;
  const escape = (old, text) => (text.startsWith(FORMAL) || text.startsWith(PLAIN)) && old.includes(text) ? PLAIN + text : text;
  const list = (old, items) => items.map((text) => escape(old, text));
  next.state.managed = list(before.state.managed, next.state.managed);
  next.actions.allow = list(before.actions.allow, next.actions.allow);
  next.actions.restrict = list(before.actions.restrict, next.actions.restrict);
  next.principle.immutableRules = list(
    before.principle.immutableRules,
    next.principle.immutableRules
  );
  next.principle.operationalPrinciple = escape(
    [before.principle.operationalPrinciple],
    next.principle.operationalPrinciple
  );
}
function entry(field, kind, raw, c) {
  const value2 = c ? ruleValue(c, raw) : { formal: true, text: raw };
  const item = {
    field,
    kind,
    ...value2,
    prefixLength: raw.length - value2.text.length
  };
  if (value2.formal) {
    try {
      item.parsed = parseNotation(kind, value2.text);
    } catch (error) {
      if (!(error instanceof NotationError)) throw error;
      item.error = error;
    }
  }
  return item;
}
function ruleEntries(c) {
  const list = (section, kind, items) => items.map((s, i) => entry(`${section}.${kind}[${i}]`, kind, s, c));
  return [
    ...list("state", "managed", c.state.managed),
    ...list("actions", "allow", c.actions.allow),
    ...list("actions", "restrict", c.actions.restrict),
    ...list("principle", "immutableRules", c.principle.immutableRules),
    entry(
      "principle.operationalPrinciple",
      "operationalPrinciple",
      c.principle.operationalPrinciple,
      c
    )
  ];
}
function syncEntries(c) {
  return (c.sync ?? []).flatMap(({ when, where, then }, i) => [
    entry(`sync[${i}].when`, "when", when),
    ...where === void 0 ? [] : [entry(`sync[${i}].where`, "where", where)],
    ...then.map((s, j) => entry(`sync[${i}].then[${j}]`, "then", s))
  ]);
}
function notationEntries(c) {
  return [
    ...ruleEntries(c),
    ...(c.actions.signatures ?? []).map(
      (s, i) => entry(`actions.signatures[${i}]`, "signatures", s)
    ),
    ...syncEntries(c)
  ];
}
var KO = new Map(
  Object.entries({
    token: "\uC62C\uBC14\uB978 \uD1A0\uD070",
    identifier: "\uC2DD\uBCC4\uC790",
    reason: "\uC0AC\uC720 \uBB38\uC790\uC5F4",
    end: "\uC785\uB825 \uB05D",
    comparison: "\uBE44\uAD50 \uC5F0\uC0B0\uC790"
  })
);
function notationIssues(c, knownSlugs, locale = "ko") {
  const issues = [];
  const ko2 = locale === "ko";
  const known = knownSlugs && /* @__PURE__ */ new Set([c.slug, ...knownSlugs]);
  function unique(field, names2, suffix = "") {
    const seen = /* @__PURE__ */ new Set();
    names2.forEach((name, i) => {
      const key = name.trim().normalize("NFC");
      if (!key || seen.has(key))
        issues.push({
          field: `${field}[${i}]${suffix}`,
          position: 1,
          message: ko2 ? "\uBE44\uC5B4 \uC788\uAC70\uB098 \uC911\uBCF5\uB41C \uC774\uB984\uC785\uB2C8\uB2E4" : "Empty or duplicate name"
        });
      seen.add(key);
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
  for (const item of [
    ...notationEntries(c),
    ...parameters.map((p, i) => entry(`typeParameters[${i}]`, "typeParameters", p))
  ]) {
    const { field, error, prefixLength, parsed } = item;
    if (error) {
      const message = error.expected === "nesting" ? ko2 ? "\uC911\uCCA9\uC774 \uB108\uBB34 \uAE4A\uC2B5\uB2C8\uB2E4" : "Nesting is too deep" : ko2 ? `${KO.get(error.expected) ?? error.expected} \uD544\uC694` : `Expected ${error.expected}`;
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
  notationVersion: external_exports.literal(1).optional(),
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
    // 작동 원리 — 이 개념이 목적을 이루는 전형적인 한 장면("이렇게 하면 이렇게 된다").
    // 규칙 목록이 아니라 시나리오 한 문장이다. 옛 본문에는 없던 칸이라 기본값은 빈 문자열이다.
    operationalPrinciple: external_exports.string().default(""),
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
function parseConcept(input) {
  return ConceptSchema.parse(input);
}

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
function readPendingConflictsStrict(root) {
  return readJsonRecordStrict(cpPaths(root).pendingConflicts, PendingConflictsSchema, root, {
    ko: "\uCDA9\uB3CC \uC0AC\uC720 \uAE30\uB85D \uD30C\uC77C",
    en: "conflict log"
  });
}
async function clearPendingConflict(root, slug3) {
  const current = await readPendingConflictsStrict(root);
  if (!(slug3 in current)) return;
  const next = { ...current };
  delete next[slug3];
  await writeFileAtomic(cpPaths(root).pendingConflicts, JSON.stringify(next, null, 2) + "\n");
}

// src/concept/implementationLeak.ts
var CODE_EXTENSIONS = "ts|tsx|js|jsx|mjs|cjs|json|md|css|scss|html|py|go|rs|java|kt|rb|php|sql|ya?ml|sh|toml";
var PATTERNS = [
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
var NOT_CODE = /* @__PURE__ */ new Set(["JavaScript", "TypeScript", "GitHub", "GitLab", "YouTube", "iPhone"]);
function overlaps(spans, start, end) {
  return spans.some((s) => start < s.end && end > s.start);
}
function scanText(text) {
  const spans = PATTERNS.reduce((claimed, pattern) => {
    const found = [...text.matchAll(pattern)].reduce((acc, m) => {
      const start = m.index ?? 0;
      const end = start + m[0].length;
      const taken = [...claimed, ...acc];
      if (NOT_CODE.has(m[0]) || overlaps(taken, start, end)) return acc;
      return [...acc, { start, end, token: m[0] }];
    }, []);
    return [...claimed, ...found];
  }, []);
  return [...spans].sort((a, b) => a.start - b.start).map((s) => s.token);
}
function scanField(field, text) {
  return scanText(text).map((token) => ({ field, token }));
}
function scanList(field, items) {
  return items.flatMap((text, i) => scanField(`${field}[${i}]`, text));
}
function findImplementationLeaks(concept) {
  const { description: d, purpose: p, actions: a, principle: r } = concept;
  return [
    ...scanField("description.definition", d.definition),
    ...scanField("description.analogy", d.analogy),
    ...scanList("description.components", d.components),
    ...scanField("description.example", d.example),
    // 검증된 도메인 호출과 참조는 구현 표기가 아니다. 사유·문자열과 평문은 기존처럼 검사한다.
    ...notationEntries(concept).flatMap(
      ({ field, parsed, text }) => (parsed?.literals ?? [text]).flatMap((value2) => scanField(field, value2))
    ),
    ...(concept.sync ?? []).flatMap((s, i) => scanField(`sync[${i}].name`, s.name)),
    ...scanField("purpose.reason", p.reason),
    ...scanList("purpose.benefits", p.benefits),
    ...scanField("purpose.vision", p.vision),
    ...scanList("purpose.painPoints", p.painPoints),
    ...scanField("actions.interaction", a.interaction),
    ...scanField("principle.tradeoffs", r.tradeoffs),
    ...scanList("principle.lifecycle", r.lifecycle)
  ];
}
function describeLeak(leak, locale = "ko") {
  if (locale === "en")
    return `Possible implementation detail in ${leak.field}: "${leak.token}". A parenthetical reference is fine if the rule stands on its own.`;
  return `\uAC1C\uB150 \uBCF8\uBB38\uC5D0 \uCF54\uB4DC \uD45C\uAE30\uB85C \uBCF4\uC774\uB294 \uB9D0\uC774 \uC788\uC2B5\uB2C8\uB2E4 \u2014 ${leak.field}: "${leak.token}" (\uAD04\uD638 \uC548 \uCC38\uACE0 \uD45C\uAE30\uB77C \uBB38\uC7A5\uC774 \uADF8\uB300\uB85C \uC131\uB9BD\uD55C\uB2E4\uBA74 \uADF8\uB300\uB85C \uB450\uC5B4\uB3C4 \uB429\uB2C8\uB2E4)`;
}

// src/concept/conceptReference.ts
var slugOf = (c) => typeof c === "string" ? c : c.slug;
function mentions(text, slug3) {
  const escaped = slug3.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![A-Za-z0-9-])${escaped}(?![A-Za-z0-9-])`).test(text);
}
function ruleReferences(c, knownSlugs) {
  const others = knownSlugs.filter((s) => s !== c.slug).sort((a, b) => b.length - a.length);
  return ruleEntries(c).flatMap(
    ({ field, text, formal, parsed }) => others.filter(
      (slug3) => formal ? parsed?.references.some((ref) => ref.slug === slug3) : mentions(text, slug3)
    ).map((slug3) => ({ field, slug: slug3 }))
  );
}
function findConceptReferences(c, known) {
  const restricted = known.filter(
    (target) => c.atomic || typeof target === "string" || !target.atomic
  );
  return ruleReferences(c, restricted.map(slugOf));
}
function describeConceptReference(f, locale = "ko") {
  return locale === "ko" ? `${f.field} \u2014 "${f.slug}" \uCC38\uC870\uB294 \uBE44\uC6D0\uC790 \uAC1C\uB150\uC5D0\uC11C \uC6D0\uC790 \uAC1C\uB150\uC744 \uAC00\uB9AC\uD0AC \uB54C\uB9CC \uD5C8\uC6A9\uB429\uB2C8\uB2E4. \uC5ED\uD560 \uACBD\uACC4\uB294 actions.interaction\uC5D0, \uC0AC\uAC74 \uC5F0\uACB0\uC740 sync\uC5D0 \uC801\uC73C\uC138\uC694.` : `${f.field} \u2014 a rule may reference another concept ("${f.slug}") only from a non-atomic concept to an atomic one. Describe boundaries in actions.interaction and event connections in sync.`;
}

// src/i18n/conceptTools.ts
var ko = {
  // --- 품질: 문서 모양 경고(concept-shape) ---------------------------------------
  shapeTermOnlyActions: (field) => `[\uBAA8\uC591] \uC6A9\uC5B4\xB7\uC5ED\uD560\uB85C\uB9CC \uBD84\uB958\uB41C \uAC1C\uB150\uC5D0 \uD5C8\uC6A9\xB7\uC81C\uD55C \uCE78\uC774 \uC788\uC2B5\uB2C8\uB2E4 \u2014 ${field}. \uC774 \uBD84\uB958\uB294 \uC815\uC758\xB7\uAD6C\uC131 \uBAA9\uB85D\xB7\uBD88\uBCC0 \uADDC\uCE59\uC73C\uB85C \uC501\uB2C8\uB2E4.`,
  shapeOutside: (field) => `[\uBAA8\uC591] \uBD84\uB958\uC5D0 \uC815\uD574\uC9C4 \uCE78 \uBC16\uC758 \uCE78\uC744 \uC501\uB2C8\uB2E4 \u2014 ${field}. \uACF5\uD1B5 \uCE78\uC774\uB098 \uBD84\uB958\uC5D0 \uB9DE\uB294 \uCE78\uC73C\uB85C \uC62E\uAE30\uAC70\uB098 \uC9C0\uC6B0\uB294 \uAC83\uC744 \uAC80\uD1A0\uD558\uC138\uC694.`,
  shapeRuleTooLong: (field, length, max) => `[\uAE38\uC774] \uADDC\uCE59 \uD55C \uBB38\uC7A5\uC774 \uC0C1\uD55C(${max}\uC790)\uC744 \uB118\uC2B5\uB2C8\uB2E4 \u2014 ${field}: ${length}\uC790.`,
  shapeDefinitionTooLong: (length, max) => `[\uAE38\uC774] \uC815\uC758\uAC00 \uC0C1\uD55C(${max}\uC790)\uC744 \uB118\uC2B5\uB2C8\uB2E4 \u2014 description.definition: ${length}\uC790.`,
  shapeConceptTooLong: (length, max) => `[\uAE38\uC774] \uAC1C\uB150 \uC804\uCCB4(\uCD9C\uCC98\xB7\uCF54\uB4DC \uC5F0\uACB0 \uC81C\uC678)\uAC00 \uC0C1\uD55C(${max}\uC790)\uC744 \uB118\uC2B5\uB2C8\uB2E4 \u2014 ${length}\uC790.`,
  shapeRuleHistory: (field, token) => `[\uC774\uB825] \uADDC\uCE59 \uBB38\uC7A5\uC5D0 \uBCC0\uACBD \uB0B4\uB825\uC73C\uB85C \uBCF4\uC774\uB294 \uD45C\uAE30\uAC00 \uC788\uC2B5\uB2C8\uB2E4 \u2014 ${field}: "${token}". \uACBD\uC704\xB7\uB0A0\uC9DC\xB7\uC774\uC288 \uBC88\uD638\uB294 \uBCC0\uACBD \uAE30\uB85D(\uCD9C\uCC98\xB7\uC774\uB825)\uC5D0 \uB461\uB2C8\uB2E4.`,
  // --- 바뀐 개념 목록(changed) ----------------------------------------------------
  changedTitle: (base) => `\uBC14\uB010 \uAC1C\uB150 (\uAE30\uC900: ${base})`,
  changedBaseApproved: "\uC791\uC5C5 \uC804 \uC2B9\uC778\uBCF8(.approved) \u2014 \uC5C6\uC73C\uBA74 \uB9C8\uC9C0\uB9C9 \uCEE4\uBC0B",
  changedNone: "\uBC14\uB010 \uAC1C\uB150\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
  changedHeader: ["", "\uAC1C\uB150", "\uC0C1\uD0DC", "\uC815\uCC29", "\uBC14\uB010 \uC774\uC720", "\uCC28\uC774 \uBCF4\uAE30"],
  changedNew: "\uC0C8 \uAC1C\uB150",
  changedDeleted: "\uC0AD\uC81C\uB428",
  changedStatusOnly: "\uB0B4\uC6A9 \uADF8\uB300\uB85C",
  changedResettled: "\uB0B4\uC6A9 \uADF8\uB300\uB85C, \uB2E4\uC2DC \uC815\uCC29",
  changedFlagLoosened: "\uAE08\uC9C0\xB7\uBD88\uBCC0 \uADDC\uCE59\uC774 \uC904\uAC70\uB098 \uBB38\uC7A5\uC774 \uBE60\uC9D0",
  changedFlagCode: "\uAC19\uC740 \uC791\uC5C5\uC5D0\uC11C \uC5F0\uACB0 \uCF54\uB4DC\uB3C4 \uBC14\uB01C",
  changedLegend: "\u26A0 \uD45C\uC2DC: R = \uAE08\uC9C0\xB7\uBD88\uBCC0 \uADDC\uCE59\uC774 \uC904\uAC70\uB098 \uBB38\uC7A5\uC774 \uBE60\uC9D0, C = \uAC19\uC740 \uC791\uC5C5\uC5D0\uC11C \uC5F0\uACB0 \uCF54\uB4DC\uB3C4 \uBC14\uB01C",
  settledByHuman: "\uC0AC\uB78C",
  settledByAuto: "\uC790\uB3D9 \uC2B9\uC778",
  // --- 중복 탐지(dedupe-scan) -----------------------------------------------------
  dedupeTitle: (concepts, rules) => `\uAC1C\uB150 \uBB38\uC11C \uC911\uBCF5 \uD0D0\uC9C0 \u2014 \uAC1C\uB150 ${concepts}\uAC1C, \uADDC\uCE59 ${rules}\uBB38\uC7A5`,
  dedupePairsTitle: (n) => `\uBE44\uC2B7\uD55C \uADDC\uCE59 \uC30D ${n}\uAC74`,
  dedupeTermsTitle: (n) => `\uC5EC\uB7EC \uAC1C\uB150\uC758 \uADDC\uCE59\uC5D0 \uBC18\uBCF5 \uB4F1\uC7A5\uD558\uB294 \uC774\uB984\xB7\uC6A9\uC5B4 ${n}\uAC74`,
  dedupeOwner: (owner) => `\uCD94\uC815 \uC8FC\uC778: ${owner}`,
  dedupeOwnerUnknown: "\uCD94\uC815 \uC8FC\uC778: \uD310\uB2E8 \uBABB \uD568",
  dedupeDefinedBy: (slug3) => `\uC815\uC758\uD55C \uAC1C\uB150: ${slug3}`,
  dedupeUndefined: "\uC815\uC758\uD55C \uAC1C\uB150 \uC5C6\uC74C",
  dedupeNone: "\uCC3E\uC740 \uAC83\uC774 \uC5C6\uC2B5\uB2C8\uB2E4."
};
var en = {
  shapeTermOnlyActions: (field) => `[shape] A concept categorized only as term/role has an allow/restrict field \u2014 ${field}. This category uses a definition, a component list and immutable rules.`,
  shapeOutside: (field) => `[shape] Field outside the shape for this category \u2014 ${field}. Consider moving it to a common field or one that fits the category, or removing it.`,
  shapeRuleTooLong: (field, length, max) => `[length] A rule sentence exceeds the limit (${max} chars) \u2014 ${field}: ${length} chars.`,
  shapeDefinitionTooLong: (length, max) => `[length] The definition exceeds the limit (${max} chars) \u2014 description.definition: ${length} chars.`,
  shapeConceptTooLong: (length, max) => `[length] The whole concept (excluding sources and code links) exceeds the limit (${max} chars) \u2014 ${length} chars.`,
  shapeRuleHistory: (field, token) => `[history] A rule sentence contains what looks like change history \u2014 ${field}: "${token}". Keep rationale, dates and issue numbers in the change record (sources / history).`,
  changedTitle: (base) => `Changed concepts (base: ${base})`,
  changedBaseApproved: "pre-work approved copy (.approved) \u2014 else the last commit",
  changedNone: "No changed concepts.",
  changedHeader: ["", "Concept", "Status", "Settled by", "Reason", "Diff"],
  changedNew: "new concept",
  changedDeleted: "deleted",
  changedStatusOnly: "content unchanged",
  changedResettled: "content unchanged, settled again",
  changedFlagLoosened: "restrict/immutable rules shrank or a sentence was removed",
  changedFlagCode: "linked code also changed in this work",
  changedLegend: "\u26A0 flags: R = restrict/immutable rules shrank or a sentence was removed, C = linked code also changed in this work",
  settledByHuman: "human",
  settledByAuto: "auto-approver",
  dedupeTitle: (concepts, rules) => `Concept-document duplication scan \u2014 ${concepts} concepts, ${rules} rule sentences`,
  dedupePairsTitle: (n) => `${n} similar rule pair(s)`,
  dedupeTermsTitle: (n) => `${n} name(s)/term(s) repeated across the rules of several concepts`,
  dedupeOwner: (owner) => `likely owner: ${owner}`,
  dedupeOwnerUnknown: "likely owner: undetermined",
  dedupeDefinedBy: (slug3) => `defined by: ${slug3}`,
  dedupeUndefined: "not defined by any concept",
  dedupeNone: "Nothing found."
};
var conceptToolText = { ko, en };

// src/concept/shapeLimits.ts
var RULE_MAX_CHARS = 200;
var DEFINITION_MAX_CHARS = 300;
var CONCEPT_MAX_CHARS = 1e4;

// src/concept/shape.ts
var TERM_FRAME = /* @__PURE__ */ new Set(["term", "role"]);
var BEHAVIOR_FRAME = /* @__PURE__ */ new Set(["behavior", "feature", "permission"]);
function framesOf(c) {
  return {
    term: c.category.some((k) => TERM_FRAME.has(k)),
    behavior: c.category.some((k) => BEHAVIOR_FRAME.has(k)),
    hasTerm: c.category.includes("term")
  };
}
var filledText = (s) => s.trim() !== "";
var filledList = (items) => items.some(filledText);
var FIELD_RULES = [
  {
    field: "actions.signatures",
    filled: (c) => filledList(c.actions.signatures ?? []),
    allowed: (f) => f.behavior
  },
  { field: "sync", filled: (c) => !!c.sync?.length, allowed: (f) => f.behavior },
  {
    field: "description.components",
    filled: (c) => filledList(c.description.components),
    allowed: (f) => f.term
  },
  {
    field: "description.example",
    filled: (c) => filledText(c.description.example),
    allowed: (f) => f.hasTerm
  },
  { field: "description.analogy", filled: (c) => filledText(c.description.analogy), allowed: no },
  { field: "purpose.benefits", filled: (c) => filledList(c.purpose.benefits), allowed: no },
  { field: "purpose.vision", filled: (c) => filledText(c.purpose.vision), allowed: no },
  { field: "purpose.painPoints", filled: (c) => filledList(c.purpose.painPoints), allowed: no },
  { field: "principle.tradeoffs", filled: (c) => filledText(c.principle.tradeoffs), allowed: no },
  { field: "principle.lifecycle", filled: (c) => filledList(c.principle.lifecycle), allowed: no },
  { field: "relations.prev", filled: (c) => filledText(c.relations.prev), allowed: no },
  { field: "relations.next", filled: (c) => filledText(c.relations.next), allowed: no }
];
function no() {
  return false;
}
function fieldWarnings(c, frames, t) {
  const actions = ["allow", "restrict"].filter((k) => filledList(c.actions[k])).map((k) => `actions.${k}`);
  const actionWarnings = frames.behavior ? [] : actions.map((f) => t.shapeTermOnlyActions(f));
  const outside = FIELD_RULES.filter((r) => r.filled(c) && !r.allowed(frames)).map(
    (r) => t.shapeOutside(r.field)
  );
  return [...actionWarnings, ...outside];
}
function ruleSentences(c) {
  return notationEntries(c).filter((e) => e.formal || e.kind !== "managed" && e.kind !== "operationalPrinciple").map(({ field, text }) => ({ field, text }));
}
function conceptBodyChars(c) {
  const { sources: _sources, codeLinks: _codeLinks, ...body } = c;
  return JSON.stringify(body, null, 2).length;
}
function lengthWarnings(c, t) {
  const rules = ruleSentences(c).filter((r) => r.text.trim().length > RULE_MAX_CHARS).map((r) => t.shapeRuleTooLong(r.field, r.text.trim().length, RULE_MAX_CHARS));
  const definition = c.description.definition.trim().length;
  const body = conceptBodyChars(c);
  return [
    ...rules,
    ...definition > DEFINITION_MAX_CHARS ? [t.shapeDefinitionTooLong(definition, DEFINITION_MAX_CHARS)] : [],
    ...body > CONCEPT_MAX_CHARS ? [t.shapeConceptTooLong(body, CONCEPT_MAX_CHARS)] : []
  ];
}
var HISTORY_PATTERNS = [
  /근거\s*[:：]/,
  /\b(?:rationale|background)\s*:/i,
  /\b(?:19|20)\d{2}[-./](?:0?[1-9]|1[0-2])[-./](?:0?[1-9]|[12]\d|3[01])\b/,
  /(?:19|20)\d{2}\s*년\s*\d{1,2}\s*월(?:\s*\d{1,2}\s*일)?/,
  /(?:이슈|지라|티켓|issue|jira|ticket|PR)\s*[A-Z]*-?#?\d+/i,
  /(?<![\w&])#\d+\b/,
  /(?:커밋|commit)\s+[0-9a-f]{7,40}\b/i
];
function findRuleHistory(text) {
  for (const pattern of HISTORY_PATTERNS) {
    const m = pattern.exec(text);
    if (m) return m[0].trim();
  }
  return null;
}
function historyWarnings(c, t) {
  return ruleSentences(c).flatMap((r) => {
    const token = findRuleHistory(r.text);
    return token ? [t.shapeRuleHistory(r.field, token)] : [];
  });
}
function findShapeWarnings(c, locale = "ko") {
  const t = conceptToolText[locale];
  return [...fieldWarnings(c, framesOf(c), t), ...lengthWarnings(c, t), ...historyWarnings(c, t)];
}

// src/concept/quality.ts
var MIN_RULE_LENGTH = 10;
function checkTermConcept(c) {
  return c.description.example.trim() === "" ? [
    "term concept requires a non-empty description.example (a term's contract is definition + example)"
  ] : [];
}
function checkFullConcept(c, rules) {
  const managed = ruleEntries(c).filter(
    (m) => m.kind === "managed" && (m.formal ? m.parsed?.owned : m.text.trim())
  );
  const principle = ruleValue(c, c.principle.operationalPrinciple);
  return [
    ...managed.length === 0 ? [
      "no managed state: state.managed must name at least 1 thing this concept owns and its actions change"
    ] : [],
    ...rules.length === 0 ? [
      "no enforceable rule: actions.allow / actions.restrict / principle.immutableRules must contain at least 1 item in total"
    ] : [],
    ...!principle.formal && principle.text.trim().length < MIN_RULE_LENGTH ? [
      `no operational principle: principle.operationalPrinciple must describe one archetypal scenario (>= ${MIN_RULE_LENGTH} chars after trim)`
    ] : []
  ];
}
function checkSources(c) {
  return c.sources.length === 0 ? ["no source: sources must name at least 1 origin (code / reference / decision)"] : [];
}
function checkConceptQuality(c, known = [], locale = "ko") {
  const rules = [...c.actions.allow, ...c.actions.restrict, ...c.principle.immutableRules];
  const termOnly = c.category.length === 1 && c.category[0] === "term";
  const deficiencies = [
    ...termOnly ? checkTermConcept(c) : checkFullConcept(c, rules),
    ...checkSources(c),
    ...notationIssues(c, known.map(slugOf), locale).map(describeNotationIssue),
    ...rules.map((rule) => ruleValue(c, rule)).filter((rule) => !rule.formal && rule.text.trim().length < MIN_RULE_LENGTH).map((rule) => `rule too short (< ${MIN_RULE_LENGTH} chars after trim): "${rule.text}"`),
    ...findConceptReferences(c, known).map((f) => describeConceptReference(f, locale))
  ];
  const warnings = [
    ...findImplementationLeaks(c).map((leak) => describeLeak(leak, locale)),
    ...findShapeWarnings(c, locale)
  ];
  return { ok: deficiencies.length === 0, deficiencies, warnings };
}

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
var CONTRACT_HASH_VERSION = 4;
function value(entry2) {
  if (!entry2.formal) return entry2.text;
  return entry2.parsed ? { formal: entry2.parsed.normalized } : { invalid: entry2.text };
}
function contractHash(c) {
  const entries = notationEntries(c);
  const list = (kind) => entries.filter((e) => e.kind === kind).map(value);
  const sync = new Map(
    entries.filter((e) => e.field.startsWith("sync[")).map((e) => [e.field, value(e)])
  );
  const contract = {
    definition: c.description.definition,
    components: c.description.components,
    managed: list("managed"),
    allow: list("allow"),
    restrict: list("restrict"),
    immutableRules: list("immutableRules"),
    operationalPrinciple: list("operationalPrinciple")[0],
    lifecycle: c.principle.lifecycle,
    reason: c.purpose.reason,
    atomic: c.atomic || void 0,
    typeParameters: c.typeParameters?.length ? c.typeParameters.map((t) => t.normalize("NFC")) : void 0,
    signatures: c.actions.signatures?.length ? list("signatures") : void 0,
    sync: c.sync?.length ? c.sync.map(({ then }, i) => ({
      when: sync.get(`sync[${i}].when`),
      where: sync.get(`sync[${i}].where`),
      then: then.map((_, j) => sync.get(`sync[${i}].then[${j}]`))
    })) : void 0
  };
  const digest = createHash("sha256").update(JSON.stringify(contract)).digest("hex").slice(0, 12);
  return `${CONTRACT_HASH_VERSION}:${digest}`;
}
function sameContractHash(recorded, current) {
  return recorded === current || recorded.startsWith("3:") && current === "4:" + recorded.slice(2);
}

// src/concept/attest.ts
async function readAttestLog(root) {
  try {
    return await readAttestLogStrict(root);
  } catch {
    return {};
  }
}
function readAttestLogStrict(root) {
  return readJsonRecordStrict(cpPaths(root).attestFile, AttestLog, root, {
    ko: "\uC99D\uBE59 \uAE30\uB85D \uD30C\uC77C",
    en: "attestation file"
  });
}
function freshPassAttest(log, concept) {
  const entry2 = log[concept.slug];
  return !!entry2 && entry2.result === "pass" && sameContractHash(entry2.hash, contractHash(concept));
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

// src/store/approvedSnapshot.ts
import { readFile as readFile3, readdir as readdir2, rm as rm2 } from "node:fs/promises";
import { join as join3 } from "node:path";
function fileOf(root, slug3) {
  const safe = SlugSchema.parse(slug3);
  return join3(cpPaths(root).approvedDir, `${safe}.json`);
}
function isMissing(error) {
  return error?.code === "ENOENT";
}
async function saveApprovedSnapshot(root, concept) {
  const snapshot = {
    slug: concept.slug,
    savedAt: (/* @__PURE__ */ new Date()).toISOString(),
    concept
  };
  await writeFileAtomic(fileOf(root, concept.slug), JSON.stringify(snapshot, null, 2) + "\n");
}
async function readApprovedSnapshot(root, slug3) {
  const file = fileOf(root, slug3);
  let text;
  try {
    text = await readFile3(file, "utf8");
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
  try {
    const raw = JSON.parse(text);
    if (raw === null || typeof raw !== "object" || raw.slug !== slug3) {
      throw new Error("slug does not match the file");
    }
    if (typeof raw.savedAt !== "string" || Number.isNaN(Date.parse(raw.savedAt))) {
      throw new Error("savedAt is not an ISO time");
    }
    const concept = parseConcept(raw.concept);
    if (concept.slug !== slug3) throw new Error("concept slug does not match the file");
    return { slug: slug3, savedAt: raw.savedAt, concept };
  } catch (error) {
    throw new Error(`Malformed approved snapshot for ${slug3}: ${error.message}`);
  }
}
async function removeApprovedSnapshot(root, slug3) {
  await rm2(fileOf(root, slug3), { force: true });
}
async function readApprovedRaw(root, slug3) {
  try {
    return await readFile3(fileOf(root, slug3), "utf8");
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}
async function restoreApprovedRaw(root, slug3, previous) {
  if (previous === null) await removeApprovedSnapshot(root, slug3);
  else await writeFileAtomic(fileOf(root, slug3), previous);
}

// src/store/conceptStore.ts
function assertAliasesFree(concept, existing, target, root) {
  const slugs = /* @__PURE__ */ new Set([concept.slug, ...existing.map((e) => e.concept.slug)]);
  const takenBy = /* @__PURE__ */ new Map();
  for (const other of existing) {
    if (resolve2(root, other.rel) === target) continue;
    for (const alias of other.concept.aliases) takenBy.set(alias, other.concept.slug);
  }
  const seen = /* @__PURE__ */ new Set();
  for (const alias of concept.aliases) {
    if (slugs.has(alias)) {
      throw new Error(`Alias collides with a concept slug: "${alias}" (aliases are not keys)`);
    }
    if (seen.has(alias)) {
      throw new Error(`Duplicate alias within the concept: "${alias}" is listed twice`);
    }
    seen.add(alias);
    const owner = takenBy.get(alias);
    if (owner) {
      throw new Error(`Duplicate alias: "${alias}" is already used by ${owner}`);
    }
  }
}
async function listConceptEntries(root) {
  const files = await walkJson(cpPaths(root).conceptsData);
  const entries = [];
  for (const f of files) {
    try {
      entries.push({
        concept: parseStoredConcept(JSON.parse(await readFile4(f, "utf8"))),
        rel: relative2(root, f)
      });
    } catch (error) {
      throw new Error(`Failed to parse concept file: ${f} \u2014 ${error.message}`);
    }
  }
  return entries;
}
async function listConcepts(root) {
  return (await listConceptEntries(root)).map((e) => e.concept);
}
function locationsOf(root, entries, slug3) {
  return entries.filter((e) => e.concept.slug === slug3).map((e) => resolve2(root, e.rel));
}
function duplicateError(slug3, root, paths) {
  const where = paths.map((p) => relative2(root, p)).join(", ");
  return new Error(
    `Duplicate slug: ${slug3} exists in more than one file (${where}) \u2014 globally unique; merge them into one file before writing`
  );
}
function assertWritable(root, concept, target, entries) {
  const all = locationsOf(root, entries, concept.slug);
  if (all.length > 1) throw duplicateError(concept.slug, root, all);
  if (all.length === 1 && all[0] !== target) {
    throw new Error(`Duplicate slug: ${concept.slug} already exists (globally unique)`);
  }
  assertAliasesFree(concept, entries, target, root);
}
async function persistConcept(root, concept, target, entries) {
  assertWritable(root, concept, target, entries);
  await writeFileAtomic(target, JSON.stringify(concept, null, 2) + "\n");
  return concept;
}
async function validateWrite(root, input, entries) {
  const next = parseStoredConcept(input);
  const before = entries.find((e) => e.concept.slug === next.slug)?.concept;
  if (before) escapeLegacyMarkers(before, next);
  const locale = await readProjectLocale(root);
  return conceptSchemaForWrite(
    entries.map((e) => e.concept.slug),
    locale
  ).parse(next);
}
async function readSingleEntry(root, slug3) {
  const entries = await listConceptEntries(root);
  const matches = entries.filter((e) => e.concept.slug === slug3);
  if (matches.length === 0) return null;
  if (matches.length > 1) throw duplicateError(slug3, root, locationsOf(root, entries, slug3));
  return { entry: matches[0], entries };
}
async function rewriteConcept(root, found, input) {
  const target = resolve2(root, found.entry.rel);
  return persistConcept(
    root,
    await validateWrite(root, input, found.entries),
    target,
    found.entries
  );
}
async function readConcept(root, slug3) {
  return (await listConcepts(root)).find((c) => c.slug === slug3) ?? null;
}
var ALLOWED_STATUS_TRANSITIONS = {
  red: ["red", "green"],
  pending: ["pending", "green", "red"],
  green: ["green"]
};
async function setConceptStatus(root, slug3, status) {
  const found = await readSingleEntry(root, slug3);
  if (!found) throw new Error(`Concept not found: ${slug3}`);
  const concept = found.entry.concept;
  const from = concept.status;
  if (!ALLOWED_STATUS_TRANSITIONS[from].includes(status)) {
    throw new Error(
      `Illegal status transition: ${from} \u2192 ${status} (${slug3}). Only red\u2192green (approval), pending\u2192green (settlement) and pending\u2192red (rejection) are allowed.`
    );
  }
  if (status === "green" && from !== "green") {
    const quality = checkConceptQuality(
      concept,
      found.entries.map((e) => e.concept),
      await readProjectLocale(root)
    );
    if (!quality.ok) {
      throw new Error(
        `Cannot promote to green \u2014 quality deficiencies for ${slug3}: ${quality.deficiencies.join("; ")}. Fill the missing parts together with the user (update-concepts), then retry.`
      );
    }
    if (!freshPassAttest(await readAttestLog(root), concept)) {
      throw new Error(
        `Cannot promote to green \u2014 no fresh passing consistency attestation for ${slug3}. Run the consistency check of conceptpowers:update-concepts, then record it: attest-consistency ${slug3} --result pass --compared all`
      );
    }
  }
  const updated = await rewriteConcept(root, found, { ...concept, status });
  if (status === "green") {
    await removeApprovedSnapshot(root, slug3);
    await clearPendingConflict(root, slug3);
  }
  return updated;
}
var EDITABLE_FIELDS = [
  "atomic",
  "notationVersion",
  "typeParameters",
  "sync",
  "category",
  "number",
  "title",
  "description",
  "state",
  "purpose",
  "actions",
  "principle",
  "relations",
  "codeLinks",
  "sources"
];
async function editConceptContent(root, slug3, patch) {
  const found = await readSingleEntry(root, slug3);
  if (!found) throw new Error(`Concept not found: ${slug3}`);
  const concept = found.entry.concept;
  const safe = {};
  for (const key of EDITABLE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(patch, key) && patch[key] !== void 0) {
      safe[key] = patch[key];
    }
  }
  const downgradedToPending = concept.status === "green";
  const nextStatus = downgradedToPending ? "pending" : concept.status;
  if (concept.notationVersion || safe.notationVersion) {
    for (const key of ["actions", "state", "principle"]) {
      const section = safe[key];
      if (section && typeof section === "object" && !Array.isArray(section)) {
        Object.assign(safe, { [key]: { ...concept[key], ...section } });
      }
    }
  }
  const next = await validateWrite(
    root,
    {
      ...concept,
      ...safe,
      slug: concept.slug,
      group: concept.group,
      status: nextStatus
    },
    found.entries
  );
  const target = resolve2(root, found.entry.rel);
  assertWritable(root, next, target, found.entries);
  if (!downgradedToPending) {
    return {
      concept: await persistConcept(root, next, target, found.entries),
      downgradedToPending
    };
  }
  const previous = await readApprovedRaw(root, slug3);
  await saveApprovedSnapshot(root, concept);
  try {
    const saved = await persistConcept(root, next, target, found.entries);
    return { concept: saved, downgradedToPending };
  } catch (error) {
    await restoreApprovedRaw(root, slug3, previous).catch(() => void 0);
    throw error;
  }
}

// src/viewer/render.ts
import { mkdir as mkdir3, writeFile as writeFile3, readFile as readFile8 } from "node:fs/promises";
import { join as join7, dirname as dirname4 } from "node:path";
import { fileURLToPath } from "node:url";

// src/viewer/graph.ts
var conceptHref = (c) => `#/concept/${c.slug}`;
var featureHref = (f) => `#/feature/${f.slug}`;
var baseName = (p) => p.split("/").filter(Boolean).pop() ?? p;
var own = (o, k) => Object.prototype.hasOwnProperty.call(o, k) ? o[k] : [];
function buildGraphData(concepts, codeLinksBySlug = {}, features = []) {
  const nodes = [];
  const edges = [];
  const seen = /* @__PURE__ */ new Set();
  const add = (n) => {
    if (seen.has(n.id)) return;
    seen.add(n.id);
    nodes.push(n);
  };
  const defined = new Set(concepts.map((c) => c.slug));
  for (const f of features) {
    add({
      id: `f:${f.slug}`,
      label: f.title,
      type: "feature",
      href: featureHref(f),
      title: f.slug
    });
    for (const slug3 of f.concepts.filter((s) => defined.has(s))) {
      edges.push({ source: `f:${f.slug}`, target: `c:${slug3}`, kind: "feature-concept" });
    }
  }
  for (const c of concepts) {
    add({
      id: `c:${c.slug}`,
      label: c.title,
      type: "concept",
      href: conceptHref(c),
      title: c.slug,
      atomic: c.atomic === true
    });
    const links = [.../* @__PURE__ */ new Set([...c.codeLinks ?? [], ...own(codeLinksBySlug, c.slug)])];
    for (const path of links) {
      add({ id: `p:${path}`, label: baseName(path), type: "file", href: "", title: path });
      edges.push({ source: `c:${c.slug}`, target: `p:${path}`, kind: "concept-file" });
    }
  }
  return { nodes, edges };
}

// src/viewer/manifest.ts
var conceptUrl = (c) => `../data/${c.group ? `${c.group}/` : ""}${c.slug}.json`;
var own2 = (o, k) => Object.prototype.hasOwnProperty.call(o, k) ? o[k] : [];
var mergeLinks = (c, codeLinksBySlug) => [
  .../* @__PURE__ */ new Set([...c.codeLinks ?? [], ...own2(codeLinksBySlug, c.slug)])
];
function buildManifest(concepts, features, locale, codeLinksBySlug = {}) {
  const slugs = concepts.map((c) => c.slug);
  const defined = new Set(slugs);
  return {
    version: 1,
    locale,
    concepts: concepts.map((c) => {
      const issues = notationIssues(c, slugs, locale);
      return {
        slug: c.slug,
        group: c.group ?? "",
        title: c.title,
        status: c.status,
        category: c.category,
        atomic: c.atomic === true,
        aliases: c.aliases,
        url: conceptUrl(c),
        codeLinks: mergeLinks(c, codeLinksBySlug),
        ...issues.length ? { notationIssues: issues } : {}
      };
    }),
    features: features.map((f) => ({
      slug: f.slug,
      group: f.group ?? "",
      title: f.title,
      description: f.description,
      // 갈 곳이 없는 참조는 딱지로 그릴 수 없으므로 정의된 개념만 남긴다.
      concepts: f.concepts.filter((slug3) => defined.has(slug3))
    })),
    graph: buildGraphData(concepts, codeLinksBySlug, features)
  };
}

// src/store/featureStore.ts
import { readFile as readFile5 } from "node:fs/promises";

// src/schema/feature.ts
var slug2 = SlugSchema;
var group = external_exports.string().regex(/^([a-z0-9]+(-[a-z0-9]+)*)(\/[a-z0-9]+(-[a-z0-9]+)*)*$/).or(external_exports.literal("")).default("");
var FeatureSchema = external_exports.object({
  slug: slug2,
  group,
  title: external_exports.string().min(1),
  description: external_exports.string().default(""),
  concepts: external_exports.array(slug2).default([]),
  codePaths: external_exports.array(external_exports.string()).default([])
});
function parseFeature(input) {
  return FeatureSchema.parse(input);
}

// src/store/featureStore.ts
async function listFeatures(root) {
  const files = await walkJson(cpPaths(root).features);
  const features = [];
  for (const file of files) {
    try {
      features.push(parseFeature(JSON.parse(await readFile5(file, "utf8"))));
    } catch (error) {
      throw new Error(`Failed to parse feature file: ${file} \u2014 ${error.message}`);
    }
  }
  return features;
}

// src/mapping/scan.ts
import { readFile as readFile6 } from "node:fs/promises";
import { join as join5 } from "node:path";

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
      content = await readFile6(join5(root, rel), "utf8");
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
    return MappingSchema.parse(JSON.parse(await readFile6(cpPaths(root).mappingCache, "utf8")));
  } catch {
    return {};
  }
}

// src/version/checkUpdate.ts
import { readFileSync } from "node:fs";
import { readFile as readFile7, writeFile as writeFile2, mkdir as mkdir2 } from "node:fs/promises";
import { join as join6, dirname as dirname3 } from "node:path";
var MAX_PLUGIN_ROOT_DEPTH = 6;
function findPluginRoot(startDir) {
  let dir = startDir;
  for (let i = 0; i < MAX_PLUGIN_ROOT_DEPTH; i++) {
    try {
      readFileSync(join6(dir, ".claude-plugin", "plugin.json"));
      return dir;
    } catch {
      const parent = dirname3(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  return null;
}
async function readInstalledVersion(pluginRoot) {
  try {
    const text = await readFile7(join6(pluginRoot, ".claude-plugin", "plugin.json"), "utf8");
    const v = JSON.parse(text)?.version;
    return typeof v === "string" ? v : null;
  } catch {
    return null;
  }
}

// src/viewer/render.ts
async function readPluginVersion() {
  const pluginRoot = findPluginRoot(dirname4(fileURLToPath(import.meta.url)));
  return pluginRoot ? readInstalledVersion(pluginRoot) : null;
}
async function writeManifest(root, stampVersion) {
  const concepts = await listConcepts(root);
  const features = await listFeatures(root);
  const mapping = await readMappingCache(root);
  const locale = await readProjectLocale(root);
  const p = cpPaths(root);
  await mkdir3(p.conceptsViewer, { recursive: true });
  const manifest = {
    ...buildManifest(concepts, features, locale, mapping),
    generatorVersion: stampVersion === void 0 ? await readPluginVersion() : stampVersion
  };
  await writeFile3(
    join7(p.conceptsViewer, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf8"
  );
}
async function readExistingStamp(root) {
  try {
    const raw = await readFile8(join7(cpPaths(root).conceptsViewer, "manifest.json"), "utf8");
    const stamp = JSON.parse(raw).generatorVersion;
    return typeof stamp === "string" && stamp !== "" ? stamp : null;
  } catch {
    return null;
  }
}
async function refreshManifestData(root) {
  await writeManifest(root, await readExistingStamp(root));
}

// src/store/conceptAtRef.ts
import { relative as relative3, sep as sep2 } from "node:path";
function dataRel(root) {
  return relative3(root, cpPaths(root).conceptsData).split(sep2).join("/");
}
async function listBlobs(root, ref) {
  const out = await git(root, ["ls-tree", "-r", "-z", ref, "--", dataRel(root)]);
  return out.split("\0").filter(Boolean).map((line) => {
    const [meta, rel] = line.split("	");
    const [, type, oid] = meta.split(" ");
    return { type, oid, rel };
  }).filter((b) => b.type === "blob" && b.rel.endsWith(".json")).map(({ oid, rel }) => ({ oid, rel }));
}
function splitBatch(output, count) {
  const contents = [];
  let at = 0;
  for (let i = 0; i < count; i++) {
    const headerEnd = output.indexOf(10, at);
    if (headerEnd < 0) break;
    const header2 = output.subarray(at, headerEnd).toString("utf8");
    const size = Number(header2.split(" ")[2]);
    if (!Number.isFinite(size)) break;
    contents.push(output.subarray(headerEnd + 1, headerEnd + 1 + size).toString("utf8"));
    at = headerEnd + 1 + size + 1;
  }
  return contents;
}
async function readBlobs(root, blobs) {
  if (blobs.length === 0) return [];
  const raw = await git(root, ["cat-file", "--batch"], {
    input: blobs.map((b) => b.oid).join("\n") + "\n"
  });
  return splitBatch(Buffer.from(raw, "utf8"), blobs.length);
}
async function readConceptsAtRef(root, ref) {
  const result = /* @__PURE__ */ new Map();
  if (!await isGitRepo(root)) return result;
  let blobs;
  try {
    blobs = await listBlobs(root, ref);
  } catch {
    return result;
  }
  const contents = await readBlobs(root, blobs);
  contents.forEach((text, i) => {
    try {
      const concept = parseConcept(JSON.parse(text));
      result.set(concept.slug, { concept, rel: blobs[i].rel });
    } catch {
    }
  });
  return result;
}

// src/audit/tracked.ts
async function listTrackedFiles(root) {
  const stdout = await git(root, ["ls-files", "-z"]);
  return stdout.split("\0").map((l) => l.trim()).filter(Boolean);
}

// src/audit/gaps.ts
import { join as join8, extname } from "node:path";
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

// src/concept/attestScope.ts
var COMPARED_ALL = "all";

// src/concept/compareScope.ts
function names(version, slug3, targets) {
  const r = version.relations;
  return r.related.includes(slug3) || r.prev === slug3 || r.next === slug3 || mentions(version.actions.interaction, slug3) || !version.atomic && targets.some((t) => t.atomic) && ruleReferences(version, [slug3]).length > 0 || syncEntries(version).some((e) => e.parsed?.references.some((r2) => r2.slug === slug3));
}
function linkedFile(link) {
  return normalizeRel(
    link.trim().replace(/#.*$/, "").replace(/:\d.*$/, "")
  );
}
function codeFilesOf(versions, slug3, tags) {
  const fromLinks = versions.flatMap((v) => v.codeLinks.map(linkedFile));
  const fromTags = Object.prototype.hasOwnProperty.call(tags, slug3) ? tags[slug3] : [];
  return new Set([...fromLinks, ...fromTags.map(normalizeRel)].filter(Boolean));
}
function groupsOf(versions) {
  return new Set(versions.map((v) => v.group).filter((g) => g !== ""));
}
function addReason(reasons, slug3, reason) {
  const list = reasons.get(slug3) ?? [];
  if (!list.includes(reason)) reasons.set(slug3, [...list, reason]);
}
function computeCompareScopeFrom(slug3, versions, tags, opts = {}) {
  const mine = versions.get(slug3) ?? [];
  const myFiles = codeFilesOf(mine, slug3, tags);
  const myGroups = groupsOf(mine);
  const reasons = /* @__PURE__ */ new Map();
  for (const [other, theirs] of versions) {
    if (other === slug3) continue;
    if (mine.some((v) => names(v, other, theirs))) addReason(reasons, other, "names");
    if (theirs.some((v) => names(v, slug3, mine))) addReason(reasons, other, "named-by");
    const theirFiles = codeFilesOf(theirs, other, tags);
    if ([...theirFiles].some((f) => myFiles.has(f))) addReason(reasons, other, "shared-code");
    if ([...groupsOf(theirs)].some((g) => myGroups.has(g))) addReason(reasons, other, "same-group");
  }
  const related = [...reasons.keys()].sort();
  const all = [...versions.keys()].filter((s) => s !== slug3).sort();
  return {
    slug: slug3,
    related,
    reasons: Object.fromEntries(related.map((s) => [s, reasons.get(s) ?? []])),
    requiresAll: opts.forDedupe === true || related.length === 0,
    all
  };
}
async function collectVersions(root) {
  const [entries, head] = await Promise.all([
    listConceptEntries(root),
    readConceptsAtRef(root, "HEAD")
  ]);
  const versions = /* @__PURE__ */ new Map();
  for (const { concept } of entries) {
    const approved = await readApprovedSnapshot(root, concept.slug).catch(() => null);
    const committed = head.get(concept.slug)?.concept;
    versions.set(
      concept.slug,
      [concept, approved?.concept, committed].filter((c) => c !== void 0)
    );
  }
  return versions;
}
async function computeCompareScope(root, slug3, opts = {}) {
  const [versions, tags] = await Promise.all([collectVersions(root), currentCodeTags(root)]);
  if (!versions.has(slug3)) throw new Error(`Concept not found: ${slug3}`);
  return computeCompareScopeFrom(slug3, versions, tags, opts);
}
async function uncoveredScope(root, slug3, compared) {
  if (compared === void 0 || compared.includes(COMPARED_ALL)) return [];
  const scope = await computeCompareScope(root, slug3);
  const covered = new Set(compared);
  return (scope.requiresAll ? scope.all : scope.related).filter((s) => !covered.has(s));
}

// src/concept/settleLog.ts
function readSettleLogStrict(root) {
  return readJsonRecordStrict(cpPaths(root).settledFile, SettleLog, root, {
    ko: "\uC815\uCC29 \uAE30\uB85D \uD30C\uC77C",
    en: "settlement log"
  });
}
async function recordSettle(root, concept, from, by) {
  const entry2 = SettleEntry.parse({
    hash: contractHash(concept),
    by,
    from,
    at: (/* @__PURE__ */ new Date()).toISOString()
  });
  const next = { ...await readSettleLogStrict(root), [concept.slug]: entry2 };
  await writeFileAtomic(cpPaths(root).settledFile, JSON.stringify(next, null, 2) + "\n");
  return entry2;
}

// src/concept/approver.ts
async function assertApproverAllowed(root, by) {
  if (by !== "auto-approver") return;
  if (!await readAutoApprove(root)) {
    throw new Error(
      "auto-approval is off \u2014 only the user turns it on or off (init.json autoApprove: true or the key absent, committed; false or a non-boolean value turns it off, and an uncommitted change does not count). Ask the user to confirm instead, and record it without --by auto-approver."
    );
  }
}
async function conceptTouchedInWork(root, slug3) {
  if (!await isGitRepo(root)) return true;
  const entry2 = (await listConceptEntries(root)).find((e) => e.concept.slug === slug3);
  if (!entry2) return false;
  const rel = normalizeRel(entry2.rel);
  const status = await tryGit(root, ["status", "--porcelain", "-z", "--", rel]);
  return status !== null && status.trim() !== "";
}
async function assertTouchedForApprover(root, slug3, by) {
  if (by !== "auto-approver") return null;
  return await conceptTouchedInWork(root, slug3) ? null : `the auto-approver acts only on concepts written or changed in this work \u2014 ${slug3} has no uncommitted change; ask the user to confirm it instead`;
}

// src/concept/approve.ts
async function approveConcept(root, slug3) {
  const concept = await readConcept(root, slug3);
  if (!concept) throw new Error(`Concept not found: ${slug3}`);
  if (concept.status !== "red") {
    throw new Error(
      concept.status === "green" ? `Concept already approved (green): ${slug3}` : `Cannot approve a pending concept: ${slug3} \u2014 approve promotes red\u2192green; a pending concept settles to green via a passing consistency check and the user's confirmation.`
    );
  }
  return setConceptStatus(root, slug3, "green");
}

// src/concept/settle.ts
function attestRefusal(entry2, concept) {
  if (!entry2) {
    return {
      code: "no-attest",
      message: `no consistency attestation \u2014 run the consistency check, then attest-consistency ${concept.slug} --result pass --compared <compare-scope list|all>`
    };
  }
  if (entry2.result !== "pass") {
    return {
      code: "attest-conflict",
      message: "the latest consistency attestation is a conflict, not a pass"
    };
  }
  if (!sameContractHash(entry2.hash, contractHash(concept))) {
    return {
      code: "attest-stale",
      message: "the consistency attestation is for an older version of the concept \u2014 re-run the check and attest again"
    };
  }
  return null;
}
async function scopeRefusal(root, concept) {
  const log = await readAttestLog(root);
  if (!freshPassAttest(log, concept)) return null;
  const missing = await uncoveredScope(root, concept.slug, log[concept.slug].compared);
  if (missing.length === 0) return null;
  return {
    code: "attest-scope",
    message: `the consistency attestation does not cover the current comparison scope \u2014 not compared: ${missing.join(", ")}. Re-run the check against compare-scope ${concept.slug} and attest again`,
    missing
  };
}
async function settleRefusals(root, concept, by) {
  const reasons = [];
  if (concept.status !== "pending") {
    reasons.push({
      code: "not-pending",
      message: concept.status === "green" ? "already settled (green)" : "the concept is red \u2014 red\u2192green goes through approve, not settle"
    });
  }
  const attest = attestRefusal((await readAttestLog(root))[concept.slug], concept);
  if (attest) reasons.push(attest);
  const scope = await scopeRefusal(root, concept);
  if (scope) reasons.push(scope);
  const quality = checkConceptQuality(
    concept,
    await listConcepts(root),
    await readProjectLocale(root)
  );
  if (!quality.ok) {
    reasons.push({ code: "quality", message: quality.deficiencies.join("; ") });
  }
  const conflicts = await readPendingConflictsStrict(root);
  if (Object.prototype.hasOwnProperty.call(conflicts, concept.slug)) {
    reasons.push({
      code: "pending-conflict",
      message: `an unresolved conflict is recorded: ${conflicts[concept.slug]} \u2014 passing the check again does not clear it: after resolving the conflict, clear the reason with resolve-conflict ${concept.slug}`
    });
  }
  const untouched = await assertTouchedForApprover(root, concept.slug, by);
  if (untouched) reasons.push({ code: "not-touched", message: untouched });
  return reasons;
}
async function inspectSettle(root, slug3, by = "human") {
  const concept = await readConcept(root, slug3);
  return concept ? settleRefusals(root, concept, by) : null;
}
async function settleConcept(root, slug3, by = "human") {
  await assertApproverAllowed(root, by);
  const concept = await readConcept(root, slug3);
  if (!concept) throw new Error(`Concept not found: ${slug3}`);
  const reasons = await settleRefusals(root, concept, by);
  if (reasons.length > 0) return { ok: false, reasons };
  await readSettleLogStrict(root);
  const settled = await setConceptStatus(root, slug3, "green");
  const record = await recordSettle(root, settled, "pending", by);
  return { ok: true, concept: settled, record };
}
async function approveWithRecord(root, slug3, by = "human") {
  await assertApproverAllowed(root, by);
  const untouched = await assertTouchedForApprover(root, slug3, by);
  if (untouched) throw new Error(untouched);
  const current = await readConcept(root, slug3);
  const scope = current?.status === "red" ? await scopeRefusal(root, current) : null;
  if (scope) throw new Error(`Cannot approve ${slug3}: ${scope.message}`);
  await Promise.all([readSettleLogStrict(root), readPendingConflictsStrict(root)]);
  const concept = await approveConcept(root, slug3);
  const record = await recordSettle(root, concept, "red", by);
  return { concept, record };
}

// src/viewer/settleCheckApi.ts
var NOT_APPLICABLE_TO_RED = /* @__PURE__ */ new Set([
  "not-pending",
  "pending-conflict"
]);
async function inspectSettle2(root, slug3) {
  const concept = await readConcept(root, slug3);
  if (!concept) return null;
  if (concept.status === "green") return { status: concept.status, blockers: [] };
  const reasons = await inspectSettle(root, slug3, "human") ?? [];
  const blockers = concept.status === "red" ? reasons.filter((r) => !NOT_APPLICABLE_TO_RED.has(r.code)) : reasons;
  return { status: concept.status, blockers };
}
async function handleSettleCheckApi(projectRoot, method, rawSlug) {
  if (method !== "GET") return { status: 405, json: { error: "method not allowed" } };
  let slug3;
  try {
    slug3 = decodeURIComponent(rawSlug);
  } catch {
    return { status: 400, json: { error: "invalid slug" } };
  }
  if (!SLUG_RE.test(slug3)) return { status: 400, json: { error: "invalid slug" } };
  try {
    const found = await inspectSettle2(projectRoot, slug3);
    if (!found) return { status: 404, json: { error: `Concept not found: ${slug3}` } };
    return {
      status: 200,
      json: {
        slug: slug3,
        status: found.status,
        canSettle: found.status !== "green" && found.blockers.length === 0,
        blockers: found.blockers
      }
    };
  } catch (error) {
    return { status: 400, json: { error: error.message } };
  }
}

// src/viewer/statusApi.ts
function engineErrorStatus(error) {
  return /not found/i.test(error.message) ? 404 : 400;
}
async function handleStatusApi(projectRoot, method, rawSlug, body) {
  if (method !== "POST") return { status: 405, json: { error: "method not allowed" } };
  const slug3 = decodeURIComponent(rawSlug);
  if (!SLUG_RE.test(slug3)) return { status: 400, json: { error: "invalid slug" } };
  let parsed;
  try {
    parsed = JSON.parse(body || "{}");
  } catch {
    return { status: 400, json: { error: "invalid JSON body" } };
  }
  const status = ConceptStatus.safeParse(parsed?.status);
  if (!status.success) return { status: 400, json: { error: "status must be green|pending|red" } };
  try {
    const current = await readConcept(projectRoot, slug3);
    if (current?.status === "pending" && status.data === "green") {
      const settled = await settleConcept(projectRoot, slug3, "human");
      if (!settled.ok) {
        return {
          status: 400,
          json: {
            error: `Cannot settle ${slug3}: ${settled.reasons.map((r) => r.message).join("; ")}`,
            blockers: settled.reasons
          }
        };
      }
      await refreshManifestData(projectRoot);
      return { status: 200, json: { ok: true, concept: settled.concept } };
    }
    const concept = current?.status === "red" && status.data === "green" ? (await approveWithRecord(projectRoot, slug3, "human")).concept : await setConceptStatus(projectRoot, slug3, status.data);
    await refreshManifestData(projectRoot);
    return { status: 200, json: { ok: true, concept } };
  } catch (error) {
    const code = engineErrorStatus(error);
    const blockers = code === 400 && status.data === "green" ? await blockersAfterRefusal(projectRoot, slug3) : [];
    return {
      status: code,
      json: { error: error.message, ...blockers.length > 0 ? { blockers } : {} }
    };
  }
}
async function blockersAfterRefusal(projectRoot, slug3) {
  try {
    return (await inspectSettle2(projectRoot, slug3))?.blockers ?? [];
  } catch {
    return [];
  }
}

// src/viewer/approvedApi.ts
async function handleApprovedApi(projectRoot, method, rawSlug) {
  if (method !== "GET") return { status: 405, json: { error: "method not allowed" } };
  let slug3;
  try {
    slug3 = decodeURIComponent(rawSlug);
  } catch {
    return { status: 400, json: { error: "invalid slug" } };
  }
  if (!SLUG_RE.test(slug3)) return { status: 400, json: { error: "invalid slug" } };
  try {
    if (!await readConcept(projectRoot, slug3)) {
      return { status: 404, json: { error: "not found" } };
    }
    const snapshot = await readApprovedSnapshot(projectRoot, slug3);
    if (!snapshot) return { status: 200, json: { approved: null } };
    return {
      status: 200,
      json: { approved: { savedAt: snapshot.savedAt, concept: snapshot.concept } }
    };
  } catch {
    return { status: 500, json: { error: "approved snapshot is unreadable" } };
  }
}

// src/viewer/i18n.ts
var SERVER_MESSAGES = {
  ko: {
    started: (url) => `Conceptpowers \uBDF0\uC5B4: ${url}  (\uD3B8\uC9D1 \uAC00\uB2A5 \xB7 \uC885\uB8CC: Ctrl+C)`,
    startFailed: "\uBDF0\uC5B4 \uC11C\uBC84 \uC2DC\uC791 \uC2E4\uD328:"
  },
  en: {
    started: (url) => `Conceptpowers viewer: ${url}  (editable \xB7 stop: Ctrl+C)`,
    startFailed: "Failed to start viewer server:"
  }
};

// src/viewer/projectIdentity.ts
import { createHash as createHash2 } from "node:crypto";
import { readFileSync as readFileSync2, realpathSync } from "node:fs";
import { basename as basename2, join as join9, resolve as resolve3 } from "node:path";
var VIEWER_PORT_FIRST = 4173;
var VIEWER_PORT_LAST = 4192;
var VIEWER_PORTS = Object.freeze(
  Array.from({ length: VIEWER_PORT_LAST - VIEWER_PORT_FIRST + 1 }, (_, i) => VIEWER_PORT_FIRST + i)
);
var ID_LENGTH = 16;
function canonicalPath(root) {
  let real;
  try {
    real = realpathSync.native(root);
  } catch {
    real = resolve3(root);
  }
  return process.platform === "win32" ? real.toLowerCase() : real;
}
function packageName(root) {
  try {
    const parsed = JSON.parse(readFileSync2(join9(root, "package.json"), "utf8"));
    const name = parsed?.name;
    return typeof name === "string" && name.trim() !== "" ? name.trim() : null;
  } catch {
    return null;
  }
}
function readProjectIdentity(root) {
  const canonical = canonicalPath(root);
  const id = createHash2("sha256").update(canonical).digest("hex").slice(0, ID_LENGTH);
  const name = packageName(canonical) ?? (basename2(canonical) || canonical);
  return { id, name };
}

// src/viewer/serve.ts
var MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".map": "application/json; charset=utf-8"
};
var PRIVATE_DIRS = /* @__PURE__ */ new Set(["reference"]);
var MAX_BODY = 256 * 1024;
var DRAIN_LIMIT = 4 * MAX_BODY;
var DRAIN_TIMEOUT_MS = 2e3;
function contentType(pathname) {
  return MIME[extname2(pathname).toLowerCase()] ?? "application/octet-stream";
}
function safeResolve(root, urlPath) {
  const base = resolve4(root);
  let p;
  try {
    p = decodeURIComponent((urlPath || "/").split("?")[0].split("#")[0]);
  } catch {
    return null;
  }
  if (p.includes("\0")) return null;
  if (p === "/" || p === "") p = "/index.html";
  if (p.split("/").some((seg) => seg.startsWith("."))) return null;
  const resolved = normalize(resolve4(base, "." + p));
  return isServable(base, resolved) ? resolved : null;
}
function isServable(base, target) {
  if (target !== base && !target.startsWith(base + sep3)) return false;
  const segs = target.slice(base.length + 1).split(sep3).filter(Boolean);
  if (segs.some((seg) => seg.startsWith("."))) return false;
  return !segs.some((seg) => PRIVATE_DIRS.has(seg.replace(/[. ]+$/, "").toLowerCase()));
}
function isLoopbackAddress(address) {
  if (!address) return false;
  const a = address.toLowerCase().replace(/^::ffff:/, "");
  return a === "::1" || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(a);
}
function browserCommand(platform, url) {
  if (platform === "win32") return { cmd: "cmd", args: ["/c", "start", '""', url] };
  if (platform === "darwin") return { cmd: "open", args: [url] };
  return { cmd: "xdg-open", args: [url] };
}
function openBrowser(url, platform = process.platform) {
  try {
    const { cmd, args } = browserCommand(platform, url);
    const child = spawn(cmd, args, { stdio: "ignore", detached: true });
    child.on("error", () => {
    });
    child.unref();
  } catch {
  }
}
function isLocalRequest(headers) {
  const raw = String(headers.host ?? "").toLowerCase();
  const host = raw.startsWith("[") ? raw.slice(0, raw.indexOf("]") + 1) : raw.split(":")[0];
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}
function header(headers, name) {
  const value2 = headers[name];
  return Array.isArray(value2) ? value2[0] ?? "" : String(value2 ?? "");
}
function isSameOriginWrite(headers) {
  if (!isLocalRequest(headers)) return false;
  if (header(headers, "content-type").split(";")[0].trim().toLowerCase() !== "application/json") {
    return false;
  }
  const siteValue = headers["sec-fetch-site"];
  if (Array.isArray(siteValue) && siteValue.length > 1) return false;
  const site = header(headers, "sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const rawOrigin = header(headers, "origin");
  if (!rawOrigin) return site === "same-origin";
  let origin;
  try {
    origin = new URL(rawOrigin);
  } catch {
    return false;
  }
  if (origin.protocol !== "http:") return false;
  return origin.host.toLowerCase() === header(headers, "host").toLowerCase();
}
async function handleApi(projectRoot, req) {
  const path = (req.url || "").split("?")[0];
  if (!isLocalRequest(req.headers)) {
    return { status: 403, json: { error: "forbidden: non-local request" } };
  }
  if (req.method === "GET" && path === "/api/health") {
    const { id, name } = readProjectIdentity(projectRoot);
    return {
      status: 200,
      json: {
        editable: true,
        transitions: ALLOWED_STATUS_TRANSITIONS,
        project: { id, name }
      }
    };
  }
  if (req.method !== "GET" && !isSameOriginWrite(req.headers)) {
    return { status: 403, json: { error: "forbidden: write must come from this viewer as JSON" } };
  }
  if (req.method === "POST" && path === "/api/shutdown") {
    let requested;
    try {
      requested = JSON.parse(req.body || "{}")?.projectId;
    } catch {
      return { status: 400, json: { error: "invalid JSON body" } };
    }
    if (requested !== readProjectIdentity(projectRoot).id) {
      return { status: 403, json: { error: "forbidden: project mismatch" } };
    }
    return { status: 200, json: { ok: true }, shutdown: true };
  }
  const statusMatch = path.match(/^\/api\/concept\/([^/]+)\/status$/);
  if (statusMatch) return handleStatusApi(projectRoot, req.method, statusMatch[1], req.body);
  const settleMatch = path.match(/^\/api\/concept\/([^/]+)\/settle-check$/);
  if (settleMatch) return handleSettleCheckApi(projectRoot, req.method, settleMatch[1]);
  const approvedMatch = path.match(/^\/api\/concept\/([^/]+)\/approved$/);
  if (approvedMatch) return handleApprovedApi(projectRoot, req.method, approvedMatch[1]);
  const editMatch = path.match(/^\/api\/concept\/([^/]+)$/);
  if (editMatch) {
    if (req.method !== "PUT") return { status: 405, json: { error: "method not allowed" } };
    const slug3 = decodeURIComponent(editMatch[1]);
    if (!SLUG_RE.test(slug3)) return { status: 400, json: { error: "invalid slug" } };
    let parsed;
    try {
      parsed = JSON.parse(req.body || "{}");
    } catch {
      return { status: 400, json: { error: "invalid JSON body" } };
    }
    const patch = parsed.patch;
    if (!patch || typeof patch !== "object")
      return { status: 400, json: { error: "patch object required" } };
    try {
      const { concept, downgradedToPending } = await editConceptContent(projectRoot, slug3, patch);
      await refreshManifestData(projectRoot);
      return { status: 200, json: { ok: true, concept, downgradedToPending } };
    } catch (error) {
      const message = error instanceof ZodError ? error.issues.map((issue) => issue.message).join("\n") : error.message;
      return { status: engineErrorStatus(error), json: { error: message } };
    }
  }
  return { status: 404, json: { error: "not found" } };
}
function readBody(req) {
  return new Promise((resolvePromise, reject) => {
    let size = 0;
    let aborted = false;
    const chunks = [];
    req.on("data", (c) => {
      if (aborted) return;
      size += c.length;
      if (size > MAX_BODY) {
        aborted = true;
        req.pause();
        reject(new BodyTooLargeError());
      } else chunks.push(c);
    });
    req.on("end", () => resolvePromise(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}
var STATIC_SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
};
var BodyTooLargeError = class extends Error {
  constructor() {
    super("body too large");
  }
};
function sendJsonAndClose(req, res, status, json) {
  res.on("finish", () => {
    let drained = 0;
    const timer = setTimeout(() => req.socket.destroy(), DRAIN_TIMEOUT_MS);
    timer.unref();
    req.on("data", (c) => {
      drained += c.length;
      if (drained > DRAIN_LIMIT) {
        clearTimeout(timer);
        req.socket.destroy();
      }
    });
    req.on("end", () => {
      clearTimeout(timer);
      req.socket.end();
    });
    req.resume();
  });
  sendJson(res, status, json);
}
function sendJson(res, status, json) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(json));
}
async function handle(root, projectRoot, req, res, onShutdown) {
  const url = req.url || "/";
  if (!isLocalRequest(req.headers) || !isLoopbackAddress(req.socket?.remoteAddress)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  if (url.split("?")[0].startsWith("/api/")) {
    if (!projectRoot) {
      sendJson(res, 404, { error: "editing not available" });
      return;
    }
    if (req.method !== "GET" && !isSameOriginWrite(req.headers)) {
      sendJsonAndClose(req, res, 403, {
        error: "forbidden: write must come from this viewer as JSON"
      });
      return;
    }
    try {
      const body = req.method === "GET" ? "" : await readBody(req);
      const result = await handleApi(projectRoot, {
        method: req.method || "GET",
        url,
        headers: req.headers,
        body
      });
      if (result.shutdown) res.once("finish", onShutdown);
      sendJson(res, result.status, result.json);
    } catch (error) {
      if (error instanceof BodyTooLargeError)
        sendJsonAndClose(req, res, 400, { error: error.message });
      else sendJson(res, 400, { error: error.message });
    }
    return;
  }
  if (req.method !== "GET") {
    res.writeHead(405);
    res.end("Method Not Allowed");
    return;
  }
  const target = safeResolve(root, url);
  if (!target) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  let real;
  try {
    real = await realpath(target);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  if (!isServable(await realpath(root), real)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  try {
    const file = await readFile9(real);
    res.writeHead(200, { "Content-Type": contentType(real), ...STATIC_SECURITY_HEADERS });
    res.end(file);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}
function isSkippablePortError(code) {
  return code === "EADDRINUSE" || code === "EACCES";
}
function shouldOpenBrowser(args) {
  return !args.includes("--no-open");
}
function startServer({
  root,
  projectRoot,
  entry: entry2 = "",
  ports = [...VIEWER_PORTS],
  open = false,
  onShutdown
}) {
  return new Promise((resolvePromise, reject) => {
    const server = createServer((req, res) => {
      const closeServer = () => {
        server.close(() => onShutdown?.());
        server.closeAllConnections();
      };
      handle(root, projectRoot, req, res, closeServer).catch(() => {
        try {
          res.writeHead(500);
          res.end("Internal Server Error");
        } catch {
        }
      });
    });
    let i = 0;
    const tryListen = () => server.listen(ports[i], "127.0.0.1");
    server.on("error", (err) => {
      if (isSkippablePortError(err.code) && i < ports.length - 1) {
        i += 1;
        tryListen();
      } else reject(err);
    });
    server.on("listening", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      const url = `http://localhost:${port}/${entry2.replace(/^\//, "")}`;
      if (open) openBrowser(url);
      resolvePromise({ server, port, url });
    });
    tryListen();
  });
}
function runAsMain() {
  const argv = process.argv[1];
  if (!argv) return false;
  try {
    return realpathSync2(fileURLToPath2(import.meta.url)) === realpathSync2(argv);
  } catch {
    return import.meta.url === pathToFileURL(argv).href;
  }
}
var isMain = runAsMain();
if (isMain) {
  const root = fileURLToPath2(new URL("../../", import.meta.url));
  const projectRoot = fileURLToPath2(new URL("../../../../", import.meta.url));
  const messages = readProjectLocale(projectRoot).then((locale) => SERVER_MESSAGES[locale]);
  startServer({
    root,
    projectRoot,
    entry: "concepts/viewer/index.html",
    open: shouldOpenBrowser(process.argv.slice(2)),
    onShutdown: () => process.exit(0)
  }).then(async ({ url }) => {
    console.log((await messages).started(url));
  }).catch(async (err) => {
    console.error((await messages).startFailed, err.message);
    process.exit(1);
  });
}
export {
  browserCommand,
  contentType,
  handleApi,
  isLocalRequest,
  isLoopbackAddress,
  isSameOriginWrite,
  isSkippablePortError,
  safeResolve,
  shouldOpenBrowser,
  startServer
};
