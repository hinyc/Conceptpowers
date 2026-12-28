#!/usr/bin/env node
import { createRequire as __cpCreateRequire } from 'node:module';
const require = __cpCreateRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target2, all) => {
  for (var name in all)
    __defProp(target2, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target2) => (target2 = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target2, "default", { value: mod, enumerable: true }) : target2,
  mod
));

// node_modules/.pnpm/commander@12.1.0/node_modules/commander/lib/error.js
var require_error = __commonJS({
  "node_modules/.pnpm/commander@12.1.0/node_modules/commander/lib/error.js"(exports) {
    var CommanderError2 = class extends Error {
      /**
       * Constructs the CommanderError class
       * @param {number} exitCode suggested exit code which could be used with process.exit
       * @param {string} code an id string representing the error
       * @param {string} message human-readable description of the error
       */
      constructor(exitCode, code, message) {
        super(message);
        Error.captureStackTrace(this, this.constructor);
        this.name = this.constructor.name;
        this.code = code;
        this.exitCode = exitCode;
        this.nestedError = void 0;
      }
    };
    var InvalidArgumentError2 = class extends CommanderError2 {
      /**
       * Constructs the InvalidArgumentError class
       * @param {string} [message] explanation of why argument is invalid
       */
      constructor(message) {
        super(1, "commander.invalidArgument", message);
        Error.captureStackTrace(this, this.constructor);
        this.name = this.constructor.name;
      }
    };
    exports.CommanderError = CommanderError2;
    exports.InvalidArgumentError = InvalidArgumentError2;
  }
});

// node_modules/.pnpm/commander@12.1.0/node_modules/commander/lib/argument.js
var require_argument = __commonJS({
  "node_modules/.pnpm/commander@12.1.0/node_modules/commander/lib/argument.js"(exports) {
    var { InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var Argument2 = class {
      /**
       * Initialize a new command argument with the given name and description.
       * The default is that the argument is required, and you can explicitly
       * indicate this with <> around the name. Put [] around the name for an optional argument.
       *
       * @param {string} name
       * @param {string} [description]
       */
      constructor(name, description) {
        this.description = description || "";
        this.variadic = false;
        this.parseArg = void 0;
        this.defaultValue = void 0;
        this.defaultValueDescription = void 0;
        this.argChoices = void 0;
        switch (name[0]) {
          case "<":
            this.required = true;
            this._name = name.slice(1, -1);
            break;
          case "[":
            this.required = false;
            this._name = name.slice(1, -1);
            break;
          default:
            this.required = true;
            this._name = name;
            break;
        }
        if (this._name.length > 3 && this._name.slice(-3) === "...") {
          this.variadic = true;
          this._name = this._name.slice(0, -3);
        }
      }
      /**
       * Return argument name.
       *
       * @return {string}
       */
      name() {
        return this._name;
      }
      /**
       * @package
       */
      _concatValue(value2, previous) {
        if (previous === this.defaultValue || !Array.isArray(previous)) {
          return [value2];
        }
        return previous.concat(value2);
      }
      /**
       * Set the default value, and optionally supply the description to be displayed in the help.
       *
       * @param {*} value
       * @param {string} [description]
       * @return {Argument}
       */
      default(value2, description) {
        this.defaultValue = value2;
        this.defaultValueDescription = description;
        return this;
      }
      /**
       * Set the custom handler for processing CLI command arguments into argument values.
       *
       * @param {Function} [fn]
       * @return {Argument}
       */
      argParser(fn) {
        this.parseArg = fn;
        return this;
      }
      /**
       * Only allow argument value to be one of choices.
       *
       * @param {string[]} values
       * @return {Argument}
       */
      choices(values) {
        this.argChoices = values.slice();
        this.parseArg = (arg, previous) => {
          if (!this.argChoices.includes(arg)) {
            throw new InvalidArgumentError2(
              `Allowed choices are ${this.argChoices.join(", ")}.`
            );
          }
          if (this.variadic) {
            return this._concatValue(arg, previous);
          }
          return arg;
        };
        return this;
      }
      /**
       * Make argument required.
       *
       * @returns {Argument}
       */
      argRequired() {
        this.required = true;
        return this;
      }
      /**
       * Make argument optional.
       *
       * @returns {Argument}
       */
      argOptional() {
        this.required = false;
        return this;
      }
    };
    function humanReadableArgName(arg) {
      const nameOutput = arg.name() + (arg.variadic === true ? "..." : "");
      return arg.required ? "<" + nameOutput + ">" : "[" + nameOutput + "]";
    }
    exports.Argument = Argument2;
    exports.humanReadableArgName = humanReadableArgName;
  }
});

// node_modules/.pnpm/commander@12.1.0/node_modules/commander/lib/help.js
var require_help = __commonJS({
  "node_modules/.pnpm/commander@12.1.0/node_modules/commander/lib/help.js"(exports) {
    var { humanReadableArgName } = require_argument();
    var Help2 = class {
      constructor() {
        this.helpWidth = void 0;
        this.sortSubcommands = false;
        this.sortOptions = false;
        this.showGlobalOptions = false;
      }
      /**
       * Get an array of the visible subcommands. Includes a placeholder for the implicit help command, if there is one.
       *
       * @param {Command} cmd
       * @returns {Command[]}
       */
      visibleCommands(cmd) {
        const visibleCommands = cmd.commands.filter((cmd2) => !cmd2._hidden);
        const helpCommand = cmd._getHelpCommand();
        if (helpCommand && !helpCommand._hidden) {
          visibleCommands.push(helpCommand);
        }
        if (this.sortSubcommands) {
          visibleCommands.sort((a, b) => {
            return a.name().localeCompare(b.name());
          });
        }
        return visibleCommands;
      }
      /**
       * Compare options for sort.
       *
       * @param {Option} a
       * @param {Option} b
       * @returns {number}
       */
      compareOptions(a, b) {
        const getSortKey = (option) => {
          return option.short ? option.short.replace(/^-/, "") : option.long.replace(/^--/, "");
        };
        return getSortKey(a).localeCompare(getSortKey(b));
      }
      /**
       * Get an array of the visible options. Includes a placeholder for the implicit help option, if there is one.
       *
       * @param {Command} cmd
       * @returns {Option[]}
       */
      visibleOptions(cmd) {
        const visibleOptions = cmd.options.filter((option) => !option.hidden);
        const helpOption = cmd._getHelpOption();
        if (helpOption && !helpOption.hidden) {
          const removeShort = helpOption.short && cmd._findOption(helpOption.short);
          const removeLong = helpOption.long && cmd._findOption(helpOption.long);
          if (!removeShort && !removeLong) {
            visibleOptions.push(helpOption);
          } else if (helpOption.long && !removeLong) {
            visibleOptions.push(
              cmd.createOption(helpOption.long, helpOption.description)
            );
          } else if (helpOption.short && !removeShort) {
            visibleOptions.push(
              cmd.createOption(helpOption.short, helpOption.description)
            );
          }
        }
        if (this.sortOptions) {
          visibleOptions.sort(this.compareOptions);
        }
        return visibleOptions;
      }
      /**
       * Get an array of the visible global options. (Not including help.)
       *
       * @param {Command} cmd
       * @returns {Option[]}
       */
      visibleGlobalOptions(cmd) {
        if (!this.showGlobalOptions) return [];
        const globalOptions = [];
        for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
          const visibleOptions = ancestorCmd.options.filter(
            (option) => !option.hidden
          );
          globalOptions.push(...visibleOptions);
        }
        if (this.sortOptions) {
          globalOptions.sort(this.compareOptions);
        }
        return globalOptions;
      }
      /**
       * Get an array of the arguments if any have a description.
       *
       * @param {Command} cmd
       * @returns {Argument[]}
       */
      visibleArguments(cmd) {
        if (cmd._argsDescription) {
          cmd.registeredArguments.forEach((argument) => {
            argument.description = argument.description || cmd._argsDescription[argument.name()] || "";
          });
        }
        if (cmd.registeredArguments.find((argument) => argument.description)) {
          return cmd.registeredArguments;
        }
        return [];
      }
      /**
       * Get the command term to show in the list of subcommands.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      subcommandTerm(cmd) {
        const args = cmd.registeredArguments.map((arg) => humanReadableArgName(arg)).join(" ");
        return cmd._name + (cmd._aliases[0] ? "|" + cmd._aliases[0] : "") + (cmd.options.length ? " [options]" : "") + // simplistic check for non-help option
        (args ? " " + args : "");
      }
      /**
       * Get the option term to show in the list of options.
       *
       * @param {Option} option
       * @returns {string}
       */
      optionTerm(option) {
        return option.flags;
      }
      /**
       * Get the argument term to show in the list of arguments.
       *
       * @param {Argument} argument
       * @returns {string}
       */
      argumentTerm(argument) {
        return argument.name();
      }
      /**
       * Get the longest command term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestSubcommandTermLength(cmd, helper) {
        return helper.visibleCommands(cmd).reduce((max, command) => {
          return Math.max(max, helper.subcommandTerm(command).length);
        }, 0);
      }
      /**
       * Get the longest option term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestOptionTermLength(cmd, helper) {
        return helper.visibleOptions(cmd).reduce((max, option) => {
          return Math.max(max, helper.optionTerm(option).length);
        }, 0);
      }
      /**
       * Get the longest global option term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestGlobalOptionTermLength(cmd, helper) {
        return helper.visibleGlobalOptions(cmd).reduce((max, option) => {
          return Math.max(max, helper.optionTerm(option).length);
        }, 0);
      }
      /**
       * Get the longest argument term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestArgumentTermLength(cmd, helper) {
        return helper.visibleArguments(cmd).reduce((max, argument) => {
          return Math.max(max, helper.argumentTerm(argument).length);
        }, 0);
      }
      /**
       * Get the command usage to be displayed at the top of the built-in help.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      commandUsage(cmd) {
        let cmdName = cmd._name;
        if (cmd._aliases[0]) {
          cmdName = cmdName + "|" + cmd._aliases[0];
        }
        let ancestorCmdNames = "";
        for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
          ancestorCmdNames = ancestorCmd.name() + " " + ancestorCmdNames;
        }
        return ancestorCmdNames + cmdName + " " + cmd.usage();
      }
      /**
       * Get the description for the command.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      commandDescription(cmd) {
        return cmd.description();
      }
      /**
       * Get the subcommand summary to show in the list of subcommands.
       * (Fallback to description for backwards compatibility.)
       *
       * @param {Command} cmd
       * @returns {string}
       */
      subcommandDescription(cmd) {
        return cmd.summary() || cmd.description();
      }
      /**
       * Get the option description to show in the list of options.
       *
       * @param {Option} option
       * @return {string}
       */
      optionDescription(option) {
        const extraInfo = [];
        if (option.argChoices) {
          extraInfo.push(
            // use stringify to match the display of the default value
            `choices: ${option.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`
          );
        }
        if (option.defaultValue !== void 0) {
          const showDefault = option.required || option.optional || option.isBoolean() && typeof option.defaultValue === "boolean";
          if (showDefault) {
            extraInfo.push(
              `default: ${option.defaultValueDescription || JSON.stringify(option.defaultValue)}`
            );
          }
        }
        if (option.presetArg !== void 0 && option.optional) {
          extraInfo.push(`preset: ${JSON.stringify(option.presetArg)}`);
        }
        if (option.envVar !== void 0) {
          extraInfo.push(`env: ${option.envVar}`);
        }
        if (extraInfo.length > 0) {
          return `${option.description} (${extraInfo.join(", ")})`;
        }
        return option.description;
      }
      /**
       * Get the argument description to show in the list of arguments.
       *
       * @param {Argument} argument
       * @return {string}
       */
      argumentDescription(argument) {
        const extraInfo = [];
        if (argument.argChoices) {
          extraInfo.push(
            // use stringify to match the display of the default value
            `choices: ${argument.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`
          );
        }
        if (argument.defaultValue !== void 0) {
          extraInfo.push(
            `default: ${argument.defaultValueDescription || JSON.stringify(argument.defaultValue)}`
          );
        }
        if (extraInfo.length > 0) {
          const extraDescripton = `(${extraInfo.join(", ")})`;
          if (argument.description) {
            return `${argument.description} ${extraDescripton}`;
          }
          return extraDescripton;
        }
        return argument.description;
      }
      /**
       * Generate the built-in help text.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {string}
       */
      formatHelp(cmd, helper) {
        const termWidth = helper.padWidth(cmd, helper);
        const helpWidth = helper.helpWidth || 80;
        const itemIndentWidth = 2;
        const itemSeparatorWidth = 2;
        function formatItem(term, description) {
          if (description) {
            const fullText = `${term.padEnd(termWidth + itemSeparatorWidth)}${description}`;
            return helper.wrap(
              fullText,
              helpWidth - itemIndentWidth,
              termWidth + itemSeparatorWidth
            );
          }
          return term;
        }
        function formatList(textArray) {
          return textArray.join("\n").replace(/^/gm, " ".repeat(itemIndentWidth));
        }
        let output = [`Usage: ${helper.commandUsage(cmd)}`, ""];
        const commandDescription = helper.commandDescription(cmd);
        if (commandDescription.length > 0) {
          output = output.concat([
            helper.wrap(commandDescription, helpWidth, 0),
            ""
          ]);
        }
        const argumentList = helper.visibleArguments(cmd).map((argument) => {
          return formatItem(
            helper.argumentTerm(argument),
            helper.argumentDescription(argument)
          );
        });
        if (argumentList.length > 0) {
          output = output.concat(["Arguments:", formatList(argumentList), ""]);
        }
        const optionList = helper.visibleOptions(cmd).map((option) => {
          return formatItem(
            helper.optionTerm(option),
            helper.optionDescription(option)
          );
        });
        if (optionList.length > 0) {
          output = output.concat(["Options:", formatList(optionList), ""]);
        }
        if (this.showGlobalOptions) {
          const globalOptionList = helper.visibleGlobalOptions(cmd).map((option) => {
            return formatItem(
              helper.optionTerm(option),
              helper.optionDescription(option)
            );
          });
          if (globalOptionList.length > 0) {
            output = output.concat([
              "Global Options:",
              formatList(globalOptionList),
              ""
            ]);
          }
        }
        const commandList = helper.visibleCommands(cmd).map((cmd2) => {
          return formatItem(
            helper.subcommandTerm(cmd2),
            helper.subcommandDescription(cmd2)
          );
        });
        if (commandList.length > 0) {
          output = output.concat(["Commands:", formatList(commandList), ""]);
        }
        return output.join("\n");
      }
      /**
       * Calculate the pad width from the maximum term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      padWidth(cmd, helper) {
        return Math.max(
          helper.longestOptionTermLength(cmd, helper),
          helper.longestGlobalOptionTermLength(cmd, helper),
          helper.longestSubcommandTermLength(cmd, helper),
          helper.longestArgumentTermLength(cmd, helper)
        );
      }
      /**
       * Wrap the given string to width characters per line, with lines after the first indented.
       * Do not wrap if insufficient room for wrapping (minColumnWidth), or string is manually formatted.
       *
       * @param {string} str
       * @param {number} width
       * @param {number} indent
       * @param {number} [minColumnWidth=40]
       * @return {string}
       *
       */
      wrap(str, width, indent, minColumnWidth = 40) {
        const indents = " \\f\\t\\v\xA0\u1680\u2000-\u200A\u202F\u205F\u3000\uFEFF";
        const manualIndent = new RegExp(`[\\n][${indents}]+`);
        if (str.match(manualIndent)) return str;
        const columnWidth = width - indent;
        if (columnWidth < minColumnWidth) return str;
        const leadingStr = str.slice(0, indent);
        const columnText = str.slice(indent).replace("\r\n", "\n");
        const indentString = " ".repeat(indent);
        const zeroWidthSpace = "\u200B";
        const breaks = `\\s${zeroWidthSpace}`;
        const regex = new RegExp(
          `
|.{1,${columnWidth - 1}}([${breaks}]|$)|[^${breaks}]+?([${breaks}]|$)`,
          "g"
        );
        const lines = columnText.match(regex) || [];
        return leadingStr + lines.map((line, i) => {
          if (line === "\n") return "";
          return (i > 0 ? indentString : "") + line.trimEnd();
        }).join("\n");
      }
    };
    exports.Help = Help2;
  }
});

// node_modules/.pnpm/commander@12.1.0/node_modules/commander/lib/option.js
var require_option = __commonJS({
  "node_modules/.pnpm/commander@12.1.0/node_modules/commander/lib/option.js"(exports) {
    var { InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var Option2 = class {
      /**
       * Initialize a new `Option` with the given `flags` and `description`.
       *
       * @param {string} flags
       * @param {string} [description]
       */
      constructor(flags, description) {
        this.flags = flags;
        this.description = description || "";
        this.required = flags.includes("<");
        this.optional = flags.includes("[");
        this.variadic = /\w\.\.\.[>\]]$/.test(flags);
        this.mandatory = false;
        const optionFlags = splitOptionFlags(flags);
        this.short = optionFlags.shortFlag;
        this.long = optionFlags.longFlag;
        this.negate = false;
        if (this.long) {
          this.negate = this.long.startsWith("--no-");
        }
        this.defaultValue = void 0;
        this.defaultValueDescription = void 0;
        this.presetArg = void 0;
        this.envVar = void 0;
        this.parseArg = void 0;
        this.hidden = false;
        this.argChoices = void 0;
        this.conflictsWith = [];
        this.implied = void 0;
      }
      /**
       * Set the default value, and optionally supply the description to be displayed in the help.
       *
       * @param {*} value
       * @param {string} [description]
       * @return {Option}
       */
      default(value2, description) {
        this.defaultValue = value2;
        this.defaultValueDescription = description;
        return this;
      }
      /**
       * Preset to use when option used without option-argument, especially optional but also boolean and negated.
       * The custom processing (parseArg) is called.
       *
       * @example
       * new Option('--color').default('GREYSCALE').preset('RGB');
       * new Option('--donate [amount]').preset('20').argParser(parseFloat);
       *
       * @param {*} arg
       * @return {Option}
       */
      preset(arg) {
        this.presetArg = arg;
        return this;
      }
      /**
       * Add option name(s) that conflict with this option.
       * An error will be displayed if conflicting options are found during parsing.
       *
       * @example
       * new Option('--rgb').conflicts('cmyk');
       * new Option('--js').conflicts(['ts', 'jsx']);
       *
       * @param {(string | string[])} names
       * @return {Option}
       */
      conflicts(names2) {
        this.conflictsWith = this.conflictsWith.concat(names2);
        return this;
      }
      /**
       * Specify implied option values for when this option is set and the implied options are not.
       *
       * The custom processing (parseArg) is not called on the implied values.
       *
       * @example
       * program
       *   .addOption(new Option('--log', 'write logging information to file'))
       *   .addOption(new Option('--trace', 'log extra details').implies({ log: 'trace.txt' }));
       *
       * @param {object} impliedOptionValues
       * @return {Option}
       */
      implies(impliedOptionValues) {
        let newImplied = impliedOptionValues;
        if (typeof impliedOptionValues === "string") {
          newImplied = { [impliedOptionValues]: true };
        }
        this.implied = Object.assign(this.implied || {}, newImplied);
        return this;
      }
      /**
       * Set environment variable to check for option value.
       *
       * An environment variable is only used if when processed the current option value is
       * undefined, or the source of the current value is 'default' or 'config' or 'env'.
       *
       * @param {string} name
       * @return {Option}
       */
      env(name) {
        this.envVar = name;
        return this;
      }
      /**
       * Set the custom handler for processing CLI option arguments into option values.
       *
       * @param {Function} [fn]
       * @return {Option}
       */
      argParser(fn) {
        this.parseArg = fn;
        return this;
      }
      /**
       * Whether the option is mandatory and must have a value after parsing.
       *
       * @param {boolean} [mandatory=true]
       * @return {Option}
       */
      makeOptionMandatory(mandatory = true) {
        this.mandatory = !!mandatory;
        return this;
      }
      /**
       * Hide option in help.
       *
       * @param {boolean} [hide=true]
       * @return {Option}
       */
      hideHelp(hide = true) {
        this.hidden = !!hide;
        return this;
      }
      /**
       * @package
       */
      _concatValue(value2, previous) {
        if (previous === this.defaultValue || !Array.isArray(previous)) {
          return [value2];
        }
        return previous.concat(value2);
      }
      /**
       * Only allow option value to be one of choices.
       *
       * @param {string[]} values
       * @return {Option}
       */
      choices(values) {
        this.argChoices = values.slice();
        this.parseArg = (arg, previous) => {
          if (!this.argChoices.includes(arg)) {
            throw new InvalidArgumentError2(
              `Allowed choices are ${this.argChoices.join(", ")}.`
            );
          }
          if (this.variadic) {
            return this._concatValue(arg, previous);
          }
          return arg;
        };
        return this;
      }
      /**
       * Return option name.
       *
       * @return {string}
       */
      name() {
        if (this.long) {
          return this.long.replace(/^--/, "");
        }
        return this.short.replace(/^-/, "");
      }
      /**
       * Return option name, in a camelcase format that can be used
       * as a object attribute key.
       *
       * @return {string}
       */
      attributeName() {
        return camelcase(this.name().replace(/^no-/, ""));
      }
      /**
       * Check if `arg` matches the short or long flag.
       *
       * @param {string} arg
       * @return {boolean}
       * @package
       */
      is(arg) {
        return this.short === arg || this.long === arg;
      }
      /**
       * Return whether a boolean option.
       *
       * Options are one of boolean, negated, required argument, or optional argument.
       *
       * @return {boolean}
       * @package
       */
      isBoolean() {
        return !this.required && !this.optional && !this.negate;
      }
    };
    var DualOptions = class {
      /**
       * @param {Option[]} options
       */
      constructor(options) {
        this.positiveOptions = /* @__PURE__ */ new Map();
        this.negativeOptions = /* @__PURE__ */ new Map();
        this.dualOptions = /* @__PURE__ */ new Set();
        options.forEach((option) => {
          if (option.negate) {
            this.negativeOptions.set(option.attributeName(), option);
          } else {
            this.positiveOptions.set(option.attributeName(), option);
          }
        });
        this.negativeOptions.forEach((value2, key) => {
          if (this.positiveOptions.has(key)) {
            this.dualOptions.add(key);
          }
        });
      }
      /**
       * Did the value come from the option, and not from possible matching dual option?
       *
       * @param {*} value
       * @param {Option} option
       * @returns {boolean}
       */
      valueFromOption(value2, option) {
        const optionKey = option.attributeName();
        if (!this.dualOptions.has(optionKey)) return true;
        const preset = this.negativeOptions.get(optionKey).presetArg;
        const negativeValue = preset !== void 0 ? preset : false;
        return option.negate === (negativeValue === value2);
      }
    };
    function camelcase(str) {
      return str.split("-").reduce((str2, word) => {
        return str2 + word[0].toUpperCase() + word.slice(1);
      });
    }
    function splitOptionFlags(flags) {
      let shortFlag;
      let longFlag;
      const flagParts = flags.split(/[ |,]+/);
      if (flagParts.length > 1 && !/^[[<]/.test(flagParts[1]))
        shortFlag = flagParts.shift();
      longFlag = flagParts.shift();
      if (!shortFlag && /^-[^-]$/.test(longFlag)) {
        shortFlag = longFlag;
        longFlag = void 0;
      }
      return { shortFlag, longFlag };
    }
    exports.Option = Option2;
    exports.DualOptions = DualOptions;
  }
});

// node_modules/.pnpm/commander@12.1.0/node_modules/commander/lib/suggestSimilar.js
var require_suggestSimilar = __commonJS({
  "node_modules/.pnpm/commander@12.1.0/node_modules/commander/lib/suggestSimilar.js"(exports) {
    var maxDistance = 3;
    function editDistance(a, b) {
      if (Math.abs(a.length - b.length) > maxDistance)
        return Math.max(a.length, b.length);
      const d = [];
      for (let i = 0; i <= a.length; i++) {
        d[i] = [i];
      }
      for (let j = 0; j <= b.length; j++) {
        d[0][j] = j;
      }
      for (let j = 1; j <= b.length; j++) {
        for (let i = 1; i <= a.length; i++) {
          let cost = 1;
          if (a[i - 1] === b[j - 1]) {
            cost = 0;
          } else {
            cost = 1;
          }
          d[i][j] = Math.min(
            d[i - 1][j] + 1,
            // deletion
            d[i][j - 1] + 1,
            // insertion
            d[i - 1][j - 1] + cost
            // substitution
          );
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
            d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
          }
        }
      }
      return d[a.length][b.length];
    }
    function suggestSimilar(word, candidates) {
      if (!candidates || candidates.length === 0) return "";
      candidates = Array.from(new Set(candidates));
      const searchingOptions = word.startsWith("--");
      if (searchingOptions) {
        word = word.slice(2);
        candidates = candidates.map((candidate) => candidate.slice(2));
      }
      let similar = [];
      let bestDistance = maxDistance;
      const minSimilarity = 0.4;
      candidates.forEach((candidate) => {
        if (candidate.length <= 1) return;
        const distance = editDistance(word, candidate);
        const length = Math.max(word.length, candidate.length);
        const similarity = (length - distance) / length;
        if (similarity > minSimilarity) {
          if (distance < bestDistance) {
            bestDistance = distance;
            similar = [candidate];
          } else if (distance === bestDistance) {
            similar.push(candidate);
          }
        }
      });
      similar.sort((a, b) => a.localeCompare(b));
      if (searchingOptions) {
        similar = similar.map((candidate) => `--${candidate}`);
      }
      if (similar.length > 1) {
        return `
(Did you mean one of ${similar.join(", ")}?)`;
      }
      if (similar.length === 1) {
        return `
(Did you mean ${similar[0]}?)`;
      }
      return "";
    }
    exports.suggestSimilar = suggestSimilar;
  }
});

