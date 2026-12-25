(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@capacitor/core/dist/index.js
  var ExceptionCode, CapacitorException, getPlatformId, createCapacitor, initCapacitorGlobal, Capacitor, registerPlugin, WebPlugin, encode, decode, CapacitorCookiesPluginWeb, CapacitorCookies, readBlobAsBase64, normalizeHttpHeaders, buildUrlParams, buildRequestInit, CapacitorHttpPluginWeb, CapacitorHttp, SystemBarsStyle, SystemBarType, SystemBarsPluginWeb, SystemBars;
  var init_dist = __esm({
    "node_modules/@capacitor/core/dist/index.js"() {
      (function(ExceptionCode2) {
        ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
        ExceptionCode2["Unavailable"] = "UNAVAILABLE";
      })(ExceptionCode || (ExceptionCode = {}));
      CapacitorException = class extends Error {
        constructor(message, code, data) {
          super(message);
          this.message = message;
          this.code = code;
          this.data = data;
        }
      };
      getPlatformId = (win) => {
        var _a, _b;
        if (win === null || win === void 0 ? void 0 : win.androidBridge) {
          return "android";
        } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
          return "ios";
        } else {
          return "web";
        }
      };
      createCapacitor = (win) => {
        const capCustomPlatform = win.CapacitorCustomPlatform || null;
        const cap = win.Capacitor || {};
        const Plugins = cap.Plugins = cap.Plugins || {};
        const getPlatform = () => {
          return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
        };
        const isNativePlatform = () => getPlatform() !== "web";
        const isPluginAvailable = (pluginName) => {
          const plugin = registeredPlugins.get(pluginName);
          if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
            return true;
          }
          if (getPluginHeader(pluginName)) {
            return true;
          }
          return false;
        };
        const getPluginHeader = (pluginName) => {
          var _a;
          return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
        };
        const handleError = (err) => win.console.error(err);
        const registeredPlugins = /* @__PURE__ */ new Map();
        const registerPlugin2 = (pluginName, jsImplementations = {}) => {
          const registeredPlugin = registeredPlugins.get(pluginName);
          if (registeredPlugin) {
            console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
            return registeredPlugin.proxy;
          }
          const platform = getPlatform();
          const pluginHeader = getPluginHeader(pluginName);
          let jsImplementation;
          const loadPluginImplementation = async () => {
            if (!jsImplementation && platform in jsImplementations) {
              jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
            } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
              jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
            }
            return jsImplementation;
          };
          const createPluginMethod = (impl, prop) => {
            var _a, _b;
            if (pluginHeader) {
              const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
              if (methodHeader) {
                if (methodHeader.rtype === "promise") {
                  return (options) => cap.nativePromise(pluginName, prop.toString(), options);
                } else {
                  return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
                }
              } else if (impl) {
                return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
              }
            } else if (impl) {
              return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
            } else {
              throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
            }
          };
          const createPluginMethodWrapper = (prop) => {
            let remove;
            const wrapper = (...args) => {
              const p = loadPluginImplementation().then((impl) => {
                const fn = createPluginMethod(impl, prop);
                if (fn) {
                  const p2 = fn(...args);
                  remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                  return p2;
                } else {
                  throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
                }
              });
              if (prop === "addListener") {
                p.remove = async () => remove();
              }
              return p;
            };
            wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
            Object.defineProperty(wrapper, "name", {
              value: prop,
              writable: false,
              configurable: false
            });
            return wrapper;
          };
          const addListener = createPluginMethodWrapper("addListener");
          const removeListener = createPluginMethodWrapper("removeListener");
          const addListenerNative = (eventName, callback) => {
            const call = addListener({ eventName }, callback).then((callbackId) => callbackId);
            const remove = async () => {
              const callbackId = await call;
              await removeListener({
                eventName,
                callbackId
              });
            };
            const p = new Promise((resolve2) => call.then(() => resolve2({ remove })));
            p.remove = async () => {
              console.warn(`Using addListener() without 'await' is deprecated.`);
              await remove();
            };
            return p;
          };
          const proxy = new Proxy({}, {
            get(_, prop) {
              switch (prop) {
                // https://github.com/facebook/react/issues/20030
                case "$$typeof":
                  return void 0;
                case "toJSON":
                  return () => ({});
                case "addListener":
                  return pluginHeader ? addListenerNative : addListener;
                case "removeListener":
                  return removeListener;
                default:
                  return createPluginMethodWrapper(prop);
              }
            }
          });
          Plugins[pluginName] = proxy;
          registeredPlugins.set(pluginName, {
            name: pluginName,
            proxy,
            platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
          });
          return proxy;
        };
        if (!cap.convertFileSrc) {
          cap.convertFileSrc = (filePath) => filePath;
        }
        cap.getPlatform = getPlatform;
        cap.handleError = handleError;
        cap.isNativePlatform = isNativePlatform;
        cap.isPluginAvailable = isPluginAvailable;
        cap.registerPlugin = registerPlugin2;
        cap.Exception = CapacitorException;
        cap.DEBUG = !!cap.DEBUG;
        cap.isLoggingEnabled = !!cap.isLoggingEnabled;
        return cap;
      };
      initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
      Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      registerPlugin = Capacitor.registerPlugin;
      WebPlugin = class {
        constructor() {
          this.listeners = {};
          this.retainedEventArguments = {};
          this.windowListeners = {};
        }
        addListener(eventName, listenerFunc) {
          let firstListener = false;
          const listeners = this.listeners[eventName];
          if (!listeners) {
            this.listeners[eventName] = [];
            firstListener = true;
          }
          this.listeners[eventName].push(listenerFunc);
          const windowListener = this.windowListeners[eventName];
          if (windowListener && !windowListener.registered) {
            this.addWindowListener(windowListener);
          }
          if (firstListener) {
            this.sendRetainedArgumentsForEvent(eventName);
          }
          const remove = async () => this.removeListener(eventName, listenerFunc);
          const p = Promise.resolve({ remove });
          return p;
        }
        async removeAllListeners() {
          this.listeners = {};
          for (const listener in this.windowListeners) {
            this.removeWindowListener(this.windowListeners[listener]);
          }
          this.windowListeners = {};
        }
        notifyListeners(eventName, data, retainUntilConsumed) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            if (retainUntilConsumed) {
              let args = this.retainedEventArguments[eventName];
              if (!args) {
                args = [];
              }
              args.push(data);
              this.retainedEventArguments[eventName] = args;
            }
            return;
          }
          listeners.forEach((listener) => listener(data));
        }
        hasListeners(eventName) {
          var _a;
          return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
        }
        registerWindowListener(windowEventName, pluginEventName) {
          this.windowListeners[pluginEventName] = {
            registered: false,
            windowEventName,
            pluginEventName,
            handler: (event) => {
              this.notifyListeners(pluginEventName, event);
            }
          };
        }
        unimplemented(msg = "not implemented") {
          return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
        }
        unavailable(msg = "not available") {
          return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
        }
        async removeListener(eventName, listenerFunc) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            return;
          }
          const index = listeners.indexOf(listenerFunc);
          if (index !== -1) {
            this.listeners[eventName].splice(index, 1);
          }
          if (!this.listeners[eventName].length) {
            this.removeWindowListener(this.windowListeners[eventName]);
          }
        }
        addWindowListener(handle) {
          window.addEventListener(handle.windowEventName, handle.handler);
          handle.registered = true;
        }
        removeWindowListener(handle) {
          if (!handle) {
            return;
          }
          window.removeEventListener(handle.windowEventName, handle.handler);
          handle.registered = false;
        }
        sendRetainedArgumentsForEvent(eventName) {
          const args = this.retainedEventArguments[eventName];
          if (!args) {
            return;
          }
          delete this.retainedEventArguments[eventName];
          args.forEach((arg) => {
            this.notifyListeners(eventName, arg);
          });
        }
      };
      encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
      decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
      CapacitorCookiesPluginWeb = class extends WebPlugin {
        async getCookies() {
          const cookies = document.cookie;
          const cookieMap = {};
          cookies.split(";").forEach((cookie) => {
            if (cookie.length <= 0)
              return;
            let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
            key = decode(key).trim();
            value = decode(value).trim();
            cookieMap[key] = value;
          });
          return cookieMap;
        }
        async setCookie(options) {
          try {
            const encodedKey = encode(options.key);
            const encodedValue = encode(options.value);
            const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
            const path = (options.path || "/").replace("path=", "");
            const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
            document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async deleteCookie(options) {
          try {
            document.cookie = `${options.key}=; Max-Age=0`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearCookies() {
          try {
            const cookies = document.cookie.split(";") || [];
            for (const cookie of cookies) {
              document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
            }
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearAllCookies() {
          try {
            await this.clearCookies();
          } catch (error) {
            return Promise.reject(error);
          }
        }
      };
      CapacitorCookies = registerPlugin("CapacitorCookies", {
        web: () => new CapacitorCookiesPluginWeb()
      });
      readBlobAsBase64 = async (blob) => new Promise((resolve2, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64String = reader.result;
          resolve2(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      });
      normalizeHttpHeaders = (headers = {}) => {
        const originalKeys = Object.keys(headers);
        const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
        const normalized = loweredKeys.reduce((acc, key, index) => {
          acc[key] = headers[originalKeys[index]];
          return acc;
        }, {});
        return normalized;
      };
      buildUrlParams = (params, shouldEncode = true) => {
        if (!params)
          return null;
        const output = Object.entries(params).reduce((accumulator, entry) => {
          const [key, value] = entry;
          let encodedValue;
          let item;
          if (Array.isArray(value)) {
            item = "";
            value.forEach((str) => {
              encodedValue = shouldEncode ? encodeURIComponent(str) : str;
              item += `${key}=${encodedValue}&`;
            });
            item.slice(0, -1);
          } else {
            encodedValue = shouldEncode ? encodeURIComponent(value) : value;
            item = `${key}=${encodedValue}`;
          }
          return `${accumulator}&${item}`;
        }, "");
        return output.substr(1);
      };
      buildRequestInit = (options, extra = {}) => {
        const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
        const headers = normalizeHttpHeaders(options.headers);
        const type = headers["content-type"] || "";
        if (typeof options.data === "string") {
          output.body = options.data;
        } else if (type.includes("application/x-www-form-urlencoded")) {
          const params = new URLSearchParams();
          for (const [key, value] of Object.entries(options.data || {})) {
            params.set(key, value);
          }
          output.body = params.toString();
        } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
          const form = new FormData();
          if (options.data instanceof FormData) {
            options.data.forEach((value, key) => {
              form.append(key, value);
            });
          } else {
            for (const key of Object.keys(options.data)) {
              form.append(key, options.data[key]);
            }
          }
          output.body = form;
          const headers2 = new Headers(output.headers);
          headers2.delete("content-type");
          output.headers = headers2;
        } else if (type.includes("application/json") || typeof options.data === "object") {
          output.body = JSON.stringify(options.data);
        }
        return output;
      };
      CapacitorHttpPluginWeb = class extends WebPlugin {
        /**
         * Perform an Http request given a set of options
         * @param options Options to build the HTTP request
         */
        async request(options) {
          const requestInit = buildRequestInit(options, options.webFetchExtra);
          const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
          const url = urlParams ? `${options.url}?${urlParams}` : options.url;
          const response = await fetch(url, requestInit);
          const contentType = response.headers.get("content-type") || "";
          let { responseType = "text" } = response.ok ? options : {};
          if (contentType.includes("application/json")) {
            responseType = "json";
          }
          let data;
          let blob;
          switch (responseType) {
            case "arraybuffer":
            case "blob":
              blob = await response.blob();
              data = await readBlobAsBase64(blob);
              break;
            case "json":
              data = await response.json();
              break;
            case "document":
            case "text":
            default:
              data = await response.text();
          }
          const headers = {};
          response.headers.forEach((value, key) => {
            headers[key] = value;
          });
          return {
            data,
            headers,
            status: response.status,
            url: response.url
          };
        }
        /**
         * Perform an Http GET request given a set of options
         * @param options Options to build the HTTP request
         */
        async get(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
        }
        /**
         * Perform an Http POST request given a set of options
         * @param options Options to build the HTTP request
         */
        async post(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
        }
        /**
         * Perform an Http PUT request given a set of options
         * @param options Options to build the HTTP request
         */
        async put(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
        }
        /**
         * Perform an Http PATCH request given a set of options
         * @param options Options to build the HTTP request
         */
        async patch(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
        }
        /**
         * Perform an Http DELETE request given a set of options
         * @param options Options to build the HTTP request
         */
        async delete(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
        }
      };
      CapacitorHttp = registerPlugin("CapacitorHttp", {
        web: () => new CapacitorHttpPluginWeb()
      });
      (function(SystemBarsStyle2) {
        SystemBarsStyle2["Dark"] = "DARK";
        SystemBarsStyle2["Light"] = "LIGHT";
        SystemBarsStyle2["Default"] = "DEFAULT";
      })(SystemBarsStyle || (SystemBarsStyle = {}));
      (function(SystemBarType2) {
        SystemBarType2["StatusBar"] = "StatusBar";
        SystemBarType2["NavigationBar"] = "NavigationBar";
      })(SystemBarType || (SystemBarType = {}));
      SystemBarsPluginWeb = class extends WebPlugin {
        async setStyle() {
          this.unavailable("not available for web");
        }
        async getStyle() {
          throw this.unavailable("not available for web");
        }
        async setAnimation() {
          this.unavailable("not available for web");
        }
        async show() {
          this.unavailable("not available for web");
        }
        async hide() {
          this.unavailable("not available for web");
        }
      };
      SystemBars = registerPlugin("SystemBars", {
        web: () => new SystemBarsPluginWeb()
      });
    }
  });

  // node_modules/@capacitor/synapse/dist/synapse.mjs
  function s(t) {
    t.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(e, n) {
          return new Proxy({}, {
            get(w, o) {
              return (c, p, r) => {
                const i = t.Capacitor.Plugins[n];
                if (i === void 0) {
                  r(new Error(`Capacitor plugin ${n} not found`));
                  return;
                }
                if (typeof i[o] != "function") {
                  r(new Error(`Method ${o} not found in Capacitor plugin ${n}`));
                  return;
                }
                (async () => {
                  try {
                    const a = await i[o](c);
                    p(a);
                  } catch (a) {
                    r(a);
                  }
                })();
              };
            }
          });
        }
      }
    );
  }
  function u(t) {
    t.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(e, n) {
          return t.cordova.plugins[n];
        }
      }
    );
  }
  function f(t = false) {
    typeof window > "u" || (window.CapacitorUtils = window.CapacitorUtils || {}, window.Capacitor !== void 0 && !t ? s(window) : window.cordova !== void 0 && u(window));
  }
  var init_synapse = __esm({
    "node_modules/@capacitor/synapse/dist/synapse.mjs"() {
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/definitions.js
  var Directory, Encoding;
  var init_definitions = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/definitions.js"() {
      (function(Directory2) {
        Directory2["Documents"] = "DOCUMENTS";
        Directory2["Data"] = "DATA";
        Directory2["Library"] = "LIBRARY";
        Directory2["Cache"] = "CACHE";
        Directory2["External"] = "EXTERNAL";
        Directory2["ExternalStorage"] = "EXTERNAL_STORAGE";
        Directory2["ExternalCache"] = "EXTERNAL_CACHE";
        Directory2["LibraryNoCloud"] = "LIBRARY_NO_CLOUD";
        Directory2["Temporary"] = "TEMPORARY";
      })(Directory || (Directory = {}));
      (function(Encoding2) {
        Encoding2["UTF8"] = "utf8";
        Encoding2["ASCII"] = "ascii";
        Encoding2["UTF16"] = "utf16";
      })(Encoding || (Encoding = {}));
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/web.js
  var web_exports = {};
  __export(web_exports, {
    FilesystemWeb: () => FilesystemWeb
  });
  function resolve(path) {
    const posix = path.split("/").filter((item) => item !== ".");
    const newPosix = [];
    posix.forEach((item) => {
      if (item === ".." && newPosix.length > 0 && newPosix[newPosix.length - 1] !== "..") {
        newPosix.pop();
      } else {
        newPosix.push(item);
      }
    });
    return newPosix.join("/");
  }
  function isPathParent(parent, children) {
    parent = resolve(parent);
    children = resolve(children);
    const pathsA = parent.split("/");
    const pathsB = children.split("/");
    return parent !== children && pathsA.every((value, index) => value === pathsB[index]);
  }
  var FilesystemWeb;
  var init_web = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/web.js"() {
      init_dist();
      init_definitions();
      FilesystemWeb = class _FilesystemWeb extends WebPlugin {
        constructor() {
          super(...arguments);
          this.DB_VERSION = 1;
          this.DB_NAME = "Disc";
          this._writeCmds = ["add", "put", "delete"];
          this.downloadFile = async (options) => {
            var _a, _b;
            const requestInit = buildRequestInit(options, options.webFetchExtra);
            const response = await fetch(options.url, requestInit);
            let blob;
            if (!options.progress)
              blob = await response.blob();
            else if (!(response === null || response === void 0 ? void 0 : response.body))
              blob = new Blob();
            else {
              const reader = response.body.getReader();
              let bytes = 0;
              const chunks = [];
              const contentType = response.headers.get("content-type");
              const contentLength = parseInt(response.headers.get("content-length") || "0", 10);
              while (true) {
                const { done, value } = await reader.read();
                if (done)
                  break;
                chunks.push(value);
                bytes += (value === null || value === void 0 ? void 0 : value.length) || 0;
                const status = {
                  url: options.url,
                  bytes,
                  contentLength
                };
                this.notifyListeners("progress", status);
              }
              const allChunks = new Uint8Array(bytes);
              let position = 0;
              for (const chunk of chunks) {
                if (typeof chunk === "undefined")
                  continue;
                allChunks.set(chunk, position);
                position += chunk.length;
              }
              blob = new Blob([allChunks.buffer], { type: contentType || void 0 });
            }
            const result = await this.writeFile({
              path: options.path,
              directory: (_a = options.directory) !== null && _a !== void 0 ? _a : void 0,
              recursive: (_b = options.recursive) !== null && _b !== void 0 ? _b : false,
              data: blob
            });
            return { path: result.uri, blob };
          };
        }
        readFileInChunks(_options, _callback) {
          throw this.unavailable("Method not implemented.");
        }
        async initDb() {
          if (this._db !== void 0) {
            return this._db;
          }
          if (!("indexedDB" in window)) {
            throw this.unavailable("This browser doesn't support IndexedDB");
          }
          return new Promise((resolve2, reject) => {
            const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
            request.onupgradeneeded = _FilesystemWeb.doUpgrade;
            request.onsuccess = () => {
              this._db = request.result;
              resolve2(request.result);
            };
            request.onerror = () => reject(request.error);
            request.onblocked = () => {
              console.warn("db blocked");
            };
          });
        }
        static doUpgrade(event) {
          const eventTarget = event.target;
          const db = eventTarget.result;
          switch (event.oldVersion) {
            case 0:
            case 1:
            default: {
              if (db.objectStoreNames.contains("FileStorage")) {
                db.deleteObjectStore("FileStorage");
              }
              const store = db.createObjectStore("FileStorage", { keyPath: "path" });
              store.createIndex("by_folder", "folder");
            }
          }
        }
        async dbRequest(cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx = conn.transaction(["FileStorage"], readFlag);
              const store = tx.objectStore("FileStorage");
              const req = store[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        async dbIndexRequest(indexName, cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx = conn.transaction(["FileStorage"], readFlag);
              const store = tx.objectStore("FileStorage");
              const index = store.index(indexName);
              const req = index[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        getPath(directory, uriPath) {
          const cleanedUriPath = uriPath !== void 0 ? uriPath.replace(/^[/]+|[/]+$/g, "") : "";
          let fsPath = "";
          if (directory !== void 0)
            fsPath += "/" + directory;
          if (uriPath !== "")
            fsPath += "/" + cleanedUriPath;
          return fsPath;
        }
        async clear() {
          const conn = await this.initDb();
          const tx = conn.transaction(["FileStorage"], "readwrite");
          const store = tx.objectStore("FileStorage");
          store.clear();
        }
        /**
         * Read a file from disk
         * @param options options for the file read
         * @return a promise that resolves with the read file data result
         */
        async readFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          return { data: entry.content ? entry.content : "" };
        }
        /**
         * Write a file to disk in the specified location on device
         * @param options options for the file write
         * @return a promise that resolves with the file write result
         */
        async writeFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const doRecursive = options.recursive;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: doRecursive
              });
            }
          }
          if (!encoding && !(data instanceof Blob)) {
            data = data.indexOf(",") >= 0 ? data.split(",")[1] : data;
            if (!this.isBase64String(data))
              throw Error("The supplied data is not valid base64 content.");
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data instanceof Blob ? data.size : data.length,
            ctime: now,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
          return {
            uri: pathObj.path
          };
        }
        /**
         * Append to a file on disk in the specified location on device
         * @param options options for the file append
         * @return a promise that resolves with the file write result
         */
        async appendFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const now = Date.now();
          let ctime = now;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: true
              });
            }
          }
          if (!encoding && !this.isBase64String(data))
            throw Error("The supplied data is not valid base64 content.");
          if (occupiedEntry !== void 0) {
            if (occupiedEntry.content instanceof Blob) {
              throw Error("The occupied entry contains a Blob object which cannot be appended to.");
            }
            if (occupiedEntry.content !== void 0 && !encoding) {
              data = btoa(atob(occupiedEntry.content) + atob(data));
            } else {
              data = occupiedEntry.content + data;
            }
            ctime = occupiedEntry.ctime;
          }
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data.length,
            ctime,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Delete a file from disk
         * @param options options for the file delete
         * @return a promise that resolves with the deleted file data result
         */
        async deleteFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          if (entries.length !== 0)
            throw Error("Folder is not empty.");
          await this.dbRequest("delete", [path]);
        }
        /**
         * Create a directory.
         * @param options options for the mkdir
         * @return a promise that resolves with the mkdir result
         */
        async mkdir(options) {
          const path = this.getPath(options.directory, options.path);
          const doRecursive = options.recursive;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const depth = (path.match(/\//g) || []).length;
          const parentEntry = await this.dbRequest("get", [parentPath]);
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (depth === 1)
            throw Error("Cannot create Root directory");
          if (occupiedEntry !== void 0)
            throw Error("Current directory does already exist.");
          if (!doRecursive && depth !== 2 && parentEntry === void 0)
            throw Error("Parent directory must exist");
          if (doRecursive && depth !== 2 && parentEntry === void 0) {
            const parentArgPath = parentPath.substr(parentPath.indexOf("/", 1));
            await this.mkdir({
              path: parentArgPath,
              directory: options.directory,
              recursive: doRecursive
            });
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "directory",
            size: 0,
            ctime: now,
            mtime: now
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Remove a directory
         * @param options the options for the directory remove
         */
        async rmdir(options) {
          const { path, directory, recursive } = options;
          const fullPath = this.getPath(directory, path);
          const entry = await this.dbRequest("get", [fullPath]);
          if (entry === void 0)
            throw Error("Folder does not exist.");
          if (entry.type !== "directory")
            throw Error("Requested path is not a directory");
          const readDirResult = await this.readdir({ path, directory });
          if (readDirResult.files.length !== 0 && !recursive)
            throw Error("Folder is not empty");
          for (const entry2 of readDirResult.files) {
            const entryPath = `${path}/${entry2.name}`;
            const entryObj = await this.stat({ path: entryPath, directory });
            if (entryObj.type === "file") {
              await this.deleteFile({ path: entryPath, directory });
            } else {
              await this.rmdir({ path: entryPath, directory, recursive });
            }
          }
          await this.dbRequest("delete", [fullPath]);
        }
        /**
         * Return a list of files from the directory (not recursive)
         * @param options the options for the readdir operation
         * @return a promise that resolves with the readdir directory listing result
         */
        async readdir(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (options.path !== "" && entry === void 0)
            throw Error("Folder does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          const files = await Promise.all(entries.map(async (e) => {
            let subEntry = await this.dbRequest("get", [e]);
            if (subEntry === void 0) {
              subEntry = await this.dbRequest("get", [e + "/"]);
            }
            return {
              name: e.substring(path.length + 1),
              type: subEntry.type,
              size: subEntry.size,
              ctime: subEntry.ctime,
              mtime: subEntry.mtime,
              uri: subEntry.path
            };
          }));
          return { files };
        }
        /**
         * Return full File URI for a path and directory
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async getUri(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          return {
            uri: (entry === null || entry === void 0 ? void 0 : entry.path) || path
          };
        }
        /**
         * Return data about a file
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async stat(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          if (entry === void 0)
            throw Error("Entry does not exist.");
          return {
            name: entry.path.substring(path.length + 1),
            type: entry.type,
            size: entry.size,
            ctime: entry.ctime,
            mtime: entry.mtime,
            uri: entry.path
          };
        }
        /**
         * Rename a file or directory
         * @param options the options for the rename operation
         * @return a promise that resolves with the rename result
         */
        async rename(options) {
          await this._copy(options, true);
          return;
        }
        /**
         * Copy a file or directory
         * @param options the options for the copy operation
         * @return a promise that resolves with the copy result
         */
        async copy(options) {
          return this._copy(options, false);
        }
        async requestPermissions() {
          return { publicStorage: "granted" };
        }
        async checkPermissions() {
          return { publicStorage: "granted" };
        }
        /**
         * Function that can perform a copy or a rename
         * @param options the options for the rename operation
         * @param doRename whether to perform a rename or copy operation
         * @return a promise that resolves with the result
         */
        async _copy(options, doRename = false) {
          let { toDirectory } = options;
          const { to, from, directory: fromDirectory } = options;
          if (!to || !from) {
            throw Error("Both to and from must be provided");
          }
          if (!toDirectory) {
            toDirectory = fromDirectory;
          }
          const fromPath = this.getPath(fromDirectory, from);
          const toPath = this.getPath(toDirectory, to);
          if (fromPath === toPath) {
            return {
              uri: toPath
            };
          }
          if (isPathParent(fromPath, toPath)) {
            throw Error("To path cannot contain the from path");
          }
          let toObj;
          try {
            toObj = await this.stat({
              path: to,
              directory: toDirectory
            });
          } catch (_a) {
            const toPathComponents = to.split("/");
            toPathComponents.pop();
            const toPath2 = toPathComponents.join("/");
            if (toPathComponents.length > 0) {
              const toParentDirectory = await this.stat({
                path: toPath2,
                directory: toDirectory
              });
              if (toParentDirectory.type !== "directory") {
                throw new Error("Parent directory of the to path is a file");
              }
            }
          }
          if (toObj && toObj.type === "directory") {
            throw new Error("Cannot overwrite a directory with a file");
          }
          const fromObj = await this.stat({
            path: from,
            directory: fromDirectory
          });
          const updateTime = async (path, ctime2, mtime) => {
            const fullPath = this.getPath(toDirectory, path);
            const entry = await this.dbRequest("get", [fullPath]);
            entry.ctime = ctime2;
            entry.mtime = mtime;
            await this.dbRequest("put", [entry]);
          };
          const ctime = fromObj.ctime ? fromObj.ctime : Date.now();
          switch (fromObj.type) {
            // The "from" object is a file
            case "file": {
              const file = await this.readFile({
                path: from,
                directory: fromDirectory
              });
              if (doRename) {
                await this.deleteFile({
                  path: from,
                  directory: fromDirectory
                });
              }
              let encoding;
              if (!(file.data instanceof Blob) && !this.isBase64String(file.data)) {
                encoding = Encoding.UTF8;
              }
              const writeResult = await this.writeFile({
                path: to,
                directory: toDirectory,
                data: file.data,
                encoding
              });
              if (doRename) {
                await updateTime(to, ctime, fromObj.mtime);
              }
              return writeResult;
            }
            case "directory": {
              if (toObj) {
                throw Error("Cannot move a directory over an existing object");
              }
              try {
                await this.mkdir({
                  path: to,
                  directory: toDirectory,
                  recursive: false
                });
                if (doRename) {
                  await updateTime(to, ctime, fromObj.mtime);
                }
              } catch (_b) {
              }
              const contents = (await this.readdir({
                path: from,
                directory: fromDirectory
              })).files;
              for (const filename of contents) {
                await this._copy({
                  from: `${from}/${filename.name}`,
                  to: `${to}/${filename.name}`,
                  directory: fromDirectory,
                  toDirectory
                }, doRename);
              }
              if (doRename) {
                await this.rmdir({
                  path: from,
                  directory: fromDirectory
                });
              }
            }
          }
          return {
            uri: toPath
          };
        }
        isBase64String(str) {
          try {
            return btoa(atob(str)) == str;
          } catch (_a) {
            return false;
          }
        }
      };
      FilesystemWeb._debug = true;
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/index.js
  var Filesystem;
  var init_esm = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/index.js"() {
      init_dist();
      init_synapse();
      init_definitions();
      Filesystem = registerPlugin("Filesystem", {
        web: () => Promise.resolve().then(() => (init_web(), web_exports)).then((m) => new m.FilesystemWeb())
      });
      f();
    }
  });

  // node_modules/@capacitor/share/dist/esm/definitions.js
  var init_definitions2 = __esm({
    "node_modules/@capacitor/share/dist/esm/definitions.js"() {
    }
  });

  // node_modules/@capacitor/share/dist/esm/web.js
  var web_exports2 = {};
  __export(web_exports2, {
    ShareWeb: () => ShareWeb
  });
  var ShareWeb;
  var init_web2 = __esm({
    "node_modules/@capacitor/share/dist/esm/web.js"() {
      init_dist();
      ShareWeb = class extends WebPlugin {
        async canShare() {
          if (typeof navigator === "undefined" || !navigator.share) {
            return { value: false };
          } else {
            return { value: true };
          }
        }
        async share(options) {
          if (typeof navigator === "undefined" || !navigator.share) {
            throw this.unavailable("Share API not available in this browser");
          }
          await navigator.share({
            title: options.title,
            text: options.text,
            url: options.url
          });
          return {};
        }
      };
    }
  });

  // node_modules/@capacitor/share/dist/esm/index.js
  var Share;
  var init_esm2 = __esm({
    "node_modules/@capacitor/share/dist/esm/index.js"() {
      init_dist();
      init_definitions2();
      Share = registerPlugin("Share", {
        web: () => Promise.resolve().then(() => (init_web2(), web_exports2)).then((m) => new m.ShareWeb())
      });
    }
  });

  // js/app.js
  var require_app = __commonJS({
    "js/app.js"() {
      init_esm();
      init_esm2();
      var KEY = "bso_data_v2";
      var CONTENT_KEY = "bso_content_v1";
      var FEED_URL = "https://raw.githubusercontent.com/Doom6769/BANKING-STUDY-OS/main/content/daily.json";
      var LEVELS = ["Beginner", "Easy", "Moderate", "Exam", "Advanced"];
      var content = { daily: [], subjects: [], practice: [], pyq: [], lessons: [], currentAffairs: [] };
      var state = loadState();
      var currentQuestions = [];
      var currentIndex = 0;
      var score = 0;
      var answered = false;
      var selectedDailyDay = null;
      function loadState() {
        try {
          return JSON.parse(localStorage.getItem(KEY)) || {
            completed: [],
            answers: {},
            mastery: {},
            lastUpdate: null,
            startDate: localDate(),
            content: null
          };
        } catch {
          return { completed: [], answers: {}, mastery: {}, lastUpdate: null, startDate: localDate(), content: null };
        }
      }
      function saveState() {
        localStorage.setItem(KEY, JSON.stringify(state));
      }
      function saveContent() {
        localStorage.setItem(CONTENT_KEY, JSON.stringify(content));
      }
      function localDate(d = /* @__PURE__ */ new Date()) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      }
      function dayNumber() {
        const a = /* @__PURE__ */ new Date(state.startDate + "T00:00:00");
        const b = /* @__PURE__ */ new Date(localDate() + "T00:00:00");
        return Math.max(1, Math.floor((b - a) / 864e5) + 1);
      }
      function esc(s2 = "") {
        return String(s2).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
      }
      function toast(s2) {
        const el = document.querySelector("#toast");
        el.textContent = s2;
        el.classList.add("show");
        setTimeout(() => el.classList.remove("show"), 2500);
      }
      function mergeArray(a = [], b = []) {
        const m = new Map(a.map((x) => [x.id, x]));
        b.forEach((x) => {
          if (x && x.id) m.set(x.id, x);
        });
        return [...m.values()];
      }
      function mergeContent(a, b) {
        return {
          ...a,
          ...b,
          daily: mergeArray(a.daily, b.daily),
          practice: mergeArray(a.practice, b.practice),
          lessons: mergeArray(a.lessons, b.lessons),
          currentAffairs: mergeArray(a.currentAffairs, b.currentAffairs),
          subjects: b.subjects?.length ? b.subjects : a.subjects,
          pyq: mergeArray(a.pyq, b.pyq)
        };
      }
      function getTodayLesson() {
        const day = dayNumber();
        return content.daily.find((x) => Number(x.day) === day) || null;
      }
      function getSelectedDailyLesson() {
        const days = content.daily.map((x) => Number(x.day)).filter(Number.isFinite).sort((a, b) => a - b);
        if (!days.length) return null;
        if (!days.includes(Number(selectedDailyDay))) {
          selectedDailyDay = days.includes(dayNumber()) ? dayNumber() : days[0];
        }
        return content.daily.find((x) => Number(x.day) === Number(selectedDailyDay)) || null;
      }
      function masteryKey(q) {
        return q.topic || q.subject || "General";
      }
      function getMastery(key) {
        return state.mastery[key] || { correct: 0, attempts: 0, streak: 0, level: 0 };
      }
      function recordAnswer(q, correct) {
        const key = masteryKey(q), m = getMastery(key);
        m.attempts++;
        if (correct) {
          m.correct++;
          m.streak++;
        } else m.streak = 0;
        const rate = m.correct / m.attempts;
        if (m.attempts >= 5 && rate >= 0.8 && m.streak >= 3 && m.level < 4) {
          m.level++;
          m.streak = 0;
          toast("Great progress! " + key + " moved to " + LEVELS[m.level] + ".");
        } else if (m.attempts >= 5 && rate < 0.45 && m.level > 0) {
          m.level--;
          m.streak = 0;
          toast("Revision recommended for " + key + ".");
        }
        state.mastery[key] = m;
        state.answers[q.id] = { correct, at: Date.now() };
        saveState();
      }
      function currentLevel(subject) {
        const related = Object.entries(state.mastery).filter(([k]) => k === subject);
        if (!related.length) return "Beginner";
        const avg = related.reduce((n, [, m]) => n + m.level, 0) / related.length;
        return LEVELS[Math.max(0, Math.min(4, Math.floor(avg)))];
      }
      async function init() {
        document.querySelector("#today").textContent = (/* @__PURE__ */ new Date()).toLocaleDateString(void 0, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        try {
          const r = await fetch("content/daily.json");
          if (r.ok) content = await r.json();
        } catch {
        }
        try {
          const cached = localStorage.getItem(CONTENT_KEY);
          if (cached) content = mergeContent(content, JSON.parse(cached));
        } catch {
        }
        if (state.content) {
          content = mergeContent(content, state.content);
          saveContent();
          delete state.content;
          saveState();
        }
        if (!state.startDate) {
          state.startDate = localDate();
          saveState();
        }
        render();
        checkNetwork();
        window.addEventListener("online", () => {
          checkNetwork();
          refreshContent();
        });
        window.addEventListener("offline", checkNetwork);
      }
      async function checkNetwork() {
        const el = document.querySelector("#network");
        el.textContent = "CHECKING";
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5e3);
        try {
          const r = await fetch(FEED_URL + "?status=" + Date.now(), { cache: "no-store", signal: controller.signal });
          el.textContent = r.ok ? "ONLINE" : "OFFLINE READY";
        } catch {
          el.textContent = "OFFLINE READY";
        } finally {
          clearTimeout(timer);
        }
      }
      function render() {
        renderSubjects();
        renderStudy();
        renderDaily();
        renderPyq();
        renderCurrentAffairs();
        const lesson = getTodayLesson();
        document.querySelector("#dailyTitle").textContent = lesson?.title || "Offline content pack needed";
        document.querySelector("#dailyText").textContent = lesson?.lesson || `Day ${dayNumber()} is not downloaded yet. Connect to the internet and check for a new content pack.`;
        document.querySelector("#dailyStatus").textContent = state.completed.includes(localDate()) ? "COMPLETED" : "DAY " + dayNumber();
        document.querySelector("#lastUpdate").textContent = state.lastUpdate ? "UPDATED" : "SAVED LOCALLY";
        document.querySelector("#storageInfo").textContent = `Completed days: ${state.completed.length}. Learning progress and downloaded content are stored on this device.`;
        document.querySelector("#practiceSubject").innerHTML = ["All subjects", ...content.subjects.map((s2) => s2.name)].map((s2, i) => `<option value="${i === 0 ? "All" : esc(s2)}">${esc(s2)}</option>`).join("");
      }
      function renderSubjects() {
        document.querySelector("#subjectGrid").innerHTML = content.subjects.map((s2) => `
    <button class="subject" data-subject="${esc(s2.id)}">
      <span class="symbol">${esc(s2.icon || "\u2022")}</span>
      <strong>${esc(s2.name)}</strong><small>${s2.topics.length} topics</small>
    </button>`).join("");
      }
      function renderStudy() {
        document.querySelector("#studyList").innerHTML = content.subjects.map((s2) => `
    <div class="item"><span class="tag">${esc(s2.id.toUpperCase())}</span>
    <h3>${esc(s2.name)}</h3><p>${s2.topics.length} learning topics \xB7 ${currentLevel(s2.name)}</p>
    <button class="secondary" data-subject="${esc(s2.id)}">Explore topics</button></div>`).join("");
      }
      function openSubject(id) {
        const s2 = content.subjects.find((x) => x.id === id);
        if (!s2) return;
        const box = document.querySelector("#lesson");
        box.classList.remove("hidden");
        box.innerHTML = `<span class="tag">SUBJECT \xB7 ${esc(currentLevel(s2.name))}</span>
    <h2>${esc(s2.name)}</h2>
    ${s2.topics.map((t, i) => `<div class="item"><h3>${i + 1}. ${esc(t)}</h3>
    <p>Mastery: ${getMastery(t).attempts ? Math.round(getMastery(t).correct / getMastery(t).attempts * 100) + "%" : "Not tested yet"}</p>
    <button class="secondary" data-topic="${esc(t)}" data-subject-name="${esc(s2.name)}">Open topic</button></div>`).join("")}`;
        box.scrollIntoView({ behavior: "smooth" });
      }
      function openTopic(topic, subject) {
        const box = document.querySelector("#lesson");
        const m = getMastery(topic);
        const lesson = content.lessons.find(
          (x) => String(x.topic || "").toLowerCase() === topic.toLowerCase() && (!x.subject || x.subject === subject)
        );
        const related = content.practice.filter(
          (q) => q.topic === topic && q.subject === subject
        );
        const list = (title, items) => items?.length ? `<div class="item"><h3>${esc(title)}</h3>${items.map((x) => `<p>\u2022 ${esc(x)}</p>`).join("")}</div>` : "";
        box.innerHTML = `<button class="secondary" id="backTopics">\u2190 Back to topics</button>
    <span class="tag">${esc(subject)} \xB7 ${esc(lesson?.level || "BEGINNER")}</span>
    <h2>${esc(topic)}</h2>
    <div class="item"><h3>Your progress</h3>
    <p>Level: ${LEVELS[m.level]}</p>
    <p>Questions attempted: ${m.attempts} \xB7 Accuracy: ${m.attempts ? Math.round(m.correct / m.attempts * 100) + "%" : "Not tested"}</p></div>
    ${lesson ? `
      <div class="item"><h3>Concept</h3><p>${esc(lesson.explanation || "")}</p></div>
      ${list("Prerequisites", lesson.prerequisites)}
      ${list("Important formulas", lesson.formulas)}
      ${list("Key points", lesson.keyPoints)}
      ${list("Solved examples", lesson.examples)}
      ${list("Shortcuts and tips", lesson.shortcuts)}
      ${list("Common mistakes", lesson.commonMistakes)}
      ${lesson.source ? `<p class="muted">Reference: ${esc(lesson.source)} ${esc(lesson.sourceDate || "")}</p>` : ""}
    ` : '<p class="muted">This topic lesson is not in the downloaded pack yet. Existing study material remains available.</p>'}
    ${related.length ? `<div class="item"><h3>Topic practice</h3><p>${related.length} questions available. Open Practice and select ${esc(subject)}.</p></div>` : ""}`;
        box.scrollIntoView({ behavior: "smooth" });
        document.querySelector("#backTopics").onclick = () => openSubject(content.subjects.find((s2) => s2.name === subject)?.id);
      }
      function questionHTML(q) {
        return `<div class="item" data-qid="${esc(q.id)}">
    <span class="tag">${esc(q.subject || "Practice")} \xB7 ${esc(q.level || "Beginner")}</span>
    <div class="question">${esc(q.question)}</div>
    ${(q.options || []).map((o, i) => `<button class="option" data-answer="${i}">${String.fromCharCode(65 + i)}. ${esc(o)}</button>`).join("")}
    <div class="feedback hidden"></div></div>`;
      }
      function renderDaily() {
        const lesson = getSelectedDailyLesson(), area = document.querySelector("#dailyQuestions");
        const picker = document.querySelector("#dayPicker");
        const days = content.daily.map((x) => Number(x.day)).filter(Number.isFinite).sort((a, b) => a - b);
        if (picker) {
          picker.innerHTML = days.map((d) => `<option value="${d}">Day ${d}${d === dayNumber() ? " \xB7 Today" : ""}</option>`).join("");
          if (selectedDailyDay !== null) picker.value = String(selectedDailyDay);
        }
        if (!lesson) {
          area.innerHTML = `<div class="panel"><h3>No daily content downloaded</h3>
    <p>Your existing lessons and practice remain available. Connect to the internet to download content.</p>
    <button class="secondary" id="refreshDaily">Check for content</button></div>`;
          return;
        }
        const day = Number(lesson.day), questions = lesson.questions?.length ? lesson.questions : [lesson];
        area.innerHTML = `<div class="panel"><span class="tag">DAY ${day}${day === dayNumber() ? " \xB7 TODAY" : " \xB7 SELECTED"} \xB7 ${esc(lesson.level || "Beginner")}</span>
    <h2>${esc(lesson.title)}</h2><p>${esc(lesson.lesson || "")}</p>
    ${(lesson.examples || []).map((x) => `<div class="item"><b>Example</b><p>${esc(x)}</p></div>`).join("")}
    ${(lesson.formulas || []).length ? `<div class="item"><h3>Formulas</h3>${lesson.formulas.map((x) => `<p>${esc(x)}</p>`).join("")}</div>` : ""}
    ${(lesson.keyPoints || []).length ? `<div class="item"><h3>Remember</h3>${lesson.keyPoints.map((x) => `<p>\u2022 ${esc(x)}</p>`).join("")}</div>` : ""}
    ${(lesson.vocabulary || []).length ? `<h3>Vocabulary</h3>${lesson.vocabulary.map((v) => `<div class="item"><b>${esc(v.word)}</b><p>${esc(v.meaning)}</p><p>${esc(v.example || "")}</p></div>`).join("")}` : ""}
    ${lesson.source ? `<p class="muted">Source: ${esc(lesson.source)} \xB7 ${esc(lesson.sourceDate || "")}</p>` : ""}
    </div>${questions.map((q) => questionHTML(q)).join("")}`;
      }
      var pyqPage = 0;
      var pyqAnswered = /* @__PURE__ */ new Set();
      function getFilteredPyq() {
        const search = (document.querySelector("#pyqSearch")?.value || "").trim().toLowerCase();
        const exam = document.querySelector("#pyqExam")?.value || "All";
        const subject = document.querySelector("#pyqSubject")?.value || "All";
        const year = document.querySelector("#pyqYear")?.value || "All";
        return (content.pyq || []).filter(
          (q) => (exam === "All" || q.exam === exam) && (subject === "All" || q.subject === subject) && (year === "All" || String(q.year) === year) && (!search || String(q.question || "").toLowerCase().includes(search) || (q.options || []).some((o) => String(o).toLowerCase().includes(search)))
        );
      }
      function renderPyq() {
        const list = document.querySelector("#pyqList");
        if (!list) return;
        const items = content.pyq || [];
        const fill = (id, values, label) => {
          const el = document.querySelector("#" + id);
          if (!el) return;
          const previous = el.value || "All";
          el.innerHTML = `<option value="All">All ${label}</option>` + values.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join("");
          el.value = values.includes(previous) ? previous : "All";
        };
        fill("pyqExam", [...new Set(items.map((q) => q.exam).filter(Boolean))].sort(), "exams");
        fill("pyqSubject", [...new Set(items.map((q) => q.subject).filter(Boolean))].sort(), "subjects");
        fill("pyqYear", [...new Set(items.map((q) => String(q.year)).filter(Boolean))].sort().reverse(), "years");
        const filtered = getFilteredPyq();
        const pageSize = 10;
        const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
        pyqPage = Math.min(pyqPage, totalPages - 1);
        const shown = filtered.slice(pyqPage * pageSize, (pyqPage + 1) * pageSize);
        const info = document.querySelector("#pyqInfo");
        if (info) info.textContent = `${filtered.length} questions found \xB7 ${items.length} total memory-based PYQs`;
        list.innerHTML = shown.length ? shown.map((q) => {
          const done = pyqAnswered.has(String(q.id));
          return `<div class="item pyq-item" data-pyq-id="${esc(q.id)}">
      <span class="tag">${esc(q.exam || "Exam")} \xB7 ${esc(q.year || "")} \xB7 ${esc(q.type || "Memory-based")}</span>
      <h3>${esc(q.subject || "General")}</h3>
      <div class="question">${esc(q.question)}</div>
      ${(q.options || []).map((o, i) => `<button class="option ${done && i === Number(q.answer) ? "selected" : ""}" data-pyq-answer="${i}" ${done ? "disabled" : ""}>${String.fromCharCode(65 + i)}. ${esc(o)}</button>`).join("")}
      <div class="feedback ${done ? "" : "hidden"}">${done ? "Answer: " + String.fromCharCode(65 + Number(q.answer)) + " \xB7 " + esc(q.explanation || "Review the correct answer.") : ""}</div>
    </div>`;
        }).join("") : '<p class="muted">No questions match these filters. Try changing your search or filters.</p>';
        const pageInfo = document.querySelector("#pyqPageInfo");
        if (pageInfo) pageInfo.textContent = `Page ${pyqPage + 1} of ${totalPages}`;
        const prev = document.querySelector("#pyqPrev"), next = document.querySelector("#pyqNext");
        if (prev) prev.disabled = pyqPage === 0;
        if (next) next.disabled = pyqPage >= totalPages - 1;
      }
      var currentAffairsFilter = "All";
      function renderCurrentAffairs() {
        const area = document.querySelector("#currentAffairsArea");
        if (!area) return;
        const items = content.currentAffairs || [];
        const categories = ["All", ...new Set(items.map((x) => x.category).filter(Boolean))];
        const filtered = items.filter((x) => currentAffairsFilter === "All" || x.category === currentAffairsFilter);
        area.innerHTML = `
    <div class="panel">
      <div class="panel-head"><strong>${items.length} SAVED UPDATES</strong><span>Offline ready</span></div>
      <div class="filter-row">${categories.map((c) => `<button class="secondary" data-ca-filter="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    </div>
    ${filtered.length ? filtered.map((x) => `
      <article class="panel ca-card">
        <span class="tag">${esc(x.category || "General")} \xB7 ${esc(x.date || "")}</span>
        <h2>${esc(x.title || "Current Affairs update")}</h2>
        <p>${esc(x.summary || "")}</p>
        ${x.examNote ? `<p><strong>Exam note:</strong> ${esc(x.examNote)}</p>` : ""}
        ${x.sourceUrl ? `<p class="muted">Source: <a href="${esc(x.sourceUrl)}" target="_blank" rel="noopener">${esc(x.source || "Official source")}</a> \xB7 ${esc(x.sourceDate || "")}</p>` : ""}
        ${x.quizQuestion ? `
          <div class="item">
            <h3>Quick MCQ</h3><p>${esc(x.quizQuestion)}</p>
            ${(x.options || []).map((o, i) => `<button class="secondary ca-option" data-ca-answer="${i}" data-ca-id="${esc(x.id)}">${String.fromCharCode(65 + i)}. ${esc(o)}</button>`).join("")}
            <p id="ca-feedback-${esc(x.id)}" class="muted"></p>
          </div>` : ""}
      </article>`).join("") : '<div class="panel"><p>No updates in this category.</p></div>'}
  `;
      }
      function startPractice() {
        const sub = document.querySelector("#practiceSubject").value;
        const level = document.querySelector("#practiceLevel").value;
        let qs = content.practice.filter((q) => (sub === "All" || q.subject === sub) && q.level === level);
        if (!qs.length) {
          toast("No questions at this level in the downloaded pack.");
          return;
        }
        currentQuestions = qs.slice().sort(() => Math.random() - 0.5).slice(0, 10);
        currentIndex = 0;
        score = 0;
        showPracticeQuestion();
      }
      function showPracticeQuestion() {
        const q = currentQuestions[currentIndex], area = document.querySelector("#practiceArea");
        if (!q) {
          area.innerHTML = `<div class="panel"><h2>Practice complete</h2><h3>Score: ${score}/${currentQuestions.length}</h3>
    <p>Your results have been saved. Review weak topics and practise again.</p><button class="primary" id="again">Try again</button></div>`;
          render();
          return;
        }
        answered = false;
        area.innerHTML = `<div class="panel"><div class="panel-head"><span>QUESTION ${currentIndex + 1}/${currentQuestions.length}</span><span>SCORE ${score}</span></div>
  <div class="progress"><span style="width:${currentIndex / currentQuestions.length * 100}%"></span></div>
  ${questionHTML(q)}<button id="nextQuestion" class="primary hidden">Next question</button></div>`;
      }
      function answerQuestion(btn) {
        if (answered) return;
        const item = btn.closest("[data-qid]");
        if (!item) return;
        const q = [...content.daily.flatMap((x) => x.questions?.length ? x.questions : [x]), ...content.practice].find((x) => String(x.id) === String(item.dataset.qid));
        if (!q) {
          const f3 = item.querySelector(".feedback");
          if (f3) {
            f3.classList.remove("hidden");
            f3.textContent = "Question data not found. Please refresh content.";
          }
          return;
        }
        answered = true;
        const correct = Number(btn.dataset.answer) === Number(q.answer);
        if (correct && document.querySelector("#practiceArea [data-qid]")) score++;
        item.querySelectorAll(".option").forEach((b, i) => {
          b.disabled = true;
          if (i === Number(q.answer)) b.classList.add("selected");
        });
        const f2 = item.querySelector(".feedback");
        if (f2) {
          f2.classList.remove("hidden");
          f2.classList.toggle("wrong", !correct);
          f2.textContent = (correct ? "Correct! " : "Not quite. ") + (q.explanation || "Review the correct answer.");
        }
        recordAnswer(q, correct);
        if (item.closest("#dailyQuestions")) {
          if (!document.querySelector("#dailyQuestions .option:not(:disabled)")) {
            if (Number(selectedDailyDay) === dayNumber()) {
              if (!state.completed.includes(localDate())) state.completed.push(localDate());
              saveState();
              const status = document.querySelector("#dailyStatus");
              if (status) status.textContent = "COMPLETED";
              toast("Today\u2019s questions completed!");
            } else {
              toast("Revision completed. Today\u2019s progress is unchanged.");
            }
          }
        } else {
          const next = document.querySelector("#nextQuestion");
          if (next) next.classList.remove("hidden");
        }
      }
      function nextQuestion() {
        currentIndex++;
        showPracticeQuestion();
      }
      async function refreshContent() {
        if (!navigator.onLine) {
          toast("Offline. Saved content is available.");
          return;
        }
        if (!FEED_URL) {
          toast("Online feed will be connected when the content repository is published.");
          return;
        }
        try {
          const r = await fetch(FEED_URL + "?t=" + Date.now(), { cache: "no-store" });
          if (!r.ok) throw Error("Network response");
          const fresh = await r.json();
          if (fresh.schemaVersion !== 1) throw Error("Unsupported content version");
          content = mergeContent(content, fresh);
          saveContent();
          state.lastUpdate = (/* @__PURE__ */ new Date()).toISOString();
          saveState();
          render();
          toast("New content saved for offline study.");
        } catch (e) {
          toast("Update failed. Your saved content is safe.");
        }
      }
      async function exportBackup() {
        const data = { app: "BANKING STUDY OS", schemaVersion: 1, exportedAt: (/* @__PURE__ */ new Date()).toISOString(), progress: state, content };
        const json = JSON.stringify(data, null, 2), filename = `banking-study-os-backup-${localDate()}.json`;
        try {
          if (window.Capacitor?.isNativePlatform()) {
            const f2 = await Filesystem.writeFile({ path: filename, data: json, directory: Directory.Cache, encoding: Encoding.UTF8 });
            await Share.share({ title: "BANKING STUDY OS Backup", text: "Study data backup", url: f2.uri, dialogTitle: "Save backup" });
          } else {
            const a = document.createElement("a"), url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
            a.href = url;
            a.download = filename;
            a.click();
            URL.revokeObjectURL(url);
          }
          toast("Backup export started.");
        } catch (e) {
          toast("Export failed: " + e.message);
        }
      }
      async function importBackup() {
        const file = document.querySelector("#importFile").files[0];
        if (!file) {
          toast("Choose a JSON file first.");
          return;
        }
        try {
          const data = JSON.parse(await file.text());
          if (data.schemaVersion !== 1) throw Error("Unsupported JSON version");
          if (data.app === "BANKING STUDY OS" && data.progress) {
            if (!confirm("Restore this backup? Current progress will be replaced.")) return;
            state = data.progress;
            if (data.content) content = mergeContent(content, data.content);
            saveContent();
            saveState();
            render();
            toast("Backup restored.");
          } else if (data.type === "contentPack" || Array.isArray(data.daily) || Array.isArray(data.practice)) {
            const pack = data.content || data;
            if (!confirm("Import this content pack and keep your progress?")) return;
            content = mergeContent(content, pack);
            saveContent();
            saveState();
            render();
            toast("Content pack imported and saved offline.");
          } else throw Error("This is not a compatible backup or content pack.");
        } catch (e) {
          toast("Import failed: " + e.message);
        }
      }
      document.addEventListener("change", (e) => {
        if (["pyqExam", "pyqSubject", "pyqYear"].includes(e.target.id)) {
          pyqPage = 0;
          renderPyq();
          return;
        }
        if (e.target.id === "dayPicker") {
          selectedDailyDay = Number(e.target.value);
          answered = false;
          renderDaily();
        }
      });
      document.addEventListener("input", (e) => {
        if (e.target.id === "pyqSearch") {
          pyqPage = 0;
          renderPyq();
        }
      });
      document.addEventListener("click", (e) => {
        const page = e.target.closest("[data-page]");
        if (page) {
          showPage(page.dataset.page);
          return;
        }
        const go = e.target.closest("[data-go]");
        if (go) {
          showPage(go.dataset.go);
          return;
        }
        const sub = e.target.closest("[data-subject]");
        if (sub) {
          showPage("study");
          openSubject(sub.dataset.subject);
          return;
        }
        const topic = e.target.closest("[data-topic]");
        if (topic) {
          openTopic(topic.dataset.topic, topic.dataset.subjectName);
          return;
        }
        const caFilter = e.target.closest("[data-ca-filter]");
        if (caFilter) {
          currentAffairsFilter = caFilter.dataset.caFilter;
          renderCurrentAffairs();
          return;
        }
        const caAnswer = e.target.closest("[data-ca-answer]");
        if (caAnswer) {
          const item = (content.currentAffairs || []).find((x) => x.id === caAnswer.dataset.caId);
          if (!item) return;
          const feedback = document.querySelector("#ca-feedback-" + item.id);
          const correct = Number(caAnswer.dataset.caAnswer) === Number(item.answer);
          if (feedback) feedback.textContent = (correct ? "Correct! " : "Not quite. Correct answer: " + (item.options || [])[Number(item.answer)] + ". ") + (item.explanation || "");
          caAnswer.parentElement.querySelectorAll("[data-ca-answer]").forEach((b) => b.disabled = true);
          return;
        }
        const pyqAns = e.target.closest("[data-pyq-answer]");
        if (pyqAns) {
          const item = pyqAns.closest("[data-pyq-id]");
          const q = (content.pyq || []).find((x) => String(x.id) === String(item?.dataset.pyqId));
          if (!q || pyqAnswered.has(String(q.id))) return;
          pyqAnswered.add(String(q.id));
          const correct = Number(pyqAns.dataset.pyqAnswer) === Number(q.answer);
          item.querySelectorAll("[data-pyq-answer]").forEach((b, i) => {
            b.disabled = true;
            if (i === Number(q.answer)) b.classList.add("selected");
          });
          const feedback = item.querySelector(".feedback");
          if (feedback) {
            feedback.classList.remove("hidden");
            feedback.classList.toggle("wrong", !correct);
            feedback.textContent = (correct ? "Correct! " : "Not quite. Correct answer: ") + String.fromCharCode(65 + Number(q.answer)) + ". " + (q.options || [])[Number(q.answer)] + ". " + (q.explanation || "Review the correct answer.");
          }
          return;
        }
        if (e.target.id === "pyqPrev") {
          pyqPage = Math.max(0, pyqPage - 1);
          renderPyq();
          return;
        }
        if (e.target.id === "pyqNext") {
          pyqPage++;
          renderPyq();
          return;
        }
        const ans = e.target.closest("[data-answer]");
        if (ans) {
          answerQuestion(ans);
          return;
        }
        if (e.target.id === "startDaily") showPage("daily");
        if (e.target.id === "startPractice") startPractice();
        if (e.target.id === "nextQuestion") nextQuestion();
        if (e.target.id === "again") startPractice();
        if (e.target.id === "refresh" || e.target.id === "refreshDaily") refreshContent();
        if (e.target.id === "export") exportBackup();
        if (e.target.id === "import") importBackup();
      });
      function showPage(id) {
        document.querySelectorAll(".page").forEach((p) => p.classList.toggle("active", p.id === id));
        document.querySelectorAll(".nav").forEach((n) => n.classList.toggle("active", n.dataset.page === id));
        window.scrollTo(0, 0);
      }
      init();
    }
  });
  require_app();
})();
/*! Bundled license information:

@capacitor/core/dist/index.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)
*/