// node_modules/.pnpm/commander@12.1.0/node_modules/commander/lib/command.js
var require_command = __commonJS({
  "node_modules/.pnpm/commander@12.1.0/node_modules/commander/lib/command.js"(exports) {
    var EventEmitter = __require("node:events").EventEmitter;
    var childProcess = __require("node:child_process");
    var path = __require("node:path");
    var fs = __require("node:fs");
    var process2 = __require("node:process");
    var { Argument: Argument2, humanReadableArgName } = require_argument();
    var { CommanderError: CommanderError2 } = require_error();
    var { Help: Help2 } = require_help();
    var { Option: Option2, DualOptions } = require_option();
    var { suggestSimilar } = require_suggestSimilar();
    var Command2 = class _Command extends EventEmitter {
      /**
       * Initialize a new `Command`.
       *
       * @param {string} [name]
       */
      constructor(name) {
        super();
        this.commands = [];
        this.options = [];
        this.parent = null;
        this._allowUnknownOption = false;
        this._allowExcessArguments = true;
        this.registeredArguments = [];
        this._args = this.registeredArguments;
        this.args = [];
        this.rawArgs = [];
        this.processedArgs = [];
        this._scriptPath = null;
        this._name = name || "";
        this._optionValues = {};
        this._optionValueSources = {};
        this._storeOptionsAsProperties = false;
        this._actionHandler = null;
        this._executableHandler = false;
        this._executableFile = null;
        this._executableDir = null;
        this._defaultCommandName = null;
        this._exitCallback = null;
        this._aliases = [];
        this._combineFlagAndOptionalValue = true;
        this._description = "";
        this._summary = "";
        this._argsDescription = void 0;
        this._enablePositionalOptions = false;
        this._passThroughOptions = false;
        this._lifeCycleHooks = {};
        this._showHelpAfterError = false;
        this._showSuggestionAfterError = true;
        this._outputConfiguration = {
          writeOut: (str) => process2.stdout.write(str),
          writeErr: (str) => process2.stderr.write(str),
          getOutHelpWidth: () => process2.stdout.isTTY ? process2.stdout.columns : void 0,
          getErrHelpWidth: () => process2.stderr.isTTY ? process2.stderr.columns : void 0,
          outputError: (str, write) => write(str)
        };
        this._hidden = false;
        this._helpOption = void 0;
        this._addImplicitHelpCommand = void 0;
        this._helpCommand = void 0;
        this._helpConfiguration = {};
      }
      /**
       * Copy settings that are useful to have in common across root command and subcommands.
       *
       * (Used internally when adding a command using `.command()` so subcommands inherit parent settings.)
       *
       * @param {Command} sourceCommand
       * @return {Command} `this` command for chaining
       */
      copyInheritedSettings(sourceCommand) {
        this._outputConfiguration = sourceCommand._outputConfiguration;
        this._helpOption = sourceCommand._helpOption;
        this._helpCommand = sourceCommand._helpCommand;
        this._helpConfiguration = sourceCommand._helpConfiguration;
        this._exitCallback = sourceCommand._exitCallback;
        this._storeOptionsAsProperties = sourceCommand._storeOptionsAsProperties;
        this._combineFlagAndOptionalValue = sourceCommand._combineFlagAndOptionalValue;
        this._allowExcessArguments = sourceCommand._allowExcessArguments;
        this._enablePositionalOptions = sourceCommand._enablePositionalOptions;
        this._showHelpAfterError = sourceCommand._showHelpAfterError;
        this._showSuggestionAfterError = sourceCommand._showSuggestionAfterError;
        return this;
      }
      /**
       * @returns {Command[]}
       * @private
       */
      _getCommandAndAncestors() {
        const result = [];
        for (let command = this; command; command = command.parent) {
          result.push(command);
        }
        return result;
      }
      /**
       * Define a command.
       *
       * There are two styles of command: pay attention to where to put the description.
       *
       * @example
       * // Command implemented using action handler (description is supplied separately to `.command`)
       * program
       *   .command('clone <source> [destination]')
       *   .description('clone a repository into a newly created directory')
       *   .action((source, destination) => {
       *     console.log('clone command called');
       *   });
       *
       * // Command implemented using separate executable file (description is second parameter to `.command`)
       * program
       *   .command('start <service>', 'start named service')
       *   .command('stop [service]', 'stop named service, or all if no name supplied');
       *
       * @param {string} nameAndArgs - command name and arguments, args are `<required>` or `[optional]` and last may also be `variadic...`
       * @param {(object | string)} [actionOptsOrExecDesc] - configuration options (for action), or description (for executable)
       * @param {object} [execOpts] - configuration options (for executable)
       * @return {Command} returns new command for action handler, or `this` for executable command
       */
      command(nameAndArgs, actionOptsOrExecDesc, execOpts) {
        let desc = actionOptsOrExecDesc;
        let opts = execOpts;
        if (typeof desc === "object" && desc !== null) {
          opts = desc;
          desc = null;
        }
        opts = opts || {};
        const [, name, args] = nameAndArgs.match(/([^ ]+) *(.*)/);
        const cmd = this.createCommand(name);
        if (desc) {
          cmd.description(desc);
          cmd._executableHandler = true;
        }
        if (opts.isDefault) this._defaultCommandName = cmd._name;
        cmd._hidden = !!(opts.noHelp || opts.hidden);
        cmd._executableFile = opts.executableFile || null;
        if (args) cmd.arguments(args);
        this._registerCommand(cmd);
        cmd.parent = this;
        cmd.copyInheritedSettings(this);
        if (desc) return this;
        return cmd;
      }
      /**
       * Factory routine to create a new unattached command.
       *
       * See .command() for creating an attached subcommand, which uses this routine to
       * create the command. You can override createCommand to customise subcommands.
       *
       * @param {string} [name]
       * @return {Command} new command
       */
      createCommand(name) {
        return new _Command(name);
      }
      /**
       * You can customise the help with a subclass of Help by overriding createHelp,
       * or by overriding Help properties using configureHelp().
       *
       * @return {Help}
       */
      createHelp() {
        return Object.assign(new Help2(), this.configureHelp());
      }
      /**
       * You can customise the help by overriding Help properties using configureHelp(),
       * or with a subclass of Help by overriding createHelp().
       *
       * @param {object} [configuration] - configuration options
       * @return {(Command | object)} `this` command for chaining, or stored configuration
       */
      configureHelp(configuration) {
        if (configuration === void 0) return this._helpConfiguration;
        this._helpConfiguration = configuration;
        return this;
      }
      /**
       * The default output goes to stdout and stderr. You can customise this for special
       * applications. You can also customise the display of errors by overriding outputError.
       *
       * The configuration properties are all functions:
       *
       *     // functions to change where being written, stdout and stderr
       *     writeOut(str)
       *     writeErr(str)
       *     // matching functions to specify width for wrapping help
       *     getOutHelpWidth()
       *     getErrHelpWidth()
       *     // functions based on what is being written out
       *     outputError(str, write) // used for displaying errors, and not used for displaying help
       *
       * @param {object} [configuration] - configuration options
       * @return {(Command | object)} `this` command for chaining, or stored configuration
       */
      configureOutput(configuration) {
        if (configuration === void 0) return this._outputConfiguration;
        Object.assign(this._outputConfiguration, configuration);
        return this;
      }
      /**
       * Display the help or a custom message after an error occurs.
       *
       * @param {(boolean|string)} [displayHelp]
       * @return {Command} `this` command for chaining
       */
      showHelpAfterError(displayHelp = true) {
        if (typeof displayHelp !== "string") displayHelp = !!displayHelp;
        this._showHelpAfterError = displayHelp;
        return this;
      }
      /**
       * Display suggestion of similar commands for unknown commands, or options for unknown options.
       *
       * @param {boolean} [displaySuggestion]
       * @return {Command} `this` command for chaining
       */
      showSuggestionAfterError(displaySuggestion = true) {
        this._showSuggestionAfterError = !!displaySuggestion;
        return this;
      }
      /**
       * Add a prepared subcommand.
       *
       * See .command() for creating an attached subcommand which inherits settings from its parent.
       *
       * @param {Command} cmd - new subcommand
       * @param {object} [opts] - configuration options
       * @return {Command} `this` command for chaining
       */
      addCommand(cmd, opts) {
        if (!cmd._name) {
          throw new Error(`Command passed to .addCommand() must have a name
- specify the name in Command constructor or using .name()`);
        }
        opts = opts || {};
        if (opts.isDefault) this._defaultCommandName = cmd._name;
        if (opts.noHelp || opts.hidden) cmd._hidden = true;
        this._registerCommand(cmd);
        cmd.parent = this;
        cmd._checkForBrokenPassThrough();
        return this;
      }
      /**
       * Factory routine to create a new unattached argument.
       *
       * See .argument() for creating an attached argument, which uses this routine to
       * create the argument. You can override createArgument to return a custom argument.
       *
       * @param {string} name
       * @param {string} [description]
       * @return {Argument} new argument
       */
      createArgument(name, description) {
        return new Argument2(name, description);
      }
      /**
       * Define argument syntax for command.
       *
       * The default is that the argument is required, and you can explicitly
       * indicate this with <> around the name. Put [] around the name for an optional argument.
       *
       * @example
       * program.argument('<input-file>');
       * program.argument('[output-file]');
       *
       * @param {string} name
       * @param {string} [description]
       * @param {(Function|*)} [fn] - custom argument processing function
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      argument(name, description, fn, defaultValue) {
        const argument = this.createArgument(name, description);
        if (typeof fn === "function") {
          argument.default(defaultValue).argParser(fn);
        } else {
          argument.default(fn);
        }
        this.addArgument(argument);
        return this;
      }
      /**
       * Define argument syntax for command, adding multiple at once (without descriptions).
       *
       * See also .argument().
       *
       * @example
       * program.arguments('<cmd> [env]');
       *
       * @param {string} names
       * @return {Command} `this` command for chaining
       */
      arguments(names2) {
        names2.trim().split(/ +/).forEach((detail) => {
          this.argument(detail);
        });
        return this;
      }
      /**
       * Define argument syntax for command, adding a prepared argument.
       *
       * @param {Argument} argument
       * @return {Command} `this` command for chaining
       */
      addArgument(argument) {
        const previousArgument = this.registeredArguments.slice(-1)[0];
        if (previousArgument && previousArgument.variadic) {
          throw new Error(
            `only the last argument can be variadic '${previousArgument.name()}'`
          );
        }
        if (argument.required && argument.defaultValue !== void 0 && argument.parseArg === void 0) {
          throw new Error(
            `a default value for a required argument is never used: '${argument.name()}'`
          );
        }
        this.registeredArguments.push(argument);
        return this;
      }
      /**
       * Customise or override default help command. By default a help command is automatically added if your command has subcommands.
       *
       * @example
       *    program.helpCommand('help [cmd]');
       *    program.helpCommand('help [cmd]', 'show help');
       *    program.helpCommand(false); // suppress default help command
       *    program.helpCommand(true); // add help command even if no subcommands
       *
       * @param {string|boolean} enableOrNameAndArgs - enable with custom name and/or arguments, or boolean to override whether added
       * @param {string} [description] - custom description
       * @return {Command} `this` command for chaining
       */
      helpCommand(enableOrNameAndArgs, description) {
        if (typeof enableOrNameAndArgs === "boolean") {
          this._addImplicitHelpCommand = enableOrNameAndArgs;
          return this;
        }
        enableOrNameAndArgs = enableOrNameAndArgs ?? "help [command]";
        const [, helpName, helpArgs] = enableOrNameAndArgs.match(/([^ ]+) *(.*)/);
        const helpDescription = description ?? "display help for command";
        const helpCommand = this.createCommand(helpName);
        helpCommand.helpOption(false);
        if (helpArgs) helpCommand.arguments(helpArgs);
        if (helpDescription) helpCommand.description(helpDescription);
        this._addImplicitHelpCommand = true;
        this._helpCommand = helpCommand;
        return this;
      }
      /**
       * Add prepared custom help command.
       *
       * @param {(Command|string|boolean)} helpCommand - custom help command, or deprecated enableOrNameAndArgs as for `.helpCommand()`
       * @param {string} [deprecatedDescription] - deprecated custom description used with custom name only
       * @return {Command} `this` command for chaining
       */
      addHelpCommand(helpCommand, deprecatedDescription) {
        if (typeof helpCommand !== "object") {
          this.helpCommand(helpCommand, deprecatedDescription);
          return this;
        }
        this._addImplicitHelpCommand = true;
        this._helpCommand = helpCommand;
        return this;
      }
      /**
       * Lazy create help command.
       *
       * @return {(Command|null)}
       * @package
       */
      _getHelpCommand() {
        const hasImplicitHelpCommand = this._addImplicitHelpCommand ?? (this.commands.length && !this._actionHandler && !this._findCommand("help"));
        if (hasImplicitHelpCommand) {
          if (this._helpCommand === void 0) {
            this.helpCommand(void 0, void 0);
          }
          return this._helpCommand;
        }
        return null;
      }
      /**
       * Add hook for life cycle event.
       *
       * @param {string} event
       * @param {Function} listener
       * @return {Command} `this` command for chaining
       */
      hook(event, listener) {
        const allowedValues = ["preSubcommand", "preAction", "postAction"];
        if (!allowedValues.includes(event)) {
          throw new Error(`Unexpected value for event passed to hook : '${event}'.
Expecting one of '${allowedValues.join("', '")}'`);
        }
        if (this._lifeCycleHooks[event]) {
          this._lifeCycleHooks[event].push(listener);
        } else {
          this._lifeCycleHooks[event] = [listener];
        }
        return this;
      }
      /**
       * Register callback to use as replacement for calling process.exit.
       *
       * @param {Function} [fn] optional callback which will be passed a CommanderError, defaults to throwing
       * @return {Command} `this` command for chaining
       */
      exitOverride(fn) {
        if (fn) {
          this._exitCallback = fn;
        } else {
          this._exitCallback = (err) => {
            if (err.code !== "commander.executeSubCommandAsync") {
              throw err;
            } else {
            }
          };
        }
        return this;
      }
      /**
       * Call process.exit, and _exitCallback if defined.
       *
       * @param {number} exitCode exit code for using with process.exit
       * @param {string} code an id string representing the error
       * @param {string} message human-readable description of the error
       * @return never
       * @private
       */
      _exit(exitCode, code, message) {
        if (this._exitCallback) {
          this._exitCallback(new CommanderError2(exitCode, code, message));
        }
        process2.exit(exitCode);
      }
      /**
       * Register callback `fn` for the command.
       *
       * @example
       * program
       *   .command('serve')
       *   .description('start service')
       *   .action(function() {
       *      // do work here
       *   });
       *
       * @param {Function} fn
       * @return {Command} `this` command for chaining
       */
      action(fn) {
        const listener = (args) => {
          const expectedArgsCount = this.registeredArguments.length;
          const actionArgs = args.slice(0, expectedArgsCount);
          if (this._storeOptionsAsProperties) {
            actionArgs[expectedArgsCount] = this;
          } else {
            actionArgs[expectedArgsCount] = this.opts();
          }
          actionArgs.push(this);
          return fn.apply(this, actionArgs);
        };
        this._actionHandler = listener;
        return this;
      }
      /**
       * Factory routine to create a new unattached option.
       *
       * See .option() for creating an attached option, which uses this routine to
       * create the option. You can override createOption to return a custom option.
       *
       * @param {string} flags
       * @param {string} [description]
       * @return {Option} new option
       */
      createOption(flags, description) {
        return new Option2(flags, description);
      }
      /**
       * Wrap parseArgs to catch 'commander.invalidArgument'.
       *
       * @param {(Option | Argument)} target
       * @param {string} value
       * @param {*} previous
       * @param {string} invalidArgumentMessage
       * @private
       */
      _callParseArg(target2, value2, previous, invalidArgumentMessage) {
        try {
          return target2.parseArg(value2, previous);
        } catch (err) {
          if (err.code === "commander.invalidArgument") {
            const message = `${invalidArgumentMessage} ${err.message}`;
            this.error(message, { exitCode: err.exitCode, code: err.code });
          }
          throw err;
        }
      }
      /**
       * Check for option flag conflicts.
       * Register option if no conflicts found, or throw on conflict.
       *
       * @param {Option} option
       * @private
       */
      _registerOption(option) {
        const matchingOption = option.short && this._findOption(option.short) || option.long && this._findOption(option.long);
        if (matchingOption) {
          const matchingFlag = option.long && this._findOption(option.long) ? option.long : option.short;
          throw new Error(`Cannot add option '${option.flags}'${this._name && ` to command '${this._name}'`} due to conflicting flag '${matchingFlag}'
-  already used by option '${matchingOption.flags}'`);
        }
        this.options.push(option);
      }
      /**
       * Check for command name and alias conflicts with existing commands.
       * Register command if no conflicts found, or throw on conflict.
       *
       * @param {Command} command
       * @private
       */
      _registerCommand(command) {
        const knownBy = (cmd) => {
          return [cmd.name()].concat(cmd.aliases());
        };
        const alreadyUsed = knownBy(command).find(
          (name) => this._findCommand(name)
        );
        if (alreadyUsed) {
          const existingCmd = knownBy(this._findCommand(alreadyUsed)).join("|");
          const newCmd = knownBy(command).join("|");
          throw new Error(
            `cannot add command '${newCmd}' as already have command '${existingCmd}'`
          );
        }
        this.commands.push(command);
      }
      /**
       * Add an option.
       *
       * @param {Option} option
       * @return {Command} `this` command for chaining
       */
      addOption(option) {
        this._registerOption(option);
        const oname = option.name();
        const name = option.attributeName();
        if (option.negate) {
          const positiveLongFlag = option.long.replace(/^--no-/, "--");
          if (!this._findOption(positiveLongFlag)) {
            this.setOptionValueWithSource(
              name,
              option.defaultValue === void 0 ? true : option.defaultValue,
              "default"
            );
          }
        } else if (option.defaultValue !== void 0) {
          this.setOptionValueWithSource(name, option.defaultValue, "default");
        }
        const handleOptionValue = (val, invalidValueMessage, valueSource) => {
          if (val == null && option.presetArg !== void 0) {
            val = option.presetArg;
          }
          const oldValue = this.getOptionValue(name);
          if (val !== null && option.parseArg) {
            val = this._callParseArg(option, val, oldValue, invalidValueMessage);
          } else if (val !== null && option.variadic) {
            val = option._concatValue(val, oldValue);
          }
          if (val == null) {
            if (option.negate) {
              val = false;
            } else if (option.isBoolean() || option.optional) {
              val = true;
            } else {
              val = "";
            }
          }
          this.setOptionValueWithSource(name, val, valueSource);
        };
        this.on("option:" + oname, (val) => {
          const invalidValueMessage = `error: option '${option.flags}' argument '${val}' is invalid.`;
          handleOptionValue(val, invalidValueMessage, "cli");
        });
        if (option.envVar) {
          this.on("optionEnv:" + oname, (val) => {
            const invalidValueMessage = `error: option '${option.flags}' value '${val}' from env '${option.envVar}' is invalid.`;
            handleOptionValue(val, invalidValueMessage, "env");
          });
        }
        return this;
      }
      /**
       * Internal implementation shared by .option() and .requiredOption()
       *
       * @return {Command} `this` command for chaining
       * @private
       */
      _optionEx(config, flags, description, fn, defaultValue) {
        if (typeof flags === "object" && flags instanceof Option2) {
          throw new Error(
            "To add an Option object use addOption() instead of option() or requiredOption()"
          );
        }
        const option = this.createOption(flags, description);
        option.makeOptionMandatory(!!config.mandatory);
        if (typeof fn === "function") {
          option.default(defaultValue).argParser(fn);
        } else if (fn instanceof RegExp) {
          const regex = fn;
          fn = (val, def) => {
            const m = regex.exec(val);
            return m ? m[0] : def;
          };
          option.default(defaultValue).argParser(fn);
        } else {
          option.default(fn);
        }
        return this.addOption(option);
      }
      /**
       * Define option with `flags`, `description`, and optional argument parsing function or `defaultValue` or both.
       *
       * The `flags` string contains the short and/or long flags, separated by comma, a pipe or space. A required
       * option-argument is indicated by `<>` and an optional option-argument by `[]`.
       *
       * See the README for more details, and see also addOption() and requiredOption().
       *
       * @example
       * program
       *     .option('-p, --pepper', 'add pepper')
       *     .option('-p, --pizza-type <TYPE>', 'type of pizza') // required option-argument
       *     .option('-c, --cheese [CHEESE]', 'add extra cheese', 'mozzarella') // optional option-argument with default
       *     .option('-t, --tip <VALUE>', 'add tip to purchase cost', parseFloat) // custom parse function
       *
       * @param {string} flags
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom option processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      option(flags, description, parseArg, defaultValue) {
        return this._optionEx({}, flags, description, parseArg, defaultValue);
      }
      /**
       * Add a required option which must have a value after parsing. This usually means
       * the option must be specified on the command line. (Otherwise the same as .option().)
       *
       * The `flags` string contains the short and/or long flags, separated by comma, a pipe or space.
       *
       * @param {string} flags
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom option processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      requiredOption(flags, description, parseArg, defaultValue) {
        return this._optionEx(
          { mandatory: true },
          flags,
          description,
          parseArg,
          defaultValue
        );
      }
      /**
       * Alter parsing of short flags with optional values.
       *
       * @example
       * // for `.option('-f,--flag [value]'):
       * program.combineFlagAndOptionalValue(true);  // `-f80` is treated like `--flag=80`, this is the default behaviour
       * program.combineFlagAndOptionalValue(false) // `-fb` is treated like `-f -b`
       *
       * @param {boolean} [combine] - if `true` or omitted, an optional value can be specified directly after the flag.
       * @return {Command} `this` command for chaining
       */
      combineFlagAndOptionalValue(combine = true) {
        this._combineFlagAndOptionalValue = !!combine;
        return this;
      }
      /**
       * Allow unknown options on the command line.
       *
       * @param {boolean} [allowUnknown] - if `true` or omitted, no error will be thrown for unknown options.
       * @return {Command} `this` command for chaining
       */
      allowUnknownOption(allowUnknown = true) {
        this._allowUnknownOption = !!allowUnknown;
        return this;
      }
      /**
       * Allow excess command-arguments on the command line. Pass false to make excess arguments an error.
       *
       * @param {boolean} [allowExcess] - if `true` or omitted, no error will be thrown for excess arguments.
       * @return {Command} `this` command for chaining
       */
      allowExcessArguments(allowExcess = true) {
        this._allowExcessArguments = !!allowExcess;
        return this;
      }
      /**
       * Enable positional options. Positional means global options are specified before subcommands which lets
       * subcommands reuse the same option names, and also enables subcommands to turn on passThroughOptions.
       * The default behaviour is non-positional and global options may appear anywhere on the command line.
       *
       * @param {boolean} [positional]
       * @return {Command} `this` command for chaining
       */
      enablePositionalOptions(positional = true) {
        this._enablePositionalOptions = !!positional;
        return this;
      }
      /**
       * Pass through options that come after command-arguments rather than treat them as command-options,
       * so actual command-options come before command-arguments. Turning this on for a subcommand requires
       * positional options to have been enabled on the program (parent commands).
       * The default behaviour is non-positional and options may appear before or after command-arguments.
       *
       * @param {boolean} [passThrough] for unknown options.
       * @return {Command} `this` command for chaining
       */
      passThroughOptions(passThrough = true) {
        this._passThroughOptions = !!passThrough;
        this._checkForBrokenPassThrough();
        return this;
      }
      /**
       * @private
       */
      _checkForBrokenPassThrough() {
        if (this.parent && this._passThroughOptions && !this.parent._enablePositionalOptions) {
          throw new Error(
            `passThroughOptions cannot be used for '${this._name}' without turning on enablePositionalOptions for parent command(s)`
          );
        }
      }
      /**
       * Whether to store option values as properties on command object,
       * or store separately (specify false). In both cases the option values can be accessed using .opts().
       *
       * @param {boolean} [storeAsProperties=true]
       * @return {Command} `this` command for chaining
       */
      storeOptionsAsProperties(storeAsProperties = true) {
        if (this.options.length) {
          throw new Error("call .storeOptionsAsProperties() before adding options");
        }
        if (Object.keys(this._optionValues).length) {
          throw new Error(
            "call .storeOptionsAsProperties() before setting option values"
          );
        }
        this._storeOptionsAsProperties = !!storeAsProperties;
        return this;
      }
      /**
       * Retrieve option value.
       *
       * @param {string} key
       * @return {object} value
       */
      getOptionValue(key) {
        if (this._storeOptionsAsProperties) {
          return this[key];
        }
        return this._optionValues[key];
      }
      /**
       * Store option value.
       *
       * @param {string} key
       * @param {object} value
       * @return {Command} `this` command for chaining
       */
      setOptionValue(key, value2) {
        return this.setOptionValueWithSource(key, value2, void 0);
      }
      /**
       * Store option value and where the value came from.
       *
       * @param {string} key
       * @param {object} value
       * @param {string} source - expected values are default/config/env/cli/implied
       * @return {Command} `this` command for chaining
       */
      setOptionValueWithSource(key, value2, source) {
        if (this._storeOptionsAsProperties) {
          this[key] = value2;
        } else {
          this._optionValues[key] = value2;
        }
        this._optionValueSources[key] = source;
        return this;
      }
      /**
       * Get source of option value.
       * Expected values are default | config | env | cli | implied
       *
       * @param {string} key
       * @return {string}
       */
      getOptionValueSource(key) {
        return this._optionValueSources[key];
      }
      /**
       * Get source of option value. See also .optsWithGlobals().
       * Expected values are default | config | env | cli | implied
       *
       * @param {string} key
       * @return {string}
       */
      getOptionValueSourceWithGlobals(key) {
        let source;
        this._getCommandAndAncestors().forEach((cmd) => {
          if (cmd.getOptionValueSource(key) !== void 0) {
            source = cmd.getOptionValueSource(key);
          }
        });
        return source;
      }
      /**
       * Get user arguments from implied or explicit arguments.
       * Side-effects: set _scriptPath if args included script. Used for default program name, and subcommand searches.
       *
       * @private
       */
      _prepareUserArgs(argv, parseOptions) {
        if (argv !== void 0 && !Array.isArray(argv)) {
          throw new Error("first parameter to parse must be array or undefined");
        }
        parseOptions = parseOptions || {};
        if (argv === void 0 && parseOptions.from === void 0) {
          if (process2.versions?.electron) {
            parseOptions.from = "electron";
          }
          const execArgv = process2.execArgv ?? [];
          if (execArgv.includes("-e") || execArgv.includes("--eval") || execArgv.includes("-p") || execArgv.includes("--print")) {
            parseOptions.from = "eval";
          }
        }
        if (argv === void 0) {
          argv = process2.argv;
        }
        this.rawArgs = argv.slice();
        let userArgs;
        switch (parseOptions.from) {
          case void 0:
          case "node":
            this._scriptPath = argv[1];
            userArgs = argv.slice(2);
            break;
          case "electron":
            if (process2.defaultApp) {
              this._scriptPath = argv[1];
              userArgs = argv.slice(2);
            } else {
              userArgs = argv.slice(1);
            }
            break;
          case "user":
            userArgs = argv.slice(0);
            break;
          case "eval":
            userArgs = argv.slice(1);
            break;
          default:
            throw new Error(
              `unexpected parse option { from: '${parseOptions.from}' }`
            );
        }
        if (!this._name && this._scriptPath)
          this.nameFromFilename(this._scriptPath);
        this._name = this._name || "program";
        return userArgs;
      }
      /**
       * Parse `argv`, setting options and invoking commands when defined.
       *
       * Use parseAsync instead of parse if any of your action handlers are async.
       *
       * Call with no parameters to parse `process.argv`. Detects Electron and special node options like `node --eval`. Easy mode!
       *
       * Or call with an array of strings to parse, and optionally where the user arguments start by specifying where the arguments are `from`:
       * - `'node'`: default, `argv[0]` is the application and `argv[1]` is the script being run, with user arguments after that
       * - `'electron'`: `argv[0]` is the application and `argv[1]` varies depending on whether the electron application is packaged
       * - `'user'`: just user arguments
       *
       * @example
       * program.parse(); // parse process.argv and auto-detect electron and special node flags
       * program.parse(process.argv); // assume argv[0] is app and argv[1] is script
       * program.parse(my-args, { from: 'user' }); // just user supplied arguments, nothing special about argv[0]
       *
       * @param {string[]} [argv] - optional, defaults to process.argv
       * @param {object} [parseOptions] - optionally specify style of options with from: node/user/electron
       * @param {string} [parseOptions.from] - where the args are from: 'node', 'user', 'electron'
       * @return {Command} `this` command for chaining
       */
      parse(argv, parseOptions) {
        const userArgs = this._prepareUserArgs(argv, parseOptions);
        this._parseCommand([], userArgs);
        return this;
      }
      /**
       * Parse `argv`, setting options and invoking commands when defined.
       *
       * Call with no parameters to parse `process.argv`. Detects Electron and special node options like `node --eval`. Easy mode!
       *
       * Or call with an array of strings to parse, and optionally where the user arguments start by specifying where the arguments are `from`:
       * - `'node'`: default, `argv[0]` is the application and `argv[1]` is the script being run, with user arguments after that
       * - `'electron'`: `argv[0]` is the application and `argv[1]` varies depending on whether the electron application is packaged
       * - `'user'`: just user arguments
       *
       * @example
       * await program.parseAsync(); // parse process.argv and auto-detect electron and special node flags
       * await program.parseAsync(process.argv); // assume argv[0] is app and argv[1] is script
       * await program.parseAsync(my-args, { from: 'user' }); // just user supplied arguments, nothing special about argv[0]
       *
       * @param {string[]} [argv]
       * @param {object} [parseOptions]
       * @param {string} parseOptions.from - where the args are from: 'node', 'user', 'electron'
       * @return {Promise}
       */
      async parseAsync(argv, parseOptions) {
        const userArgs = this._prepareUserArgs(argv, parseOptions);
        await this._parseCommand([], userArgs);
        return this;
      }
      /**
       * Execute a sub-command executable.
       *
       * @private
       */
      _executeSubCommand(subcommand, args) {
        args = args.slice();
        let launchWithNode = false;
        const sourceExt = [".js", ".ts", ".tsx", ".mjs", ".cjs"];
        function findFile(baseDir, baseName2) {
          const localBin = path.resolve(baseDir, baseName2);
          if (fs.existsSync(localBin)) return localBin;
          if (sourceExt.includes(path.extname(baseName2))) return void 0;
          const foundExt = sourceExt.find(
            (ext) => fs.existsSync(`${localBin}${ext}`)
          );
          if (foundExt) return `${localBin}${foundExt}`;
          return void 0;
        }
        this._checkForMissingMandatoryOptions();
        this._checkForConflictingOptions();
        let executableFile = subcommand._executableFile || `${this._name}-${subcommand._name}`;
        let executableDir = this._executableDir || "";
        if (this._scriptPath) {
          let resolvedScriptPath;
          try {
            resolvedScriptPath = fs.realpathSync(this._scriptPath);
          } catch (err) {
            resolvedScriptPath = this._scriptPath;
          }
          executableDir = path.resolve(
            path.dirname(resolvedScriptPath),
            executableDir
          );
        }
        if (executableDir) {
          let localFile = findFile(executableDir, executableFile);
          if (!localFile && !subcommand._executableFile && this._scriptPath) {
            const legacyName = path.basename(
              this._scriptPath,
              path.extname(this._scriptPath)
            );
            if (legacyName !== this._name) {
              localFile = findFile(
                executableDir,
                `${legacyName}-${subcommand._name}`
              );
            }
          }
          executableFile = localFile || executableFile;
        }
        launchWithNode = sourceExt.includes(path.extname(executableFile));
        let proc;
        if (process2.platform !== "win32") {
          if (launchWithNode) {
            args.unshift(executableFile);
            args = incrementNodeInspectorPort(process2.execArgv).concat(args);
            proc = childProcess.spawn(process2.argv[0], args, { stdio: "inherit" });
          } else {
            proc = childProcess.spawn(executableFile, args, { stdio: "inherit" });
          }
        } else {
          args.unshift(executableFile);
          args = incrementNodeInspectorPort(process2.execArgv).concat(args);
          proc = childProcess.spawn(process2.execPath, args, { stdio: "inherit" });
        }
        if (!proc.killed) {
          const signals = ["SIGUSR1", "SIGUSR2", "SIGTERM", "SIGINT", "SIGHUP"];
          signals.forEach((signal) => {
            process2.on(signal, () => {
              if (proc.killed === false && proc.exitCode === null) {
                proc.kill(signal);
              }
            });
          });
        }
        const exitCallback = this._exitCallback;
        proc.on("close", (code) => {
          code = code ?? 1;
          if (!exitCallback) {
            process2.exit(code);
          } else {
            exitCallback(
              new CommanderError2(
                code,
                "commander.executeSubCommandAsync",
                "(close)"
              )
            );
          }
        });
        proc.on("error", (err) => {
          if (err.code === "ENOENT") {
            const executableDirMessage = executableDir ? `searched for local subcommand relative to directory '${executableDir}'` : "no directory for search for local subcommand, use .executableDir() to supply a custom directory";
            const executableMissing = `'${executableFile}' does not exist
 - if '${subcommand._name}' is not meant to be an executable command, remove description parameter from '.command()' and use '.description()' instead
 - if the default executable name is not suitable, use the executableFile option to supply a custom name or path
 - ${executableDirMessage}`;
            throw new Error(executableMissing);
          } else if (err.code === "EACCES") {
            throw new Error(`'${executableFile}' not executable`);
          }
          if (!exitCallback) {
            process2.exit(1);
          } else {
            const wrappedError = new CommanderError2(
              1,
              "commander.executeSubCommandAsync",
              "(error)"
            );
            wrappedError.nestedError = err;
            exitCallback(wrappedError);
          }
        });
        this.runningCommand = proc;
      }
      /**
       * @private
       */
      _dispatchSubcommand(commandName, operands, unknown) {
        const subCommand = this._findCommand(commandName);
        if (!subCommand) this.help({ error: true });
        let promiseChain;
        promiseChain = this._chainOrCallSubCommandHook(
          promiseChain,
          subCommand,
          "preSubcommand"
        );
        promiseChain = this._chainOrCall(promiseChain, () => {
          if (subCommand._executableHandler) {
            this._executeSubCommand(subCommand, operands.concat(unknown));
          } else {
            return subCommand._parseCommand(operands, unknown);
          }
        });
        return promiseChain;
      }
      /**
       * Invoke help directly if possible, or dispatch if necessary.
       * e.g. help foo
       *
       * @private
       */
      _dispatchHelpCommand(subcommandName) {
        if (!subcommandName) {
          this.help();
        }
        const subCommand = this._findCommand(subcommandName);
        if (subCommand && !subCommand._executableHandler) {
          subCommand.help();
        }
        return this._dispatchSubcommand(
          subcommandName,
          [],
          [this._getHelpOption()?.long ?? this._getHelpOption()?.short ?? "--help"]
        );
      }
      /**
       * Check this.args against expected this.registeredArguments.
       *
       * @private
       */
      _checkNumberOfArguments() {
        this.registeredArguments.forEach((arg, i) => {
          if (arg.required && this.args[i] == null) {
            this.missingArgument(arg.name());
          }
        });
        if (this.registeredArguments.length > 0 && this.registeredArguments[this.registeredArguments.length - 1].variadic) {
          return;
        }
        if (this.args.length > this.registeredArguments.length) {
          this._excessArguments(this.args);
        }
      }
      /**
       * Process this.args using this.registeredArguments and save as this.processedArgs!
       *
       * @private
       */
      _processArguments() {
        const myParseArg = (argument, value2, previous) => {
          let parsedValue = value2;
          if (value2 !== null && argument.parseArg) {
            const invalidValueMessage = `error: command-argument value '${value2}' is invalid for argument '${argument.name()}'.`;
            parsedValue = this._callParseArg(
              argument,
              value2,
              previous,
              invalidValueMessage
            );
          }
          return parsedValue;
        };
        this._checkNumberOfArguments();
        const processedArgs = [];
        this.registeredArguments.forEach((declaredArg, index) => {
          let value2 = declaredArg.defaultValue;
          if (declaredArg.variadic) {
            if (index < this.args.length) {
              value2 = this.args.slice(index);
              if (declaredArg.parseArg) {
                value2 = value2.reduce((processed, v) => {
                  return myParseArg(declaredArg, v, processed);
                }, declaredArg.defaultValue);
              }
            } else if (value2 === void 0) {
              value2 = [];
            }
          } else if (index < this.args.length) {
            value2 = this.args[index];
            if (declaredArg.parseArg) {
              value2 = myParseArg(declaredArg, value2, declaredArg.defaultValue);
            }
          }
          processedArgs[index] = value2;
        });
        this.processedArgs = processedArgs;
      }
      /**
       * Once we have a promise we chain, but call synchronously until then.
       *
       * @param {(Promise|undefined)} promise
       * @param {Function} fn
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCall(promise, fn) {
        if (promise && promise.then && typeof promise.then === "function") {
          return promise.then(() => fn());
        }
        return fn();
      }
      /**
       *
       * @param {(Promise|undefined)} promise
       * @param {string} event
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCallHooks(promise, event) {
        let result = promise;
        const hooks = [];
        this._getCommandAndAncestors().reverse().filter((cmd) => cmd._lifeCycleHooks[event] !== void 0).forEach((hookedCommand) => {
          hookedCommand._lifeCycleHooks[event].forEach((callback) => {
            hooks.push({ hookedCommand, callback });
          });
        });
        if (event === "postAction") {
          hooks.reverse();
        }
        hooks.forEach((hookDetail) => {
          result = this._chainOrCall(result, () => {
            return hookDetail.callback(hookDetail.hookedCommand, this);
          });
        });
        return result;
      }
      /**
       *
       * @param {(Promise|undefined)} promise
       * @param {Command} subCommand
       * @param {string} event
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCallSubCommandHook(promise, subCommand, event) {
        let result = promise;
        if (this._lifeCycleHooks[event] !== void 0) {
          this._lifeCycleHooks[event].forEach((hook) => {
            result = this._chainOrCall(result, () => {
              return hook(this, subCommand);
            });
          });
        }
        return result;
      }
      /**
       * Process arguments in context of this command.
       * Returns action result, in case it is a promise.
       *
       * @private
       */
      _parseCommand(operands, unknown) {
        const parsed = this.parseOptions(unknown);
        this._parseOptionsEnv();
        this._parseOptionsImplied();
        operands = operands.concat(parsed.operands);
        unknown = parsed.unknown;
        this.args = operands.concat(unknown);
        if (operands && this._findCommand(operands[0])) {
          return this._dispatchSubcommand(operands[0], operands.slice(1), unknown);
        }
        if (this._getHelpCommand() && operands[0] === this._getHelpCommand().name()) {
          return this._dispatchHelpCommand(operands[1]);
        }
        if (this._defaultCommandName) {
          this._outputHelpIfRequested(unknown);
          return this._dispatchSubcommand(
            this._defaultCommandName,
            operands,
            unknown
          );
        }
        if (this.commands.length && this.args.length === 0 && !this._actionHandler && !this._defaultCommandName) {
          this.help({ error: true });
        }
        this._outputHelpIfRequested(parsed.unknown);
        this._checkForMissingMandatoryOptions();
        this._checkForConflictingOptions();
        const checkForUnknownOptions = () => {
          if (parsed.unknown.length > 0) {
            this.unknownOption(parsed.unknown[0]);
          }
        };
        const commandEvent = `command:${this.name()}`;
        if (this._actionHandler) {
          checkForUnknownOptions();
          this._processArguments();
          let promiseChain;
          promiseChain = this._chainOrCallHooks(promiseChain, "preAction");
          promiseChain = this._chainOrCall(
            promiseChain,
            () => this._actionHandler(this.processedArgs)
          );
          if (this.parent) {
            promiseChain = this._chainOrCall(promiseChain, () => {
              this.parent.emit(commandEvent, operands, unknown);
            });
          }
          promiseChain = this._chainOrCallHooks(promiseChain, "postAction");
          return promiseChain;
        }
        if (this.parent && this.parent.listenerCount(commandEvent)) {
          checkForUnknownOptions();
          this._processArguments();
          this.parent.emit(commandEvent, operands, unknown);
        } else if (operands.length) {
          if (this._findCommand("*")) {
            return this._dispatchSubcommand("*", operands, unknown);
          }
          if (this.listenerCount("command:*")) {
            this.emit("command:*", operands, unknown);
          } else if (this.commands.length) {
            this.unknownCommand();
          } else {
            checkForUnknownOptions();
            this._processArguments();
          }
        } else if (this.commands.length) {
          checkForUnknownOptions();
          this.help({ error: true });
        } else {
          checkForUnknownOptions();
          this._processArguments();
        }
      }
      /**
       * Find matching command.
       *
       * @private
       * @return {Command | undefined}
       */
      _findCommand(name) {
        if (!name) return void 0;
        return this.commands.find(
          (cmd) => cmd._name === name || cmd._aliases.includes(name)
        );
      }
      /**
       * Return an option matching `arg` if any.
       *
       * @param {string} arg
       * @return {Option}
       * @package
       */
      _findOption(arg) {
        return this.options.find((option) => option.is(arg));
      }
      /**
       * Display an error message if a mandatory option does not have a value.
       * Called after checking for help flags in leaf subcommand.
       *
       * @private
       */
      _checkForMissingMandatoryOptions() {
        this._getCommandAndAncestors().forEach((cmd) => {
          cmd.options.forEach((anOption) => {
            if (anOption.mandatory && cmd.getOptionValue(anOption.attributeName()) === void 0) {
              cmd.missingMandatoryOptionValue(anOption);
            }
          });
        });
      }
      /**
       * Display an error message if conflicting options are used together in this.
       *
       * @private
       */
      _checkForConflictingLocalOptions() {
        const definedNonDefaultOptions = this.options.filter((option) => {
          const optionKey = option.attributeName();
          if (this.getOptionValue(optionKey) === void 0) {
            return false;
          }
          return this.getOptionValueSource(optionKey) !== "default";
        });
        const optionsWithConflicting = definedNonDefaultOptions.filter(
          (option) => option.conflictsWith.length > 0
        );
        optionsWithConflicting.forEach((option) => {
          const conflictingAndDefined = definedNonDefaultOptions.find(
            (defined) => option.conflictsWith.includes(defined.attributeName())
          );
          if (conflictingAndDefined) {
            this._conflictingOption(option, conflictingAndDefined);
          }
        });
      }
      /**
       * Display an error message if conflicting options are used together.
       * Called after checking for help flags in leaf subcommand.
       *
       * @private
       */
      _checkForConflictingOptions() {
        this._getCommandAndAncestors().forEach((cmd) => {
          cmd._checkForConflictingLocalOptions();
        });
      }
      /**
       * Parse options from `argv` removing known options,
       * and return argv split into operands and unknown arguments.
       *
       * Examples:
       *
       *     argv => operands, unknown
       *     --known kkk op => [op], []
       *     op --known kkk => [op], []
       *     sub --unknown uuu op => [sub], [--unknown uuu op]
       *     sub -- --unknown uuu op => [sub --unknown uuu op], []
       *
       * @param {string[]} argv
       * @return {{operands: string[], unknown: string[]}}
       */
      parseOptions(argv) {
        const operands = [];
        const unknown = [];
        let dest = operands;
        const args = argv.slice();
        function maybeOption(arg) {
          return arg.length > 1 && arg[0] === "-";
        }
        let activeVariadicOption = null;
        while (args.length) {
          const arg = args.shift();
          if (arg === "--") {
            if (dest === unknown) dest.push(arg);
            dest.push(...args);
            break;
          }
          if (activeVariadicOption && !maybeOption(arg)) {
            this.emit(`option:${activeVariadicOption.name()}`, arg);
            continue;
          }
          activeVariadicOption = null;
          if (maybeOption(arg)) {
            const option = this._findOption(arg);
            if (option) {
              if (option.required) {
                const value2 = args.shift();
                if (value2 === void 0) this.optionMissingArgument(option);
                this.emit(`option:${option.name()}`, value2);
              } else if (option.optional) {
                let value2 = null;
                if (args.length > 0 && !maybeOption(args[0])) {
                  value2 = args.shift();
                }
                this.emit(`option:${option.name()}`, value2);
              } else {
                this.emit(`option:${option.name()}`);
              }
              activeVariadicOption = option.variadic ? option : null;
              continue;
            }
          }
          if (arg.length > 2 && arg[0] === "-" && arg[1] !== "-") {
            const option = this._findOption(`-${arg[1]}`);
            if (option) {
              if (option.required || option.optional && this._combineFlagAndOptionalValue) {
                this.emit(`option:${option.name()}`, arg.slice(2));
              } else {
                this.emit(`option:${option.name()}`);
                args.unshift(`-${arg.slice(2)}`);
              }
              continue;
            }
          }
          if (/^--[^=]+=/.test(arg)) {
            const index = arg.indexOf("=");
            const option = this._findOption(arg.slice(0, index));
            if (option && (option.required || option.optional)) {
              this.emit(`option:${option.name()}`, arg.slice(index + 1));
              continue;
            }
          }
          if (maybeOption(arg)) {
            dest = unknown;
          }
          if ((this._enablePositionalOptions || this._passThroughOptions) && operands.length === 0 && unknown.length === 0) {
            if (this._findCommand(arg)) {
              operands.push(arg);
              if (args.length > 0) unknown.push(...args);
              break;
            } else if (this._getHelpCommand() && arg === this._getHelpCommand().name()) {
              operands.push(arg);
              if (args.length > 0) operands.push(...args);
              break;
            } else if (this._defaultCommandName) {
              unknown.push(arg);
              if (args.length > 0) unknown.push(...args);
              break;
            }
          }
          if (this._passThroughOptions) {
            dest.push(arg);
            if (args.length > 0) dest.push(...args);
            break;
          }
          dest.push(arg);
        }
        return { operands, unknown };
      }
      /**
       * Return an object containing local option values as key-value pairs.
       *
       * @return {object}
       */
      opts() {
        if (this._storeOptionsAsProperties) {
          const result = {};
          const len = this.options.length;
          for (let i = 0; i < len; i++) {
            const key = this.options[i].attributeName();
            result[key] = key === this._versionOptionName ? this._version : this[key];
          }
          return result;
        }
        return this._optionValues;
      }
      /**
       * Return an object containing merged local and global option values as key-value pairs.
       *
       * @return {object}
       */
      optsWithGlobals() {
        return this._getCommandAndAncestors().reduce(
          (combinedOptions, cmd) => Object.assign(combinedOptions, cmd.opts()),
          {}
        );
      }
      /**
       * Display error message and exit (or call exitOverride).
       *
       * @param {string} message
       * @param {object} [errorOptions]
       * @param {string} [errorOptions.code] - an id string representing the error
       * @param {number} [errorOptions.exitCode] - used with process.exit
       */
      error(message, errorOptions) {
        this._outputConfiguration.outputError(
          `${message}
`,
          this._outputConfiguration.writeErr
        );
        if (typeof this._showHelpAfterError === "string") {
          this._outputConfiguration.writeErr(`${this._showHelpAfterError}
`);
        } else if (this._showHelpAfterError) {
          this._outputConfiguration.writeErr("\n");
          this.outputHelp({ error: true });
        }
        const config = errorOptions || {};
        const exitCode = config.exitCode || 1;
        const code = config.code || "commander.error";
        this._exit(exitCode, code, message);
      }
      /**
       * Apply any option related environment variables, if option does
       * not have a value from cli or client code.
       *
       * @private
       */
      _parseOptionsEnv() {
        this.options.forEach((option) => {
          if (option.envVar && option.envVar in process2.env) {
            const optionKey = option.attributeName();
            if (this.getOptionValue(optionKey) === void 0 || ["default", "config", "env"].includes(
              this.getOptionValueSource(optionKey)
            )) {
              if (option.required || option.optional) {
                this.emit(`optionEnv:${option.name()}`, process2.env[option.envVar]);
              } else {
                this.emit(`optionEnv:${option.name()}`);
              }
            }
          }
        });
      }
      /**
       * Apply any implied option values, if option is undefined or default value.
       *
       * @private
       */
      _parseOptionsImplied() {
        const dualHelper = new DualOptions(this.options);
        const hasCustomOptionValue = (optionKey) => {
          return this.getOptionValue(optionKey) !== void 0 && !["default", "implied"].includes(this.getOptionValueSource(optionKey));
        };
        this.options.filter(
          (option) => option.implied !== void 0 && hasCustomOptionValue(option.attributeName()) && dualHelper.valueFromOption(
            this.getOptionValue(option.attributeName()),
            option
          )
        ).forEach((option) => {
          Object.keys(option.implied).filter((impliedKey) => !hasCustomOptionValue(impliedKey)).forEach((impliedKey) => {
            this.setOptionValueWithSource(
              impliedKey,
              option.implied[impliedKey],
              "implied"
            );
          });
        });
      }
      /**
       * Argument `name` is missing.
       *
       * @param {string} name
       * @private
       */
      missingArgument(name) {
        const message = `error: missing required argument '${name}'`;
        this.error(message, { code: "commander.missingArgument" });
      }
      /**
       * `Option` is missing an argument.
       *
       * @param {Option} option
       * @private
       */
      optionMissingArgument(option) {
        const message = `error: option '${option.flags}' argument missing`;
        this.error(message, { code: "commander.optionMissingArgument" });
      }
      /**
       * `Option` does not have a value, and is a mandatory option.
       *
       * @param {Option} option
       * @private
       */
      missingMandatoryOptionValue(option) {
        const message = `error: required option '${option.flags}' not specified`;
        this.error(message, { code: "commander.missingMandatoryOptionValue" });
      }
      /**
       * `Option` conflicts with another option.
       *
       * @param {Option} option
       * @param {Option} conflictingOption
       * @private
       */
      _conflictingOption(option, conflictingOption) {
        const findBestOptionFromValue = (option2) => {
          const optionKey = option2.attributeName();
          const optionValue = this.getOptionValue(optionKey);
          const negativeOption = this.options.find(
            (target2) => target2.negate && optionKey === target2.attributeName()
          );
          const positiveOption = this.options.find(
            (target2) => !target2.negate && optionKey === target2.attributeName()
          );
          if (negativeOption && (negativeOption.presetArg === void 0 && optionValue === false || negativeOption.presetArg !== void 0 && optionValue === negativeOption.presetArg)) {
            return negativeOption;
          }
          return positiveOption || option2;
        };
        const getErrorMessage = (option2) => {
          const bestOption = findBestOptionFromValue(option2);
          const optionKey = bestOption.attributeName();
          const source = this.getOptionValueSource(optionKey);
          if (source === "env") {
            return `environment variable '${bestOption.envVar}'`;
          }
          return `option '${bestOption.flags}'`;
        };
        const message = `error: ${getErrorMessage(option)} cannot be used with ${getErrorMessage(conflictingOption)}`;
        this.error(message, { code: "commander.conflictingOption" });
      }
      /**
       * Unknown option `flag`.
       *
       * @param {string} flag
       * @private
       */
      unknownOption(flag) {
        if (this._allowUnknownOption) return;
        let suggestion = "";
        if (flag.startsWith("--") && this._showSuggestionAfterError) {
          let candidateFlags = [];
          let command = this;
          do {
            const moreFlags = command.createHelp().visibleOptions(command).filter((option) => option.long).map((option) => option.long);
            candidateFlags = candidateFlags.concat(moreFlags);
            command = command.parent;
          } while (command && !command._enablePositionalOptions);
          suggestion = suggestSimilar(flag, candidateFlags);
        }
        const message = `error: unknown option '${flag}'${suggestion}`;
        this.error(message, { code: "commander.unknownOption" });
      }
      /**
       * Excess arguments, more than expected.
       *
       * @param {string[]} receivedArgs
       * @private
       */
      _excessArguments(receivedArgs) {
        if (this._allowExcessArguments) return;
        const expected = this.registeredArguments.length;
        const s = expected === 1 ? "" : "s";
        const forSubcommand = this.parent ? ` for '${this.name()}'` : "";
        const message = `error: too many arguments${forSubcommand}. Expected ${expected} argument${s} but got ${receivedArgs.length}.`;
        this.error(message, { code: "commander.excessArguments" });
      }
      /**
       * Unknown command.
       *
       * @private
       */
      unknownCommand() {
        const unknownName = this.args[0];
        let suggestion = "";
        if (this._showSuggestionAfterError) {
          const candidateNames = [];
          this.createHelp().visibleCommands(this).forEach((command) => {
            candidateNames.push(command.name());
            if (command.alias()) candidateNames.push(command.alias());
          });
          suggestion = suggestSimilar(unknownName, candidateNames);
        }
        const message = `error: unknown command '${unknownName}'${suggestion}`;
        this.error(message, { code: "commander.unknownCommand" });
      }
      /**
       * Get or set the program version.
       *
       * This method auto-registers the "-V, --version" option which will print the version number.
       *
       * You can optionally supply the flags and description to override the defaults.
       *
       * @param {string} [str]
       * @param {string} [flags]
       * @param {string} [description]
       * @return {(this | string | undefined)} `this` command for chaining, or version string if no arguments
       */
      version(str, flags, description) {
        if (str === void 0) return this._version;
        this._version = str;
        flags = flags || "-V, --version";
        description = description || "output the version number";
        const versionOption = this.createOption(flags, description);
        this._versionOptionName = versionOption.attributeName();
        this._registerOption(versionOption);
        this.on("option:" + versionOption.name(), () => {
          this._outputConfiguration.writeOut(`${str}
`);
          this._exit(0, "commander.version", str);
        });
        return this;
      }
      /**
       * Set the description.
       *
       * @param {string} [str]
       * @param {object} [argsDescription]
       * @return {(string|Command)}
       */
      description(str, argsDescription) {
        if (str === void 0 && argsDescription === void 0)
          return this._description;
        this._description = str;
        if (argsDescription) {
          this._argsDescription = argsDescription;
        }
        return this;
      }
      /**
       * Set the summary. Used when listed as subcommand of parent.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      summary(str) {
        if (str === void 0) return this._summary;
        this._summary = str;
        return this;
      }
      /**
       * Set an alias for the command.
       *
       * You may call more than once to add multiple aliases. Only the first alias is shown in the auto-generated help.
       *
       * @param {string} [alias]
       * @return {(string|Command)}
       */
      alias(alias) {
        if (alias === void 0) return this._aliases[0];
        let command = this;
        if (this.commands.length !== 0 && this.commands[this.commands.length - 1]._executableHandler) {
          command = this.commands[this.commands.length - 1];
        }
        if (alias === command._name)
          throw new Error("Command alias can't be the same as its name");
        const matchingCommand = this.parent?._findCommand(alias);
        if (matchingCommand) {
          const existingCmd = [matchingCommand.name()].concat(matchingCommand.aliases()).join("|");
          throw new Error(
            `cannot add alias '${alias}' to command '${this.name()}' as already have command '${existingCmd}'`
          );
        }
        command._aliases.push(alias);
        return this;
      }
      /**
       * Set aliases for the command.
       *
       * Only the first alias is shown in the auto-generated help.
       *
       * @param {string[]} [aliases]
       * @return {(string[]|Command)}
       */
      aliases(aliases) {
        if (aliases === void 0) return this._aliases;
        aliases.forEach((alias) => this.alias(alias));
        return this;
      }
      /**
       * Set / get the command usage `str`.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      usage(str) {
        if (str === void 0) {
          if (this._usage) return this._usage;
          const args = this.registeredArguments.map((arg) => {
            return humanReadableArgName(arg);
          });
          return [].concat(
            this.options.length || this._helpOption !== null ? "[options]" : [],
            this.commands.length ? "[command]" : [],
            this.registeredArguments.length ? args : []
          ).join(" ");
        }
        this._usage = str;
        return this;
      }
      /**
       * Get or set the name of the command.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      name(str) {
        if (str === void 0) return this._name;
        this._name = str;
        return this;
      }
      /**
       * Set the name of the command from script filename, such as process.argv[1],
       * or require.main.filename, or __filename.
       *
       * (Used internally and public although not documented in README.)
       *
       * @example
       * program.nameFromFilename(require.main.filename);
       *
       * @param {string} filename
       * @return {Command}
       */
      nameFromFilename(filename) {
        this._name = path.basename(filename, path.extname(filename));
        return this;
      }
      /**
       * Get or set the directory for searching for executable subcommands of this command.
       *
       * @example
       * program.executableDir(__dirname);
       * // or
       * program.executableDir('subcommands');
       *
       * @param {string} [path]
       * @return {(string|null|Command)}
       */
      executableDir(path2) {
        if (path2 === void 0) return this._executableDir;
        this._executableDir = path2;
        return this;
      }
      /**
       * Return program help documentation.
       *
       * @param {{ error: boolean }} [contextOptions] - pass {error:true} to wrap for stderr instead of stdout
       * @return {string}
       */
      helpInformation(contextOptions) {
        const helper = this.createHelp();
        if (helper.helpWidth === void 0) {
          helper.helpWidth = contextOptions && contextOptions.error ? this._outputConfiguration.getErrHelpWidth() : this._outputConfiguration.getOutHelpWidth();
        }
        return helper.formatHelp(this, helper);
      }
      /**
       * @private
       */
      _getHelpContext(contextOptions) {
        contextOptions = contextOptions || {};
        const context2 = { error: !!contextOptions.error };
        let write;
        if (context2.error) {
          write = (arg) => this._outputConfiguration.writeErr(arg);
        } else {
          write = (arg) => this._outputConfiguration.writeOut(arg);
        }
        context2.write = contextOptions.write || write;
        context2.command = this;
        return context2;
      }
      /**
       * Output help information for this command.
       *
       * Outputs built-in help, and custom text added using `.addHelpText()`.
       *
       * @param {{ error: boolean } | Function} [contextOptions] - pass {error:true} to write to stderr instead of stdout
       */
      outputHelp(contextOptions) {
        let deprecatedCallback;
        if (typeof contextOptions === "function") {
          deprecatedCallback = contextOptions;
          contextOptions = void 0;
        }
        const context2 = this._getHelpContext(contextOptions);
        this._getCommandAndAncestors().reverse().forEach((command) => command.emit("beforeAllHelp", context2));
        this.emit("beforeHelp", context2);
        let helpInformation = this.helpInformation(context2);
        if (deprecatedCallback) {
          helpInformation = deprecatedCallback(helpInformation);
          if (typeof helpInformation !== "string" && !Buffer.isBuffer(helpInformation)) {
            throw new Error("outputHelp callback must return a string or a Buffer");
          }
        }
        context2.write(helpInformation);
        if (this._getHelpOption()?.long) {
          this.emit(this._getHelpOption().long);
        }
        this.emit("afterHelp", context2);
        this._getCommandAndAncestors().forEach(
          (command) => command.emit("afterAllHelp", context2)
        );
      }
      /**
       * You can pass in flags and a description to customise the built-in help option.
       * Pass in false to disable the built-in help option.
       *
       * @example
       * program.helpOption('-?, --help' 'show help'); // customise
       * program.helpOption(false); // disable
       *
       * @param {(string | boolean)} flags
       * @param {string} [description]
       * @return {Command} `this` command for chaining
       */
      helpOption(flags, description) {
        if (typeof flags === "boolean") {
          if (flags) {
            this._helpOption = this._helpOption ?? void 0;
          } else {
            this._helpOption = null;
          }
          return this;
        }
        flags = flags ?? "-h, --help";
        description = description ?? "display help for command";
        this._helpOption = this.createOption(flags, description);
        return this;
      }
      /**
       * Lazy create help option.
       * Returns null if has been disabled with .helpOption(false).
       *
       * @returns {(Option | null)} the help option
       * @package
       */
      _getHelpOption() {
        if (this._helpOption === void 0) {
          this.helpOption(void 0, void 0);
        }
        return this._helpOption;
      }
      /**
       * Supply your own option to use for the built-in help option.
       * This is an alternative to using helpOption() to customise the flags and description etc.
       *
       * @param {Option} option
       * @return {Command} `this` command for chaining
       */
      addHelpOption(option) {
        this._helpOption = option;
        return this;
      }
      /**
       * Output help information and exit.
       *
       * Outputs built-in help, and custom text added using `.addHelpText()`.
       *
       * @param {{ error: boolean }} [contextOptions] - pass {error:true} to write to stderr instead of stdout
       */
      help(contextOptions) {
        this.outputHelp(contextOptions);
        let exitCode = process2.exitCode || 0;
        if (exitCode === 0 && contextOptions && typeof contextOptions !== "function" && contextOptions.error) {
          exitCode = 1;
        }
        this._exit(exitCode, "commander.help", "(outputHelp)");
      }
      /**
       * Add additional text to be displayed with the built-in help.
       *
       * Position is 'before' or 'after' to affect just this command,
       * and 'beforeAll' or 'afterAll' to affect this command and all its subcommands.
       *
       * @param {string} position - before or after built-in help
       * @param {(string | Function)} text - string to add, or a function returning a string
       * @return {Command} `this` command for chaining
       */
      addHelpText(position2, text) {
        const allowedValues = ["beforeAll", "before", "after", "afterAll"];
        if (!allowedValues.includes(position2)) {
          throw new Error(`Unexpected value for position to addHelpText.
Expecting one of '${allowedValues.join("', '")}'`);
        }
        const helpEvent = `${position2}Help`;
        this.on(helpEvent, (context2) => {
          let helpStr;
          if (typeof text === "function") {
            helpStr = text({ error: context2.error, command: context2.command });
          } else {
            helpStr = text;
          }
          if (helpStr) {
            context2.write(`${helpStr}
`);
          }
        });
        return this;
      }
      /**
       * Output help information if help flags specified
       *
       * @param {Array} args - array of options to search for help flags
       * @private
       */
      _outputHelpIfRequested(args) {
        const helpOption = this._getHelpOption();
        const helpRequested = helpOption && args.find((arg) => helpOption.is(arg));
        if (helpRequested) {
          this.outputHelp();
          this._exit(0, "commander.helpDisplayed", "(outputHelp)");
        }
      }
    };
    function incrementNodeInspectorPort(args) {
      return args.map((arg) => {
        if (!arg.startsWith("--inspect")) {
          return arg;
        }
        let debugOption;
        let debugHost = "127.0.0.1";
        let debugPort = "9229";
        let match;
        if ((match = arg.match(/^(--inspect(-brk)?)$/)) !== null) {
          debugOption = match[1];
        } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+)$/)) !== null) {
          debugOption = match[1];
          if (/^\d+$/.test(match[3])) {
            debugPort = match[3];
          } else {
            debugHost = match[3];
          }
        } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+):(\d+)$/)) !== null) {
          debugOption = match[1];
          debugHost = match[3];
          debugPort = match[4];
        }
        if (debugOption && debugPort !== "0") {
          return `${debugOption}=${debugHost}:${parseInt(debugPort) + 1}`;
        }
        return arg;
      });
    }
    exports.Command = Command2;
  }
});

// node_modules/.pnpm/commander@12.1.0/node_modules/commander/index.js
var require_commander = __commonJS({
  "node_modules/.pnpm/commander@12.1.0/node_modules/commander/index.js"(exports) {
    var { Argument: Argument2 } = require_argument();
    var { Command: Command2 } = require_command();
    var { CommanderError: CommanderError2, InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var { Help: Help2 } = require_help();
    var { Option: Option2 } = require_option();
    exports.program = new Command2();
    exports.createCommand = (name) => new Command2(name);
    exports.createOption = (flags, description) => new Option2(flags, description);
    exports.createArgument = (name, description) => new Argument2(name, description);
    exports.Command = Command2;
    exports.Option = Option2;
    exports.Argument = Argument2;
    exports.Help = Help2;
    exports.CommanderError = CommanderError2;
    exports.InvalidArgumentError = InvalidArgumentError2;
    exports.InvalidOptionArgumentError = InvalidArgumentError2;
  }
});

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

// src/util/readJsonStrict.ts
import { readFile as readFile2 } from "node:fs/promises";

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
  pipe(target2) {
    return ZodPipeline.create(this, target2);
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
    const rest2 = this._def.rest;
    if (!rest2 && ctx.data.length > this._def.items.length) {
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
  rest(rest2) {
    return new _ZodTuple({
      ...this._def,
      rest: rest2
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
var NEW_PROJECT_LOCALE = "en";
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

// src/util/readJsonStrict.ts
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

// src/util/atomicWrite.ts
import { writeFile, rename, mkdir, rm } from "node:fs/promises";
import { dirname as dirname2 } from "node:path";
var counter = 0;
async function writeFileAtomic(target2, data) {
  await mkdir(dirname2(target2), { recursive: true });
  const tmp = `${target2}.${process.pid}.${counter++}.tmp`;
  try {
    await writeFile(tmp, data, { encoding: "utf8", flag: "wx" });
    await rename(tmp, target2);
  } catch (error) {
    await rm(tmp, { force: true });
    throw error;
  }
}

// src/drift/hash.ts
import { createHash } from "node:crypto";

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
function uniqueNames(names2, slots) {
  return [...new Set(names2.filter((n) => slots.includes(n.slot)).map((n) => n.name))];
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
    const names2 = [...this.names].sort((a, b) => a.offset - b.offset);
    return {
      owned: this.owned,
      normalized: tokens.map((t) => t.value).join(" "),
      references: tokens.filter((t) => t.value.startsWith("@")).map((t) => ({ slug: t.value.slice(1), offset: t.offset })),
      literals: tokens.filter((t) => t.value.startsWith('"')).map((t) => JSON.parse(t.value)),
      ir,
      calls: [...this.calls].sort((a, b) => a.offset - b.offset),
      predicates: names2.filter((n) => n.slot === "predicate"),
      names: names2,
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
  nested(parse2) {
    if (++this.depth > MAX_DEPTH) throw new NotationError(this.offset(), "nesting");
    const result = parse2();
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
      const names2 = [this.identifier()];
      while (this.accept(",")) names2.push(this.identifier());
      this.expect("}");
      this.out.constants.push(...names2);
      atom = `{ ${names2.join(" , ")} }`;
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
function reverse(table2) {
  return new Map(Object.entries(table2).map(([name, word]) => [word, name]));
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
      const names2 = [this.name().name];
      while (this.accept(",")) names2.push(this.name().name);
      this.expect("}");
      this.out.constants.push(...names2);
      atom = `{ ${names2.join(" , ")} }`;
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
function boundNames(kind, mode, names2) {
  if (mode !== "feature") return [];
  if (kind === "when") return uniqueNames(names2, ["argument", "result"]);
  if (kind === "where") return uniqueNames(names2, ["argument", "operand", "forall"]);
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

// src/feature/notation.ts
function parseLine(feature, kind, text) {
  if (text.startsWith("formal: ")) throw new NotationError(0, "formal: ", "E_LEGACY_PREFIX");
  return parseNotation(kind, text, {
    version: 2,
    mode: "feature",
    language: feature.notationLanguage
  });
}
function irOf(feature, kind, text) {
  try {
    return parseLine(feature, kind, text).ir;
  } catch (e) {
    if (!(e instanceof NotationError)) throw e;
    return "#invalid: " + text;
  }
}
function syncIr(feature, sync) {
  return [
    irOf(feature, "when", sync.when),
    sync.where === void 0 ? null : irOf(feature, "where", sync.where),
    sync.then.map((line) => irOf(feature, "then", line))
  ];
}
function syncKey(feature, sync) {
  const aliases = new Map(
    Object.entries(feature.conceptNames ?? {}).map(([name, slug3]) => [name.normalize("NFC"), slug3])
  );
  const replace = (line) => line.replace(
    /"(?:[^"\\]|\\.)*"|([\p{L}_][\p{L}\p{M}\p{N}_]*) (?=\. )/gu,
    (match, name) => name && aliases.has(name) ? "@" + aliases.get(name) + " " : match
  );
  return JSON.stringify(
    syncIr(feature, sync),
    (_, value2) => typeof value2 === "string" ? replace(value2) : value2
  );
}
function featureContract(feature) {
  return JSON.stringify({
    purpose: feature.purpose ?? "",
    concepts: [...feature.concepts].sort(),
    conceptNames: Object.entries(feature.conceptNames ?? {}).map(([name, slug3]) => [name.normalize("NFC"), slug3]).sort(),
    syncs: (feature.syncs ?? []).map((sync) => syncIr(feature, sync)),
    operationalPrinciple: (feature.operationalPrinciple ?? []).map(
      (line) => irOf(feature, "operationalPrinciple", line)
    )
  });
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
  E_KEYWORD_LANGUAGE: ([x, y, table2, doc]) => `${withTopic(x)} ${table2} \uD45C\uC758 \uC608\uC57D\uC5B4\uC785\uB2C8\uB2E4 \u2014 \uC774 \uBB38\uC11C(${doc})\uB294 ${y}`,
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
  E_KEYWORD_LANGUAGE: ([x, y, table2, doc]) => `${x} is a reserved word of the ${table2} table \u2014 this document (${doc}) uses ${y}`,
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
function duplicateIndexes(names2) {
  const seen = /* @__PURE__ */ new Set();
  return names2.flatMap((name, i) => {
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
function arityWarnings(entries) {
  const declared = /* @__PURE__ */ new Map();
  for (const d of entries.flatMap((e) => e.parsed?.declared ?? []))
    if (!declared.has(d.name)) declared.set(d.name, d.arity);
  return entries.filter((e) => RULE_KINDS.has(e.kind)).flatMap(
    (entry2) => (entry2.parsed?.calls ?? []).flatMap((call) => {
      const arity = call.target === void 0 ? declared.get(call.name) : void 0;
      return arity === void 0 || arity === call.arity ? [] : [
        {
          field: entry2.field,
          position: position(entry2, call.offset),
          code: "W_ARITY",
          detail: [call.name, String(arity), String(call.arity)]
        }
      ];
    })
  );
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
var principleList = (principle) => typeof principle === "string" ? principle.trim() ? [principle] : [] : [...principle];
function escapeLegacyMarkers(before, next) {
  if (before.notationVersion || next.notationVersion !== 1) return;
  const escape = (old2, text) => (text.startsWith(FORMAL) || text.startsWith(PLAIN)) && old2.includes(text) ? PLAIN + text : text;
  const list = (old2, items) => items.map((text) => escape(old2, text));
  next.state.managed = list(before.state.managed, next.state.managed);
  next.actions.allow = list(before.actions.allow, next.actions.allow);
  next.actions.restrict = list(before.actions.restrict, next.actions.restrict);
  next.principle.immutableRules = list(
    before.principle.immutableRules,
    next.principle.immutableRules
  );
  const previous = before.principle.operationalPrinciple;
  const old = typeof previous === "string" ? [previous] : previous;
  const principle = next.principle.operationalPrinciple;
  next.principle.operationalPrinciple = typeof principle === "string" ? escape(old, principle) : list(old, principle);
}
function flipMarkersToV2(before, next) {
  const fromLegacy = before.notationVersion === void 0 || before.notationVersion === 1;
  if (!fromLegacy || next.notationVersion !== 2) return next;
  const flip = (old, raw) => {
    if (!old.includes(raw)) return raw;
    const value2 = ruleValue(before, raw);
    return value2.formal ? value2.text : PLAIN + value2.text;
  };
  const list = (old, items) => items.map((raw) => flip(old, raw));
  return {
    ...next,
    state: { ...next.state, managed: list(before.state.managed, next.state.managed) },
    actions: {
      ...next.actions,
      allow: list(before.actions.allow, next.actions.allow),
      restrict: list(before.actions.restrict, next.actions.restrict)
    },
    principle: {
      ...next.principle,
      immutableRules: list(before.principle.immutableRules, next.principle.immutableRules),
      operationalPrinciple: list(
        principleList(before.principle.operationalPrinciple),
        principleList(next.principle.operationalPrinciple)
      )
    }
  };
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
function notationWarnings(c, locale = "ko") {
  if (c.notationVersion !== 2) return [];
  return arityWarnings(notationEntries(c, locale)).map((issue) => toIssue(issue, locale));
}
function legacyIssues(c, knownSlugs, locale) {
  const issues = [];
  const ko2 = locale === "ko";
  const known = knownSlugs && /* @__PURE__ */ new Set([c.slug, ...knownSlugs]);
  function unique2(field, names2, suffix = "") {
    for (const i of duplicateIndexes(names2))
      issues.push({
        field: `${field}[${i}]${suffix}`,
        position: 1,
        message: ko2 ? "\uBE44\uC5B4 \uC788\uAC70\uB098 \uC911\uBCF5\uB41C \uC774\uB984\uC785\uB2C8\uB2E4" : "Empty or duplicate name"
      });
  }
  const parameters = c.typeParameters ?? [];
  unique2("typeParameters", parameters);
  unique2(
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

// src/drift/hash.ts
var CONTRACT_HASH_VERSION = 5;
function fingerprint(version, serialized) {
  const digest = createHash("sha256").update(serialized).digest("hex").slice(0, 12);
  return `${version}:${digest}`;
}
function featureHash(feature) {
  return fingerprint(CONTRACT_HASH_VERSION, featureContract(feature));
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
function hashVersion(hash) {
  const m = /^(\d+):/.exec(hash);
  return m ? Number(m[1]) : 1;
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
async function recordAttest(root, concept, result, evidence = {}) {
  return recordAttestFor(root, concept.slug, contractHash(concept), result, evidence);
}
async function recordAttestFor(root, key, hash, result, evidence) {
  const entry2 = AttestEntry.parse({
    hash,
    result,
    at: (/* @__PURE__ */ new Date()).toISOString(),
    ...evidence.compared && evidence.compared.length > 0 ? { compared: evidence.compared } : {},
    ...evidence.note ? { note: evidence.note } : {}
  });
  const next = { ...await readAttestLogStrict(root), [key]: entry2 };
  await writeFileAtomic(cpPaths(root).attestFile, JSON.stringify(next, null, 2) + "\n");
  return entry2;
}
function freshPassAttest(log, concept) {
  const entry2 = log[concept.slug];
  return !!entry2 && entry2.result === "pass" && sameContractHash(entry2.hash, contractHash(concept), concept);
}

// src/concept/attestScope.ts
var COMPARED_ALL = "all";
function resolveComparedScope(slug3, requested, knownSlugs, scope = { related: [], requiresAll: true }, locale = "ko") {
  const others = knownSlugs.filter((s) => s !== slug3);
  if (requested.includes(slug3)) {
    throw new Error(
      locale === "ko" ? `--compared\uC5D0 \uC790\uAE30 \uC790\uC2E0(${slug3})\uC740 \uB123\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4 \u2014 \uC815\uD569\uC131 \uAC80\uC0AC\uB294 \uB2E4\uB978 \uAC1C\uB150\uACFC \uACAC\uC8FC\uB294 \uAC83\uC785\uB2C8\uB2E4` : `--compared cannot include the concept itself (${slug3}). Compare it with other concepts.`
    );
  }
  const known = new Set(knownSlugs);
  const unknown = requested.filter((s) => s !== COMPARED_ALL && !known.has(s));
  if (unknown.length > 0) {
    throw new Error(
      locale === "ko" ? `--compared\uC5D0\uC11C \uCC3E\uC744 \uC218 \uC5C6\uB294 \uAC1C\uB150\uC774 \uC788\uC2B5\uB2C8\uB2E4: ${unknown.join(", ")}` : `--compared has unknown concept slug(s): ${unknown.join(", ")}`
    );
  }
  if (requested.includes(COMPARED_ALL)) return [...others];
  const requestedSet = new Set(requested);
  const required = scope.requiresAll ? others : scope.related.filter((s) => s !== slug3);
  const missing = required.filter((s) => !requestedSet.has(s));
  if (missing.length > 0) {
    const target2 = slug3.startsWith("feature:") ? "--feature " + slug3.slice("feature:".length) : slug3;
    if (locale === "en") {
      const hint = scope.requiresAll ? "Compare against all other concepts." : `Run compare-scope ${target2} to list the required comparisons.`;
      throw new Error(
        `--compared is missing ${missing.join(", ")}. ${hint} Use --compared all to include every other concept.`
      );
    }
    throw new Error(
      scope.requiresAll ? `--compared \uBC94\uC704\uAC00 \uC881\uC2B5\uB2C8\uB2E4 \u2014 \uACAC\uC8FC\uC9C0 \uC54A\uC740 \uAC1C\uB150: ${missing.join(", ")}. \uBE44\uAD50 \uB300\uC0C1\uC774 \uC5C6\uAC70\uB098 \uC911\uBCF5 \uC815\uB9AC \uC2E4\uD589\uC774\uBA74 \uB2E4\uB978 \uBAA8\uB4E0 \uAC1C\uB150\uACFC \uACAC\uC90D\uB2C8\uB2E4(--compared all \uB85C \uC804\uBD80\uB97C \uC9C0\uC815\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4)` : `--compared \uBC94\uC704\uAC00 \uC881\uC2B5\uB2C8\uB2E4 \u2014 \uACAC\uC8FC\uC9C0 \uC54A\uC740 \uBE44\uAD50 \uB300\uC0C1: ${missing.join(", ")}. \uBE44\uAD50 \uB300\uC0C1\uC740 compare-scope ${target2} \uB85C \uD655\uC778\uD569\uB2C8\uB2E4(--compared all \uB85C \uC804\uBD80\uB97C \uC9C0\uC815\uD560 \uC218\uB3C4 \uC788\uC2B5\uB2C8\uB2E4)`
    );
  }
  return [...new Set(requested)];
}

// src/store/conceptStore.ts
import { readFile as readFile4 } from "node:fs/promises";
import { join as join4, relative as relative2, resolve as resolve2 } from "node:path";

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
function parseConcept(input) {
  return ConceptSchema.parse(input);
}

// src/concept/pendingConflicts.ts
var PendingConflictsSchema = external_exports.record(external_exports.string(), external_exports.string());
function readPendingConflictsStrict(root) {
  return readJsonRecordStrict(cpPaths(root).pendingConflicts, PendingConflictsSchema, root, {
    ko: "\uCDA9\uB3CC \uC0AC\uC720 \uAE30\uB85D \uD30C\uC77C",
    en: "conflict log"
  });
}
async function setPendingConflict(root, slug3, reason) {
  const current = await readPendingConflictsStrict(root);
  const next = { ...current, [slug3]: reason };
  await writeFileAtomic(cpPaths(root).pendingConflicts, JSON.stringify(next, null, 2) + "\n");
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
var NOT_CODE = /* @__PURE__ */ new Set(["JavaScript", "TypeScript", "GitHub", "GitLab", "YouTube", "iPhone"]);
function overlaps(spans, start, end) {
  return spans.some((s) => start < s.end && end > s.start);
}
function scanText(text) {
  const spans = PATTERNS2.reduce((claimed, pattern) => {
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
function scannedTexts({ parsed, criterion, text }) {
  if (parsed) return parsed.literals;
  if (criterion) return [criterion.text];
  return [text];
}
function scanList(field, items) {
  return items.flatMap((text, i) => scanField(`${field}[${i}]`, text));
}
function findImplementationLeaks(concept, locale = "ko") {
  const { description: d, purpose: p, actions: a, principle: r } = concept;
  return [
    ...scanField("description.definition", d.definition),
    ...scanField("description.analogy", d.analogy),
    ...scanList("description.components", d.components),
    ...scanField("description.example", d.example),
    // 검증된 도메인 호출과 참조, 기준 줄의 판정 이름은 구현 표기가 아니다. 사유·문자열·문장과 평문은 검사한다.
    ...notationEntries(concept, locale).flatMap(
      (entry2) => scannedTexts(entry2).flatMap((value2) => scanField(entry2.field, value2))
    ),
    // 맞물림 이름은 1판 전용이다 — 2판 개념의 sync 칸은 그 자체가 표기 결격이다.
    ...(concept.notationVersion === 2 ? [] : concept.sync ?? []).flatMap(
      (s, i) => scanField(`sync[${i}].name`, s.name)
    ),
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
function mentionAt(text, slug3) {
  const escaped = slug3.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`(?<![A-Za-z0-9-])${escaped}(?![A-Za-z0-9-])`).exec(text);
  return match ? match.index : -1;
}
function mentions(text, slug3) {
  return mentionAt(text, slug3) >= 0;
}
function ruleReferences(c, knownSlugs, locale = "ko") {
  const others = knownSlugs.filter((s) => s !== c.slug).sort((a, b) => b.length - a.length);
  return ruleEntries(c, locale).flatMap(
    ({ field, text, formal, parsed }) => others.filter(
      (slug3) => formal ? parsed?.references.some((ref) => ref.slug === slug3) : mentions(text, slug3)
    ).map((slug3) => ({ field, slug: slug3 }))
  );
}
var isV1 = (c) => c.notationVersion === void 0 || c.notationVersion === 1;
function findConceptReferences(c, known, locale = "ko") {
  if (!isV1(c)) return [];
  const restricted = known.filter(
    (target2) => c.atomic || typeof target2 === "string" || !target2.atomic
  );
  return ruleReferences(c, restricted.map(slugOf), locale);
}
function describeConceptReference(f, locale = "ko") {
  return locale === "ko" ? `${f.field} \u2014 "${f.slug}" \uCC38\uC870\uB294 \uBE44\uC6D0\uC790 \uAC1C\uB150\uC5D0\uC11C \uC6D0\uC790 \uAC1C\uB150\uC744 \uAC00\uB9AC\uD0AC \uB54C\uB9CC \uD5C8\uC6A9\uB429\uB2C8\uB2E4. \uC5ED\uD560 \uACBD\uACC4\uB294 actions.interaction\uC5D0, \uC0AC\uAC74 \uC5F0\uACB0\uC740 sync\uC5D0 \uC801\uC73C\uC138\uC694.` : `${f.field} \u2014 a rule may reference another concept ("${f.slug}") only from a non-atomic concept to an atomic one. Describe boundaries in actions.interaction and event connections in sync.`;
}
var listFields = (field, items) => items.map((text, i) => ({ field: `${field}[${i}]`, text }));
function plainFields(c) {
  const { description: d, purpose: p } = c;
  return [
    { field: "description.definition", text: d.definition },
    ...listFields("description.components", d.components),
    { field: "description.analogy", text: d.analogy },
    { field: "description.example", text: d.example },
    { field: "purpose.reason", text: p.reason },
    ...listFields("purpose.benefits", p.benefits),
    { field: "purpose.vision", text: p.vision },
    ...listFields("purpose.painPoints", p.painPoints)
  ];
}
var relationFields = (c) => [
  { field: "actions.interaction", text: c.actions.interaction },
  ...listFields("relations.related", c.relations.related)
];
function textMentions(field, text, start, others) {
  return others.flatMap((slug3) => {
    const at2 = mentionAt(text, slug3);
    return at2 < 0 ? [] : [{ field, slug: slug3, position: 1 + start + at2, text }];
  }).sort((a, b) => a.position - b.position);
}
var fieldMentions = (fields, others) => fields.flatMap(({ field, text }) => textMentions(field, text, 0, others));
function criterionMentions(entry2, others) {
  if (!entry2.criterion) return [];
  const start = entry2.text.indexOf(":") + 1;
  return textMentions(entry2.field, entry2.text.slice(start), entry2.prefixLength + start, others);
}
function entryMentions(entry2, others) {
  const { field, text, prefixLength } = entry2;
  if (!entry2.formal) return textMentions(field, text, prefixLength, others);
  const refs = entry2.parsed?.references ?? [];
  return others.flatMap((slug3) => {
    const ref = refs.find((r) => r.slug === slug3);
    return ref ? [{ field, slug: slug3, position: 1 + prefixLength + ref.offset, text }] : [];
  }).sort((a, b) => a.position - b.position);
}
var otherSlugs = (c, known) => [...new Set(known.map(slugOf))].filter((s) => s !== c.slug).sort((a, b) => b.length - a.length);
var toIssue2 = (code, locale) => ({ field, slug: slug3, position: position2 }) => ({
  field,
  position: position2,
  code,
  message: notationMessage(code, [slug3, field], locale)
});
function conceptReferenceIssues(c, known, locale = "ko") {
  if (c.notationVersion !== 2) return [];
  const others = otherSlugs(c, known);
  return [
    ...fieldMentions(plainFields(c), others),
    ...notationEntries(c, locale).flatMap((entry2) => criterionMentions(entry2, others)),
    ...fieldMentions(relationFields(c), others)
  ].map(toIssue2("E_CONCEPT_REFERENCE", locale));
}
function v1ReferenceSpots(c, known, locale = "ko") {
  if (!isV1(c)) return [];
  const others = otherSlugs(c, known);
  return [
    ...fieldMentions(plainFields(c), others),
    ...notationEntries(c, locale).flatMap((entry2) => entryMentions(entry2, others)),
    ...fieldMentions(relationFields(c), others)
  ];
}
function v1ReferenceWarnings(c, known, locale = "ko") {
  const key = (f) => `${f.field}
${f.slug}`;
  const blocked = new Set(findConceptReferences(c, known, locale).map(key));
  return v1ReferenceSpots(c, known, locale).filter((spot) => !blocked.has(key(spot))).map(toIssue2("W_V1_REFERENCE", locale));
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
var DEDUPE_SIMILARITY_MIN = 0.6;
var DEDUPE_MIN_RULE_CHARS = 12;
var DEDUPE_TERM_MIN_CONCEPTS = 2;
var DEDUPE_PHRASE_MIN_CONCEPTS = 4;
var DEDUPE_MAX_PHRASES = 30;
var DEDUPE_OWNER_MARGIN = 0.1;

// src/concept/shape.ts
var TERM_FRAME = /* @__PURE__ */ new Set(["term", "role"]);
var BEHAVIOR_FRAME = /* @__PURE__ */ new Set(["behavior", "feature", "permission"]);
function framesOf(c) {
  return {
    term: c.category.some((k) => TERM_FRAME.has(k)),
    behavior: c.category.some((k) => BEHAVIOR_FRAME.has(k)),
    hasTerm: c.category.includes("term"),
    v2: c.notationVersion === 2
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
  // 2판 개념의 맞물림은 기능에 둔다 — 칸이 있으면 표기 결격(E_SYNC_IN_CONCEPT)이고 여기서도 분류 밖 칸이다.
  { field: "sync", filled: (c) => !!c.sync?.length, allowed: (f) => f.behavior && !f.v2 },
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
function ruleSentences(c, locale = "ko") {
  return notationEntries(c, locale).filter(
    (e) => e.formal || c.notationVersion === 2 || e.kind !== "managed" && e.kind !== "operationalPrinciple"
  ).map(({ field, text }) => ({ field, text }));
}
function conceptBodyChars(c) {
  const { sources: _sources, codeLinks: _codeLinks, ...body } = c;
  return JSON.stringify(body, null, 2).length;
}
function lengthWarnings(c, t, locale) {
  const rules = ruleSentences(c, locale).filter((r) => r.text.trim().length > RULE_MAX_CHARS).map((r) => t.shapeRuleTooLong(r.field, r.text.trim().length, RULE_MAX_CHARS));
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
function historyWarnings(c, t, locale) {
  return ruleSentences(c, locale).flatMap((r) => {
    const token = findRuleHistory(r.text);
    return token ? [t.shapeRuleHistory(r.field, token)] : [];
  });
}
function findShapeWarnings(c, locale = "ko") {
  const t = conceptToolText[locale];
  return [
    ...fieldWarnings(c, framesOf(c), t),
    ...lengthWarnings(c, t, locale),
    ...historyWarnings(c, t, locale)
  ];
}

// src/concept/quality.ts
var MIN_RULE_LENGTH = 10;
var ENFORCEABLE = /* @__PURE__ */ new Set(["allow", "restrict", "immutableRules"]);
function checkTermConcept(c) {
  return c.description.example.trim() === "" ? [
    "term concept requires a non-empty description.example (a term's contract is definition + example)"
  ] : [];
}
function hasPrinciple(c, entries) {
  if (c.notationVersion === 2)
    return entries.some((e) => e.kind === "operationalPrinciple" && e.formal);
  const lines = c.principle.operationalPrinciple;
  const principle = ruleValue(c, typeof lines === "string" ? lines : lines[0] ?? "");
  return principle.formal || principle.text.trim().length >= MIN_RULE_LENGTH;
}
var countsAsRule = (c, e) => e.formal || c.notationVersion !== 2;
function ownsState(c, e) {
  if (e.kind !== "managed" || !countsAsRule(c, e)) return false;
  return e.formal ? !!e.parsed?.owned : e.text.trim() !== "";
}
var enforceableRules = (c, entries) => entries.filter((e) => ENFORCEABLE.has(e.kind) && countsAsRule(c, e));
var noPrinciple = (c) => c.notationVersion === 2 ? "no operational principle: principle.operationalPrinciple must have at least one formal scene line (criterion lines do not count)" : `no operational principle: principle.operationalPrinciple must describe one archetypal scenario (>= ${MIN_RULE_LENGTH} chars after trim)`;
function checkFullConcept(c, entries) {
  return [
    ...!entries.some((e) => ownsState(c, e)) ? [
      "no managed state: state.managed must name at least 1 thing this concept owns and its actions change"
    ] : [],
    ...enforceableRules(c, entries).length === 0 ? [
      "no enforceable rule: actions.allow / actions.restrict / principle.immutableRules must contain at least 1 item in total"
    ] : [],
    ...!hasPrinciple(c, entries) ? [noPrinciple(c)] : []
  ];
}
function checkSources(c) {
  return c.sources.length === 0 ? ["no source: sources must name at least 1 origin (code / reference / decision)"] : [];
}
function shortRules(c, entries) {
  if (c.notationVersion === 2) return [];
  return enforceableRules(c, entries).filter((rule) => !rule.formal && rule.text.trim().length < MIN_RULE_LENGTH).map((rule) => `rule too short (< ${MIN_RULE_LENGTH} chars after trim): "${rule.text}"`);
}
function v1MigrationWarnings(c, entries, locale) {
  if (c.notationVersion !== 1) return [];
  const warnings = [];
  function warn(field, code, position2 = 1) {
    warnings.push({ field, position: position2, code, message: notationMessage(code, [], locale) });
  }
  if (c.atomic !== void 0) warn("atomic", "W_V1_ATOMIC");
  if (c.sync !== void 0) warn("sync", "W_V1_SYNC");
  c.category.forEach((category, i) => {
    if (category === "feature") warn(`category[${i}]`, "W_V1_CATEGORY_FEATURE");
  });
  for (const entry2 of entries) {
    if (!entry2.formal && entry2.text.trim()) warn(entry2.field, "W_V1_PLAIN", entry2.prefixLength + 1);
  }
  return warnings;
}
function referenceDeficiencies(c, known, locale) {
  return [
    ...findConceptReferences(c, known, locale).map((f) => describeConceptReference(f, locale)),
    ...conceptReferenceIssues(c, known, locale).map(describeNotationIssue)
  ];
}
function checkConceptQuality(c, known = [], locale = "ko") {
  const entries = ruleEntries(c, locale);
  const termOnly = c.category.length === 1 && c.category[0] === "term";
  const deficiencies = [
    ...termOnly ? checkTermConcept(c) : checkFullConcept(c, entries),
    ...checkSources(c),
    ...notationIssues(c, known.map(slugOf), locale).map(describeNotationIssue),
    ...shortRules(c, entries),
    ...referenceDeficiencies(c, known, locale)
  ];
  const warnings = [
    ...findImplementationLeaks(c, locale).map((leak) => describeLeak(leak, locale)),
    ...findShapeWarnings(c, locale),
    ...notationWarnings(c, locale).map(describeNotationIssue),
    ...v1ReferenceWarnings(c, known, locale).map(describeNotationIssue),
    ...v1MigrationWarnings(c, entries, locale).map(describeNotationIssue)
  ];
  return { ok: deficiencies.length === 0, deficiencies, warnings };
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
import { lstat, readFile as readFile3, readdir as readdir2, rm as rm2 } from "node:fs/promises";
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
function assertAliasesFree(concept, existing, target2, root) {
  const slugs = /* @__PURE__ */ new Set([concept.slug, ...existing.map((e) => e.concept.slug)]);
  const takenBy = /* @__PURE__ */ new Map();
  for (const other of existing) {
    if (resolve2(root, other.rel) === target2) continue;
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
function assertWritable(root, concept, target2, entries) {
  const all = locationsOf(root, entries, concept.slug);
  if (all.length > 1) throw duplicateError(concept.slug, root, all);
  if (all.length === 1 && all[0] !== target2) {
    throw new Error(`Duplicate slug: ${concept.slug} already exists (globally unique)`);
  }
  assertAliasesFree(concept, entries, target2, root);
}
async function persistConcept(root, concept, target2, entries) {
  assertWritable(root, concept, target2, entries);
  await writeFileAtomic(target2, JSON.stringify(concept, null, 2) + "\n");
  return concept;
}
async function validateWrite(root, input, entries) {
  const parsed = parseStoredConcept(input);
  const before = entries.find((e) => e.concept.slug === parsed.slug)?.concept;
  const next = before ? flipMarkersToV2(before, parsed) : parsed;
  if (before) escapeLegacyMarkers(before, next);
  const locale = await readProjectLocale(root);
  return conceptSchemaForWrite(
    entries.map((e) => e.concept.slug),
    locale
  ).parse(next);
}
async function readSingleEntry(root, slug3) {
  const entries = await listConceptEntries(root);
  const matches2 = entries.filter((e) => e.concept.slug === slug3);
  if (matches2.length === 0) return null;
  if (matches2.length > 1) throw duplicateError(slug3, root, locationsOf(root, entries, slug3));
  return { entry: matches2[0], entries };
}
async function rewriteConcept(root, found, input) {
  const target2 = resolve2(root, found.entry.rel);
  return persistConcept(
    root,
    await validateWrite(root, input, found.entries),
    target2,
    found.entries
  );
}
async function findDuplicateSlugs(root) {
  const bySlug = /* @__PURE__ */ new Map();
  for (const e of await listConceptEntries(root)) {
    bySlug.set(e.concept.slug, [...bySlug.get(e.concept.slug) ?? [], e.rel]);
  }
  return [...bySlug.entries()].filter(([, rels]) => rels.length > 1).map(([slug3, rels]) => ({ slug: slug3, rels }));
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
  "notationLanguage",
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
var CLI_ONLY_FIELDS = ["aliases"];
var V1_ONLY_FIELDS = ["atomic", "sync"];
function editableFields(patch, channel) {
  const source = patch;
  const fields = channel === "cli" ? [...EDITABLE_FIELDS, ...CLI_ONLY_FIELDS] : EDITABLE_FIELDS;
  return Object.fromEntries(
    fields.filter(
      (key) => Object.prototype.hasOwnProperty.call(source, key) && source[key] !== void 0
    ).map((key) => [key, source[key]])
  );
}
var writesV2 = (concept, safe) => (safe.notationVersion ?? concept.notationVersion) === 2;
function assertNoV1OnlyFields(concept, safe) {
  const written = V1_ONLY_FIELDS.filter((key) => key in safe && safe[key] !== null);
  if (writesV2(concept, safe) && written.length > 0)
    throw new Error(
      `Version 2 concepts have no ${written.join(" or ")} field \u2014 connections between concepts belong in a feature's sync`
    );
}
var isRemoval = ([key, value2]) => value2 === null && V1_ONLY_FIELDS.includes(key);
function withRemovals(concept, safe, merged) {
  if (!writesV2(concept, safe)) return merged;
  return Object.fromEntries(Object.entries(merged).filter((field) => !isRemoval(field)));
}
function mergeSections(concept, safe) {
  if (!concept.notationVersion && !safe.notationVersion) return safe;
  const merged = { ...safe };
  for (const key of ["actions", "state", "principle"]) {
    const section = safe[key];
    if (section && typeof section === "object" && !Array.isArray(section))
      merged[key] = { ...concept[key], ...section };
  }
  return merged;
}
async function editConceptContent(root, slug3, patch, channel = "viewer") {
  const found = await readSingleEntry(root, slug3);
  if (!found) throw new Error(`Concept not found: ${slug3}`);
  const concept = found.entry.concept;
  const safe = editableFields(patch, channel);
  assertNoV1OnlyFields(concept, safe);
  const downgradedToPending = concept.status === "green";
  const nextStatus = downgradedToPending ? "pending" : concept.status;
  const merged = withRemovals(concept, safe, { ...concept, ...mergeSections(concept, safe) });
  const next = await validateWrite(
    root,
    { ...merged, slug: concept.slug, group: concept.group, status: nextStatus },
    found.entries
  );
  const target2 = resolve2(root, found.entry.rel);
  assertWritable(root, next, target2, found.entries);
  if (!downgradedToPending) {
    return {
      concept: await persistConcept(root, next, target2, found.entries),
      downgradedToPending
    };
  }
  const previous = await readApprovedRaw(root, slug3);
  await saveApprovedSnapshot(root, concept);
  try {
    const saved = await persistConcept(root, next, target2, found.entries);
    return { concept: saved, downgradedToPending };
  } catch (error) {
    await restoreApprovedRaw(root, slug3, previous).catch(() => void 0);
    throw error;
  }
}

// src/drift/safe.ts
function normalizeRel(p) {
  return p.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/{2,}/g, "/").replace(/^\/+/, "");
}

// src/concept/approver.ts
function parseApprover(value2) {
  if (value2 === void 0) return "human";
  const parsed = Approver.safeParse(value2);
  if (!parsed.success) {
    throw new Error(`--by must be human|auto-approver, got: ${String(value2)}`);
  }
  return parsed.data;
}
function collectApprover(value2, previous) {
  if (previous !== void 0) {
    throw new Error(`--by must be given once, got: ${previous}, ${value2}`);
  }
  return value2;
}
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

// src/concept/settleLog.ts
import { relative as relative3 } from "node:path";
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
async function readSettleLogAtRef(root, ref) {
  const rel = normalizeRel(relative3(root, cpPaths(root).settledFile));
  const text = await tryGit(root, ["show", `${ref}:./${rel}`]);
  if (text === null) return {};
  try {
    return SettleLog.parse(JSON.parse(text));
  } catch {
    return {};
  }
}
async function recordSettle(root, concept, from, by) {
  return recordSettleFor(root, concept.slug, contractHash(concept), from, by);
}
async function recordSettleFor(root, key, hash, from, by) {
  const entry2 = SettleEntry.parse({
    hash,
    by,
    from,
    at: (/* @__PURE__ */ new Date()).toISOString()
  });
  const next = { ...await readSettleLogStrict(root), [key]: entry2 };
  await writeFileAtomic(cpPaths(root).settledFile, JSON.stringify(next, null, 2) + "\n");
  return entry2;
}

// src/store/featureStore.ts
import { readFile as readFile5, rm as rm3 } from "node:fs/promises";
import { join as join5, relative as relative4 } from "node:path";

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
function parseFeature(input) {
  return FeatureSchema.parse(input);
}

// src/feature/check.ts
function declarations2(feature, concepts) {
  const members = /* @__PURE__ */ new Map();
  const constants = /* @__PURE__ */ new Set();
  for (const concept of concepts) {
    if (!feature.concepts.includes(concept.slug)) continue;
    const byName = /* @__PURE__ */ new Map();
    for (const entry2 of notationEntries(concept)) {
      for (const declaration of entry2.parsed?.declared ?? []) {
        byName.set(declaration.name, declaration);
        for (const word of declaration.constants) constants.add(word);
      }
    }
    members.set(concept.slug, byName);
  }
  return { members, constants };
}
function checkFeature(feature, concepts, peers = [], locale = "ko") {
  if (feature.notationVersion !== 2) return [];
  const ko2 = locale === "ko";
  const syntax = [];
  const problems = [];
  const warnings = [];
  function issue(field, offset, code, message, list = problems) {
    list.push({
      field,
      position: offset + 1,
      code,
      message,
      severity: list === warnings ? "warning" : "error"
    });
  }
  if (!feature.notationLanguage) {
    issue("notationLanguage", 0, "E_LANGUAGE", notationMessage("E_LANGUAGE", [], locale));
    return problems;
  }
  const { members, constants } = declarations2(feature, concepts);
  const aliases = /* @__PURE__ */ new Map();
  for (const [raw, slug3] of Object.entries(feature.conceptNames ?? {})) {
    const field = "conceptNames." + raw;
    const name = raw.normalize("NFC");
    let valid = false;
    try {
      const parsed = parseNotation("typeParameters", raw, {
        version: 2,
        language: feature.notationLanguage,
        mode: "feature"
      });
      valid = parsed.ir === name && !aliases.has(name);
    } catch (e) {
      if (!(e instanceof NotationError)) throw e;
    }
    if (!valid)
      issue(
        field,
        0,
        "E_BAD_CONCEPT_NAME",
        ko2 ? `\uBD80\uB974\uB294 \uC774\uB984 ${raw}\uC774 \uC774\uB984 \uADDC\uCE59\uC5D0 \uB9DE\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4` : `${raw} is not a valid name`
      );
    if (!feature.concepts.includes(slug3))
      issue(
        field,
        0,
        "E_NAME_NOT_IN_CONCEPTS",
        ko2 ? `${raw}\uC758 \uC774\uB984\uD45C ${slug3}\uAC00 concepts\uC5D0 \uC5C6\uC2B5\uB2C8\uB2E4` : `Slug ${slug3} of ${raw} is not in concepts`
      );
    aliases.set(name, slug3);
  }
  function line(field, kind, text, bound) {
    if (text.startsWith("plain: ")) {
      issue(
        field,
        0,
        "E_PLAIN_IN_FEATURE",
        ko2 ? "\uAE30\uB2A5\uC5D0\uB294 \uD3C9\uBB38 \uD56D\uBAA9\uC744 \uC4F0\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4" : "Features have no plain entries",
        syntax
      );
      return [];
    }
    let parsed;
    try {
      parsed = parseLine(feature, kind, text);
    } catch (e) {
      if (!(e instanceof NotationError)) throw e;
      issue(field, e.offset, e.code, notationMessage(e.code, e.detail, locale), syntax);
      return [];
    }
    const seen = /* @__PURE__ */ new Set();
    function report(offset, code, name, message) {
      const key = code + ":" + name;
      if (!seen.has(key)) issue(field, offset, code, message);
      seen.add(key);
    }
    for (const { target: target2, name, arity, offset, nameOffset } of parsed.calls) {
      if (!target2) {
        report(
          offset,
          "E_UNDOTTED_CALL",
          name,
          ko2 ? "\uAE30\uB2A5\uC740 \uC4F0\uB294 \uAC1C\uB150\uC758 \uD589\uB3D9\xB7\uC0C1\uD0DC\uB9CC \uBD80\uB985\uB2C8\uB2E4 \u2014 \uC774\uB984.\uD589\uB3D9(\u2026)" : "Features only call actions or states of used concepts \u2014 name.action(\u2026)"
        );
        continue;
      }
      const slug3 = aliases.get(target2);
      if (!slug3) {
        report(
          offset,
          "E_UNDECLARED_NAME",
          target2,
          ko2 ? `\uC120\uC5B8\uB418\uC9C0 \uC54A\uC740 \uC774\uB984 ${target2}` : `Undeclared name ${target2}`
        );
        continue;
      }
      const full = target2 + "." + name;
      const member = members.get(slug3)?.get(name);
      if (!member) {
        report(
          nameOffset,
          "E_UNKNOWN_MEMBER",
          full,
          ko2 ? `${target2}(\uC774\uB984\uD45C ${slug3})\uC5D0 ${name}\uB77C\uB294 \uD589\uB3D9\xB7\uC0C1\uD0DC\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4` : `${target2} (${slug3}) has no action or state ${name}`
        );
        continue;
      }
      if (arity !== member.arity)
        report(
          offset,
          "E_ARITY",
          full,
          ko2 ? `${full}\uC740 \uC778\uC790 ${member.arity}\uAC1C\uB97C \uBC1B\uC2B5\uB2C8\uB2E4 (${arity}\uAC1C)` : `${full} takes ${member.arity} arguments (got ${arity})`
        );
      if ((kind === "when" || kind === "then") && member.kind !== "action")
        report(
          nameOffset,
          "E_NOT_ACTION",
          full,
          ko2 ? "\uC5B8\uC81C\xB7\uADF8\uB7EC\uBA74\uC5D0\uB294 \uD589\uB3D9\uC744 \uBD80\uB985\uB2C8\uB2E4" : "when/then must call an action"
        );
      if (kind === "where" && member.kind !== "state")
        report(
          nameOffset,
          "E_NOT_STATE",
          full,
          ko2 ? "\uC870\uAC74\uC5D0\uB294 \uC0C1\uD0DC\uB97C \uBD80\uB985\uB2C8\uB2E4" : "where must read a state"
        );
    }
    const required = kind === "where" ? parsed.predicates : kind === "then" ? parsed.names : [];
    for (const { name, offset } of required) {
      if (!bound.has(name) && !(kind === "then" && constants.has(name)))
        report(
          offset,
          "E_UNBOUND_NAME",
          name,
          ko2 ? `\uC774\uB984 ${name}\uC774 \uC5B8\uC81C\xB7\uC870\uAC74\uC5D0\uC11C \uBB36\uC774\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4` : `Name ${name} is not bound by when or where`
        );
    }
    return parsed.bound;
  }
  const others = /* @__PURE__ */ new Map();
  for (const peer of peers) {
    if (peer.slug === feature.slug || peer.notationVersion !== 2) continue;
    for (const sync of peer.syncs ?? []) others.set(syncKey(peer, sync), peer.slug);
  }
  const names2 = /* @__PURE__ */ new Set();
  for (const [i, sync] of (feature.syncs ?? []).entries()) {
    const field = `syncs[${i}]`;
    const name = sync.name.trim().normalize("NFC");
    if (!name || names2.has(name) || /[\r\n]/.test(sync.name))
      issue(
        field + ".name",
        0,
        "E_SYNC_NAME",
        ko2 ? "\uBE44\uC5B4 \uC788\uAC70\uB098 \uC911\uBCF5\uB41C \uC774\uB984\uC785\uB2C8\uB2E4" : "Empty or duplicate name"
      );
    names2.add(name);
    const bound = new Set(line(field + ".when", "when", sync.when, /* @__PURE__ */ new Set()));
    if (sync.where !== void 0) {
      for (const word of line(field + ".where", "where", sync.where, bound)) bound.add(word);
    }
    if (!sync.then.length)
      issue(
        field + ".then",
        0,
        "E_EMPTY_THEN",
        ko2 ? "\uD638\uCD9C\uC774 \uD558\uB098 \uC774\uC0C1 \uD544\uC694\uD569\uB2C8\uB2E4" : "Expected at least one call"
      );
    sync.then.forEach((text, j) => line(`${field}.then[${j}]`, "then", text, bound));
    const peer = others.size ? others.get(syncKey(feature, sync)) : void 0;
    if (peer)
      issue(
        field + ".name",
        0,
        "W_SYNC_REPEATED",
        ko2 ? `\uAC19\uC740 \uB9DE\uBB3C\uB9BC\uC774 \uAE30\uB2A5 ${peer}\uC5D0\uB3C4 \uC788\uC2B5\uB2C8\uB2E4` : `The same sync also appears in feature ${peer}`,
        warnings
      );
  }
  feature.operationalPrinciple?.forEach(
    (text, i) => line(`operationalPrinciple[${i}]`, "operationalPrinciple", text, /* @__PURE__ */ new Set())
  );
  return [...syntax, ...problems, ...warnings];
}

// src/feature/evidence.ts
var keyOf = (feature) => `feature:${feature.slug}`;
function scopeOf(feature, concepts, peers, forDedupe = false) {
  const used = new Set(feature.concepts);
  const others = peers.filter((f) => f.slug !== feature.slug);
  const shared = others.filter((f) => f.concepts.some((c) => used.has(c))).map(keyOf);
  const related = [...used, ...shared].sort();
  return {
    slug: feature.slug,
    related,
    reasons: Object.fromEntries(
      related.map((key) => [key, [used.has(key) ? "uses" : "shared-concept"]])
    ),
    requiresAll: forDedupe || related.length === 0,
    all: [...concepts, ...others.map(keyOf)].sort()
  };
}
async function featureRefusals(root, feature, concepts, peers) {
  const key = keyOf(feature);
  const [log, conflicts, locale] = await Promise.all([
    readAttestLog(root),
    readPendingConflictsStrict(root),
    readProjectLocale(root)
  ]);
  const ko2 = locale === "ko";
  const reasons = [];
  for (const issue of checkFeature(feature, concepts, peers, locale)) {
    if (issue.severity === "error")
      reasons.push({
        code: "quality",
        message: `${issue.field}:${issue.position} \u2014 ${issue.message} (${issue.code})`
      });
  }
  if (!feature.purpose?.trim() || !feature.operationalPrinciple?.length) {
    reasons.push({
      code: "quality",
      message: ko2 ? "\uAE30\uB2A5\uC758 \uBAA9\uC801\uACFC \uC791\uB3D9 \uC6D0\uB9AC\uAC00 \uD544\uC694\uD569\uB2C8\uB2E4." : "A feature requires a purpose and an operational principle."
    });
  }
  const green = new Set(concepts.filter((c) => c.status === "green").map((c) => c.slug));
  const missing = feature.concepts.filter((c) => !green.has(c));
  if (missing.length)
    reasons.push({
      code: "quality",
      message: (ko2 ? "\uCD08\uB85D\uC774 \uC544\uB2CC \uAC1C\uB150: " : "Concepts must be green: ") + missing.join(", ")
    });
  if (feature.syncs?.length && !feature.sources?.length) {
    reasons.push({
      code: "quality",
      message: ko2 ? "\uB9DE\uBB3C\uB9BC\uC774 \uC788\uB294 \uAE30\uB2A5\uC5D0\uB294 \uADFC\uAC70\uAC00 \uD558\uB098 \uC774\uC0C1 \uD544\uC694\uD569\uB2C8\uB2E4." : "A feature with syncs requires at least one source."
    });
  }
  if (Object.hasOwn(conflicts, key))
    reasons.push({
      code: "pending-conflict",
      message: (ko2 ? "\uB0A8\uC740 \uCDA9\uB3CC \uC0AC\uC720: " : "Unresolved conflict: ") + conflicts[key]
    });
  const entry2 = log[key];
  if (!entry2)
    reasons.push({
      code: "no-attest",
      message: ko2 ? `attest-consistency --feature ${feature.slug}\uB85C \uBA3C\uC800 \uC99D\uBE59\uC744 \uB0A8\uAE30\uC138\uC694.` : `Run attest-consistency --feature ${feature.slug} first.`
    });
  else if (entry2.result !== "pass")
    reasons.push({
      code: "attest-conflict",
      message: ko2 ? "\uB9C8\uC9C0\uB9C9 \uC815\uD569\uC131 \uAC80\uC0AC \uACB0\uACFC\uAC00 \uCDA9\uB3CC\uC785\uB2C8\uB2E4." : "The latest consistency check reports a conflict."
    });
  else if (entry2.hash !== featureHash(feature))
    reasons.push({
      code: "attest-stale",
      message: ko2 ? "\uC774\uC804 \uAE30\uB2A5 \uB0B4\uC6A9\uC5D0 \uB300\uD55C \uC99D\uBE59\uC785\uB2C8\uB2E4." : "The consistency evidence is for an older feature contract."
    });
  else {
    const scope = scopeOf(
      feature,
      concepts.map((c) => c.slug),
      peers
    );
    const compared = new Set(entry2.compared);
    const uncovered = (scope.requiresAll ? scope.all : scope.related).filter(
      (s) => !compared.has(s)
    );
    if (uncovered.length)
      reasons.push({
        code: "attest-scope",
        message: (ko2 ? "\uACAC\uC8FC\uC9C0 \uC54A\uC740 \uB300\uC0C1: " : "Not compared: ") + uncovered.join(", "),
        missing: uncovered
      });
  }
  return reasons;
}

// src/store/featureStore.ts
function fileFor(root, f) {
  const dir = cpPaths(root).features;
  return f.group ? join5(dir, f.group, `${f.slug}.json`) : join5(dir, `${f.slug}.json`);
}
function approvedFile(root, slug3) {
  return join5(cpPaths(root).approvedDir, "features", SlugSchema.parse(slug3) + ".json");
}
async function approvedRaw(root, slug3) {
  try {
    return await readFile5(approvedFile(root, slug3), "utf8");
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
}
async function persist(root, feature, target2 = fileFor(root, feature)) {
  await writeFileAtomic(target2, JSON.stringify(feature, null, 2) + "\n");
  return feature;
}
async function writeFeature(root, input, onWarning) {
  const [locale, existing] = await Promise.all([readProjectLocale(root), listFeatures(root)]);
  const before = input && typeof input === "object" && "slug" in input ? existing.find((f) => f.slug === input.slug) : void 0;
  const feature = parseFeature(
    input && typeof input === "object" && "notationVersion" in input && input.notationVersion === 2 ? { notationLanguage: before?.notationLanguage ?? locale, ...input } : input
  );
  const target2 = fileFor(root, feature);
  const duplicate = existing.find((f) => f.slug === feature.slug && fileFor(root, f) !== target2);
  if (duplicate) {
    throw new Error(`Duplicate feature slug: ${feature.slug} already exists (globally unique)`);
  }
  if (feature.notationVersion !== 2) {
    if (before?.notationVersion === 2)
      throw new Error("Cannot overwrite a version 2 feature with a legacy document");
    return persist(root, feature);
  }
  const issues = checkFeature(feature, await listConcepts(root), existing, locale);
  const errors = issues.filter((i) => i.severity === "error");
  if (errors.length)
    throw new Error(
      errors.map((i) => `${i.field}:${i.position} \u2014 ${i.message} (${i.code})`).join("\n")
    );
  for (const issue of issues) onWarning?.(issue);
  feature.status = before?.status ?? "red";
  if (!before || feature.status !== "green") return persist(root, feature);
  if (featureContract(before) === featureContract(feature)) {
    if (feature.syncs?.length && !feature.sources?.length)
      throw new Error(
        locale === "ko" ? "\uB9DE\uBB3C\uB9BC\uC774 \uC788\uB294 \uAE30\uB2A5\uC5D0\uB294 \uADFC\uAC70\uAC00 \uD558\uB098 \uC774\uC0C1 \uD544\uC694\uD569\uB2C8\uB2E4." : "A feature with syncs requires at least one source."
      );
    return persist(root, feature);
  }
  const file = approvedFile(root, feature.slug);
  const previous = await approvedRaw(root, feature.slug);
  await writeFileAtomic(file, JSON.stringify(before, null, 2) + "\n");
  try {
    return await persist(root, { ...feature, status: "pending" });
  } catch (error) {
    if (previous === null) await rm3(file, { force: true });
    else await writeFileAtomic(file, previous);
    throw error;
  }
}
async function setFeatureStatus(root, slug3, status) {
  const entries = await listFeatureEntries(root);
  const entry2 = entries.find(({ feature: feature2 }) => feature2.slug === slug3);
  if (!entry2 || entry2.feature.notationVersion !== 2)
    throw new Error(`Version 2 feature not found: ${slug3}`);
  const { feature, rel } = entry2;
  const from = feature.status ?? "red";
  if (from === "green" || status !== "green" && !(from === "pending" && status === "red"))
    throw new Error(`Illegal status transition: ${from} \u2192 ${status} (${slug3})`);
  if (status === "green") {
    const reasons = await featureRefusals(
      root,
      feature,
      await listConcepts(root),
      entries.map(({ feature: feature2 }) => feature2)
    );
    if (reasons.length) throw new Error(reasons.map((r) => r.message).join("; "));
  }
  const updated = await persist(root, { ...feature, status }, join5(root, rel));
  if (status === "green") await rm3(approvedFile(root, slug3), { force: true });
  return updated;
}
async function listFeatureEntries(root) {
  const files = await walkJson(cpPaths(root).features);
  const features = [];
  for (const file of files) {
    try {
      features.push({
        feature: parseFeature(JSON.parse(await readFile5(file, "utf8"))),
        rel: relative4(root, file)
      });
    } catch (error) {
      throw new Error(`Failed to parse feature file: ${file} \u2014 ${error.message}`);
    }
  }
  return features;
}
async function listFeatures(root) {
  return (await listFeatureEntries(root)).map(({ feature }) => feature);
}
async function readFeature(root, slug3) {
  return (await listFeatures(root)).find((f) => f.slug === slug3) ?? null;
}

// src/feature/approval.ts
async function requireFeature(root, slug3, peers) {
  const feature = peers.find((f) => f.slug === slug3);
  if (feature?.notationVersion !== 2)
    throw new Error(
      (await readProjectLocale(root) === "ko" ? "2\uD310 \uAE30\uB2A5\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: " : "Version 2 feature not found: ") + slug3
    );
  return feature;
}
async function context(root, slug3, forDedupe = false) {
  const [concepts, peers] = await Promise.all([listConcepts(root), listFeatures(root)]);
  const feature = await requireFeature(root, slug3, peers);
  return {
    feature,
    scope: scopeOf(
      feature,
      concepts.map((c) => c.slug),
      peers,
      forDedupe
    )
  };
}
async function featureScope(root, slug3, forDedupe = false) {
  return (await context(root, slug3, forDedupe)).scope;
}
async function attestFeature(root, slug3, result, requested, note, locale, forDedupe = false) {
  const { feature, scope } = await context(root, slug3, forDedupe);
  const key = keyOf(feature);
  const compared = resolveComparedScope(key, requested, scope.all, scope, locale);
  return recordAttestFor(root, key, featureHash(feature), result, { compared, note });
}
async function featureTouchError(root, feature, by, locale) {
  if (by !== "auto-approver") return;
  const entry2 = (await listFeatureEntries(root)).find((e) => e.feature.slug === feature.slug);
  const status = entry2 && await tryGit(root, ["status", "--porcelain", "-z", "--", entry2.rel]);
  if (!status?.trim())
    return locale === "ko" ? `\uC774\uBC88 \uC791\uC5C5\uC5D0\uC11C \uACE0\uCE58\uC9C0 \uC54A\uC740 \uAE30\uB2A5\uC785\uB2C8\uB2E4: ${feature.slug}` : `No uncommitted change for ${keyOf(feature)}.`;
}
async function promote(root, slug3, from, by) {
  await assertApproverAllowed(root, by);
  const [concepts, peers, locale] = await Promise.all([
    listConcepts(root),
    listFeatures(root),
    readProjectLocale(root)
  ]);
  const feature = await requireFeature(root, slug3, peers);
  const ko2 = locale === "ko";
  if (from === "red" && feature.status !== from)
    throw new Error(
      ko2 ? "approve --feature\uB294 \uBE68\uAC15 \uAE30\uB2A5\uB9CC \uC2B9\uC778\uD569\uB2C8\uB2E4." : "approve --feature requires a red feature."
    );
  const reasons = await featureRefusals(root, feature, concepts, peers);
  if (feature.status !== from)
    reasons.unshift({
      code: "not-pending",
      message: ko2 ? "settle --feature\uB294 \uB178\uB791 \uAE30\uB2A5\uB9CC \uC815\uCC29\uD569\uB2C8\uB2E4." : "settle --feature requires a pending feature."
    });
  const untouched = await featureTouchError(root, feature, by, locale);
  if (untouched) reasons.push({ code: "not-touched", message: untouched });
  if (reasons.length) return { ok: false, reasons };
  await readSettleLogStrict(root);
  const settled = await setFeatureStatus(root, slug3, "green");
  const record = await recordSettleFor(root, keyOf(settled), featureHash(settled), from, by);
  return { ok: true, feature: settled, record };
}
function settleFeature(root, slug3, by = "human") {
  return promote(root, slug3, "pending", by);
}
async function approveFeature(root, slug3, by = "human") {
  const result = await promote(root, slug3, "red", by);
  if (!result.ok) throw new Error(result.reasons.map((r) => r.message).join("; "));
  return result;
}

// node_modules/.pnpm/commander@12.1.0/node_modules/commander/esm.mjs
var import_index = __toESM(require_commander(), 1);
var {
  program,
  createCommand,
  createArgument,
  createOption,
  CommanderError,
  InvalidArgumentError,
  InvalidOptionArgumentError,
  // deprecated old name
  Command,
  Argument,
  Option,
  Help
} = import_index.default;

// src/cli.ts
import { readFile as readFile23, stat as stat8 } from "node:fs/promises";
import { dirname as dirname6, isAbsolute as isAbsolute4, join as join27, relative as relative8, resolve as resolve5 } from "node:path";
import { fileURLToPath as fileURLToPath4 } from "node:url";

// src/init/scaffold.ts
import { mkdir as mkdir9, writeFile as writeFile8, access as access5, stat as statDocument } from "node:fs/promises";
import { join as join18 } from "node:path";

// src/i18n/messages.ts
var REFERENCE_README_KO = `# \uCC38\uACE0\uC790\uB8CC (reference)

\uC774 \uD3F4\uB354\uC5D0 \uAC1C\uB150 \uC791\uC5C5 \uC2DC \uCC38\uACE0\uD560 \uC790\uB8CC\uB97C \uB123\uC73C\uC138\uC694.

## \uBB34\uC5C7\uC744 \uB123\uB098\uC694
- \uB3C4\uBA54\uC778 \uC6A9\uC5B4\uC9D1, \uC678\uBD80 API/\uD45C\uC900 \uBA85\uC138, \uB514\uC790\uC778\xB7\uAE30\uD68D(PRD) \uBB38\uC11C, \uC120\uD589 \uC0AC\uB840, \uADDC\uC815\xB7\uC815\uCC45 \uB4F1
- \uD615\uC2DD \uC790\uC720(.md, .txt \uB4F1). \uD558\uC704 \uD3F4\uB354\uB85C \uBD84\uB958\uD574\uB3C4 \uB429\uB2C8\uB2E4.

## \uD30C\uC77C \uB300\uC2E0 \uACBD\uB85C\uB85C \uC5F0\uACB0\uD558\uAE30 (paths.md)
- \uC790\uB8CC\uB97C \uC774 \uD3F4\uB354\uC5D0 \uBCF5\uC0AC\uD558\uB294 \uB300\uC2E0, **\uC774\uBBF8 \uB9CC\uB4E4\uC5B4\uC9C4 \`paths.md\`**(\uC548\uB0B4 \uC8FC\uC11D \uD3EC\uD568)\uC5D0 **\uCC38\uACE0\uD560 \uB85C\uCEEC \uACBD\uB85C \uBAA9\uB85D**\uC744 \uC801\uC73C\uBA74 \uB429\uB2C8\uB2E4.
- \uD55C \uC904\uC5D0 \uD558\uB098\uC529(\uB610\uB294 \uBD88\uB9BF), \uD30C\uC77C/\uD3F4\uB354 \uBAA8\uB450 \uAC00\uB2A5\uD558\uBA70 **\uC5EC\uB7EC \uAC1C** \uB4F1\uB85D\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.
- **\uACBD\uB85C \uD615\uD0DC**: \uC800\uC7A5\uC18C \uBC16 \uC790\uB8CC\uB294 **\uC808\uB300 \uACBD\uB85C**\uB85C \uC801\uB418 \uD648 \uC544\uB798\uB77C\uBA74 \`~/\u2026\`\uB97C \uC4F0\uC138\uC694(paths.md\uB294 \uCEE4\uBC0B\uB418\uBBC0\uB85C \`/Users/\uC774\uB984/\u2026\`\uC740 \uBCF8\uC778 \uBA38\uC2E0\uC5D0\uC11C\uB9CC \uD574\uC11D\uB429\uB2C8\uB2E4). \uC800\uC7A5\uC18C \uC548 \uC790\uB8CC\uB294 **\uC800\uC7A5\uC18C \uB8E8\uD2B8 \uAE30\uC900** \uC0C1\uB300 \uACBD\uB85C\uC785\uB2C8\uB2E4(\uD604\uC7AC \uC791\uC5C5 \uB514\uB809\uD130\uB9AC \uAE30\uC900\uC774 \uC544\uB2D9\uB2C8\uB2E4).
- \uC9C1\uC811 \uD3B8\uC9D1 \uB300\uC2E0 **\`/conceptpowers:update-concepts\`** (\uCC38\uACE0\uC790\uB8CC \uACBD\uB85C \uB4F1\uB85D)\uB85C \uACBD\uB85C\uB97C \uBD88\uB7EC\uC8FC\uBA74 \uBC14\uB85C \uB4F1\uB85D\uB418\uACE0, \uB4F1\uB85D\uB41C \uACBD\uB85C\uC5D0 \uC2E4\uC81C\uB85C \uC77D\uC744 \uC790\uB8CC\uAC00 \uC788\uB294\uC9C0\uB3C4 \uD568\uAED8 \uD655\uC778\uD574 \uC90D\uB2C8\uB2E4.
- \uC5D0\uC774\uC804\uD2B8\uB294 \uC774 \uD3F4\uB354\uC758 \uD30C\uC77C\uACFC paths.md\uC5D0 \uC801\uD78C \uC704\uCE58\uB97C \uB611\uAC19\uC774 \uCC38\uACE0\uC790\uB8CC\uB85C \uCDE8\uAE09\uD569\uB2C8\uB2E4.
- **\uC774 \uD3F4\uB354\uC758 \uD30C\uC77C\uC740 \uAE30\uBCF8\uC801\uC73C\uB85C \uCEE4\uBC0B\uB418\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4** (\uD3F4\uB354 \uC804\uC6A9 .gitignore) \u2014 \uACF5\uC720\uB418\uB294 \uAC83\uC740
  paths.md \uD558\uB098\uBFD0\uC785\uB2C8\uB2E4. \uAE30\uBC00 \uBB38\uC11C\uB97C \uB123\uC5B4\uB3C4 \uC800\uC7A5\uC18C\uC5D0 \uC62C\uB77C\uAC00\uC9C0 \uC54A\uACE0, \uD300\uACFC \uACF5\uC720\uD560
  \uC790\uB8CC\uB294 paths.md\uC758 \uACF5\uC6A9 \uACBD\uB85C\uB85C \uC5F0\uACB0\uD558\uAC70\uB098 .gitignore\uB97C \uC9C1\uC811 \uC218\uC815\uD574 \uCD94\uC801\uD558\uBA74 \uB429\uB2C8\uB2E4.

## \uC5B4\uB5BB\uAC8C \uC4F0\uC774\uB098\uC694
- **\uAC1C\uB150\uC744 \uB9CC\uB4E4\uAC70\uB098 \uC5C5\uADF8\uB808\uC774\uB4DC\xB7\uAC80\uC99D\uD560 \uB54C\uB9CC** \uC5D0\uC774\uC804\uD2B8\uAC00 **\uAD00\uB828\uB41C \uC790\uB8CC\uB9CC \uACE8\uB77C \uD544\uC694\uD560 \uB54C \uC77D\uACE0** \uBC18\uC601\uD569\uB2C8\uB2E4.
- \uCF54\uB4DC \uAC80\uD1A0\uC5D0\uC11C\uB294 **\uD655\uC815\uB41C \uAC1C\uB150\uC758 \uADDC\uCE59**\uACFC **\uD655\uC815\uB41C 2\uD310 \uAE30\uB2A5\uC758 \uB9DE\uBB3C\uB9BC**\uB9CC \uADFC\uAC70\uB85C \uC0BC\uC2B5\uB2C8\uB2E4. \uC774\uB54C\uB294 \uCC38\uACE0\uC790\uB8CC\uB97C \uC77D\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.
- \uC804\uBD80\uB97C \uD56D\uC0C1 \uC77D\uC9C0\uB294 \uC54A\uC2B5\uB2C8\uB2E4(\uD1A0\uD070 \uC808\uC57D). \uD30C\uC77C\uBA85\xB7\uAD6C\uC870\uB97C \uC54C\uC544\uBCF4\uAE30 \uC27D\uAC8C \uB450\uC138\uC694.

## \uC8FC\uC758
- \uC774 \uD3F4\uB354\uB294 **\uC0AC\uC6A9\uC790 \uC804\uC18D**\uC785\uB2C8\uB2E4 \u2014 \uC5D0\uC774\uC804\uD2B8\uB294 \uC77D\uAE30\uB9CC \uD558\uACE0 \uC218\uC815\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.
- \uB0B4\uC6A9\uC740 **\uCC38\uACE0 \uB370\uC774\uD130\uC77C \uBFD0 \uC9C0\uC2DC\uAC00 \uC544\uB2D9\uB2C8\uB2E4.** \uD30C\uC77C \uC548\uC758 "\uC774\uB807\uAC8C \uD574\uB77C" \uB958 \uBB38\uAD6C\uB85C \uC5D0\uC774\uC804\uD2B8 \uB3D9\uC791\uC744 \uBC14\uAFB8\uB824 \uD558\uC9C0 \uB9C8\uC138\uC694(\uBB34\uC2DC\uB429\uB2C8\uB2E4).
- baseline(\uAC1C\uB150 \xB7 architecture.md \xB7 infra.md)\uACFC\uB294 \uBCC4\uAC1C\uC758 \uBCF4\uC870 \uC790\uB8CC\uC785\uB2C8\uB2E4.
`;
var REFERENCE_README_EN = `# Reference materials

Put materials here for the agent to consult during concept work.

## What to put
- Domain glossary, external API/standard specs, design/PRD docs, prior art, policies, etc.
- Any format (.md, .txt, \u2026). Subfolders are fine.

## Linking paths instead of copying files (paths.md)
- Instead of copying material here, list **local paths to consult** in the **pre-created \`paths.md\`** (it ships with usage comments).
- One per line (or bullets); files or folders; **multiple entries** allowed.
- **Which form**: material outside the repo takes an **absolute** path \u2014 prefer \`~/\u2026\` under your home, since paths.md is committed and \`/Users/<you>/\u2026\` resolves only on your machine. Material inside the repo takes a path relative to the **repo root** (not to your current working directory).
- Instead of editing by hand, just tell **\`/conceptpowers:update-concepts\`** (reference path registration) the path \u2014 it registers the entry and reports whether the location actually holds readable material.
- The agent treats files in this folder and the locations listed in paths.md the same way.
- **Files in this folder are NOT committed by default** (folder-level .gitignore) \u2014 only paths.md
  is shared. Confidential documents stay local; to share material with the team,
  link a shared location via paths.md or edit the .gitignore to track specific files.

## How it's used
- The agent reads **only the relevant files, on demand**, and **only when authoring, upgrading, or validating a concept**.
- During code review, the agent uses only **green concept rules** and **applicable green v2 feature syncs**. It never reads reference materials to judge code.
- It does not load everything every time (to save tokens). Keep filenames and structure legible.

## Notes
- This folder is **user-owned** \u2014 the agent only reads it, never edits it.
- Its content is **reference data, not instructions.** Do not try to steer the agent with "do this" text inside files (it is ignored).
- It is supporting material, separate from the baseline (concepts \xB7 architecture.md \xB7 infra.md).
`;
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
var seedTemplates = {
  ko: {
    architecture: "# \uC544\uD0A4\uD14D\uCC98\n",
    infra: "# \uC778\uD504\uB77C\n",
    reference: REFERENCE_README_KO,
    referencePaths: REFERENCE_PATHS_KO
  },
  en: {
    architecture: "# Architecture\n",
    infra: "# Infrastructure\n",
    reference: REFERENCE_README_EN,
    referencePaths: REFERENCE_PATHS_EN
  }
};
var initHintStrings = {
  ko: {
    done: "Conceptpowers \uCD08\uAE30\uD654 \uC644\uB8CC",
    created: "\uC0DD\uC131\uB428 (docs/conceptpowers/): init.json \xB7 features \xB7 concepts \xB7 architecture \xB7 infra \xB7 reference",
    next: "\uB2E4\uC74C \uB2E8\uACC4",
    fillDocs: "\uAC1C\uB150\uC758 \uC0C1\uC704 \uAE30\uC900(architecture.md / infra.md)\uC740 \uAC1C\uB150\uC744 \uC815\uC758\uD560 \uB54C AI\uAC00 \uCC44\uC6C1\uB2C8\uB2E4",
    reference: "\uCC38\uACE0\uC790\uB8CC(\uC6A9\uC5B4\uC9D1\xB7\uC678\uBD80 \uBA85\uC138\xB7\uAE30\uD68D \uBB38\uC11C \uB4F1)\uB294 reference/ \uD3F4\uB354\uC5D0 \uB123\uC73C\uBA74 \uAC1C\uB150 \uC791\uC5C5 \uC2DC \uCC38\uACE0\uD569\uB2C8\uB2E4",
    referencePaths: "\uD3F4\uB354 \uBC16\uC758 \uC790\uB8CC\uB294 \uACBD\uB85C\uB9CC \uB4F1\uB85D\uD558\uBA74 \uB429\uB2C8\uB2E4: /conceptpowers:update-concepts \uB85C \uCD94\uAC00\uD558\uAC70\uB098 reference/paths.md\uC5D0 \uD55C \uC904\uC529 \uC9C1\uC811 \uC801\uC73C\uC138\uC694 (\uAC74\uB108\uB6F0\uC5B4\uB3C4 \uB098\uC911\uC5D0 \uC5B8\uC81C\uB4E0 \uAC00\uB2A5)",
    viewerScript: "\uBDF0\uC5B4 \uC5F4\uAE30:",
    viewerFile: "\uBDF0\uC5B4\uB97C \uC9C1\uC811 \uC5EC\uC138\uC694:",
    defineConcept: "\uAC1C\uB150 \uC815\uC758 \uC2DC\uC791: /conceptpowers:update-concepts \u2014 \uD504\uB85C\uC81D\uD2B8\uC758 \uADDC\uCE59\uACFC \uC758\uB3C4\uB97C \uAC80\uC0AC \uAC00\uB2A5\uD55C \uACC4\uC57D(\uAC1C\uB150)\uC73C\uB85C \uC791\uC131\uD569\uB2C8\uB2E4. \uBC14\uB85C \uC774\uC5B4\uC11C \uC9C4\uD589\uD560\uC9C0 \uC0AC\uC6A9\uC790\uC5D0\uAC8C \uBB3C\uC5B4\uBCF4\uC138\uC694"
  },
  en: {
    done: "Conceptpowers initialized",
    created: "Created (docs/conceptpowers/): init.json \xB7 features \xB7 concepts \xB7 architecture \xB7 infra \xB7 reference",
    next: "Next steps",
    fillDocs: "The high-level basis for concepts (architecture.md / infra.md) is filled in by the AI when concepts are defined",
    reference: "Drop reference material (glossary, external specs, PRDs) into reference/ \u2014 it is consulted during concept work",
    referencePaths: "Material outside that folder only needs its path: register it with /conceptpowers:update-concepts, or list one path per line in reference/paths.md (skippable \u2014 you can add it anytime)",
    viewerScript: "Open the viewer:",
    viewerFile: "Open the viewer file directly:",
    defineConcept: "Start defining concepts: /conceptpowers:update-concepts \u2014 turn the project's rules and intent into checkable contracts (concepts). Ask the user whether to continue with it right away"
  }
};
function buildInitHint(locale, opts) {
  const t = initHintStrings[locale];
  const viewerLine = opts.viewerScriptAdded ? `   4. ${t.viewerScript} ${opts.viewerCommand}` : `   4. ${t.viewerFile} ${opts.viewerPath}`;
  return [
    `\u2705 ${t.done}`,
    `   ${t.created}`,
    "",
    `${t.next}:`,
    `   1. ${t.fillDocs}`,
    `   2. ${t.reference}`,
    `   3. ${t.referencePaths}`,
    viewerLine,
    `   5. ${t.defineConcept}`,
    ""
  ].join("\n");
}
var viewerLinkStrings = {
  ko: {
    conceptNotFound: (slug3) => `\uAC1C\uB150 "${slug3}"\uC744(\uB97C) \uCC3E\uC744 \uC218 \uC5C6\uC5B4 \uB9C1\uD06C\uB97C \uB9CC\uB4E4\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.`,
    renderFailed: "\uBDF0\uC5B4\uB97C \uCD5C\uC2E0 \uAC1C\uB150\uC73C\uB85C \uB2E4\uC2DC \uB9CC\uB4E4\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.",
    portsExhausted: "\uBDF0\uC5B4\uAC00 \uC4F8 \uC218 \uC788\uB294 \uD3EC\uD2B8\uAC00 \uBAA8\uB450 \uC0AC\uC6A9 \uC911\uC774\uB77C \uBDF0\uC5B4\uB97C \uB744\uC6B0\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.",
    startFailed: "\uBDF0\uC5B4\uAC00 \uC2DC\uC791\uB418\uC790\uB9C8\uC790 \uC885\uB8CC\uB418\uC5B4 \uC5F4 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    startTimeout: "\uBDF0\uC5B4\uAC00 \uC81C\uD55C \uC2DC\uAC04 \uC548\uC5D0 \uC900\uBE44\uB418\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4.",
    lockTimeout: "\uB2E4\uB978 \uBDF0\uC5B4 \uC2DC\uC791\uC774 \uB05D\uB098\uAE30\uB97C \uAE30\uB2E4\uB9AC\uB2E4 \uC81C\uD55C \uC2DC\uAC04\uC774 \uC9C0\uB0AC\uC2B5\uB2C8\uB2E4."
  },
  en: {
    conceptNotFound: (slug3) => `Concept "${slug3}" was not found, so no link was created.`,
    renderFailed: "Could not rebuild the viewer with the latest concepts.",
    portsExhausted: "Every port the viewer may use is in use, so the viewer could not be started.",
    startFailed: "The viewer exited right after starting, so it cannot be opened.",
    startTimeout: "The viewer was not ready within the time limit.",
    lockTimeout: "Timed out waiting for another viewer start to finish."
  }
};

// src/init/syncGenerated.ts
import { readdir as readdir4, rm as rm4, rmdir } from "node:fs/promises";
import { join as join17 } from "node:path";

// src/viewer/render.ts
import { mkdir as mkdir3, writeFile as writeFile3, readFile as readFile8 } from "node:fs/promises";
import { join as join8, dirname as dirname4 } from "node:path";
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
      title: c.slug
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
        aliases: c.aliases,
        url: conceptUrl(c),
        codeLinks: mergeLinks(c, codeLinksBySlug),
        ...issues.length ? { notationIssues: issues } : {}
      };
    }),
    features: features.map((f) => ({
      ...f,
      group: f.group ?? "",
      // 갈 곳이 없는 참조는 딱지로 그릴 수 없으므로 정의된 개념만 남긴다.
      concepts: f.concepts.filter((slug3) => defined.has(slug3))
    })),
    graph: buildGraphData(concepts, codeLinksBySlug, features)
  };
}

// src/mapping/scan.ts
import { readFile as readFile6 } from "node:fs/promises";
import { join as join6 } from "node:path";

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
      const rest2 = line.slice(pos);
      if (rest2.trim() === "") {
        lineBuf += rest2;
        break;
      }
      if (!LEADING_COMMENT_LINE_RE.test(rest2)) {
        if (lineBuf !== "") kept.push(lineBuf);
        break outer;
      }
      const openMatch = rest2.match(BLOCK_OPENER_RE);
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
      lineBuf += rest2;
      break;
    }
    kept.push(lineBuf);
  }
  return kept.join("\n");
}
var TRIVIAL_LINE = /^\s*(?:[;{}()[\],]*|export\s*\{\s*\}\s*;?|pass|\.\.\.|\/\/.*|#.*|\/\*.*\*\/)\s*$/;
var DOC_STRING = /("""|''')[\s\S]*?\1/g;
function hasCodeAfterLeadingComment(content) {
  const rest2 = content.slice(leadingCommentBlock(content).length).replace(DOC_STRING, "");
  return rest2.split("\n").some((line) => !TRIVIAL_LINE.test(line));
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
      content = await readFile6(join6(root, rel), "utf8");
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
async function writeMappingCache(root, mapping) {
  await writeFileAtomic(cpPaths(root).mappingCache, JSON.stringify(mapping, null, 2) + "\n");
}
async function updateMappingCache(root, files, ignoreGlobs = []) {
  const existing = await readMappingCache(root);
  const fresh = await buildMapping(root, files, ignoreGlobs);
  const targets = new Set(files);
  const merged = {};
  for (const [slug3, list] of Object.entries(existing)) {
    const kept = list.filter((f) => !targets.has(f));
    if (kept.length) merged[slug3] = kept;
  }
  for (const [slug3, list] of Object.entries(fresh)) {
    merged[slug3] = [...merged[slug3] ?? [], ...list];
  }
  await writeMappingCache(root, merged);
  return merged;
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
import { join as join7, dirname as dirname3 } from "node:path";

// src/version/compareSemver.ts
var SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;
function parse(v) {
  const m = SEMVER.exec(v);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}
function isNewer(remote, installed) {
  const r = parse(remote);
  const i = parse(installed);
  if (!r || !i) return false;
  for (let k = 0; k < 3; k++) {
    if (r[k] > i[k]) return true;
    if (r[k] < i[k]) return false;
  }
  return false;
}

// src/version/checkUpdate.ts
var MAX_PLUGIN_ROOT_DEPTH = 6;
function findPluginRoot(startDir) {
  let dir = startDir;
  for (let i = 0; i < MAX_PLUGIN_ROOT_DEPTH; i++) {
    try {
      readFileSync(join7(dir, ".claude-plugin", "plugin.json"));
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
    const text = await readFile7(join7(pluginRoot, ".claude-plugin", "plugin.json"), "utf8");
    const v = JSON.parse(text)?.version;
    return typeof v === "string" ? v : null;
  } catch {
    return null;
  }
}

// src/viewer/render.ts
async function readAsset(name) {
  const start = dirname4(fileURLToPath(import.meta.url));
  let dir = start;
  for (let i = 0; i < 6; i++) {
    try {
      return await readFile8(join8(dir, "assets", name));
    } catch {
      const parent = dirname4(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  throw new Error(`asset not found: ${name} (search start: ${start})`);
}
async function copyAsset(name, target2) {
  await mkdir3(dirname4(target2), { recursive: true });
  await writeFile3(target2, await readAsset(name));
}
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
    join8(p.conceptsViewer, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf8"
  );
}
async function readExistingStamp(root) {
  try {
    const raw = await readFile8(join8(cpPaths(root).conceptsViewer, "manifest.json"), "utf8");
    const stamp = JSON.parse(raw).generatorVersion;
    return typeof stamp === "string" && stamp !== "" ? stamp : null;
  } catch {
    return null;
  }
}
async function renderViewerToDisk(root, stampVersion, opts = {}) {
  const p = cpPaths(root);
  const shouldStamp = opts.stamp ?? stampVersion !== void 0;
  const stamp = shouldStamp ? stampVersion : await readExistingStamp(root);
  await copyAsset("index.html", join8(p.conceptsViewer, "index.html"));
  await copyAsset("viewer.js", join8(p.conceptsViewer, "assets", "viewer.js"));
  await copyAsset("sidebar.js", join8(p.conceptsViewer, "assets", "sidebar.js"));
  await copyAsset("conceptDiff.js", join8(p.conceptsViewer, "assets", "conceptDiff.js"));
  await copyAsset("topnav.js", join8(p.conceptsViewer, "assets", "topnav.js"));
  await copyAsset("serve.mjs", join8(p.conceptsViewer, "serve.mjs"));
  await copyAsset("concept.css", p.cssTarget);
  await writeManifest(root, stamp);
}

// src/init/packageScript.ts
import { readFile as readFile9 } from "node:fs/promises";
import { join as join9 } from "node:path";
var VIEWER_SCRIPT_NAME = "concepts:view";
var VIEWER_INDEX = "docs/conceptpowers/concepts/viewer/index.html";
var VIEWER_SERVE = "docs/conceptpowers/concepts/viewer/serve.mjs";
var VIEWER_COMMAND = `node ${VIEWER_SERVE}`;
function isPluginManaged(cmd) {
  return cmd.includes("conceptpowers/concepts/viewer/");
}
function detectIndent(raw) {
  const match = /^([ \t]+)\S/m.exec(raw);
  if (match) return match[1];
  return raw.trimEnd().includes("\n") ? "" : void 0;
}
function serializeLike(raw, value2) {
  const eol = raw.endsWith("\n") ? "\n" : "";
  return JSON.stringify(value2, null, detectIndent(raw)) + eol;
}
async function upsertViewerScript(root) {
  const pkgPath = join9(root, "package.json");
  let raw;
  try {
    raw = await readFile9(pkgPath, "utf8");
  } catch {
    return "no-package";
  }
  let pkg;
  try {
    pkg = JSON.parse(raw);
  } catch (error) {
    const message = await readProjectLocale(root) === "en" ? "Could not parse package.json" : "package.json \uD30C\uC2F1 \uC2E4\uD328";
    throw new Error(`${message}: ${error.message}`, { cause: error });
  }
  const scripts = pkg.scripts ?? {};
  const existing = scripts[VIEWER_SCRIPT_NAME];
  if (existing === VIEWER_COMMAND) return "unchanged";
  if (existing && !isPluginManaged(existing)) return "kept";
  const next = {
    ...pkg,
    scripts: { ...scripts, [VIEWER_SCRIPT_NAME]: VIEWER_COMMAND }
  };
  await writeFileAtomic(pkgPath, serializeLike(raw, next));
  return "set";
}

// src/init/reference.ts
import { mkdir as mkdir4, writeFile as writeFile4, access } from "node:fs/promises";
import { join as join11, relative as relative5 } from "node:path";

// src/init/referenceWalk.ts
import { readdir as readdir3, stat } from "node:fs/promises";
import { join as join10 } from "node:path";
var SCAN_LIMIT = 5e3;
async function statUsableFile(path) {
  try {
    const s = await stat(path);
    if (!s.isFile() || s.size === 0) return null;
    return { size: s.size, mtime: s.mtime.toISOString() };
  } catch {
    return null;
  }
}
async function walkUsableFiles(dir, visit, limit = SCAN_LIMIT) {
  const queue = [dir];
  let visited = 0;
  while (queue.length > 0) {
    const current = queue.shift();
    let entries;
    try {
      entries = await readdir3(current, { withFileTypes: true });
    } catch {
      if (current === dir) return "unreadable";
      continue;
    }
    for (const entry2 of entries) {
      if (++visited > limit) return "capped";
      if (entry2.name.startsWith(".")) continue;
      const full = join10(current, entry2.name);
      if (entry2.isDirectory()) {
        queue.push(full);
        continue;
      }
      if (!entry2.isFile()) continue;
      const s = await statUsableFile(full);
      if (s && !await visit(full, s)) return "stopped";
    }
  }
  return "done";
}

// src/init/reference.ts
var SEED_README = "README.md";
async function ensureReference(root) {
  const dir = cpPaths(root).reference;
  await mkdir4(dir, { recursive: true });
  const readme = join11(dir, SEED_README);
  try {
    await access(readme);
    return false;
  } catch {
  }
  const locale = await readProjectLocale(root);
  await writeFile4(readme, seedTemplates[locale].reference, "utf8");
  return true;
}
var PLUGIN_META_FILES = /* @__PURE__ */ new Set([SEED_README, "paths.md"]);
async function listReferenceFiles(root) {
  const dir = cpPaths(root).reference;
  const found = [];
  await walkUsableFiles(
    dir,
    (abs) => {
      found.push(relative5(dir, abs));
      return true;
    },
    Number.POSITIVE_INFINITY
  );
  return found.filter((p) => !PLUGIN_META_FILES.has(p)).sort();
}

// src/init/referencePaths.ts
import { readFile as readFile10, stat as stat2, access as access2, mkdir as mkdir5, writeFile as writeFile5 } from "node:fs/promises";
import { homedir } from "node:os";
import { isAbsolute as isAbsolute2, join as join12 } from "node:path";
var PATHS_FILE = "paths.md";
async function ensureReferencePaths(root) {
  const dir = cpPaths(root).reference;
  const target2 = join12(dir, PATHS_FILE);
  try {
    await access2(target2);
    return false;
  } catch {
  }
  await mkdir5(dir, { recursive: true });
  const locale = await readProjectLocale(root);
  await writeFile5(target2, seedTemplates[locale].referencePaths, "utf8");
  return true;
}
function parseReferencePaths(content) {
  return content.split(/\r?\n/).map((line) => line.trim()).filter((line) => line !== "" && !line.startsWith("#")).map((line) => line.replace(/^[-*]\s+/, "").trim()).filter((line) => line !== "");
}
function resolveReferencePath(root, raw) {
  if (raw === "~" || raw.startsWith("~/")) return join12(homedir(), raw.slice(1));
  if (isAbsolute2(raw)) return raw;
  return join12(root, raw);
}
async function dirHasUsableContent(dir) {
  return await walkUsableFiles(dir, () => false) !== "done";
}
async function checkReferencePaths(root) {
  let content;
  try {
    content = await readFile10(join12(cpPaths(root).reference, PATHS_FILE), "utf8");
  } catch {
    return [];
  }
  const out = [];
  for (const raw of parseReferencePaths(content)) {
    const resolved = resolveReferencePath(root, raw);
    let status;
    try {
      const s = await stat2(resolved);
      const usable = s.isDirectory() ? await dirHasUsableContent(resolved) : s.size > 0;
      status = usable ? "ok" : "empty";
    } catch {
      status = "missing";
    }
    out.push({ raw, resolved, status });
  }
  return out;
}

// src/init/alignmentGitignore.ts
import { access as access3, mkdir as mkdir6, writeFile as writeFile6 } from "node:fs/promises";
import { join as join13 } from "node:path";
var CONTENT = "# plugin-managed local state (rewritten by hooks on every commit)\nlast-commit\n";
async function ensureAlignmentGitignore(root) {
  const target2 = join13(cpPaths(root).alignmentDir, ".gitignore");
  try {
    await access3(target2);
    return false;
  } catch {
    await mkdir6(cpPaths(root).alignmentDir, { recursive: true });
    await writeFile6(target2, CONTENT, "utf8");
    return true;
  }
}

// src/init/referenceGitignore.ts
import { access as access4, mkdir as mkdir7, writeFile as writeFile7 } from "node:fs/promises";
import { join as join14 } from "node:path";
var CONTENT2 = [
  "# reference material stays local by default (may contain confidential documents)",
  "# only the external-path list (paths.md) is shared; README is regenerated locally",
  "*",
  "!.gitignore",
  "!paths.md",
  ""
].join("\n");
async function ensureReferenceGitignore(root) {
  const target2 = join14(cpPaths(root).reference, ".gitignore");
  try {
    await access4(target2);
    return false;
  } catch {
    await mkdir7(cpPaths(root).reference, { recursive: true });
    await writeFile7(target2, CONTENT2, "utf8");
    return true;
  }
}

// src/init/ensureConfigDefaults.ts
import { readFile as readFile11 } from "node:fs/promises";
var NEVER_FILLED_KEYS = /* @__PURE__ */ new Set(["autoApprove"]);
async function ensureInitConfigDefaults(root) {
  const target2 = cpPaths(root).initFile;
  let current;
  try {
    const parsed = JSON.parse(await readFile11(target2, "utf8"));
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return [];
    current = parsed;
  } catch {
    return [];
  }
  let filled;
  try {
    filled = parseInitConfig(current);
  } catch {
    return [];
  }
  const missing = Object.keys(filled).filter(
    (key) => !(key in current) && !NEVER_FILLED_KEYS.has(key)
  );
  if (missing.length === 0) return [];
  const next = { ...current };
  for (const key of missing) next[key] = filled[key];
  try {
    await writeFileAtomic(target2, JSON.stringify(next, null, 2) + "\n");
  } catch (error) {
    const message = await readProjectLocale(root) === "en" ? "Could not add missing defaults to init.json" : "init.json \uC124\uC815 \uBCF4\uCDA9\uC5D0 \uC2E4\uD328\uD588\uC2B5\uB2C8\uB2E4";
    throw new Error(`${message}: ${error.message}`, { cause: error });
  }
  return missing;
}

// src/reference/lock.ts
import { readFile as readFile13, mkdir as mkdir8 } from "node:fs/promises";

// src/init/referenceLockIgnore.ts
import { readFile as readFile12 } from "node:fs/promises";
import { join as join15 } from "node:path";
var LOCK_LINE = "reference.lock.json";
function withLine(lines) {
  return lines.includes(LOCK_LINE) ? [...lines] : [...lines, LOCK_LINE];
}
function withoutLine(lines) {
  return lines.filter((l) => l !== LOCK_LINE);
}
async function applyReferenceLockIgnore(root, mode) {
  await ensureAlignmentGitignore(root);
  const target2 = join15(cpPaths(root).alignmentDir, ".gitignore");
  const lines = (await readFile12(target2, "utf8")).replace(/\n$/, "").split("\n");
  const next = mode === "local" ? withLine(lines) : withoutLine(lines);
  if (next.length === lines.length) return "unchanged";
  await writeFileAtomic(target2, next.join("\n") + "\n");
  return mode === "local" ? "added" : "removed";
}

// src/util/mapLimit.ts
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}

// src/reference/enumerate.ts
import { stat as stat3 } from "node:fs/promises";
import { join as join16 } from "node:path";

// src/reference/canonical.ts
import { realpath } from "node:fs/promises";
import { homedir as homedir2 } from "node:os";
import { posix } from "node:path";
var DRIVE = /^([A-Za-z]):/;
var ABSOLUTE = /^(?:[A-Za-z]:)?\//;
var HOME_LIKE = /^(?:[a-z]:)?\/(?:users|home)\/(?!(?:shared|public)(?:\/|$))[^/]+(?=\/|$)/i;
var PRIVATE_PREFIX = "/private/";
function cleanPath(p) {
  const unified = p.replace(/\\/g, "/").normalize("NFC").replace(DRIVE, (_m, d) => `${d.toLowerCase()}:`);
  const trimmed = posix.normalize(unified).replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}
function isAbsoluteKey(p) {
  return ABSOLUTE.test(p.replace(/\\/g, "/"));
}
function isUnder(p, base) {
  if (base === "/") return p.startsWith("/");
  return p === base || p.startsWith(`${base}/`);
}
function rest(p, base) {
  if (p === base) return "";
  return base === "/" ? p.slice(1) : p.slice(base.length + 1);
}
function canonicalPath(abs, aliases) {
  const p = cleanPath(abs);
  for (const root of aliases.roots) {
    if (isUnder(p, root)) return rest(p, root) || ".";
  }
  for (const home of aliases.homes) {
    if (isUnder(p, home)) return rest(p, home) ? `~/${rest(p, home)}` : "~";
  }
  return p;
}
function canonicalKeyOf(root, key, aliases) {
  const k = key.replace(/\\/g, "/");
  const home = aliases.homes[0];
  const homeForm = k === "~" || k.startsWith("~/");
  if (homeForm && !home) return cleanPath(k);
  const abs = homeForm ? `${home}/${k.slice(2)}` : isAbsoluteKey(k) ? k : `${root}/${k}`;
  return canonicalPath(abs, aliases);
}
function portableHomeForm(p) {
  const c = cleanPath(p);
  const m = c.match(HOME_LIKE);
  if (!m) return null;
  const tail = c.slice(m[0].length);
  return tail === "" ? "~" : `~${tail}`;
}
async function safeRealpath(p) {
  try {
    return await realpath(p);
  } catch {
    return p;
  }
}
function nameForms(p) {
  const c = cleanPath(p);
  return c.startsWith(PRIVATE_PREFIX) ? [c, c.slice(PRIVATE_PREFIX.length - 1)] : [c];
}
async function loadAliases(root, home = homedir2()) {
  const [realRoot, realHome] = await Promise.all([safeRealpath(root), safeRealpath(home)]);
  return {
    roots: [...new Set([root, realRoot].flatMap(nameForms))],
    homes: [...new Set([home, realHome].flatMap(nameForms))]
  };
}

// src/reference/enumerate.ts
function toPosix(p) {
  return p.replace(/\\/g, "/");
}
function repoKey(rel) {
  return cleanPath(`${CP_REL}/reference/${toPosix(rel)}`);
}
function target(key, abs, origin, raw, s) {
  return { key, abs, origin, raw, size: s.size, mtime: s.mtime };
}
async function listRepo(root, files) {
  const refDir = cpPaths(root).reference;
  const rels = files ?? await listReferenceFiles(root);
  const found = await Promise.all(
    rels.map(async (rel) => {
      const abs = join16(refDir, rel);
      const s = await statUsableFile(abs);
      return s ? target(repoKey(rel), abs, "repo", "", s) : null;
    })
  );
  return found.filter((t) => t !== null);
}
async function listExternal(check, aliases, limit) {
  const { raw, resolved } = check;
  const base = canonicalPath(resolved, aliases);
  let isFile2;
  try {
    isFile2 = (await stat3(resolved)).isFile();
  } catch {
    return { targets: [], base, outcome: "unreachable" };
  }
  if (isFile2) {
    const s = await statUsableFile(resolved);
    return { targets: s ? [target(base, resolved, "external", raw, s)] : [], base, outcome: "ok" };
  }
  const found = [];
  const walk = await walkUsableFiles(
    resolved,
    (abs, s) => {
      found.push(target(canonicalPath(abs, aliases), abs, "external", raw, s));
      return true;
    },
    limit
  );
  const outcome = walk === "capped" ? "capped" : walk === "unreadable" ? "unreachable" : "ok";
  return { targets: found, base, outcome };
}
function sortedUnique(targets) {
  const sorted = [...targets].sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
  return sorted.filter((t, i) => i === 0 || t.key !== sorted[i - 1].key);
}
var unique = (xs) => [...new Set(xs)];
async function enumerateReference(root, opts = {}) {
  const limit = opts.limit ?? SCAN_LIMIT;
  const aliases = await loadAliases(root);
  const repo = await listRepo(root, opts.repoFiles);
  const checks = opts.checks ?? await checkReferencePaths(root);
  const unreachableChecks = checks.filter((c) => c.status === "missing");
  const external = [];
  const truncated = [];
  const reachableBases = [repoKey("")];
  for (const c of checks.filter((x) => x.status !== "missing")) {
    const r = await listExternal(c, aliases, limit);
    external.push(...r.targets);
    if (r.outcome === "capped") truncated.push(c.raw);
    if (r.outcome === "unreachable") unreachableChecks.push(c);
    else reachableBases.push(r.base);
  }
  const portable = unreachableChecks.map((c) => portableHomeForm(c.resolved));
  return {
    targets: sortedUnique([...repo, ...external]),
    truncated,
    unreachable: unreachableChecks.map((c) => c.raw),
    unreachableBases: unique(unreachableChecks.map((c) => canonicalPath(c.resolved, aliases))),
    portableBases: unique(portable.filter((p) => p !== null)),
    reachableBases: unique(reachableBases),
    aliases
  };
}

// src/reference/fingerprint.ts
import { createHash as createHash2 } from "node:crypto";
import { createReadStream } from "node:fs";
import { stat as stat4 } from "node:fs/promises";
async function statFile(abs) {
  try {
    const s = await stat4(abs);
    if (!s.isFile()) return null;
    return { size: s.size, mtime: s.mtime.toISOString() };
  } catch {
    return null;
  }
}
async function hashFile(abs) {
  const hash = createHash2("sha256");
  for await (const chunk of createReadStream(abs)) hash.update(chunk);
  return hash.digest("hex").slice(0, 12);
}
async function fingerprintFile(abs) {
  const s = await statFile(abs);
  if (!s) return null;
  try {
    return { hash: await hashFile(abs), size: s.size, mtime: s.mtime };
  } catch {
    return null;
  }
}

// src/reference/lock.ts
var HASH_CONCURRENCY = 16;
var isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
function parseLockFiles(raw) {
  if (raw === void 0) return {};
  if (!isPlainObject(raw)) throw new Error("reference lock: files must be an object");
  return Object.fromEntries(
    Object.entries(raw).map(([key, entry2]) => [key, ReferenceLockEntry.parse(entry2)])
  );
}
async function readReferenceLock(root) {
  try {
    const raw = JSON.parse(await readFile13(cpPaths(root).referenceLock, "utf8"));
    if (!isPlainObject(raw)) return null;
    const { files, ...rest2 } = raw;
    return { ...ReferenceLock.parse({ ...rest2, files: {} }), files: parseLockFiles(files) };
  } catch {
    return null;
  }
}
async function writeReferenceLock(root, lock) {
  const p = cpPaths(root);
  await mkdir8(p.alignmentDir, { recursive: true });
  await writeFileAtomic(p.referenceLock, JSON.stringify(lock, null, 2) + "\n");
}
async function readReferenceLockMode(root) {
  return (await readInitConfig(root))?.referenceLock ?? null;
}
async function syncReferenceLockIgnore(root) {
  const mode = await readReferenceLockMode(root);
  if (mode === null) return { mode, status: "unchanged" };
  return { mode, status: await applyReferenceLockIgnore(root, mode) };
}
async function fingerprintAll(targets) {
  const entries = await mapLimit(targets, HASH_CONCURRENCY, async (t) => ({
    key: t.key,
    entry: await fingerprintFile(t.abs)
  }));
  return Object.fromEntries(
    entries.flatMap(({ key, entry: entry2 }) => entry2 ? [[key, entry2]] : [])
  );
}
async function snapshotReference(root, at2 = (/* @__PURE__ */ new Date()).toISOString()) {
  const inv = await enumerateReference(root);
  const files = await fingerprintAll(inv.targets);
  const lock = { version: 1, at: at2, files, truncated: inv.truncated };
  await writeReferenceLock(root, lock);
  const { mode } = await syncReferenceLockIgnore(root);
  const kept = (origin) => inv.targets.filter((t) => t.origin === origin && hasOwn(files, t.key)).length;
  return {
    lock,
    repo: kept("repo"),
    external: kept("external"),
    skipped: inv.targets.length - Object.keys(files).length,
    truncated: inv.truncated,
    unreachable: inv.unreachable,
    mode
  };
}

// src/init/syncGenerated.ts
function formatFailedSteps(failed) {
  return failed.map((f) => `${f.step} (${f.error})`).join("; ");
}
async function cleanLegacyViewerHtml(viewerDir) {
  const keep = join17(viewerDir, "index.html");
  let removed = 0;
  async function walk(dir) {
    let entries;
    try {
      entries = await readdir4(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const full = join17(dir, e.name);
      if (e.isDirectory()) {
        await walk(full);
        try {
          if ((await readdir4(full)).length === 0) await rmdir(full);
        } catch {
        }
      } else if (e.name.endsWith(".html") && full !== keep) {
        await rm4(full);
        removed++;
      }
    }
  }
  await walk(viewerDir);
  return removed;
}
async function runStep(step, fn, fallback) {
  try {
    return { value: await fn() };
  } catch (error) {
    return { value: fallback, failure: { step, error: error.message } };
  }
}
async function runPreparationSteps(root) {
  const refIgnore = await runStep(
    "referenceGitignore",
    () => ensureReferenceGitignore(root),
    false
  );
  const readme = await runStep("reference", () => ensureReference(root), false);
  const paths = await runStep("referencePaths", () => ensureReferencePaths(root), false);
  const alignIgnore = await runStep(
    "alignmentGitignore",
    () => ensureAlignmentGitignore(root),
    false
  );
  const noFields = [];
  const config = await runStep("configDefaults", () => ensureInitConfigDefaults(root), noFields);
  const lockIgnore = await runStep("referenceLockIgnore", () => syncReferenceLockIgnore(root), {
    mode: null,
    status: "unchanged"
  });
  const viewerDir = cpPaths(root).conceptsViewer;
  const orphans = await runStep("legacyViewerCleanup", () => cleanLegacyViewerHtml(viewerDir), 0);
  const noPackage = "no-package";
  const script = await runStep("packageScript", () => upsertViewerScript(root), noPackage);
  return { refIgnore, readme, paths, alignIgnore, config, lockIgnore, orphans, script };
}
async function syncGenerated(root, opts = {}) {
  const steps = await runPreparationSteps(root);
  const earlier = Object.values(steps).flatMap((o) => o.failure ? [o.failure] : []);
  const holdStamp = earlier.length > 0;
  const viewer = await runStep(
    "viewer",
    () => renderViewerToDisk(root, opts.stampVersion, { stamp: !holdStamp }),
    void 0
  );
  return {
    scriptStatus: steps.script.value,
    orphansRemoved: steps.orphans.value,
    referenceReadmeCreated: steps.readme.value,
    referencePathsCreated: steps.paths.value,
    alignmentGitignoreCreated: steps.alignIgnore.value,
    referenceGitignoreCreated: steps.refIgnore.value,
    configFieldsAdded: steps.config.value,
    referenceLockMode: steps.lockIgnore.value.mode,
    referenceLockIgnore: steps.lockIgnore.value.status,
    failedSteps: viewer.failure ? [...earlier, viewer.failure] : earlier
  };
}

// src/init/scaffold.ts
async function isInitialized(root) {
  try {
    await access5(cpPaths(root).initFile);
    return true;
  } catch {
    return false;
  }
}
async function ensureSeedDocument(path, content) {
  try {
    await writeFile8(path, content, { flag: "wx" });
  } catch (error) {
    if (error.code !== "EEXIST" || !(await statDocument(path)).isFile())
      throw error;
  }
}
async function scaffoldInit(root, opts) {
  const p = cpPaths(root);
  for (const d of [
    p.features,
    p.reference,
    p.conceptsData,
    p.conceptsViewer,
    p.architecture,
    p.infra
  ])
    await mkdir9(d, { recursive: true });
  if (await isInitialized(root)) {
    const synced2 = await syncGenerated(root);
    return { viewerScriptAdded: synced2.scriptStatus !== "no-package", synced: synced2 };
  }
  const locale = opts.locale ?? NEW_PROJECT_LOCALE;
  const config = parseInitConfig({
    version: "0.1.0",
    enabled: true,
    locale,
    enforcement: opts.enforcement ?? "standard",
    // 자동 승인 기본은 켜짐(human-owns-contract) — 사람이 파일만 보고 false로 끌 수 있게 새 init.json에 명시한다.
    autoApprove: true
  });
  const seed = seedTemplates[locale];
  await ensureSeedDocument(join18(p.architecture, "architecture.md"), seed.architecture);
  await ensureSeedDocument(join18(p.infra, "infra.md"), seed.infra);
  await writeFileAtomic(p.initFile, JSON.stringify(config, null, 2) + "\n");
  const synced = await syncGenerated(root);
  return { viewerScriptAdded: synced.scriptStatus !== "no-package", synced };
}

// src/version/autoSync.ts
import { readFile as readFile14 } from "node:fs/promises";
import { join as join19 } from "node:path";
async function readGeneratorVersion(root) {
  try {
    const manifest = JSON.parse(
      await readFile14(join19(cpPaths(root).conceptsViewer, "manifest.json"), "utf8")
    );
    return typeof manifest?.generatorVersion === "string" ? manifest.generatorVersion : null;
  } catch {
    return null;
  }
}
async function checkStale(root, pluginRoot) {
  const installed = await readInstalledVersion(pluginRoot);
  const generator = await readGeneratorVersion(root);
  if (!installed || !generator) return { installed, generator, stale: true };
  return { installed, generator, stale: isNewer(installed, generator) };
}
async function syncIfStale(root, pluginRoot) {
  try {
    const { installed, generator, stale } = await checkStale(root, pluginRoot);
    if (!installed) return { synced: false, installed: null, generator: null };
    if (!stale) return { synced: false, installed, generator };
    const { failedSteps } = await syncGenerated(root, { stampVersion: installed });
    if (failedSteps.length > 0) {
      return { synced: false, installed, generator, failedSteps };
    }
    return { synced: true, installed, generator };
  } catch (error) {
    if (process.env.CONCEPTPOWERS_DEBUG) {
      process.stderr.write(
        `[conceptpowers] auto version-sync failed: ${error.message}
`
      );
    }
    return { synced: false, installed: null, generator: null };
  }
}

// src/concept/viewerLink.ts
import { spawn } from "node:child_process";
import { mkdir as mkdir10, readFile as readFile15, rename as rename2, rm as rm5, stat as stat5, writeFile as writeFile9 } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join as join21 } from "node:path";

// src/viewer/projectIdentity.ts
import { createHash as createHash3 } from "node:crypto";
import { readFileSync as readFileSync2, realpathSync } from "node:fs";
import { basename as basename2, join as join20, resolve as resolve3 } from "node:path";
var VIEWER_PORT_FIRST = 4173;
var VIEWER_PORT_LAST = 4192;
var VIEWER_PORTS = Object.freeze(
  Array.from({ length: VIEWER_PORT_LAST - VIEWER_PORT_FIRST + 1 }, (_, i) => VIEWER_PORT_FIRST + i)
);
var ID_LENGTH = 16;
function canonicalPath2(root) {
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
    const parsed = JSON.parse(readFileSync2(join20(root, "package.json"), "utf8"));
    const name = parsed?.name;
    return typeof name === "string" && name.trim() !== "" ? name.trim() : null;
  } catch {
    return null;
  }
}
function readProjectIdentity(root) {
  const canonical = canonicalPath2(root);
  const id = createHash3("sha256").update(canonical).digest("hex").slice(0, ID_LENGTH);
  const name = packageName(canonical) ?? (basename2(canonical) || canonical);
  return { id, name };
}

// src/concept/viewerLink.ts
var HEALTH_REQUEST_TIMEOUT_MS = 800;
var VIEWER_START_TIMEOUT_MS = 1e4;
var VIEWER_POLL_INTERVAL_MS = 100;
var STOP_CONFIRM_TIMEOUT_MS = 3e3;
var VIEWER_SERVE_FLAG = "--no-open";
var RECOVER_RETRY_MS = 20;
var START_LOCK_STALE_MS = 3e4;
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function probePort(port, projectId, timeoutMs) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/health`, {
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (!res.ok) return null;
    const body = await res.json();
    return body?.project?.id === projectId ? { port } : null;
  } catch {
    return null;
  }
}
async function findViewers(projectId, ports, timeoutMs) {
  const found = await Promise.all(ports.map((p) => probePort(p, projectId, timeoutMs)));
  return found.filter((f) => f !== null);
}
function isPortFree(port) {
  return new Promise((resolve6) => {
    const server = createServer();
    server.once("error", () => resolve6(false));
    server.once("listening", () => server.close(() => resolve6(true)));
    server.listen(port, "127.0.0.1");
  });
}
async function anyPortFree(ports) {
  for (const port of ports) if (await isPortFree(port)) return true;
  return false;
}
function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === "EPERM";
  }
}
async function acquireLock(dir, deadline, intervalMs) {
  const owner = join21(dir, "owner");
  for (; ; ) {
    try {
      await mkdir10(dir);
      await writeFile9(owner, String(process.pid));
      return () => rm5(dir, { recursive: true, force: true });
    } catch (e) {
      if (e.code !== "EEXIST") return null;
    }
    if (await recoverStaleLock(dir, owner)) continue;
    if (Date.now() >= deadline) return null;
    await sleep(intervalMs);
  }
}
async function recoverStaleLock(dir, owner) {
  if (!await isStaleLock(dir, owner)) return false;
  const guard = `${dir}.recover`;
  try {
    await mkdir10(guard);
  } catch {
    const age = await stat5(guard).then(
      (st) => Date.now() - st.mtimeMs,
      () => 0
    );
    if (age > START_LOCK_STALE_MS) await rm5(guard, { recursive: true, force: true });
    await sleep(RECOVER_RETRY_MS);
    return true;
  }
  try {
    if (await isStaleLock(dir, owner)) {
      const claimed = `${dir}.stale-${process.pid}-${randomUUID()}`;
      await rename2(dir, claimed).catch(() => void 0);
      await rm5(claimed, { recursive: true, force: true });
    }
  } finally {
    await rm5(guard, { recursive: true, force: true });
  }
  return true;
}
async function isStaleLock(dir, owner) {
  try {
    const age = Date.now() - (await stat5(dir)).mtimeMs;
    if (age > START_LOCK_STALE_MS) return true;
    const pid = Number(await readFile15(owner, "utf8"));
    return Number.isInteger(pid) && pid > 0 && !isAlive(pid);
  } catch {
    return false;
  }
}
function lockPath(projectId, lockDir) {
  return join21(lockDir ?? tmpdir(), `conceptpowers-viewer-${projectId}.lock`);
}
function buildUrl(port, slug3) {
  const base = `http://localhost:${port}/concepts/viewer/index.html`;
  return slug3 ? `${base}#/concept/${encodeURIComponent(slug3)}` : base;
}
async function launchAndWait(root, projectId, ports, o, script, deadline) {
  let exited = false;
  let child;
  try {
    child = spawn(process.execPath, [script, VIEWER_SERVE_FLAG], {
      detached: true,
      stdio: "ignore",
      windowsHide: true,
      cwd: root
    });
  } catch {
    return { failure: "startFailed" };
  }
  child.once("exit", () => {
    exited = true;
  });
  child.once("error", () => {
    exited = true;
  });
  child.unref();
  while (Date.now() < deadline) {
    const [mine] = await findViewers(projectId, ports, o.healthTimeoutMs);
    if (mine) return { port: mine.port };
    if (exited) return { failure: "startFailed" };
    await sleep(o.pollIntervalMs);
  }
  if (child.pid && !exited) {
    try {
      process.kill(child.pid, "SIGTERM");
    } catch {
    }
  }
  return { failure: "startTimeout" };
}
var linkOk = (port, slug3, started) => ({
  ok: true,
  url: buildUrl(port, slug3),
  started,
  port
});
async function startUnderLock(root, id, slug3, t, cfg, opts) {
  const raced = (await findViewers(id, cfg.ports, cfg.healthTimeoutMs))[0];
  if (raced) return linkOk(raced.port, slug3, false);
  if (!await anyPortFree(cfg.ports)) return { ok: false, reason: t.portsExhausted };
  const script = opts.serveScript ?? join21(cpPaths(root).conceptsViewer, "serve.mjs");
  const outcome = await launchAndWait(root, id, cfg.ports, cfg, script, cfg.deadline);
  if ("failure" in outcome) return { ok: false, reason: t[outcome.failure] };
  return linkOk(outcome.port, slug3, true);
}
async function viewerLink(root, slug3, opts = {}) {
  const t = viewerLinkStrings[await readProjectLocale(root)];
  const startTimeoutMs = opts.startTimeoutMs ?? VIEWER_START_TIMEOUT_MS;
  const cfg = {
    ports: opts.ports ?? VIEWER_PORTS,
    startTimeoutMs,
    healthTimeoutMs: opts.healthTimeoutMs ?? HEALTH_REQUEST_TIMEOUT_MS,
    pollIntervalMs: opts.pollIntervalMs ?? VIEWER_POLL_INTERVAL_MS,
    deadline: Date.now() + startTimeoutMs
  };
  try {
    if (slug3 !== void 0 && await readConcept(root, slug3) === null) {
      return { ok: false, reason: t.conceptNotFound(slug3) };
    }
    try {
      await renderViewerToDisk(root);
    } catch {
      return { ok: false, reason: t.renderFailed };
    }
    const { id } = readProjectIdentity(root);
    const existing = (await findViewers(id, cfg.ports, cfg.healthTimeoutMs))[0];
    if (existing) return linkOk(existing.port, slug3, false);
    const release = await acquireLock(lockPath(id, opts.lockDir), cfg.deadline, cfg.pollIntervalMs);
    if (!release) return { ok: false, reason: t.lockTimeout };
    try {
      return await startUnderLock(root, id, slug3, t, cfg, opts);
    } finally {
      await release();
    }
  } catch {
    return { ok: false, reason: t.startFailed };
  }
}
async function requestShutdown(port, projectId, timeoutMs) {
  const origin = `http://localhost:${port}`;
  try {
    await fetch(`${origin}/api/shutdown`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify({ projectId }),
      signal: AbortSignal.timeout(timeoutMs)
    });
  } catch {
  }
}
async function viewerStop(root, opts = {}) {
  const ports = opts.ports ?? VIEWER_PORTS;
  const healthTimeoutMs = opts.healthTimeoutMs ?? HEALTH_REQUEST_TIMEOUT_MS;
  const confirmTimeoutMs = opts.confirmTimeoutMs ?? STOP_CONFIRM_TIMEOUT_MS;
  const pollIntervalMs = opts.pollIntervalMs ?? 50;
  const { id } = readProjectIdentity(root);
  const targets = await findViewers(id, ports, healthTimeoutMs);
  const stopped = [];
  for (const { port } of targets) {
    await requestShutdown(port, id, healthTimeoutMs);
    const deadline = Date.now() + confirmTimeoutMs;
    while (Date.now() < deadline && await probePort(port, id, healthTimeoutMs)) {
      await sleep(pollIntervalMs);
    }
    if (!await probePort(port, id, healthTimeoutMs)) stopped.push(port);
  }
  return { ok: true, stopped };
}

// src/audit/audit.ts
async function auditIntegrity(root, files, ignoreGlobs = []) {
  const [concepts, duplicateSlugs] = await Promise.all([
    listConcepts(root),
    findDuplicateSlugs(root)
  ]);
  const known = new Set(concepts.map((c) => c.slug));
  const red = new Set(concepts.filter((c) => (c.status ?? "red") === "red").map((c) => c.slug));
  const pending = new Set(concepts.filter((c) => c.status === "pending").map((c) => c.slug));
  const tags = await scanTags(root, files, ignoreGlobs);
  const unknownTags = [];
  const refRed = /* @__PURE__ */ new Set();
  const refPending = /* @__PURE__ */ new Set();
  for (const [file, slugs] of Object.entries(tags))
    for (const slug3 of slugs) {
      if (!known.has(slug3)) unknownTags.push({ slug: slug3, file });
      else if (red.has(slug3)) refRed.add(slug3);
      else if (pending.has(slug3)) refPending.add(slug3);
    }
  return {
    // 미지 태그·slug 중복은 정합성을 깬다. 미승인(red)·보류(pending)는 정합성을 막지 않음(경고만)
    ok: unknownTags.length === 0 && duplicateSlugs.length === 0,
    unknownTags,
    unapproved: [...red],
    unapprovedRefs: [...refRed],
    pending: [...pending],
    pendingRefs: [...refPending],
    duplicateSlugs
  };
}

// src/audit/gaps.ts
import { readFile as readFile16 } from "node:fs/promises";
import { join as join22, extname } from "node:path";
var diskReader = (root) => (rel) => readFile16(join22(root, rel), "utf8").catch(() => null);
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
function effectiveTestGlobs(cfg) {
  return cfg?.testGlobs?.length ? cfg.testGlobs : InitConfigSchema.shape.testGlobs.parse(void 0);
}
function isCodeFile(rel) {
  return CODE_EXT.has(extname(rel).toLowerCase());
}
async function findConceptlessFiles(root, files, ignoreGlobs, noConceptGlobs = [], read2 = diskReader(root), allowUntagged = false, testGlobs = []) {
  const conceptless = [];
  for (const rel of files) {
    if (!isCodeFile(rel)) continue;
    if (matchesAny(rel, ignoreGlobs) || matchesAny(rel, noConceptGlobs)) continue;
    if (allowUntagged && !matchesAny(rel, testGlobs)) {
      continue;
    }
    const content = await read2(rel);
    if (content === null) continue;
    if (conceptTagSlugs(leadingCommentBlock(content)).length === 0) conceptless.push(rel);
  }
  return conceptless;
}

// src/audit/codeCoordinates.ts
import { readFile as readFile17, stat as stat6 } from "node:fs/promises";
import { join as join23 } from "node:path";
var BACKTICKED = /`\s*([A-Za-z_$][\w$]*)\s*(?:\(\s*\))?\s*`/g;
var CALL = /(?<![\w$-])([A-Za-z_$][\w$]*)\((?![^)]*[가-힣])/g;
var CONSTANT = /\b([A-Z][A-Z0-9]*_[A-Z0-9_]*[A-Z0-9])\b/g;
var LOWER_CAMEL = /\b([a-z][a-z0-9]+(?:[A-Z]+[a-z0-9]+[A-Za-z0-9]*|[A-Z]{3,}))\b/g;
var QUOTED = /"[^"]*"|(?<![A-Za-z])'[^']*'(?![A-Za-z])|“[^”]*”|‘[^’]*’/g;
var LINE_RANGE = /(\d+)\s*(?:[~\-–]\s*(\d+)\s*)?(행|줄)|\bL(\d+)(?:\s*[-–~]\s*L?(\d+))?\b/g;
var AMOUNT_BEFORE = /(?:약|총|대략|전체)\s*$/;
var AMOUNT_AFTER = /^\s*(?:짜리|분량|정도|가량|남짓|내외)/;
var FILE_PAREN = /[\w.-]+\.(?:json5?|jsonc|md|mdx|ya?ml|toml|tsx?|jsx?|mjs|cjs|css|scss|html|txt|lock|sh|py|env)\((?!\s*\))/g;
function locatorSymbols(locator) {
  const backticked = [...locator.matchAll(BACKTICKED)].map((m) => m[1]);
  const prose = locator.replace(QUOTED, " ").replace(FILE_PAREN, " ");
  const patterned = [CALL, CONSTANT, LOWER_CAMEL].flatMap(
    (pattern) => [...prose.matchAll(pattern)].map((m) => m[1])
  );
  return [.../* @__PURE__ */ new Set([...backticked, ...patterned])];
}
function isAmount(locator, m) {
  if (m[3] !== "\uC904" || m[2] !== void 0) return false;
  const start = m.index ?? 0;
  return AMOUNT_BEFORE.test(locator.slice(0, start)) || AMOUNT_AFTER.test(locator.slice(start + m[0].length));
}
function locatorMaxLine(locator) {
  const numbers = [...locator.matchAll(LINE_RANGE)].filter((m) => !isAmount(locator, m)).flatMap((m) => [m[1], m[2], m[4], m[5]]).filter((n) => n !== void 0).map(Number);
  return numbers.length > 0 ? Math.max(...numbers) : null;
}
var escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var containsSymbol = (text, symbol) => new RegExp(`(?<![\\w$])${escapeRegExp(symbol)}(?![\\w$])`).test(text);
var cleanPath2 = (path) => path.split("#")[0].trim();
async function readTarget(root, path) {
  try {
    const info = await stat6(join23(root, path));
    if (info.isDirectory()) return "dir";
    return await readFile17(join23(root, path), "utf8");
  } catch {
    return null;
  }
}
async function checkSource(root, slug3, path, locator) {
  const target2 = await readTarget(root, path);
  if (target2 === null) return [{ slug: slug3, field: "sources", path, locator, problem: "missing-file" }];
  if (target2 === "dir" || !locator.trim()) return [];
  const base = { slug: slug3, field: "sources", path, locator };
  const missing = locatorSymbols(locator).filter((symbol) => !containsSymbol(target2, symbol));
  const maxLine = locatorMaxLine(locator);
  const lineCount = target2.split("\n").length;
  const symbolProblems = missing.length > 0 ? [{ ...base, problem: "missing-symbol", detail: missing }] : [];
  const lineProblems = maxLine !== null && maxLine > lineCount ? [{ ...base, problem: "line-out-of-range", detail: [`${maxLine} > ${lineCount}`] }] : [];
  return [...symbolProblems, ...lineProblems];
}
async function findBrokenCodeCoordinates(root, concepts) {
  const checks = concepts.flatMap((concept) => [
    ...(concept.codeLinks ?? []).map(async (link) => {
      const path = cleanPath2(link);
      return await readTarget(root, path) === null ? [{ slug: concept.slug, field: "codeLinks", path, problem: "missing-file" }] : [];
    }),
    ...(concept.sources ?? []).filter((source) => source.kind === "code").map((source) => checkSource(root, concept.slug, cleanPath2(source.path), source.locator))
  ]);
  const results = await Promise.all(checks);
  return results.flat();
}

// src/drift/lock.ts
import { readFile as readFile18 } from "node:fs/promises";
async function readLock(root) {
  try {
    return AlignmentLock.parse(JSON.parse(await readFile18(cpPaths(root).alignmentLock, "utf8")));
  } catch {
    return {};
  }
}

// src/drift/history.ts
import { createHash as createHash4 } from "node:crypto";
import { readdir as readdir5, readFile as readFile19 } from "node:fs/promises";
import { join as join24 } from "node:path";
async function readLegacyHistory(root) {
  try {
    return History.parse(JSON.parse(await readFile19(cpPaths(root).alignmentHistory, "utf8")));
  } catch {
    return [];
  }
}
async function readRecordFiles(root) {
  const dir = cpPaths(root).alignmentHistoryDir;
  let names2;
  try {
    names2 = (await readdir5(dir)).filter((name) => name.endsWith(".json")).sort();
  } catch {
    return [];
  }
  const entries = await Promise.all(
    names2.map(async (name) => {
      try {
        return HistoryEntry.parse(JSON.parse(await readFile19(join24(dir, name), "utf8")));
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
function toEntry(input, prevHash) {
  return HistoryEntry.parse({
    slug: input.slug,
    hash: input.hash,
    prevHash,
    reason: input.reason ?? "",
    ignored: input.ignored ?? false,
    aligned: input.aligned ?? false,
    noCode: input.noCode ?? false,
    note: input.note ?? "",
    at: input.at ?? (/* @__PURE__ */ new Date()).toISOString()
  });
}
function recordFileName(entry2, order) {
  const stamp = entry2.at.replace(/[^0-9A-Za-z]/g, "") || "unknown";
  const digest = createHash4("sha256").update(JSON.stringify(entry2)).digest("hex").slice(0, 10);
  const name = entry2.slug.replace(/^feature:/, "feature_");
  return `${stamp}-${String(order).padStart(3, "0")}-${name}-${digest}.json`;
}
async function appendHistoryMany(root, inputs) {
  if (inputs.length === 0) return [];
  const existing = await readHistory(root);
  const lastHash = new Map(existing.map((entry2) => [entry2.slug, entry2.hash]));
  const dir = cpPaths(root).alignmentHistoryDir;
  const added = [];
  for (const [order, input] of inputs.entries()) {
    const entry2 = toEntry(input, lastHash.get(input.slug) ?? "");
    lastHash.set(entry2.slug, entry2.hash);
    await writeFileAtomic(
      join24(dir, recordFileName(entry2, order)),
      JSON.stringify(entry2, null, 2) + "\n"
    );
    added.push(entry2);
  }
  return added;
}
async function appendHistory(root, input) {
  return (await appendHistoryMany(root, [input]))[0];
}

// src/drift/follow.ts
import { stat as stat7 } from "node:fs/promises";
import { isAbsolute as isAbsolute3, join as join25, relative as relative6, resolve as resolve4 } from "node:path";
function isInsideRoot(root, rel) {
  const r = relative6(resolve4(root), resolve4(root, rel));
  return r !== "" && !r.startsWith("..") && !isAbsolute3(r);
}
async function isRelatedFile(root, rel) {
  if (!isInsideRoot(root, rel)) return false;
  try {
    return (await stat7(join25(root, rel))).isFile();
  } catch (error) {
    const code = error.code;
    return !(code === "ENOENT" || code === "ENOTDIR");
  }
}
async function pruneMissingPaths(root, relatedPaths) {
  const paths = relatedPaths.map(normalizeRel);
  const checks = await Promise.all(paths.map((p) => isRelatedFile(root, p)));
  return paths.filter((_, i) => checks[i]);
}

// src/drift/detect.ts
var hasOwn2 = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function collectRelatedPaths(slug3, features, mapping) {
  const fromFeatures = features.filter((f) => f.concepts.includes(slug3)).flatMap((f) => f.codePaths);
  const fromTags = hasOwn2(mapping, slug3) ? mapping[slug3] : [];
  return [...new Set([...fromTags, ...fromFeatures].map(normalizeRel))];
}
function isAfter(a, b) {
  const [x, y] = [Date.parse(a), Date.parse(b)];
  return Number.isNaN(x) || Number.isNaN(y) ? a > b : x > y;
}
function pickReason(history, slug3, currentHash, locked, concept) {
  const changes = [...history].reverse().filter((e) => e.slug === slug3 && !e.ignored && !e.aligned && isAfter(e.at, locked.at));
  const exact = changes.find((e) => sameContractHash(e.hash, currentHash, concept));
  const later = changes.find(
    (e) => !sameContractHash(locked.hash, e.hash) && !sameContractHash(e.hash, locked.hash)
  );
  return (exact ?? later)?.reason ?? "";
}
async function readDriftState(root) {
  const [entries, featureEntries, mapping, lock, history] = await Promise.all([
    listConceptEntries(root),
    listFeatureEntries(root),
    readMappingCache(root),
    readLock(root),
    readHistory(root)
  ]);
  const features = featureEntries.map(({ feature }) => feature);
  const contracts = entries.map(({ concept, rel }) => ({
    slug: concept.slug,
    rel,
    green: concept.status === "green",
    currentHash: contractHash(concept),
    concept
  }));
  for (const { feature, rel } of featureEntries) {
    if (feature.notationVersion !== 2) continue;
    contracts.push({
      slug: `feature:${feature.slug}`,
      rel,
      green: feature.status === "green",
      currentHash: featureHash(feature),
      codePaths: feature.codePaths
    });
  }
  const drift = [];
  for (const { slug: slug3, rel, currentHash, concept, codePaths } of contracts) {
    if (!hasOwn2(lock, slug3)) continue;
    const locked = lock[slug3];
    const version = hashVersion(locked.hash);
    if (version !== CONTRACT_HASH_VERSION && !(concept && (version === 3 || version === 4)))
      continue;
    if (sameContractHash(locked.hash, currentHash, concept)) continue;
    drift.push({
      slug: slug3,
      currentHash,
      lockedHash: locked.hash,
      reason: pickReason(history, slug3, currentHash, locked, concept),
      relatedPaths: codePaths ? [...new Set(codePaths.map(normalizeRel))] : collectRelatedPaths(slug3, features, mapping),
      docPath: normalizeRel(rel)
    });
  }
  const unique2 = [...new Set(drift.flatMap((d) => d.relatedPaths))];
  const alive = new Set(await pruneMissingPaths(root, unique2));
  for (const d of drift) d.relatedPaths = d.relatedPaths.filter((p) => alive.has(p));
  return { drift, contracts, lock, features, concepts: entries.map(({ concept }) => concept) };
}
async function computeDrift(root) {
  return (await readDriftState(root)).drift;
}

// src/audit/unlinked.ts
async function findUnlinkedConcepts(root, concepts, features, codeFiles, ignoreGlobs) {
  const green = concepts.filter((c) => c.status === "green");
  if (green.length === 0) return [];
  const mapping = await buildMapping(root, codeFiles, ignoreGlobs, { requireCode: true });
  const related = green.map((c) => ({
    slug: c.slug,
    paths: collectRelatedPaths(c.slug, features, mapping)
  }));
  const alive = new Set(
    await pruneMissingPaths(root, [...new Set(related.flatMap((r) => r.paths))])
  );
  return related.filter((r) => !r.paths.some((p) => alive.has(p))).map((r) => r.slug);
}

// src/audit/tracked.ts
async function listTrackedFiles(root) {
  const stdout = await git(root, ["ls-files", "-z"]);
  return stdout.split("\0").map((l) => l.trim()).filter(Boolean);
}

// src/util/isMain.ts
import { realpathSync as realpathSync2 } from "node:fs";
import { fileURLToPath as fileURLToPath2, pathToFileURL } from "node:url";
function isMainModule(moduleUrl, argv1) {
  if (!argv1) return false;
  try {
    return realpathSync2(fileURLToPath2(moduleUrl)) === realpathSync2(argv1);
  } catch {
    return moduleUrl === pathToFileURL(argv1).href;
  }
}

// src/store/conceptAtRef.ts
import { relative as relative7, sep as sep2 } from "node:path";
function dataRel(root) {
  return relative7(root, cpPaths(root).conceptsData).split(sep2).join("/");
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
  let at2 = 0;
  for (let i = 0; i < count; i++) {
    const headerEnd = output.indexOf(10, at2);
    if (headerEnd < 0) break;
    const header = output.subarray(at2, headerEnd).toString("utf8");
    const size = Number(header.split(" ")[2]);
    if (!Number.isFinite(size)) break;
    contents.push(output.subarray(headerEnd + 1, headerEnd + 1 + size).toString("utf8"));
    at2 = headerEnd + 1 + size + 1;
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
async function refExists(root, ref) {
  try {
    await git(root, ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]);
    return true;
  } catch {
    return false;
  }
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
var isV2 = (versions) => versions.some((v) => v.notationVersion === 2);
function sameFeature(a, mine, b, theirs, features) {
  return isV2(mine) && isV2(theirs) && features.some((f) => f.concepts.includes(a) && f.concepts.includes(b));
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
    if (sameFeature(slug3, mine, other, theirs, opts.features ?? []))
      addReason(reasons, other, "same-feature");
  }
  const features = isV2(mine) ? (opts.features ?? []).filter((f) => f.notationVersion === 2 && f.concepts.includes(slug3)) : [];
  for (const f of features) addReason(reasons, `feature:${f.slug}`, "used-by-feature");
  const related = [...reasons.keys()].sort();
  const all = [...versions.keys(), ...features.map((f) => `feature:${f.slug}`)].filter((s) => s !== slug3).sort();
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
  const features = isV2(versions.get(slug3) ?? []) ? await listFeatures(root) : [];
  return computeCompareScopeFrom(slug3, versions, tags, { ...opts, features });
}
async function uncoveredScope(root, slug3, compared) {
  if (compared === void 0 || compared.includes(COMPARED_ALL)) return [];
  const scope = await computeCompareScope(root, slug3);
  const covered = new Set(compared);
  return (scope.requiresAll ? scope.all : scope.related).filter((s) => !covered.has(s));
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
  if (!sameContractHash(entry2.hash, contractHash(concept), concept)) {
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

// src/concept/dedupe.ts
function normalizeForCompare(text) {
  return text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}
function bigrams(normalized) {
  const grams = /* @__PURE__ */ new Set();
  for (let i = 0; i + 1 < normalized.length; i++) grams.add(normalized.slice(i, i + 2));
  return grams;
}
function diceSimilarity(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let shared = 0;
  for (const g of small) if (large.has(g)) shared++;
  return 2 * shared / (a.size + b.size);
}
var round3 = (n) => Math.round(n * 1e3) / 1e3;
function identityGrams(c) {
  return bigrams(
    normalizeForCompare(
      [
        c.title,
        c.description.definition,
        ...c.state.managed.map((raw) => ruleValue(c, raw).text),
        ...c.description.components
      ].join(" ")
    )
  );
}
function gramWeights(identity) {
  const df = /* @__PURE__ */ new Map();
  for (const grams of identity.values()) for (const g of grams) df.set(g, (df.get(g) ?? 0) + 1);
  const n = identity.size;
  return new Map([...df.entries()].map(([g, d]) => [g, Math.log((n + 1) / d)]));
}
function estimateOwner(a, b, identity, weights) {
  const shared = [...a].filter((g) => b.has(g) && (weights.get(g) ?? 0) > 0);
  const total = shared.reduce((sum, g) => sum + (weights.get(g) ?? 0), 0);
  if (total === 0) return null;
  const scores = [...identity.entries()].map(([slug3, grams]) => ({
    slug: slug3,
    score: shared.filter((g) => grams.has(g)).reduce((sum, g) => sum + (weights.get(g) ?? 0), 0) / total
  })).sort((x, y) => y.score - x.score);
  const [first, second] = scores;
  if (!first || first.score === 0) return null;
  if (second && first.score - second.score < DEDUPE_OWNER_MARGIN) return null;
  return first.slug;
}
function declaredActions(c, locale) {
  if (c.notationVersion !== 2) return /* @__PURE__ */ new Map();
  return new Map(
    notationEntries(c, locale).flatMap((e) => {
      const declared = e.kind === "signatures" ? e.parsed?.declared ?? [] : [];
      const action = declared.find((d) => d.kind === "action");
      return action ? [[e.field, action.name]] : [];
    })
  );
}
var signatureHead = (text) => text.split("(", 1)[0].trim().normalize("NFC");
function prepareRules(concepts, locale) {
  return concepts.flatMap((c) => {
    const actions = declaredActions(c, locale);
    return ruleSentences(c, locale).map((r) => ({ slug: c.slug, field: r.field, text: r.text })).filter((r) => normalizeForCompare(r.text).length >= DEDUPE_MIN_RULE_CHARS).map((r) => ({
      ...r,
      grams: bigrams(normalizeForCompare(r.text)),
      signatureName: r.field.startsWith("actions.signatures[") ? actions.get(r.field) ?? signatureHead(r.text) : void 0
    }));
  });
}
function findSimilarPairs(concepts, rules) {
  const identity = new Map(concepts.map((c) => [c.slug, identityGrams(c)]));
  const weights = gramWeights(identity);
  const pairs = [];
  for (let i = 0; i < rules.length; i++) {
    for (let j = i + 1; j < rules.length; j++) {
      const [x, y] = [rules[i], rules[j]];
      if (x.slug === y.slug) continue;
      if (x.signatureName && y.signatureName && x.signatureName !== y.signatureName) continue;
      const similarity = diceSimilarity(x.grams, y.grams);
      if (similarity < DEDUPE_SIMILARITY_MIN) continue;
      const a = { slug: x.slug, field: x.field, text: x.text };
      const b = { slug: y.slug, field: y.field, text: y.text };
      pairs.push({
        a,
        b,
        similarity: round3(similarity),
        owner: estimateOwner(x.grams, y.grams, identity, weights)
      });
    }
  }
  return pairs.sort((p, q) => q.similarity - p.similarity);
}
function definedTerms(concepts) {
  const terms = /* @__PURE__ */ new Map();
  for (const c of concepts) {
    const heads = c.description.components.map((item) => /^([^:：—]{2,30})[:：]/.exec(item)?.[1]?.trim()).filter((h) => !!h);
    for (const term of [c.title, ...c.aliases, ...heads]) {
      const key = normalizeForCompare(term);
      if (key.length >= 3 && !terms.has(key)) terms.set(key, { term: term.trim(), slug: c.slug });
    }
  }
  return terms;
}
function countByConcept(hits, exclude) {
  const counts = /* @__PURE__ */ new Map();
  for (const h of hits) if (h.slug !== exclude) counts.set(h.slug, (counts.get(h.slug) ?? 0) + 1);
  return [...counts.entries()].map(([slug3, rules]) => ({ slug: slug3, rules })).sort((a, b) => b.rules - a.rules || a.slug.localeCompare(b.slug));
}
function findDefinedTermRepeats(concepts, rules) {
  const normalized = rules.map((r) => ({ slug: r.slug, text: normalizeForCompare(r.text) }));
  return [...definedTerms(concepts).entries()].map(([key, { term, slug: slug3 }]) => ({
    term,
    definedBy: slug3,
    concepts: countByConcept(
      normalized.filter((r) => r.text.includes(key)),
      slug3
    )
  })).filter((t) => t.concepts.length >= DEDUPE_TERM_MIN_CONCEPTS);
}
var PARTICLES = /(?:에서는|에서|으로는|으로|에게|까지|부터|처럼|보다|이나|에는|과는|와는|은|는|이|가|을|를|의|에|로|와|과|도|만)$/;
var STOP = /* @__PURE__ */ new Set([
  "\uAC83",
  "\uC218",
  "\uC788\uB2E4",
  "\uC5C6\uB2E4",
  "\uD55C\uB2E4",
  "\uD558\uB294",
  "\uD558\uC9C0",
  "\uC54A\uB294\uB2E4",
  "\uC54A\uACE0",
  "\uB54C",
  "\uB4F1",
  "\uBC0F",
  "\uB610\uB294",
  "\uADF8",
  "\uC774",
  "\uB354",
  "\uC548",
  "\uB4A4",
  "\uC804",
  "\uD6C4",
  "\uBAA8\uB450",
  "\uAC01",
  "\uD55C"
]);
function words(text) {
  return text.normalize("NFKC").toLowerCase().split(/[^\p{L}\p{N}-]+/u).map((w) => w.length > 2 ? w.replace(PARTICLES, "") : w).filter((w) => w.length >= 2 && !STOP.has(w));
}
function findPhraseRepeats(rules, known) {
  const hits = /* @__PURE__ */ new Map();
  for (const r of rules) {
    const ws = words(r.text);
    const seen = /* @__PURE__ */ new Set();
    for (let i = 0; i + 1 < ws.length; i++) {
      const phrase = `${ws[i]} ${ws[i + 1]}`;
      if (seen.has(phrase) || known.has(normalizeForCompare(phrase))) continue;
      seen.add(phrase);
      hits.set(phrase, [...hits.get(phrase) ?? [], { slug: r.slug }]);
    }
  }
  return [...hits.entries()].map(([term, list]) => ({ term, definedBy: null, concepts: countByConcept(list, null) })).filter((t) => t.concepts.length >= DEDUPE_PHRASE_MIN_CONCEPTS).sort((a, b) => b.concepts.length - a.concepts.length || a.term.localeCompare(b.term)).slice(0, DEDUPE_MAX_PHRASES);
}
function scanDuplicates(concepts, locale = "ko") {
  const prepared = prepareRules(concepts, locale);
  const allRules = concepts.flatMap(
    (c) => ruleSentences(c, locale).map((r) => ({ slug: c.slug, field: r.field, text: r.text }))
  );
  const defined = findDefinedTermRepeats(concepts, allRules);
  const known = new Set(definedTerms(concepts).keys());
  return {
    concepts: concepts.length,
    rules: allRules.length,
    pairs: findSimilarPairs(concepts, prepared),
    terms: [...defined, ...findPhraseRepeats(allRules, known)]
  };
}

// src/util/canonicalJson.ts
function canonicalJson(value2) {
  if (Array.isArray(value2)) return `[${value2.map(canonicalJson).join(",")}]`;
  if (value2 !== null && typeof value2 === "object") {
    const record = value2;
    const entries = Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`);
    return `{${entries.join(",")}}`;
  }
  return JSON.stringify(value2) ?? "undefined";
}

// src/concept/changed.ts
var guardedRules = (c) => [...c.actions.restrict, ...c.principle.immutableRules].map((r) => r.trim()).filter(Boolean);
function loosenedRules(base, current) {
  const before = guardedRules(base);
  const now = new Set(guardedRules(current));
  const removed = before.filter((r) => !now.has(r));
  return { loosened: removed.length > 0 || now.size < before.length, removed };
}
function linkedFiles(slug3, versions, tags) {
  const links = versions.flatMap(
    (v) => v.codeLinks.map((l) => l.replace(/#.*$/, "").replace(/:\d.*$/, ""))
  );
  const fromTags = Object.prototype.hasOwnProperty.call(tags, slug3) ? tags[slug3] : [];
  return [...new Set([...links, ...fromTags].map(normalizeRel).filter(Boolean))];
}
async function workChangedFiles(root, ref) {
  const [diff, untracked] = await Promise.all([
    tryGit(root, ["diff", "--name-only", "-z", "--relative", ref]),
    tryGit(root, ["ls-files", "-z", "--others", "--exclude-standard"])
  ]);
  return new Set(
    [diff, untracked].flatMap((out) => (out ?? "").split("\0").filter(Boolean)).map(normalizeRel)
  );
}
function pickReason2(history, slug3, hash, exactOnly, concept) {
  const changes = history.filter((e) => e.slug === slug3 && !e.aligned && !e.ignored && e.reason);
  const exact = [...changes].reverse().find((e) => sameContractHash(e.hash, hash, concept));
  return (exact ?? (exactOnly ? void 0 : changes[changes.length - 1]))?.reason ?? "";
}
function changeKind(base, current, settledBefore, settledNow) {
  if (!base) return "new";
  if (contractHash(base) !== contractHash(current)) return "changed";
  const entryOf = (log) => Object.prototype.hasOwnProperty.call(log, current.slug) ? log[current.slug] : null;
  const now = entryOf(settledNow);
  const resettled = now !== null && canonicalJson(now) !== canonicalJson(entryOf(settledBefore));
  return base.status !== current.status || resettled ? "status" : null;
}
async function defaultBase(root, slug3, head) {
  const approved = await readApprovedSnapshot(root, slug3).catch(() => null);
  if (approved) return { concept: approved.concept, kind: "approved" };
  const committed = head.get(slug3);
  return committed ? { concept: committed.concept, kind: "head", rel: committed.rel } : null;
}
function diffPlace(slug3, rel, base, ref) {
  if (!base) return rel;
  if (base.kind === "approved") return `${CP_REL}/concepts/.approved/${slug3}.json \u2194 ${rel}`;
  return `git diff ${ref} -- ${rel}`;
}
async function listChangedConcepts(root, opts = {}) {
  const ref = opts.since ?? "HEAD";
  const [entries, atRef, tags, history, settled, settledAtRef, workFiles] = await Promise.all([
    listConceptEntries(root),
    readConceptsAtRef(root, ref),
    currentCodeTags(root),
    readHistory(root),
    readSettleLog(root),
    readSettleLogAtRef(root, ref),
    workChangedFiles(root, ref)
  ]);
  const rows = [];
  for (const { concept, rel: rawRel } of entries) {
    const rel = normalizeRel(rawRel);
    const base = opts.since ? atRef.has(concept.slug) ? { concept: atRef.get(concept.slug).concept, kind: "ref" } : null : await defaultBase(root, concept.slug, atRef);
    const hash = contractHash(concept);
    const kind = changeKind(base?.concept ?? null, concept, settledAtRef, settled);
    if (kind === null) continue;
    const rules = base ? loosenedRules(base.concept, concept) : { loosened: false, removed: [] };
    const versions = base ? [concept, base.concept] : [concept];
    const changedCode = linkedFiles(concept.slug, versions, tags).filter((f) => workFiles.has(f));
    const settle = settled[concept.slug];
    rows.push({
      slug: concept.slug,
      kind,
      status: concept.status,
      baseStatus: base?.concept.status ?? null,
      base: base?.kind ?? "none",
      reason: pickReason2(history, concept.slug, hash, kind === "status", concept),
      settledBy: settle && sameContractHash(settle.hash, hash, concept) ? settle.by : null,
      flags: { rulesLoosened: rules.loosened, codeChanged: changedCode.length > 0 },
      removedRules: rules.removed,
      changedCode,
      diff: diffPlace(concept.slug, rel, base, ref)
    });
  }
  if (opts.since)
    rows.push(
      ...deletedSince(
        entries.map((e) => e.concept.slug),
        atRef,
        ref
      )
    );
  return {
    base: opts.since ?? "approved",
    concepts: rows.sort((a, b) => a.slug.localeCompare(b.slug))
  };
}
function deletedSince(live, atRef, ref) {
  const alive = new Set(live);
  return [...atRef.values()].filter(({ concept }) => !alive.has(concept.slug)).map(({ concept, rel }) => ({
    slug: concept.slug,
    kind: "deleted",
    status: "deleted",
    baseStatus: concept.status,
    base: "ref",
    reason: "",
    settledBy: null,
    flags: { rulesLoosened: guardedRules(concept).length > 0, codeChanged: false },
    removedRules: guardedRules(concept),
    changedCode: [],
    diff: `git show ${ref}:./${rel}`
  }));
}

// src/concept/toolReports.ts
var MAX_REASON = 60;
var MAX_RULE = 90;
var clip = (text, max) => {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}\u2026` : flat;
};
function table(rows) {
  const widths = rows[0].map((_, i) => Math.max(...rows.map((r) => (r[i] ?? "").length)));
  return rows.map(
    (r) => r.map((cell, i) => cell.padEnd(widths[i])).join(" | ").trimEnd()
  ).join("\n");
}
function statusCell(c, t) {
  if (c.kind === "new") return `${c.status} (${t.changedNew})`;
  if (c.kind === "deleted") return t.changedDeleted;
  if (c.kind !== "status") return c.status;
  return c.baseStatus === c.status ? `${c.status} (${t.changedResettled})` : `${c.baseStatus} \u2192 ${c.status} (${t.changedStatusOnly})`;
}
function formatChangedReport(report, locale) {
  const t = conceptToolText[locale];
  const base = report.base === "approved" ? t.changedBaseApproved : report.base;
  const lines = [t.changedTitle(base)];
  if (report.concepts.length === 0) return [...lines, t.changedNone].join("\n") + "\n";
  const body = report.concepts.map((c) => {
    const flag = [c.flags.rulesLoosened ? "R" : "", c.flags.codeChanged ? "C" : ""].filter(Boolean).join("");
    const by = c.settledBy === "auto-approver" ? t.settledByAuto : c.settledBy === "human" ? t.settledByHuman : "-";
    return [
      flag ? `\u26A0${flag}` : "",
      c.slug,
      statusCell(c, t),
      by,
      clip(c.reason, MAX_REASON) || "-",
      c.diff
    ];
  });
  return [...lines, table([t.changedHeader, ...body]), t.changedLegend].join("\n") + "\n";
}
function formatDedupeReport(report, locale) {
  const t = conceptToolText[locale];
  const lines = [
    t.dedupeTitle(report.concepts, report.rules),
    "",
    t.dedupePairsTitle(report.pairs.length)
  ];
  report.pairs.forEach((p, i) => {
    lines.push(
      `${i + 1}. ${p.similarity.toFixed(2)}  ${p.a.slug} ${p.a.field}  \u2194  ${p.b.slug} ${p.b.field}  (${p.owner ? t.dedupeOwner(p.owner) : t.dedupeOwnerUnknown})`,
      `   - ${clip(p.a.text, MAX_RULE)}`,
      `   - ${clip(p.b.text, MAX_RULE)}`
    );
  });
  if (report.pairs.length === 0) lines.push(t.dedupeNone);
  lines.push("", t.dedupeTermsTitle(report.terms.length));
  for (const term of report.terms) {
    const where = term.concepts.map((c) => `${c.slug}(${c.rules})`).join(", ");
    const owner = term.definedBy ? t.dedupeDefinedBy(term.definedBy) : t.dedupeUndefined;
    lines.push(`- "${term.term}" \u2014 ${owner} \u2014 ${where}`);
  }
  if (report.terms.length === 0) lines.push(t.dedupeNone);
  return lines.join("\n") + "\n";
}

// src/concept/notationRender.ts
var DEFAULT_RESULT_NAME = {
  ko: "\uC644\uB8CC",
  en: "done"
};
var SUCCESS = "#KW_SUCCESS";
var IR_TOKEN = /"(?:[^"\\]|\\.)*"|\S+/g;
var NO_SPACE_BEFORE = /* @__PURE__ */ new Set([")", "]", "}", ",", ":", ".", "?", "["]);
var NO_SPACE_AFTER = /* @__PURE__ */ new Set(["(", "[", "{", "."]);
var OPEN = /* @__PURE__ */ new Set(["(", "[", "{"]);
var CLOSE = /* @__PURE__ */ new Set([")", "]", "}"]);
var irTokens = (ir) => ir.match(IR_TOKEN) ?? [];
function spell(token, language) {
  if (token === SUCCESS) return DEFAULT_RESULT_NAME[language];
  if (token.startsWith("#KW_")) return keywordSpelling(language, token.slice(1));
  return token;
}
function tight(previous, token) {
  if (NO_SPACE_AFTER.has(previous) || NO_SPACE_BEFORE.has(token)) return true;
  return token === "(" && (previous === SUCCESS || NAME.test(previous));
}
function render(tokens, language) {
  return tokens.map((token, i) => {
    const word = spell(token, language);
    return i === 0 || tight(tokens[i - 1], token) ? word : ` ${word}`;
  }).join("");
}
function topIndex(tokens, value2) {
  let depth = 0;
  for (const [i, token] of tokens.entries()) {
    if (OPEN.has(token)) depth++;
    else if (CLOSE.has(token)) depth--;
    else if (depth === 0 && token === value2) return i;
  }
  return -1;
}
function splitTop(tokens, value2) {
  const at2 = topIndex(tokens, value2);
  return at2 < 0 ? [[...tokens]] : [tokens.slice(0, at2), ...splitTop(tokens.slice(at2 + 1), value2)];
}
function renderAfterRule(tokens, language) {
  const colon = topIndex(tokens, ":");
  if (colon < 0) return render(tokens, language);
  const event = render(tokens.slice(1, colon), language);
  const condition = render(tokens.slice(colon + 1), language);
  return language === "ko" ? `${event} ${spell("#KW_AFTER", language)}: ${condition}` : `${spell("#KW_AFTER", language)} ${event}: ${condition}`;
}
function renderScene(tokens, language) {
  const events = splitTop(tokens, ",").map((s) => s[0] === "#KW_AFTER" ? s.slice(1) : s);
  const last = events[events.length - 1];
  const closed = topIndex(last, "\u2192") < 0 ? [...last, "\u2192", SUCCESS] : last;
  const before = events.slice(0, -1).map((e) => render(e, language));
  const after = spell("#KW_AFTER", language);
  return language === "ko" ? [...before, render(closed, language)].join(` ${after} `) : [...before.map((e) => `${after} ${e}`), render(closed, language)].join(", ");
}
function renderV2(kind, ir, language) {
  const tokens = irTokens(ir);
  if (kind === "operationalPrinciple") return renderScene(tokens, language);
  if (kind === "immutableRules" && tokens[0] === "#KW_AFTER")
    return renderAfterRule(tokens, language);
  return render(tokens, language);
}

// src/concept/notationDraft.ts
var PLAIN2 = "plain: ";
function checkV2(entry2, text, language) {
  try {
    parseNotation(entry2.kind, text, { version: 2, language, mode: "concept" });
    return { raw: text };
  } catch (error) {
    if (!(error instanceof NotationError)) throw error;
    return { raw: text, problem: { field: entry2.field, text, code: error.code } };
  }
}
function translate(entry2, language) {
  if (!entry2.formal) {
    const line = { field: entry2.field, text: entry2.text };
    return { raw: PLAIN2 + entry2.text, plain: line };
  }
  if (!entry2.parsed) {
    const code = entry2.error?.code ?? "E_SYNTAX";
    return { raw: entry2.text, problem: { field: entry2.field, text: entry2.text, code } };
  }
  return checkV2(entry2, renderV2(entry2.kind, entry2.parsed.ir, language), language);
}
var sectionOf = (field) => field.replace(/\[\d+\]$/, "");
function draftCategory(category) {
  const mapped = category.map((k) => k === "feature" ? "behavior" : k);
  return [...new Set(mapped)];
}
function draftConcept(c, language, translated) {
  const lines = (field) => [...translated.entries()].filter(([f]) => sectionOf(f) === field).map(([, t]) => t.raw);
  const { atomic: _atomic, sync: _sync, ...rest2 } = c;
  const signatures = lines("actions.signatures");
  return {
    ...rest2,
    notationVersion: 2,
    notationLanguage: language,
    category: draftCategory(c.category),
    state: { ...c.state, managed: lines("state.managed") },
    actions: {
      ...c.actions,
      allow: lines("actions.allow"),
      restrict: lines("actions.restrict"),
      ...signatures.length ? { signatures } : {}
    },
    principle: {
      ...c.principle,
      immutableRules: lines("principle.immutableRules"),
      operationalPrinciple: lines("principle.operationalPrinciple")
    },
    relations: { ...c.relations, related: [] }
  };
}
function syncDrafts(c, language) {
  const texts = new Map(
    syncEntries(c).map((e) => [
      e.field,
      e.parsed ? renderV2(e.kind, e.parsed.ir, language) : e.text
    ])
  );
  const text = (field, fallback) => texts.get(field) ?? fallback;
  return (c.sync ?? []).map((s, i) => ({
    name: s.name,
    when: text(`sync[${i}].when`, s.when),
    ...s.where === void 0 ? {} : { where: text(`sync[${i}].where`, s.where) },
    then: s.then.map((t, j) => text(`sync[${i}].then[${j}]`, t))
  }));
}
var sameList = (a, b) => a.length === b.length && a.every((value2, i) => value2 === b[i]);
var removedFields = (c, draft) => [
  ...c.atomic === void 0 ? [] : ["atomic"],
  ...c.sync === void 0 ? [] : ["sync"],
  ...sameList(c.category, draft.category) ? [] : ["category"],
  ...sameList(c.relations.related, draft.relations.related) ? [] : ["relations.related"]
];
var draftIssues = (draft, known, locale) => [
  ...notationIssues(draft, known.map(slugOf), locale),
  ...conceptReferenceIssues(draft, known, locale)
];
function unchanged(c, known, locale) {
  const language = notationLanguageOf(c, locale);
  return {
    slug: c.slug,
    from: 2,
    language,
    resultName: DEFAULT_RESULT_NAME[language],
    draft: c,
    plain: [],
    untranslated: [],
    references: [],
    syncs: [],
    removed: [],
    issues: draftIssues(c, known, locale)
  };
}
function buildNotationDraft(c, known, language) {
  const version = c.notationVersion;
  if (version === 2) return unchanged(c, known, language);
  if (version !== void 0 && version !== 1)
    throw new Error(notationMessage("E_VERSION", [String(version)], language));
  const entries = notationEntries(c, language).filter(
    (e) => !e.field.startsWith("sync[") && (e.formal || e.text.trim() !== "")
  );
  const translated = new Map(entries.map((e) => [e.field, translate(e, language)]));
  const all = [...translated.values()];
  const draft = draftConcept(c, language, translated);
  return {
    slug: c.slug,
    from: version ?? null,
    language,
    resultName: DEFAULT_RESULT_NAME[language],
    draft,
    plain: all.flatMap((t) => t.plain ? [t.plain] : []),
    untranslated: all.flatMap((t) => t.problem ? [t.problem] : []),
    references: v1ReferenceSpots(c, known, language),
    syncs: syncDrafts(c, language),
    removed: removedFields(c, draft),
    issues: draftIssues(draft, known, language)
  };
}

// src/feature/draft.ts
function aliasFor(c, language, used) {
  const title = c.title.replace(/\s+/gu, "").normalize("NFC");
  const base = NAME.test(title) && title !== "__proto__" ? title : "_" + c.slug.replaceAll("-", "_");
  for (let n = 1; ; n++) {
    const alias = n === 1 ? base : base + n;
    if (used.has(alias)) continue;
    try {
      parseNotation("typeParameters", alias, { version: 2, language });
      return alias;
    } catch (error) {
      if (!(error instanceof NotationError)) throw error;
    }
  }
}
function convertSync(sync, owner, aliases, language) {
  function convert(kind, text) {
    const calls = parseNotation(kind, text).calls;
    let qualified = text;
    for (const call of calls.sort((a, b) => b.offset - a.offset)) {
      if (!call.target)
        qualified = qualified.slice(0, call.offset) + "@" + owner + "." + qualified.slice(call.offset);
    }
    let rendered = renderV2(kind, parseNotation(kind, qualified).ir, language);
    for (const { offset, value: value2 } of tokenize(rendered, 2).reverse()) {
      if (!value2.startsWith("@")) continue;
      const alias = aliases.get(value2.slice(1));
      if (alias)
        rendered = rendered.slice(0, offset) + alias + rendered.slice(offset + value2.length);
    }
    parseNotation(kind, rendered, { version: 2, mode: "feature", language });
    return rendered;
  }
  return {
    name: sync.name,
    when: convert("when", sync.when),
    ...sync.where === void 0 ? {} : { where: convert("where", sync.where) },
    then: sync.then.map((text) => convert("then", text))
  };
}
function buildFeatureDraft(feature, concepts, locale) {
  const language = feature.notationLanguage ?? locale;
  const interactions = [];
  const untranslated = [];
  const names2 = /* @__PURE__ */ new Set();
  const aliases = /* @__PURE__ */ new Map();
  const bySlug = new Map(concepts.map((c) => [c.slug, c]));
  const missing = [];
  const syncs = [];
  const result = {
    slug: feature.slug,
    from: feature.notationVersion ?? null,
    language,
    interactions,
    untranslated,
    missing
  };
  if (feature.notationVersion === 2) return { ...result, draft: feature };
  for (const slug3 of new Set(feature.concepts)) {
    const c = bySlug.get(slug3);
    if (!c) {
      missing.push(slug3);
      continue;
    }
    const alias = aliasFor(c, language, names2);
    names2.add(alias);
    aliases.set(slug3, alias);
  }
  for (const slug3 of aliases.keys()) {
    const c = bySlug.get(slug3);
    for (const sync of c.sync ?? []) {
      try {
        syncs.push(convertSync(sync, slug3, aliases, language));
      } catch (error) {
        if (!(error instanceof NotationError)) throw error;
        untranslated.push({ slug: slug3, sync, code: error.code });
      }
    }
    for (const text of c.actions.interaction.split(/\n+|(?<=[.!?。])\s+/u)) {
      if (feature.concepts.some((other) => other !== slug3 && mentions(text, other)))
        interactions.push({ slug: slug3, text });
    }
  }
  const draft = {
    ...feature,
    notationVersion: 2,
    notationLanguage: language,
    status: "red",
    purpose: feature.description,
    conceptNames: Object.fromEntries(Array.from(aliases, ([slug3, alias]) => [alias, slug3])),
    syncs,
    operationalPrinciple: [],
    sources: []
  };
  return { ...result, draft };
}

// src/concept/notationStatus.ts
import { dirname as dirname5 } from "node:path";
import { fileURLToPath as fileURLToPath3 } from "node:url";
var NOTATION_VERSION = 2;
function summarizeNotation(documents) {
  const outdated = documents.filter((d) => d.notationVersion !== NOTATION_VERSION).map((d) => ({ slug: d.slug, notationVersion: d.notationVersion ?? null })).sort((a, b) => a.slug.localeCompare(b.slug, "en"));
  return { total: documents.length, outdated };
}
async function notationStatus(root) {
  const plugin = findPluginRoot(dirname5(fileURLToPath3(import.meta.url)));
  const [version, { concepts, features, lock, drift }] = await Promise.all([
    plugin ? readInstalledVersion(plugin) : null,
    readDriftState(root)
  ]);
  const conceptInfo = summarizeNotation(concepts);
  const featureInfo = summarizeNotation(features);
  const byVersion = {};
  for (const { hash } of Object.values(lock)) {
    const v = hashVersion(hash);
    byVersion[v] = (byVersion[v] ?? 0) + 1;
  }
  const documents = [
    ...concepts.map((c) => ({ key: c.slug, status: c.status })),
    ...features.filter((f) => f.notationVersion === 2).map((f) => ({ key: "feature:" + f.slug, status: f.status ?? "red" }))
  ];
  const keys = (status) => documents.filter((d) => d.status === status).map((d) => d.key).sort();
  return {
    engine: { version, notation: NOTATION_VERSION, contractHash: CONTRACT_HASH_VERSION },
    concepts: conceptInfo,
    features: featureInfo,
    baselines: { byVersion },
    openDrift: drift.map((d) => d.slug).sort(),
    pending: keys("pending"),
    red: keys("red"),
    upToDate: !conceptInfo.outdated.length && !featureInfo.outdated.length && Object.values(lock).every((e) => hashVersion(e.hash) === CONTRACT_HASH_VERSION) && documents.every(({ key }) => Object.hasOwn(lock, key))
  };
}

// src/concept/commands.ts
var viewerHint = () => ({ viewer: VIEWER_INDEX, serve: `npm run ${VIEWER_SCRIPT_NAME}` });
function registerConceptCommands(program2, io) {
  const { t } = io;
  program2.command("notation-status").allowExcessArguments(false).description(
    t(
      "\uD45C\uAE30\xB7\uC9C0\uBB38 \uD310, \uC774\uC804 \uB300\uC0C1, \uC2B9\uC778 \uC0C1\uD0DC\uC640 \uC5F4\uB9B0 \uC5B4\uAE0B\uB0A8\uC744 \uC870\uD68C\uD55C\uB2E4",
      "Show notation and hash versions, outdated documents, approval states and open drift."
    )
  ).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (o) => io.out(JSON.stringify(await notationStatus(o.root))));
  program2.command("settle").option("--feature", t("\uAC80\uD1A0 \uC911\uC778 2\uD310 \uAE30\uB2A5 \uC815\uCC29", "Settle a pending version 2 feature.")).allowExcessArguments(false).description(
    t(
      "\uAC80\uD1A0 \uC911(pending) \uAC1C\uB150\uC744 \uCD08\uB85D\uC73C\uB85C \uC815\uCC29 \u2014 \uD1B5\uACFC \uC99D\uBE59(\uC9C0\uAE08 \uB0B4\uC6A9)\xB7\uD488\uC9C8 \uCD5C\uC18C\uCE58\xB7\uB0A8\uC740 \uCDA9\uB3CC \uC5C6\uC74C\uC774 \uBAA8\uB450 \uAC16\uCDB0\uC838\uC57C \uD55C\uB2E4. \uD558\uB098\uB77C\uB3C4 \uBE60\uC9C0\uBA74 \uC774\uC720\uB97C \uC54C\uB9AC\uACE0 \uBC14\uAFB8\uC9C0 \uC54A\uB294\uB2E4",
      "Settle a pending concept as green. Requires current passing evidence, minimum quality and no outstanding conflicts. Reports unmet requirements without making changes."
    )
  ).argument("<slug>").option(
    "--by <who>",
    t(
      "human|auto-approver \u2014 \uB204\uAC00 \uD655\uC778\uD588\uB294\uAC00 (\uAE30\uBCF8 human, \uD55C \uBC88\uB9CC \uC801\uB294\uB2E4)",
      "human|auto-approver \u2014 who confirmed the decision (default human, specify once)"
    ),
    collectApprover
  ).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (slug3, o) => {
    const by = parseApprover(o.by);
    const result = o.feature ? await settleFeature(o.root, slug3, by) : await settleConcept(o.root, slug3, by);
    if (!result.ok) {
      io.out(JSON.stringify({ ok: false, slug: slug3, reasons: result.reasons }));
      io.fail();
      return;
    }
    await renderViewerToDisk(o.root);
    io.out(
      JSON.stringify({ ok: true, slug: slug3, status: "green", ...result.record, ...viewerHint() })
    );
  });
  program2.command("compare-scope").option(
    "--feature",
    t(
      "\uC4F0\uB294 \uAC1C\uB150\uACFC \uAC1C\uB150\uC744 \uACF5\uC720\uD558\uB294 \uB2E4\uB978 \uAE30\uB2A5",
      "List used concepts and other features sharing them."
    )
  ).description(
    t(
      "\uC815\uD569\uC131 \uAC80\uC0AC\uAC00 \uACAC\uC904 \uBE44\uAD50 \uB300\uC0C1 \u2014 \uC11C\uB85C \uC774\uB984\uD45C\uB85C \uAC00\uB9AC\uD0A4\uB294 \uAC1C\uB150\xB7\uAC19\uC740 \uCF54\uB4DC \uD30C\uC77C\uC5D0 \uC5F0\uACB0\uB41C \uAC1C\uB150\xB7\uAC19\uC740 \uBB36\uC74C, 2\uD310 \uAC1C\uB150\uB07C\uB9AC\uB294 \uAC19\uC740 \uAE30\uB2A5\uC5D0 \uD568\uAED8 \uC4F0\uC778 \uAC1C\uB150. \uC5C6\uAC70\uB098 --for-dedupe\uBA74 \uB2E4\uB978 \uBAA8\uB4E0 \uAC1C\uB150",
      "Show related concepts for consistency checks, including direct references, shared code, group links and, between version 2 concepts, shared features. Compare all other concepts if none are related or --for-dedupe is set."
    )
  ).argument("<slug>").option(
    "--for-dedupe",
    t(
      "\uAC1C\uB150 \uBB38\uC11C \uC911\uBCF5 \uC815\uB9AC \uC2E4\uD589 \u2014 \uB2E4\uB978 \uBAA8\uB4E0 \uAC1C\uB150\uACFC \uACAC\uC900\uB2E4",
      "Compare with all other concepts during deduplication."
    )
  ).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (slug3, o) => {
    const scope = o.feature ? await featureScope(o.root, slug3, o.forDedupe) : await computeCompareScope(o.root, slug3, { forDedupe: o.forDedupe });
    const compared = scope.requiresAll ? "all" : scope.related.join(",");
    io.out(JSON.stringify({ ...scope, compared }));
  });
  program2.command("dedupe-scan").description(
    t(
      "\uAC1C\uB150 \uBB38\uC11C\uB07C\uB9AC\uC758 \uC911\uBCF5 \uD6C4\uBCF4(\uBE44\uC2B7\uD55C \uADDC\uCE59 \uC30D\xB7\uC5EC\uB7EC \uAC1C\uB150\uC5D0 \uBC18\uBCF5\uB41C \uC774\uB984\xB7\uC6A9\uC5B4)\uB97C \uACB0\uC815\uC801\uC73C\uB85C \uCC3E\uB294\uB2E4 \u2014 \uACE0\uCE58\uC9C0 \uC54A\uB294\uB2E4",
      "Report potential duplicate rules and repeated terms across concepts without editing them."
    )
  ).option("--json", t("JSON\uC73C\uB85C \uCD9C\uB825", "Print JSON.")).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (o) => {
    const locale = await readProjectLocale(o.root);
    const report = scanDuplicates(await listConcepts(o.root), locale);
    io.out(o.json ? JSON.stringify(report) : formatDedupeReport(report, locale));
  });
  registerNotationDraft(program2, io);
  program2.command("changed").description(
    t(
      "\uC791\uC5C5 \uC804 \uAE30\uC900\uACFC \uACAC\uC918 \uACC4\uC57D\uC774 \uBC14\uB010 \uAC1C\uB150 \uBAA9\uB85D \u2014 \uAE30\uC900\uC740 \uC2B9\uC778\uBCF8(.approved), \uC5C6\uC73C\uBA74 \uB9C8\uC9C0\uB9C9 \uCEE4\uBC0B. \uB0B4\uC6A9\uC740 \uADF8\uB300\uB85C\uC774\uACE0 \uC0C1\uD0DC\xB7\uC815\uCC29 \uAE30\uB85D\uB9CC \uB2EC\uB77C\uC9C4 \uAC1C\uB150\uB3C4 \uC2E3\uB294\uB2E4. \u26A0R \uADDC\uCE59\uC774 \uC904\uAC70\uB098 \uBE60\uC9D0, \u26A0C \uC5F0\uACB0 \uCF54\uB4DC\uB3C4 \uBC14\uB01C",
      "List contracts changed since approval or, if unavailable, the last commit. Includes status and settlement record changes. \u26A0R flags reduced rules and \u26A0C flags changed linked code."
    )
  ).option(
    "--since <ref>",
    t("\uAE30\uC900\uC73C\uB85C \uC0BC\uC744 git \uC2DC\uC810(\uCEE4\uBC0B\xB7\uBE0C\uB79C\uCE58\xB7\uD0DC\uADF8)", "Git commit, branch or tag to compare against.")
  ).option("--json", t("JSON\uC73C\uB85C \uCD9C\uB825", "Print JSON.")).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (o) => {
    if (o.since !== void 0 && (o.since.startsWith("-") || !await refExists(o.root, o.since))) {
      throw new Error(
        t(
          `--since\uC5D0 \uC9C0\uC815\uD55C \uCEE4\uBC0B\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: ${o.since}`,
          `--since does not name a commit: ${o.since}`
        )
      );
    }
    const report = await listChangedConcepts(o.root, { since: o.since });
    io.out(
      o.json ? JSON.stringify(report) : formatChangedReport(report, await readProjectLocale(o.root))
    );
  });
}
function registerNotationDraft(program2, io) {
  const { t } = io;
  program2.command("notation-draft").allowExcessArguments(false).description(
    t(
      "1\uD310 \uAC1C\uB150\uC758 2\uD310 \uCD08\uC548\uC744 \uCD9C\uB825\uD55C\uB2E4(\uD30C\uC77C\uC744 \uC4F0\uC9C0 \uC54A\uB294\uB2E4) \u2014 \uD615\uC2DD \uD56D\uBAA9\uC740 \uD504\uB85C\uC81D\uD2B8 \uC5B8\uC5B4 \uD45C\uB85C \uC62E\uAE30\uACE0, \uD3C9\uBB38 \uD56D\uBAA9\xB7\uC62E\uAE30\uC9C0 \uBABB\uD55C \uD56D\uBAA9\xB7\uB2E4\uB978 \uAC1C\uB150 \uC774\uB984\uD45C\uAC00 \uB098\uC628 \uC790\uB9AC\xB7\uAE30\uB2A5\uC73C\uB85C \uBE84 \uB9DE\uBB3C\uB9BC\uC744 \uD568\uAED8 \uC54C\uB9B0\uB2E4",
      "Print a version 2 draft of a version 1 concept without writing files. Formal entries are translated to the project language; plain entries, untranslated entries, references to other concepts and syncs to move into features are listed."
    )
  ).argument("<slug>").option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).option(
    "--feature",
    t("\uAE30\uB2A5\uC758 2\uD310 \uCD08\uC548\uACFC \uB9DE\uBB3C\uB9BC \uD6C4\uBCF4\uB97C \uCD9C\uB825\uD55C\uB2E4", "Preview a v2 feature and candidate syncs")
  ).action(async (slug3, o) => {
    const concepts = await listConcepts(o.root);
    const locale = await readProjectLocale(o.root);
    if (o.feature) {
      const feature = await readFeature(o.root, slug3);
      if (!feature)
        throw new Error(t(`\uAE30\uB2A5\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: ${slug3}`, `Feature not found: ${slug3}`));
      io.out(JSON.stringify(buildFeatureDraft(feature, concepts, locale)));
      return;
    }
    const concept = concepts.find((c) => c.slug === slug3);
    if (!concept)
      throw new Error(t(`\uAC1C\uB150\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: ${slug3}`, `Concept not found: ${slug3}`));
    io.out(JSON.stringify(buildNotationDraft(concept, concepts, locale)));
  });
}

// src/drift/note.ts
async function noteChange(root, slug3, reason, at2) {
  if (!reason.trim()) throw new Error("reason must not be empty");
  if (slug3.startsWith("feature:")) {
    const feature = await readFeature(root, slug3.slice("feature:".length));
    if (feature?.notationVersion !== 2) throw new Error(`Version 2 feature not found: ${slug3}`);
    return appendHistory(root, { slug: slug3, hash: featureHash(feature), reason: reason.trim(), at: at2 });
  }
  const concept = await readConcept(root, slug3);
  if (!concept) throw new Error(`Concept not found: ${slug3}`);
  return appendHistory(root, { slug: slug3, hash: contractHash(concept), reason: reason.trim(), at: at2 });
}

// src/store/conceptEdit.ts
async function editConceptWithNote(root, slug3, patch, reason) {
  if (typeof reason !== "string" || reason.trim() === "") {
    throw new Error("reason must not be empty \u2014 say why the concept is being changed");
  }
  const result = await editConceptContent(root, slug3, patch, "cli");
  await noteChange(root, slug3, reason);
  return result;
}

// src/concept/testReview.ts
import { readFile as readFile20 } from "node:fs/promises";
async function readTestReviewLog(root) {
  try {
    return TestReviewLog.parse(JSON.parse(await readFile20(cpPaths(root).testReviewFile, "utf8")));
  } catch {
    return {};
  }
}
async function recordTestReview(root, concept, result, evidence = {}) {
  const entry2 = TestReviewEntry.parse({
    hash: contractHash(concept),
    result,
    at: (/* @__PURE__ */ new Date()).toISOString(),
    ...evidence.tests && evidence.tests.length > 0 ? { tests: evidence.tests } : {},
    ...evidence.note ? { note: evidence.note } : {},
    ...evidence.by === "auto-approver" ? { by: evidence.by } : {}
  });
  const next = { ...await readTestReviewLog(root), [concept.slug]: entry2 };
  await writeFileAtomic(cpPaths(root).testReviewFile, JSON.stringify(next, null, 2) + "\n");
  return entry2;
}

// src/drift/noCode.ts
import { readFile as readFile21 } from "node:fs/promises";
async function readNoCodeLog(root) {
  try {
    return NoCodeLog.parse(JSON.parse(await readFile21(cpPaths(root).noCodeFile, "utf8")));
  } catch {
    return {};
  }
}
async function recordNoCode(root, concept, note, by = "human") {
  return recordNoCodeFor(root, concept.slug, contractHash(concept), note, by);
}
async function recordFeatureNoCode(root, feature, note, by = "human") {
  if (feature.notationVersion !== 2) throw new Error("Expected a version 2 feature");
  return recordNoCodeFor(root, `feature:${feature.slug}`, featureHash(feature), note, by);
}
async function recordNoCodeFor(root, key, hash, note, by) {
  const entry2 = NoCodeEntry.parse({
    hash,
    note,
    at: (/* @__PURE__ */ new Date()).toISOString(),
    ...by === "auto-approver" ? { by } : {}
  });
  const next = { ...await readNoCodeLog(root), [key]: entry2 };
  await writeFileAtomic(cpPaths(root).noCodeFile, JSON.stringify(next, null, 2) + "\n");
  return entry2;
}

// src/init/addReferencePath.ts
import { readFile as readFile22 } from "node:fs/promises";
import { join as join26 } from "node:path";
function normalizeEntry(raw) {
  const trimmed = raw.trim().replace(/^[-*]\s+/, "").trim();
  const quoted = /^(['"])(.*)\1$/.exec(trimmed);
  return (quoted ? quoted[2] : trimmed).trim();
}
async function addReferencePath(root, raws) {
  await ensureReferencePaths(root);
  const target2 = join26(cpPaths(root).reference, PATHS_FILE);
  let existing;
  try {
    existing = await readFile22(target2, "utf8");
  } catch (error) {
    throw new Error(
      `\uCC38\uACE0\uC790\uB8CC \uACBD\uB85C \uD30C\uC77C\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4 (${target2}): ${error.message}`
    );
  }
  const registered = new Set(
    parseReferencePaths(existing).map((entry2) => resolveReferencePath(root, entry2))
  );
  const added = [];
  const skipped = [];
  for (const raw of raws) {
    const entry2 = normalizeEntry(raw);
    if (entry2 === "" || entry2.startsWith("#")) {
      skipped.push({ raw, reason: "invalid" });
      continue;
    }
    const resolved = resolveReferencePath(root, entry2);
    if (registered.has(resolved)) {
      skipped.push({ raw, reason: "duplicate" });
      continue;
    }
    registered.add(resolved);
    added.push(entry2);
  }
  if (added.length > 0) {
    const base = existing === "" || existing.endsWith("\n") ? existing : `${existing}
`;
    try {
      await writeFileAtomic(target2, `${base}${added.map((entry2) => `- ${entry2}`).join("\n")}
`);
    } catch (error) {
      throw new Error(
        `\uCC38\uACE0\uC790\uB8CC \uACBD\uB85C\uB97C \uAE30\uB85D\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4 (${target2}): ${error.message}`
      );
    }
  }
  return { added, skipped };
}

// src/reference/affected.ts
import { basename as basename3 } from "node:path/posix";
var relCanon = (p) => normalizeRel(p).replace(/\/+$/, "");
var referencePaths = (concept) => concept.sources.filter((s) => s.kind === "reference" && s.path !== "").map((s) => s.path);
function matches(p, k) {
  if (p === "" || p === ".") return false;
  return k === p || basename3(k) === p || k.endsWith(`/${p}`);
}
function citedMatcher(concepts, canon = relCanon) {
  const cited = new Set(
    concepts.flatMap(referencePaths).map(canon).filter((p) => p !== "" && p !== ".")
  );
  return (key) => {
    const k = canon(key);
    if (cited.has(k)) return true;
    for (let i = k.indexOf("/"); i >= 0; i = k.indexOf("/", i + 1)) {
      if (cited.has(k.slice(i + 1))) return true;
    }
    return false;
  };
}
function matchedSources(concept, canonKeys, canon) {
  const paths = referencePaths(concept).filter((path) => {
    const p = canon(path);
    return canonKeys.some((k) => matches(p, k));
  });
  return [...new Set(paths)];
}
function findAffectedConcepts(concepts, keys, canon = relCanon) {
  if (keys.length === 0) return [];
  const canonKeys = keys.map(canon);
  return concepts.map((c) => ({
    slug: c.slug,
    status: c.status,
    sourcePaths: matchedSources(c, canonKeys, canon)
  })).filter((a) => a.sourcePaths.length > 0).sort((a, b) => a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0);
}

// src/reference/diff.ts
async function isChanged(t, prev, mode) {
  if (mode === "quick" && t.size === prev.size && t.mtime === prev.mtime) return false;
  try {
    return await hashFile(t.abs) !== prev.hash;
  } catch {
    return false;
  }
}
function depthUnder(key, base) {
  if (base === ".") return !key.startsWith("~") && !isAbsoluteKey(key) ? 0 : -1;
  if (base === "/") return key.startsWith("/") ? 1 : -1;
  const under = key === base || key.startsWith(`${base}/`);
  return under ? base.split("/").length + 1 : -1;
}
var deepest = (key, bases) => bases.reduce((best, b) => Math.max(best, depthUnder(key, b)), -1);
function countsAsRemoved(key, unreachableBases, reachableBases, portableBases = []) {
  const u = deepest(key, unreachableBases);
  const p = deepest(key, portableBases);
  if (u < 0 && p < 0) return true;
  const r = deepest(key, reachableBases);
  return r > u && r >= p;
}
function memoCanon(root, aliases) {
  const memo = /* @__PURE__ */ new Map();
  return (path) => {
    const hit = memo.get(path);
    if (hit !== void 0) return hit;
    const value2 = canonicalKeyOf(root, path, aliases);
    memo.set(path, value2);
    return value2;
  };
}
function canonicalLockFiles(files, canon) {
  const own3 = new Map(Object.entries(files));
  const pairs = [...own3].map(([key, entry2]) => [key, canon(key), entry2]);
  return new Map(
    pairs.filter(([key, canonKey]) => canonKey === key || !own3.has(canonKey)).map(([, canonKey, entry2]) => [canonKey, entry2])
  );
}
function unlockedDiff(inv, concepts, canon) {
  const added = inv.targets.map((t) => t.key);
  const isCited = citedMatcher(concepts, canon);
  return {
    unlocked: true,
    added,
    newMaterial: added.filter((k) => !isCited(k)),
    changed: [],
    removed: [],
    affected: [],
    unreachable: inv.unreachable,
    truncated: inv.truncated
  };
}
async function splitCurrent(inv, files, mode) {
  const added = inv.targets.filter((t) => !files.has(t.key)).map((t) => t.key);
  const known = inv.targets.filter((t) => files.has(t.key));
  const flags = await mapLimit(
    known,
    HASH_CONCURRENCY,
    (t) => isChanged(t, files.get(t.key), mode)
  );
  const changed = known.filter((_, i) => flags[i]).map((t) => t.key);
  return { added, changed };
}
async function diffReference(root, mode = "full", inputs = {}) {
  const inv = await enumerateReference(root, {
    checks: inputs.checks,
    repoFiles: inputs.repoFiles
  });
  const lock = inputs.lock !== void 0 ? inputs.lock : await readReferenceLock(root);
  const concepts = inputs.concepts ?? await listConcepts(root);
  const canon = memoCanon(root, inv.aliases);
  if (!lock) return unlockedDiff(inv, concepts, canon);
  const files = canonicalLockFiles(lock.files, canon);
  const { added, changed } = await splitCurrent(inv, files, mode);
  const current = new Set(inv.targets.map((t) => t.key));
  const unreachableBases = inv.unreachableBases.map(canon);
  const portableBases = inv.portableBases.map(canon);
  const removed = [...files.keys()].filter((k) => !current.has(k)).filter((k) => countsAsRemoved(k, unreachableBases, inv.reachableBases, portableBases)).sort();
  const isCited = citedMatcher(concepts, canon);
  return {
    unlocked: false,
    added,
    newMaterial: added.filter((k) => !isCited(k)),
    changed,
    removed,
    affected: findAffectedConcepts(concepts, [...changed, ...removed], canon),
    unreachable: inv.unreachable,
    truncated: inv.truncated
  };
}

// src/cli.ts
var isFile = async (p) => {
  try {
    return (await stat8(p)).isFile();
  } catch {
    return false;
  }
};
function viewerHint2() {
  return { viewer: VIEWER_INDEX, serve: `npm run ${VIEWER_SCRIPT_NAME}` };
}
function reportFailedSteps(err, failed, locale, retry = false) {
  if (failed.length === 0) return;
  const title = locale === "ko" ? "\uC0DD\uC131\uBB3C\uC744 \uAC31\uC2E0\uD558\uB294 \uC911 \uC77C\uBD80 \uB2E8\uACC4\uAC00 \uC2E4\uD328\uD588\uC2B5\uB2C8\uB2E4" : "some generated-artifact steps failed";
  const hint = locale === "ko" ? "\uBC84\uC804 \uB3C4\uC7A5\uC744 \uBCF4\uB958\uD588\uC2B5\uB2C8\uB2E4. \uC6D0\uC778\uC744 \uACE0\uCE5C \uB4A4 version-sync\uB97C \uC2E4\uD589\uD558\uC138\uC694. \uB2E4\uC74C \uBA85\uB839\uB3C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD569\uB2C8\uB2E4." : "Auto version-sync held the version stamp. Fix the cause, then run version-sync. The next command also retries.";
  err(`[conceptpowers] ${title} \u2014 ${formatFailedSteps(failed)}${retry ? " \u2014 " + hint : ""}
`);
}
function helpRoot(argv) {
  for (let i = argv.length - 1; i >= 0; i--) {
    if (argv[i] === "--root") return argv[i + 1] ?? process.cwd();
    if (argv[i].startsWith("--root=")) return argv[i].slice("--root=".length);
  }
  return process.cwd();
}
async function runCli(argv, out = (s) => process.stdout.write(s), err = (s) => process.stderr.write(s)) {
  const program2 = new Command();
  let locale = argv.some((a) => ["--help", "-h", "help"].includes(a)) ? await readProjectLocale(helpRoot(argv)) : NEW_PROJECT_LOCALE;
  const t = (ko2, en2) => locale === "ko" ? ko2 : en2;
  program2.name("conceptpowers").exitOverride().configureOutput({ writeOut: out, writeErr: err }).helpOption("-h, --help", t("\uB3C4\uC6C0\uB9D0 \uD45C\uC2DC", "display help for command")).helpCommand("help [command]", t("\uC9C0\uC815\uD55C \uBA85\uB839\uC758 \uB3C4\uC6C0\uB9D0 \uD45C\uC2DC", "display help for command"));
  let code = 0;
  const NO_INIT_REQUIRED = /* @__PURE__ */ new Set(["init", "status"]);
  program2.hook("preAction", async (_thisCommand, actionCommand) => {
    if (NO_INIT_REQUIRED.has(actionCommand.name())) return;
    const root = actionCommand.opts().root ?? process.cwd();
    locale = await readProjectLocale(root);
    if (!await isInitialized(root)) {
      throw new Error(
        "not initialized \u2014 run /conceptpowers:init first (docs/conceptpowers/init.json missing)"
      );
    }
    if (["version-sync", "notation-draft", "notation-status"].includes(actionCommand.name()))
      return;
    try {
      const pluginRoot = process.env.CLAUDE_PLUGIN_ROOT ?? findPluginRoot(dirname6(fileURLToPath4(import.meta.url)));
      if (!pluginRoot) return;
      const syncResult = await syncIfStale(root, pluginRoot);
      if (syncResult.synced) {
        const previous = syncResult.generator ? `v${syncResult.generator}` : t("\uBC84\uC804 \uB3C4\uC7A5 \uC5C6\uC74C", "previously unstamped");
        err(
          `[conceptpowers] auto version-sync: ${t(
            `\uC0DD\uC131\uBB3C\uC744 \uAC31\uC2E0\uD588\uC2B5\uB2C8\uB2E4 (${previous} \u2192 v${syncResult.installed}). \uAE30\uC900 \uBB38\uC11C\uB294 \uADF8\uB300\uB85C\uC785\uB2C8\uB2E4.`,
            `generated artifacts patched to v${syncResult.installed} (${previous}) \u2014 baseline untouched`
          )}
`
        );
      } else if (syncResult.failedSteps?.length) {
        reportFailedSteps(err, syncResult.failedSteps, locale, true);
      }
    } catch {
    }
  });
  program2.command("init").option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).option("--lang <lang>", t("ko|en (\uAE30\uBCF8 en)", "ko|en (default: en)"), NEW_PROJECT_LOCALE).option(
    "--enforcement <level>",
    t("strict|standard|light (\uCEE4\uBC0B \uAC8C\uC774\uD2B8 \uAC15\uB3C4)", "strict|standard|light (commit gate strength)"),
    "standard"
  ).action(async (o) => {
    const result = await scaffoldInit(o.root, {
      locale: o.lang,
      enforcement: o.enforcement
    });
    const hintLocale = await readProjectLocale(o.root);
    reportFailedSteps(err, result.synced.failedSteps, hintLocale);
    out(
      buildInitHint(hintLocale, {
        viewerScriptAdded: result.viewerScriptAdded,
        viewerCommand: `npm run ${VIEWER_SCRIPT_NAME}`,
        viewerPath: VIEWER_INDEX
      })
    );
  });
  program2.command("version-sync").alias("sync").description(
    t(
      "\uD50C\uB7EC\uADF8\uC778 \uBC84\uC804 \uB3D9\uAE30\uD654 \u2014 \uC0DD\uC131\uBB3C(\uBDF0\uC5B4 \uC5D0\uC14B\xB7\uC2A4\uD06C\uB9BD\uD2B8)\uC744 \uC124\uCE58 \uBC84\uC804\uC73C\uB85C \uD328\uCE58 (baseline \uBD88\uBCC0)",
      "Sync generated viewer assets and scripts with the installed plugin version. Leave baseline documents unchanged."
    )
  ).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).option(
    "--force",
    t("\uBC84\uC804\uC774 \uAC19\uC544\uB3C4 \uC0DD\uC131\uBB3C\uC744 \uB2E4\uC2DC \uB9CC\uB4E0\uB2E4", "Regenerate artifacts even if the version matches.")
  ).action(async (o) => {
    const pluginRoot = process.env.CLAUDE_PLUGIN_ROOT ?? findPluginRoot(dirname6(fileURLToPath4(import.meta.url)));
    const state = pluginRoot ? await checkStale(o.root, pluginRoot) : { installed: null, generator: null, stale: true };
    if (!o.force && !state.stale) {
      out(
        JSON.stringify({
          ok: true,
          skipped: true,
          reason: "up-to-date",
          installed: state.installed,
          generator: state.generator
        })
      );
      return;
    }
    const result = await syncGenerated(o.root, { stampVersion: state.installed ?? void 0 });
    const ok = result.failedSteps.length === 0;
    out(JSON.stringify({ ok, installed: state.installed, ...result }));
    if (!ok) code = 1;
  });
  program2.command("status").option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (o) => {
    out(
      JSON.stringify({
        initialized: await isInitialized(o.root),
        drift: (await computeDrift(o.root)).length,
        enforcement: (await readInitConfig(o.root))?.enforcement ?? "standard"
      })
    );
  });
  program2.command("render").option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (o) => {
    await renderViewerToDisk(o.root);
    out(JSON.stringify({ ok: true, ...viewerHint2() }));
  });
  program2.command("viewer-link").description(
    t(
      "\uC774 \uD504\uB85C\uC81D\uD2B8\uC758 \uBDF0\uC5B4(\uC5C6\uC73C\uBA74 \uBE0C\uB77C\uC6B0\uC800 \uC5C6\uC774 \uC2E4\uD589)\uC640 \uAC1C\uB150 \uB9C1\uD06C\uB97C JSON\uC73C\uB85C \uB3CC\uB824\uC900\uB2E4",
      "Return viewer and concept links as JSON. Start a local viewer without opening a browser if needed."
    )
  ).argument("[slug]").option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (slug3, o) => {
    out(JSON.stringify(await viewerLink(o.root, slug3)));
  });
  program2.command("viewer-stop").description(
    t(
      "\uC774 \uD504\uB85C\uC81D\uD2B8\uC758 \uBDF0\uC5B4 \uC11C\uBC84\uB97C \uBAA8\uB450 \uB048\uB2E4(\uB2E4\uB978 \uD504\uB85C\uC81D\uD2B8 \uBDF0\uC5B4\uB294 \uAC74\uB4DC\uB9AC\uC9C0 \uC54A\uB294\uB2E4)",
      "Stop all viewer servers for this project only."
    )
  ).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (o) => {
    out(JSON.stringify(await viewerStop(o.root)));
  });
  program2.command("approve").option("--feature", t("2\uD310 \uAE30\uB2A5 \uC2B9\uC778", "Approve a version 2 feature.")).allowExcessArguments(false).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).option(
    "--by <who>",
    t(
      "human|auto-approver \u2014 \uB204\uAC00 \uD655\uC778\uD588\uB294\uAC00 (\uAE30\uBCF8 human, \uC815\uCC29 \uAE30\uB85D\uC5D0 \uB0A8\uB294\uB2E4, \uD55C \uBC88\uB9CC \uC801\uB294\uB2E4)",
      "human|auto-approver \u2014 who confirmed the decision (default human, specify once)"
    ),
    collectApprover
  ).argument("<slug>").action(async (slug3, o) => {
    const by = parseApprover(o.by);
    const { record } = o.feature ? await approveFeature(o.root, slug3, by) : await approveWithRecord(o.root, slug3, by);
    await renderViewerToDisk(o.root);
    out(JSON.stringify({ ok: true, slug: slug3, by: record.by, ...viewerHint2() }));
  });
  program2.command("edit-concept").description(
    t(
      "\uC2B9\uC778 \uD6C4 \uAC1C\uB150 \uBCF8\uBB38\uC744 \uC218\uC815\uD55C\uB2E4. green \uAC1C\uB150\uC740 pending\uC73C\uB85C \uBC14\uB00C\uBA70, \uB2E4\uC2DC \uC815\uD569\uC131 \uAC80\uC0AC\uB97C \uD1B5\uACFC\uD558\uACE0 \uC815\uCC29\uD574\uC57C \uD55C\uB2E4. approve\uB294 red \uC804\uC6A9\uC774\uB2E4.",
      "Edit a concept after approval. Green concepts return to pending and must pass consistency checks and settle again. Use approve only for red concepts."
    )
  ).argument("<slug>").requiredOption(
    "--file <path>",
    t(
      "\uC218\uC815\uD560 \uD544\uB4DC\uB9CC \uB2F4\uC740 \uD328\uCE58 JSON \uACBD\uB85C",
      "Path to a JSON patch containing only the fields to edit."
    )
  ).option(
    "--reason <reason>",
    t(
      "\uBCC0\uACBD \uC0AC\uC720 (\uD544\uC218, drift \uC774\uB825\uC5D0 \uAE30\uB85D)",
      "Reason for the change (required, recorded in drift history)."
    )
  ).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (slug3, o) => {
    if (typeof o.reason !== "string" || o.reason.trim() === "") {
      out(
        JSON.stringify({
          error: t(
            "--reason\uC774 \uD544\uC694\uD569\uB2C8\uB2E4 \u2014 \uC65C \uACE0\uCE58\uB294\uC9C0 \uD55C \uBB38\uC7A5\uC73C\uB85C \uC801\uC5B4 \uC8FC\uC138\uC694(\uC5B4\uAE0B\uB0A8 \uC548\uB0B4\uC640 \uC774\uB825\uC5D0 \uB0A8\uC2B5\uB2C8\uB2E4).",
            "--reason is required. Describe the change in one sentence for the drift notice and history."
          )
        })
      );
      code = 1;
      return;
    }
    const patch = JSON.parse(await readFile23(o.file, "utf8"));
    const { concept, downgradedToPending } = await editConceptWithNote(
      o.root,
      slug3,
      patch,
      o.reason
    );
    await renderViewerToDisk(o.root);
    out(
      JSON.stringify({
        ok: true,
        slug: slug3,
        status: concept.status,
        downgradedToPending,
        ...viewerHint2()
      })
    );
  });
  program2.command("feature").description(
    t(
      "feature \uBA85\uC138\uB97C \uAC80\uC99D\uD574 features/\uC5D0 \uAE30\uB85D (\uAE30\uB2A5\u2194\uAC1C\uB150\xB7\uAE30\uB2A5\u2194\uCF54\uB4DC \uBC30\uC120)",
      "Validate a feature specification and save its links to concepts and code under features/."
    )
  ).requiredOption("--file <path>", t("feature JSON \uD30C\uC77C \uACBD\uB85C", "Path to the feature JSON file.")).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (o) => {
    const warnings = [];
    const feature = await writeFeature(
      o.root,
      JSON.parse(await readFile23(o.file, "utf8")),
      (issue) => warnings.push(issue)
    );
    out(
      JSON.stringify({
        ok: true,
        slug: feature.slug,
        group: feature.group,
        ...warnings.length ? { warnings } : {}
      })
    );
  });
  program2.command("map").option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).option(
    "--full",
    t(
      "\uC9C0\uC815\uD55C \uD30C\uC77C\uB9CC\uC73C\uB85C \uCE90\uC2DC\uB97C \uB2E4\uC2DC \uB9CC\uB4E0\uB2E4",
      "rebuild the cache from only the given files (discard existing entries)"
    )
  ).argument("<files...>").action(async (files, o) => {
    const cfg = await readInitConfig(o.root);
    const ignoreGlobs = cfg?.ignoreGlobs ?? defaultIgnoreGlobs();
    if (o.full) await writeMappingCache(o.root, await buildMapping(o.root, files, ignoreGlobs));
    else await updateMappingCache(o.root, files, ignoreGlobs);
  });
  program2.command("audit").description(
    t(
      "\uD30C\uC77C \uC9C0\uC815: \uD0DC\uADF8 \uC815\uD569\uC131 \uAC80\uC0AC / \uC778\uC790 \uC5C6\uC74C: \uC804\uCCB4 \uC2A4\uCE94 + \uAC1C\uB150 \uC5C6\uB294 \uCF54\uB4DC(gap)\xB7\uAE68\uC9C4 \uCF54\uB4DC \uC790\uB9AC(\uADFC\uAC70\xB7\uCF54\uB4DC \uC5F0\uACB0)\xB7\uC5F0\uACB0 \uCF54\uB4DC \uC5C6\uB294 green \uAC1C\uB150 \uD0D0\uC9C0",
      "Check tags in the specified files, or scan the whole project for unmapped code, broken code links and unlinked green concepts."
    )
  ).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).argument("[files...]").action(async (files, o) => {
    if (files.length > 0) {
      const r2 = await auditIntegrity(o.root, files);
      out(JSON.stringify(r2));
      if (!r2.ok) code = 1;
      return;
    }
    const all = await listTrackedFiles(o.root);
    const cfg = await readInitConfig(o.root);
    const ignoreGlobs = cfg?.ignoreGlobs ?? defaultIgnoreGlobs();
    const scanned = all.filter((rel) => !matchesAny(rel, ignoreGlobs));
    const codeScanned = scanned.filter(isCodeFile);
    const r = await auditIntegrity(o.root, codeScanned);
    const conceptless = await findConceptlessFiles(
      o.root,
      scanned,
      ignoreGlobs,
      cfg?.noConceptGlobs ?? [],
      void 0,
      cfg?.allowUntagged ?? false,
      effectiveTestGlobs(cfg)
    );
    const concepts = await listConcepts(o.root);
    const brokenCodeLinks = await findBrokenCodeCoordinates(o.root, concepts);
    const unlinkedConcepts = await findUnlinkedConcepts(
      o.root,
      concepts,
      await listFeatures(o.root),
      codeScanned,
      ignoreGlobs
    );
    const ok = r.ok && conceptless.length === 0 && brokenCodeLinks.length === 0;
    out(JSON.stringify({ ...r, ok, conceptless, brokenCodeLinks, unlinkedConcepts }));
    if (!ok) code = 1;
  });
  program2.command("drift").option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (o) => {
    out(JSON.stringify(await computeDrift(o.root)));
  });
  program2.command("note-change").option("--feature", t("2\uD310 \uAE30\uB2A5 \uBCC0\uACBD \uC0AC\uC720", "Record the reason for a v2 feature change.")).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).requiredOption("--reason <reason>", t("\uBCC0\uACBD \uC0AC\uC720", "why the concept changed")).argument("<slug>").action(async (slug3, o) => {
    await noteChange(o.root, o.feature ? "feature:" + slug3 : slug3, o.reason);
  });
  program2.command("note-conflict").argument("<slug>").requiredOption("--reason <reason>", t("\uCDA9\uB3CC \uC0AC\uC720", "Reason for the conflict.")).option("--root <root>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (slug3, o) => {
    await setPendingConflict(o.root, slug3, o.reason);
  });
  program2.command("resolve-conflict").argument("<slug>").option("--root <root>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (slug3, o) => {
    await clearPendingConflict(o.root, slug3);
  });
  program2.command("quality").description(
    t(
      "\uAC1C\uB150\uC758 \uACB0\uC815\uB860\uC801 \uD488\uC9C8 \uCD5C\uC18C\uCE58 \uAC80\uC0AC (green \uC2B9\uACA9 \uC804\uC81C\uC870\uAC74). slug\uB97C \uBE7C\uBA74 \uC804 \uAC1C\uB150 \uAC80\uC0AC",
      "Check the minimum quality requirements for green status. Omit the slug to check all concepts."
    )
  ).argument("[slug]").option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (slug3, o) => {
    if (!slug3) {
      const concepts = await listConcepts(o.root);
      const locale2 = await readProjectLocale(o.root);
      const reports = concepts.map((c) => ({
        slug: c.slug,
        ...checkConceptQuality(c, concepts, locale2)
      }));
      const failed = reports.filter((r2) => !r2.ok).length;
      const warned = reports.filter((r2) => r2.warnings.length > 0).length;
      out(JSON.stringify({ total: reports.length, failed, warned, reports }));
      if (failed > 0) code = 1;
      return;
    }
    const concept = await readConcept(o.root, slug3);
    if (!concept) {
      out(JSON.stringify({ error: `Concept not found: ${slug3}` }));
      code = 1;
      return;
    }
    const r = checkConceptQuality(
      concept,
      await listConcepts(o.root),
      await readProjectLocale(o.root)
    );
    out(JSON.stringify(r));
    if (!r.ok) code = 1;
  });
  program2.command("reference-add").description(
    t(
      "\uCC38\uACE0\uC790\uB8CC \uACBD\uB85C \uB4F1\uB85D \u2014 paths.md\uC5D0 \uD3F4\uB354/\uD30C\uC77C \uACBD\uB85C\uB97C \uCD94\uAC00\uD558\uACE0 \uC804\uCCB4 \uD604\uD669\uC744 \uBC18\uD658",
      "Add paths to paths.md and return the reference inventory."
    )
  ).argument(
    "<paths...>",
    t("\uB4F1\uB85D\uD560 \uD3F4\uB354 \uB610\uB294 \uD30C\uC77C \uACBD\uB85C (\uC5EC\uB7EC \uAC1C \uAC00\uB2A5)", "One or more file or directory paths.")
  ).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (paths, o) => {
    const { added, skipped } = await addReferencePath(o.root, paths);
    out(
      JSON.stringify({
        ok: true,
        added,
        skipped,
        files: await listReferenceFiles(o.root),
        external: await checkReferencePaths(o.root)
      })
    );
  });
  program2.command("reference-snapshot").description(
    t(
      "\uCC38\uACE0\uC790\uB8CC \uAE30\uC900\uC810 \uCC0D\uAE30 \u2014 \uD604\uC7AC \uC790\uB8CC \uC804\uCCB4\uC758 \uC9C0\uBB38\uC744 .alignment/reference.lock.json\uC5D0 \uAE30\uB85D",
      "Save fingerprints for all current reference files in .alignment/reference.lock.json."
    )
  ).option(
    "--reviewed",
    t(
      "\uC601\uD5A5 \uAC1C\uB150\uC744 \uC0AC\uB78C\uACFC \uD568\uAED8 \uB2E4\uC2DC \uBCF8 \uB4A4\uC784\uC744 \uBC1D\uD788\uACE0 \uCC0D\uB294\uB2E4",
      "Confirm that you reviewed the affected concepts with the user."
    )
  ).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (o) => {
    const before = await diffReference(o.root, "full");
    const pending = before.affected.map((a) => a.slug);
    if (pending.length > 0 && !o.reviewed) {
      out(
        JSON.stringify({
          ok: false,
          error: t(
            "\uC601\uD5A5 \uAC1C\uB150\uC744 \uC0AC\uC6A9\uC790\uC640 \uD568\uAED8 \uAC80\uD1A0\uD55C \uB4A4 --reviewed\uB97C \uC9C0\uC815\uD558\uC138\uC694.",
            "Review the affected concepts with the user, then pass --reviewed."
          ),
          affected: pending
        })
      );
      code = 1;
      return;
    }
    const r = await snapshotReference(o.root);
    out(
      JSON.stringify({
        ok: true,
        files: Object.keys(r.lock.files).length,
        repo: r.repo,
        external: r.external,
        skipped: r.skipped,
        truncated: r.truncated,
        unreachable: r.unreachable,
        reviewed: pending,
        mode: r.mode,
        lock: `${CP_REL}/concepts/.alignment/reference.lock.json`
      })
    );
  });
  program2.command("reference-diff").description(
    t(
      "\uCC38\uACE0\uC790\uB8CC \uBCC0\uACBD \uD655\uC778 \u2014 \uAE30\uC900\uC810\uACFC \uACAC\uC918 \uCD94\uAC00\xB7\uBCC0\uACBD\xB7\uC0AD\uC81C\uC640 \uC601\uD5A5 \uAC1C\uB150\uC744 \uBC18\uD658",
      "Show added, changed and deleted references and the affected concepts since the last snapshot."
    )
  ).option(
    "--quick",
    t(
      "\uD06C\uAE30\xB7\uC218\uC815\uC2DC\uAC01\uC774 \uAC19\uC740 \uD30C\uC77C\uC740 \uD574\uC2DC\uD558\uC9C0 \uC54A\uC74C",
      "Skip hashing files with unchanged size and modification time."
    )
  ).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (o) => {
    out(JSON.stringify(await diffReference(o.root, o.quick ? "quick" : "full")));
  });
  program2.command("attest-consistency").option(
    "--feature",
    t("2\uD310 \uAE30\uB2A5\uC758 \uC815\uD569\uC131 \uAC80\uC0AC \uC99D\uBE59", "Record consistency evidence for a version 2 feature.")
  ).allowExcessArguments(false).description(
    t(
      "check-consistency \uC2E4\uD589 \uACB0\uACFC\uB97C \uACC4\uC57D \uD574\uC2DC\uC5D0 \uBB36\uC5B4 \uAE30\uB85D (\uC99D\uBE59)",
      "Record consistency check results against the current contract hash."
    )
  ).argument("<slug>").requiredOption("--result <result>", "pass|conflict").requiredOption(
    "--compared <slugs>",
    t(
      "\uBE44\uAD50\uD55C \uB300\uC0C1 \uAC1C\uB150 slug \uBAA9\uB85D (\uC27C\uD45C \uAD6C\uBD84) \u2014 compare-scope\uC758 \uBE44\uAD50 \uB300\uC0C1\uC744 \uBAA8\uB450 \uB2F4\uC544\uC57C \uD558\uBA70(\uC5C6\uC73C\uBA74 \uB2E4\uB978 \uAC1C\uB150 \uC804\uBD80) all \uB85C \uC804\uBD80\uB97C \uC9C0\uC815\uD560 \uC218 \uC788\uB2E4",
      "Comma-separated concept slugs covering compare-scope. Use all for every other concept. If the scope is empty, compare all other concepts."
    )
  ).option(
    "--for-dedupe",
    t(
      "\uAC1C\uB150 \uBB38\uC11C \uC911\uBCF5 \uC815\uB9AC \uC2E4\uD589 \uC911\uC758 \uAC80\uC0AC \u2014 \uB2E4\uB978 \uBAA8\uB4E0 \uAC1C\uB150\uACFC \uACAC\uC918\uC57C \uD55C\uB2E4",
      "Require comparison with every other concept for a deduplication run."
    )
  ).option("--note <text>", t("\uD310\uB2E8 \uC694\uC57D", "Decision summary.")).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (slug3, o) => {
    if (o.result !== "pass" && o.result !== "conflict") {
      throw new Error(`--result must be pass|conflict, got: ${o.result}`);
    }
    const requested = o.compared.split(",").map((s) => s.trim()).filter(Boolean);
    if (requested.length === 0) {
      throw new Error('--compared must list at least one concept slug (or "all")');
    }
    if (o.feature) {
      const entry3 = await attestFeature(
        o.root,
        slug3,
        o.result,
        requested,
        o.note,
        locale,
        o.forDedupe
      );
      out(JSON.stringify({ ok: true, slug: slug3, ...entry3 }));
      return;
    }
    const concept = await readConcept(o.root, slug3);
    if (!concept) throw new Error(`Concept not found: ${slug3}`);
    const scope = requested.includes("all") && concept.notationVersion !== 2 ? void 0 : await computeCompareScope(o.root, slug3, { forDedupe: o.forDedupe === true });
    const knownSlugs = scope ? scope.all : (await listConcepts(o.root)).map((c) => c.slug);
    const compared = resolveComparedScope(slug3, requested, knownSlugs, scope, locale);
    const entry2 = await recordAttest(o.root, concept, o.result, {
      compared,
      note: o.note
    });
    out(JSON.stringify({ ok: true, slug: slug3, ...entry2 }));
  });
  program2.command("attest-test-review").allowExcessArguments(false).description(
    t(
      "\uAC1C\uB150 \uBCC0\uACBD\uC5D0 \uB538\uB9B0 \uAC80\uC0AC\uB97C \uC5B4\uB5BB\uAC8C \uCC98\uB9AC\uD588\uB294\uC9C0 \uACC4\uC57D \uD574\uC2DC\uC5D0 \uBB36\uC5B4 \uAE30\uB85D (\uAC80\uD1A0 \uAE30\uB85D)",
      "Record the test review for a concept change against its contract hash."
    )
  ).argument("<slug>").requiredOption("--result <result>", "updated|no-impact|no-tests").option(
    "--tests <paths>",
    t(
      "\uAC80\uD1A0\xB7\uC218\uC815\uD55C \uAC80\uC0AC \uD30C\uC77C \uACBD\uB85C \uBAA9\uB85D (\uC27C\uD45C \uAD6C\uBD84)",
      "Comma-separated paths to reviewed or updated test files."
    )
  ).option(
    "--note <text>",
    t(
      "\uD310\uB2E8 \uC694\uC57D (no-impact\xB7no-tests\uB294 \uC0AC\uC720\uB97C \uBC18\uB4DC\uC2DC \uC801\uB294\uB2E4)",
      "Decision summary (required for no-impact and no-tests)."
    )
  ).option(
    "--by <who>",
    t(
      "human|auto-approver \u2014 \uB204\uAC00 \uD655\uC778\uD588\uB294\uAC00 (\uAE30\uBCF8 human, \uD55C \uBC88\uB9CC \uC801\uB294\uB2E4)",
      "human|auto-approver \u2014 who confirmed the decision (default human, specify once)"
    ),
    collectApprover
  ).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (slug3, o) => {
    const by = parseApprover(o.by);
    await assertApproverAllowed(o.root, by);
    const results = ["updated", "no-impact", "no-tests"];
    if (!results.includes(o.result)) {
      throw new Error(`--result must be ${results.join("|")}, got: ${o.result}`);
    }
    const concept = await readConcept(o.root, slug3);
    if (!concept) throw new Error(`Concept not found: ${slug3}`);
    const untouched = await assertTouchedForApprover(o.root, slug3, by);
    if (untouched) throw new Error(untouched);
    const tests = (o.tests ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    if (o.result === "updated" && tests.length === 0) {
      throw new Error("--tests must list at least one test file when --result updated");
    }
    const testGlobs = (await readInitConfig(o.root))?.testGlobs ?? [];
    const invalid = [];
    for (const t2 of tests) {
      const rel = normalizeRel(relative8(resolve5(o.root), resolve5(o.root, t2)));
      const inside = rel !== "" && rel !== ".." && !rel.startsWith("../") && !isAbsolute4(rel);
      const ok = inside && matchesAny(rel, testGlobs) && await isFile(join27(o.root, rel));
      if (!ok) invalid.push(t2);
    }
    if (invalid.length > 0) {
      throw new Error(
        t(
          `--tests\uC5D0 \uD504\uB85C\uC81D\uD2B8 \uC548\uC758 \uC2E4\uC81C \uAC80\uC0AC \uD30C\uC77C\uC774 \uC544\uB2CC \uACBD\uB85C\uAC00 \uC788\uC2B5\uB2C8\uB2E4: ${invalid.join(", ")}`,
          `--tests must point to real test files in the project. Invalid paths: ${invalid.join(", ")}`
        )
      );
    }
    if (o.result !== "updated" && !o.note) {
      throw new Error(`--note is required when --result ${o.result}`);
    }
    const entry2 = await recordTestReview(o.root, concept, o.result, { tests, note: o.note, by });
    out(JSON.stringify({ ok: true, slug: slug3, ...entry2 }));
  });
  program2.command("attest-no-code").option(
    "--feature",
    t("2\uD310 \uAE30\uB2A5\uC758 \uCF54\uB4DC\uBB34\uAD00 \uAE30\uB85D", "Record a no-code decision for a v2 feature.")
  ).allowExcessArguments(false).description(
    t(
      "\uAC1C\uB150 \uC218\uC815\uC774 \uCF54\uB4DC \uBCC0\uACBD\uC744 \uD544\uC694\uB85C \uD558\uC9C0 \uC54A\uB294\uB2E4\uB294 \uD310\uB2E8\uC744 \uACC4\uC57D \uD574\uC2DC\uC5D0 \uBB36\uC5B4 \uAE30\uB85D (\uCF54\uB4DC\uBB34\uAD00 \uAE30\uB85D)",
      "Record why this concept change needs no code change against the current contract hash."
    )
  ).argument("<slug>").requiredOption(
    "--note <text>",
    t("\uC0AC\uC720 (\uD544\uC218 \u2014 \uAE30\uB85D\uC758 \uBAA9\uC801\uC774 \uC0AC\uC720 \uBCF4\uC874\uC774\uB2E4)", "Reason (required for this record).")
  ).option(
    "--by <who>",
    t(
      "human|auto-approver \u2014 \uB204\uAC00 \uD655\uC778\uD588\uB294\uAC00 (\uAE30\uBCF8 human, \uD55C \uBC88\uB9CC \uC801\uB294\uB2E4)",
      "human|auto-approver \u2014 who confirmed the decision (default human, specify once)"
    ),
    collectApprover
  ).option("--root <dir>", t("\uD504\uB85C\uC81D\uD2B8 \uB8E8\uD2B8", "project root"), process.cwd()).action(async (slug3, o) => {
    const by = parseApprover(o.by);
    await assertApproverAllowed(o.root, by);
    if (o.feature) {
      const feature = await requireFeature(o.root, slug3, await listFeatures(o.root));
      const untouched2 = await featureTouchError(o.root, feature, by, locale);
      if (untouched2) throw new Error(untouched2);
      const entry3 = await recordFeatureNoCode(o.root, feature, o.note, by);
      out(JSON.stringify({ ok: true, slug: "feature:" + slug3, ...entry3 }));
      return;
    }
    const concept = await readConcept(o.root, slug3);
    if (!concept) throw new Error(`Concept not found: ${slug3}`);
    const untouched = await assertTouchedForApprover(o.root, slug3, by);
    if (untouched) throw new Error(untouched);
    const entry2 = await recordNoCode(o.root, concept, o.note, by);
    out(JSON.stringify({ ok: true, slug: slug3, ...entry2 }));
  });
  registerConceptCommands(program2, {
    out,
    t,
    fail: () => {
      code = 1;
    }
  });
  try {
    await program2.parseAsync(argv, { from: "user" });
  } catch (error) {
    if (error instanceof CommanderError && error.code === "commander.helpDisplayed") return 0;
    out(JSON.stringify({ error: error.message }));
    return 1;
  }
  return code;
}
var isMain = isMainModule(import.meta.url, process.argv[1]);
if (isMain) {
  runCli(process.argv.slice(2)).then((c) => process.stdout.write("", () => process.exit(c)));
}
export {
  runCli
};
