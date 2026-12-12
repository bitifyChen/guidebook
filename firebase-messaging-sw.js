try{self["workbox:core:7.3.0"]&&_()}catch{}const Pt=(t,...e)=>{let n=t;return e.length>0&&(n+=` :: ${JSON.stringify(e)}`),n},Bt=Pt;class h extends Error{constructor(e,n){const s=Bt(e,n);super(s),this.name=e,this.details=n}}const m={googleAnalytics:"googleAnalytics",precache:"precache-v2",prefix:"workbox",runtime:"runtime",suffix:typeof registration<"u"?registration.scope:""},Q=t=>[m.prefix,t,m.suffix].filter(e=>e&&e.length>0).join("-"),Lt=t=>{for(const e of Object.keys(m))t(e)},z={updateDetails:t=>{Lt(e=>{typeof t[e]=="string"&&(m[e]=t[e])})},getGoogleAnalyticsName:t=>t||Q(m.googleAnalytics),getPrecacheName:t=>t||Q(m.precache),getPrefix:()=>m.prefix,getRuntimeName:t=>t||Q(m.runtime),getSuffix:()=>m.suffix};function ve(t,e){const n=e();return t.waitUntil(n),n}try{self["workbox:precaching:7.3.0"]&&_()}catch{}const Ut="__WB_REVISION__";function $t(t){if(!t)throw new h("add-to-cache-list-unexpected-type",{entry:t});if(typeof t=="string"){const a=new URL(t,location.href);return{cacheKey:a.href,url:a.href}}const{revision:e,url:n}=t;if(!n)throw new h("add-to-cache-list-unexpected-type",{entry:t});if(!e){const a=new URL(n,location.href);return{cacheKey:a.href,url:a.href}}const s=new URL(n,location.href),r=new URL(n,location.href);return s.searchParams.set(Ut,e),{cacheKey:s.href,url:r.href}}class Ft{constructor(){this.updatedURLs=[],this.notUpdatedURLs=[],this.handlerWillStart=async({request:e,state:n})=>{n&&(n.originalRequest=e)},this.cachedResponseWillBeUsed=async({event:e,state:n,cachedResponse:s})=>{if(e.type==="install"&&n&&n.originalRequest&&n.originalRequest instanceof Request){const r=n.originalRequest.url;s?this.notUpdatedURLs.push(r):this.updatedURLs.push(r)}return s}}}class Ht{constructor({precacheController:e}){this.cacheKeyWillBeUsed=async({request:n,params:s})=>{const r=(s==null?void 0:s.cacheKey)||this._precacheController.getCacheKeyForURL(n.url);return r?new Request(r,{headers:n.headers}):n},this._precacheController=e}}let M;function jt(){if(M===void 0){const t=new Response("");if("body"in t)try{new Response(t.body),M=!0}catch{M=!1}M=!1}return M}async function Kt(t,e){let n=null;if(t.url&&(n=new URL(t.url).origin),n!==self.location.origin)throw new h("cross-origin-copy-response",{origin:n});const s=t.clone(),a={headers:new Headers(s.headers),status:s.status,statusText:s.statusText},i=jt()?s.body:await s.blob();return new Response(i,a)}const Wt=t=>new URL(String(t),location.href).href.replace(new RegExp(`^${location.origin}`),"");function Ne(t,e){const n=new URL(t);for(const s of e)n.searchParams.delete(s);return n.href}async function Vt(t,e,n,s){const r=Ne(e.url,n);if(e.url===r)return t.match(e,s);const a=Object.assign(Object.assign({},s),{ignoreSearch:!0}),i=await t.keys(e,a);for(const o of i){const l=Ne(o.url,n);if(r===l)return t.match(o,s)}}let qt=class{constructor(){this.promise=new Promise((e,n)=>{this.resolve=e,this.reject=n})}};const Ge=new Set;async function zt(){for(const t of Ge)await t()}function Gt(t){return new Promise(e=>setTimeout(e,t))}try{self["workbox:strategies:7.3.0"]&&_()}catch{}function F(t){return typeof t=="string"?new Request(t):t}class Jt{constructor(e,n){this._cacheKeys={},Object.assign(this,n),this.event=n.event,this._strategy=e,this._handlerDeferred=new qt,this._extendLifetimePromises=[],this._plugins=[...e.plugins],this._pluginStateMap=new Map;for(const s of this._plugins)this._pluginStateMap.set(s,{});this.event.waitUntil(this._handlerDeferred.promise)}async fetch(e){const{event:n}=this;let s=F(e);if(s.mode==="navigate"&&n instanceof FetchEvent&&n.preloadResponse){const i=await n.preloadResponse;if(i)return i}const r=this.hasCallback("fetchDidFail")?s.clone():null;try{for(const i of this.iterateCallbacks("requestWillFetch"))s=await i({request:s.clone(),event:n})}catch(i){if(i instanceof Error)throw new h("plugin-error-request-will-fetch",{thrownErrorMessage:i.message})}const a=s.clone();try{let i;i=await fetch(s,s.mode==="navigate"?void 0:this._strategy.fetchOptions);for(const o of this.iterateCallbacks("fetchDidSucceed"))i=await o({event:n,request:a,response:i});return i}catch(i){throw r&&await this.runCallbacks("fetchDidFail",{error:i,event:n,originalRequest:r.clone(),request:a.clone()}),i}}async fetchAndCachePut(e){const n=await this.fetch(e),s=n.clone();return this.waitUntil(this.cachePut(e,s)),n}async cacheMatch(e){const n=F(e);let s;const{cacheName:r,matchOptions:a}=this._strategy,i=await this.getCacheKey(n,"read"),o=Object.assign(Object.assign({},a),{cacheName:r});s=await caches.match(i,o);for(const l of this.iterateCallbacks("cachedResponseWillBeUsed"))s=await l({cacheName:r,matchOptions:a,cachedResponse:s,request:i,event:this.event})||void 0;return s}async cachePut(e,n){const s=F(e);await Gt(0);const r=await this.getCacheKey(s,"write");if(!n)throw new h("cache-put-with-no-response",{url:Wt(r.url)});const a=await this._ensureResponseSafeToCache(n);if(!a)return!1;const{cacheName:i,matchOptions:o}=this._strategy,l=await self.caches.open(i),c=this.hasCallback("cacheDidUpdate"),p=c?await Vt(l,r.clone(),["__WB_REVISION__"],o):null;try{await l.put(r,c?a.clone():a)}catch(d){if(d instanceof Error)throw d.name==="QuotaExceededError"&&await zt(),d}for(const d of this.iterateCallbacks("cacheDidUpdate"))await d({cacheName:i,oldResponse:p,newResponse:a.clone(),request:r,event:this.event});return!0}async getCacheKey(e,n){const s=`${e.url} | ${n}`;if(!this._cacheKeys[s]){let r=e;for(const a of this.iterateCallbacks("cacheKeyWillBeUsed"))r=F(await a({mode:n,request:r,event:this.event,params:this.params}));this._cacheKeys[s]=r}return this._cacheKeys[s]}hasCallback(e){for(const n of this._strategy.plugins)if(e in n)return!0;return!1}async runCallbacks(e,n){for(const s of this.iterateCallbacks(e))await s(n)}*iterateCallbacks(e){for(const n of this._strategy.plugins)if(typeof n[e]=="function"){const s=this._pluginStateMap.get(n);yield a=>{const i=Object.assign(Object.assign({},a),{state:s});return n[e](i)}}}waitUntil(e){return this._extendLifetimePromises.push(e),e}async doneWaiting(){for(;this._extendLifetimePromises.length;){const e=this._extendLifetimePromises.splice(0),s=(await Promise.allSettled(e)).find(r=>r.status==="rejected");if(s)throw s.reason}}destroy(){this._handlerDeferred.resolve(null)}async _ensureResponseSafeToCache(e){let n=e,s=!1;for(const r of this.iterateCallbacks("cacheWillUpdate"))if(n=await r({request:this.request,response:n,event:this.event})||void 0,s=!0,!n)break;return s||n&&n.status!==200&&(n=void 0),n}}class ge{constructor(e={}){this.cacheName=z.getRuntimeName(e.cacheName),this.plugins=e.plugins||[],this.fetchOptions=e.fetchOptions,this.matchOptions=e.matchOptions}handle(e){const[n]=this.handleAll(e);return n}handleAll(e){e instanceof FetchEvent&&(e={event:e,request:e.request});const n=e.event,s=typeof e.request=="string"?new Request(e.request):e.request,r="params"in e?e.params:void 0,a=new Jt(this,{event:n,request:s,params:r}),i=this._getResponse(a,s,n),o=this._awaitComplete(i,a,s,n);return[i,o]}async _getResponse(e,n,s){await e.runCallbacks("handlerWillStart",{event:s,request:n});let r;try{if(r=await this._handle(n,e),!r||r.type==="error")throw new h("no-response",{url:n.url})}catch(a){if(a instanceof Error){for(const i of e.iterateCallbacks("handlerDidError"))if(r=await i({error:a,event:s,request:n}),r)break}if(!r)throw a}for(const a of e.iterateCallbacks("handlerWillRespond"))r=await a({event:s,request:n,response:r});return r}async _awaitComplete(e,n,s,r){let a,i;try{a=await e}catch{}try{await n.runCallbacks("handlerDidRespond",{event:r,request:s,response:a}),await n.doneWaiting()}catch(o){o instanceof Error&&(i=o)}if(await n.runCallbacks("handlerDidComplete",{event:r,request:s,response:a,error:i}),n.destroy(),i)throw i}}class y extends ge{constructor(e={}){e.cacheName=z.getPrecacheName(e.cacheName),super(e),this._fallbackToNetwork=e.fallbackToNetwork!==!1,this.plugins.push(y.copyRedirectedCacheableResponsesPlugin)}async _handle(e,n){const s=await n.cacheMatch(e);return s||(n.event&&n.event.type==="install"?await this._handleInstall(e,n):await this._handleFetch(e,n))}async _handleFetch(e,n){let s;const r=n.params||{};if(this._fallbackToNetwork){const a=r.integrity,i=e.integrity,o=!i||i===a;s=await n.fetch(new Request(e,{integrity:e.mode!=="no-cors"?i||a:void 0})),a&&o&&e.mode!=="no-cors"&&(this._useDefaultCacheabilityPluginIfNeeded(),await n.cachePut(e,s.clone()))}else throw new h("missing-precache-entry",{cacheName:this.cacheName,url:e.url});return s}async _handleInstall(e,n){this._useDefaultCacheabilityPluginIfNeeded();const s=await n.fetch(e);if(!await n.cachePut(e,s.clone()))throw new h("bad-precaching-response",{url:e.url,status:s.status});return s}_useDefaultCacheabilityPluginIfNeeded(){let e=null,n=0;for(const[s,r]of this.plugins.entries())r!==y.copyRedirectedCacheableResponsesPlugin&&(r===y.defaultPrecacheCacheabilityPlugin&&(e=s),r.cacheWillUpdate&&n++);n===0?this.plugins.push(y.defaultPrecacheCacheabilityPlugin):n>1&&e!==null&&this.plugins.splice(e,1)}}y.defaultPrecacheCacheabilityPlugin={async cacheWillUpdate({response:t}){return!t||t.status>=400?null:t}};y.copyRedirectedCacheableResponsesPlugin={async cacheWillUpdate({response:t}){return t.redirected?await Kt(t):t}};class Yt{constructor({cacheName:e,plugins:n=[],fallbackToNetwork:s=!0}={}){this._urlsToCacheKeys=new Map,this._urlsToCacheModes=new Map,this._cacheKeysToIntegrities=new Map,this._strategy=new y({cacheName:z.getPrecacheName(e),plugins:[...n,new Ht({precacheController:this})],fallbackToNetwork:s}),this.install=this.install.bind(this),this.activate=this.activate.bind(this)}get strategy(){return this._strategy}precache(e){this.addToCacheList(e),this._installAndActiveListenersAdded||(self.addEventListener("install",this.install),self.addEventListener("activate",this.activate),this._installAndActiveListenersAdded=!0)}addToCacheList(e){const n=[];for(const s of e){typeof s=="string"?n.push(s):s&&s.revision===void 0&&n.push(s.url);const{cacheKey:r,url:a}=$t(s),i=typeof s!="string"&&s.revision?"reload":"default";if(this._urlsToCacheKeys.has(a)&&this._urlsToCacheKeys.get(a)!==r)throw new h("add-to-cache-list-conflicting-entries",{firstEntry:this._urlsToCacheKeys.get(a),secondEntry:r});if(typeof s!="string"&&s.integrity){if(this._cacheKeysToIntegrities.has(r)&&this._cacheKeysToIntegrities.get(r)!==s.integrity)throw new h("add-to-cache-list-conflicting-integrities",{url:a});this._cacheKeysToIntegrities.set(r,s.integrity)}if(this._urlsToCacheKeys.set(a,r),this._urlsToCacheModes.set(a,i),n.length>0){const o=`Workbox is precaching URLs without revision info: ${n.join(", ")}
This is generally NOT safe. Learn more at https://bit.ly/wb-precache`;console.warn(o)}}}install(e){return ve(e,async()=>{const n=new Ft;this.strategy.plugins.push(n);for(const[a,i]of this._urlsToCacheKeys){const o=this._cacheKeysToIntegrities.get(i),l=this._urlsToCacheModes.get(a),c=new Request(a,{integrity:o,cache:l,credentials:"same-origin"});await Promise.all(this.strategy.handleAll({params:{cacheKey:i},request:c,event:e}))}const{updatedURLs:s,notUpdatedURLs:r}=n;return{updatedURLs:s,notUpdatedURLs:r}})}activate(e){return ve(e,async()=>{const n=await self.caches.open(this.strategy.cacheName),s=await n.keys(),r=new Set(this._urlsToCacheKeys.values()),a=[];for(const i of s)r.has(i.url)||(await n.delete(i),a.push(i.url));return{deletedURLs:a}})}getURLsToCacheKeys(){return this._urlsToCacheKeys}getCachedURLs(){return[...this._urlsToCacheKeys.keys()]}getCacheKeyForURL(e){const n=new URL(e,location.href);return this._urlsToCacheKeys.get(n.href)}getIntegrityForCacheKey(e){return this._cacheKeysToIntegrities.get(e)}async matchPrecache(e){const n=e instanceof Request?e.url:e,s=this.getCacheKeyForURL(n);if(s)return(await self.caches.open(this.strategy.cacheName)).match(s)}createHandlerBoundToURL(e){const n=this.getCacheKeyForURL(e);if(!n)throw new h("non-precached-url",{url:e});return s=>(s.request=new Request(e),s.params=Object.assign({cacheKey:n},s.params),this.strategy.handle(s))}}let X;const me=()=>(X||(X=new Yt),X);try{self["workbox:routing:7.3.0"]&&_()}catch{}const Je="GET",j=t=>t&&typeof t=="object"?t:{handle:t};class k{constructor(e,n,s=Je){this.handler=j(n),this.match=e,this.method=s}setCatchHandler(e){this.catchHandler=j(e)}}class Qt extends k{constructor(e,n,s){const r=({url:a})=>{const i=e.exec(a.href);if(i&&!(a.origin!==location.origin&&i.index!==0))return i.slice(1)};super(r,n,s)}}class Xt{constructor(){this._routes=new Map,this._defaultHandlerMap=new Map}get routes(){return this._routes}addFetchListener(){self.addEventListener("fetch",e=>{const{request:n}=e,s=this.handleRequest({request:n,event:e});s&&e.respondWith(s)})}addCacheListener(){self.addEventListener("message",e=>{if(e.data&&e.data.type==="CACHE_URLS"){const{payload:n}=e.data,s=Promise.all(n.urlsToCache.map(r=>{typeof r=="string"&&(r=[r]);const a=new Request(...r);return this.handleRequest({request:a,event:e})}));e.waitUntil(s),e.ports&&e.ports[0]&&s.then(()=>e.ports[0].postMessage(!0))}})}handleRequest({request:e,event:n}){const s=new URL(e.url,location.href);if(!s.protocol.startsWith("http"))return;const r=s.origin===location.origin,{params:a,route:i}=this.findMatchingRoute({event:n,request:e,sameOrigin:r,url:s});let o=i&&i.handler;const l=e.method;if(!o&&this._defaultHandlerMap.has(l)&&(o=this._defaultHandlerMap.get(l)),!o)return;let c;try{c=o.handle({url:s,request:e,event:n,params:a})}catch(d){c=Promise.reject(d)}const p=i&&i.catchHandler;return c instanceof Promise&&(this._catchHandler||p)&&(c=c.catch(async d=>{if(p)try{return await p.handle({url:s,request:e,event:n,params:a})}catch(I){I instanceof Error&&(d=I)}if(this._catchHandler)return this._catchHandler.handle({url:s,request:e,event:n});throw d})),c}findMatchingRoute({url:e,sameOrigin:n,request:s,event:r}){const a=this._routes.get(s.method)||[];for(const i of a){let o;const l=i.match({url:e,sameOrigin:n,request:s,event:r});if(l)return o=l,(Array.isArray(o)&&o.length===0||l.constructor===Object&&Object.keys(l).length===0||typeof l=="boolean")&&(o=void 0),{route:i,params:o}}return{}}setDefaultHandler(e,n=Je){this._defaultHandlerMap.set(n,j(e))}setCatchHandler(e){this._catchHandler=j(e)}registerRoute(e){this._routes.has(e.method)||this._routes.set(e.method,[]),this._routes.get(e.method).push(e)}unregisterRoute(e){if(!this._routes.has(e.method))throw new h("unregister-route-but-not-found-with-method",{method:e.method});const n=this._routes.get(e.method).indexOf(e);if(n>-1)this._routes.get(e.method).splice(n,1);else throw new h("unregister-route-route-not-registered")}}let x;const Zt=()=>(x||(x=new Xt,x.addFetchListener(),x.addCacheListener()),x);function L(t,e,n){let s;if(typeof t=="string"){const a=new URL(t,location.href),i=({url:o})=>o.href===a.href;s=new k(i,e,n)}else if(t instanceof RegExp)s=new Qt(t,e,n);else if(typeof t=="function")s=new k(t,e,n);else if(t instanceof k)s=t;else throw new h("unsupported-route-type",{moduleName:"workbox-routing",funcName:"registerRoute",paramName:"capture"});return Zt().registerRoute(s),s}function en(t,e=[]){for(const n of[...t.searchParams.keys()])e.some(s=>s.test(n))&&t.searchParams.delete(n);return t}function*tn(t,{ignoreURLParametersMatching:e=[/^utm_/,/^fbclid$/],directoryIndex:n="index.html",cleanURLs:s=!0,urlManipulation:r}={}){const a=new URL(t,location.href);a.hash="",yield a.href;const i=en(a,e);if(yield i.href,n&&i.pathname.endsWith("/")){const o=new URL(i.href);o.pathname+=n,yield o.href}if(s){const o=new URL(i.href);o.pathname+=".html",yield o.href}if(r){const o=r({url:a});for(const l of o)yield l.href}}class nn extends k{constructor(e,n){const s=({request:r})=>{const a=e.getURLsToCacheKeys();for(const i of tn(r.url,n)){const o=a.get(i);if(o){const l=e.getIntegrityForCacheKey(o);return{cacheKey:o,integrity:l}}}};super(s,e.strategy)}}function sn(t){const e=me(),n=new nn(e,t);L(n)}function rn(t){return me().createHandlerBoundToURL(t)}function an(t){me().precache(t)}function on(t,e){an(t),sn(e)}class cn extends k{constructor(e,{allowlist:n=[/./],denylist:s=[]}={}){super(r=>this._match(r),e),this._allowlist=n,this._denylist=s}_match({url:e,request:n}){if(n&&n.mode!=="navigate")return!1;const s=e.pathname+e.search;for(const r of this._denylist)if(r.test(s))return!1;return!!this._allowlist.some(r=>r.test(s))}}class Ye extends ge{async _handle(e,n){let s=await n.cacheMatch(e),r;if(!s)try{s=await n.fetchAndCachePut(e)}catch(a){a instanceof Error&&(r=a)}if(!s)throw new h("no-response",{url:e.url,error:r});return s}}const ln={cacheWillUpdate:async({response:t})=>t.status===200||t.status===0?t:null};class un extends ge{constructor(e={}){super(e),this.plugins.some(n=>"cacheWillUpdate"in n)||this.plugins.unshift(ln)}async _handle(e,n){const s=n.fetchAndCachePut(e).catch(()=>{});n.waitUntil(s);let r=await n.cacheMatch(e),a;if(!r)try{r=await s}catch(i){i instanceof Error&&(a=i)}if(!r)throw new h("no-response",{url:e.url,error:a});return r}}function Qe(t){t.then(()=>{})}const hn=(t,e)=>e.some(n=>t instanceof n);let Oe,Me;function dn(){return Oe||(Oe=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function fn(){return Me||(Me=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const Xe=new WeakMap,ce=new WeakMap,Ze=new WeakMap,Z=new WeakMap,be=new WeakMap;function pn(t){const e=new Promise((n,s)=>{const r=()=>{t.removeEventListener("success",a),t.removeEventListener("error",i)},a=()=>{n(b(t.result)),r()},i=()=>{s(t.error),r()};t.addEventListener("success",a),t.addEventListener("error",i)});return e.then(n=>{n instanceof IDBCursor&&Xe.set(n,t)}).catch(()=>{}),be.set(e,t),e}function gn(t){if(ce.has(t))return;const e=new Promise((n,s)=>{const r=()=>{t.removeEventListener("complete",a),t.removeEventListener("error",i),t.removeEventListener("abort",i)},a=()=>{n(),r()},i=()=>{s(t.error||new DOMException("AbortError","AbortError")),r()};t.addEventListener("complete",a),t.addEventListener("error",i),t.addEventListener("abort",i)});ce.set(t,e)}let le={get(t,e,n){if(t instanceof IDBTransaction){if(e==="done")return ce.get(t);if(e==="objectStoreNames")return t.objectStoreNames||Ze.get(t);if(e==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return b(t[e])},set(t,e,n){return t[e]=n,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function mn(t){le=t(le)}function bn(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...n){const s=t.call(ee(this),e,...n);return Ze.set(s,e.sort?e.sort():[e]),b(s)}:fn().includes(t)?function(...e){return t.apply(ee(this),e),b(Xe.get(this))}:function(...e){return b(t.apply(ee(this),e))}}function wn(t){return typeof t=="function"?bn(t):(t instanceof IDBTransaction&&gn(t),hn(t,dn())?new Proxy(t,le):t)}function b(t){if(t instanceof IDBRequest)return pn(t);if(Z.has(t))return Z.get(t);const e=wn(t);return e!==t&&(Z.set(t,e),be.set(e,t)),e}const ee=t=>be.get(t);function U(t,e,{blocked:n,upgrade:s,blocking:r,terminated:a}={}){const i=indexedDB.open(t,e),o=b(i);return s&&i.addEventListener("upgradeneeded",l=>{s(b(i.result),l.oldVersion,l.newVersion,b(i.transaction),l)}),n&&i.addEventListener("blocked",l=>n(l.oldVersion,l.newVersion,l)),o.then(l=>{a&&l.addEventListener("close",()=>a()),r&&l.addEventListener("versionchange",c=>r(c.oldVersion,c.newVersion,c))}).catch(()=>{}),o}function H(t,{blocked:e}={}){const n=indexedDB.deleteDatabase(t);return e&&n.addEventListener("blocked",s=>e(s.oldVersion,s)),b(n).then(()=>{})}const yn=["get","getKey","getAll","getAllKeys","count"],_n=["put","add","delete","clear"],te=new Map;function xe(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if(te.get(e))return te.get(e);const n=e.replace(/FromIndex$/,""),s=e!==n,r=_n.includes(n);if(!(n in(s?IDBIndex:IDBObjectStore).prototype)||!(r||yn.includes(n)))return;const a=async function(i,...o){const l=this.transaction(i,r?"readwrite":"readonly");let c=l.store;return s&&(c=c.index(o.shift())),(await Promise.all([c[n](...o),r&&l.done]))[0]};return te.set(e,a),a}mn(t=>({...t,get:(e,n,s)=>xe(e,n)||t.get(e,n,s),has:(e,n)=>!!xe(e,n)||t.has(e,n)}));try{self["workbox:expiration:7.3.0"]&&_()}catch{}const En="workbox-expiration",P="cache-entries",Pe=t=>{const e=new URL(t,location.href);return e.hash="",e.href};class In{constructor(e){this._db=null,this._cacheName=e}_upgradeDb(e){const n=e.createObjectStore(P,{keyPath:"id"});n.createIndex("cacheName","cacheName",{unique:!1}),n.createIndex("timestamp","timestamp",{unique:!1})}_upgradeDbAndDeleteOldDbs(e){this._upgradeDb(e),this._cacheName&&H(this._cacheName)}async setTimestamp(e,n){e=Pe(e);const s={url:e,timestamp:n,cacheName:this._cacheName,id:this._getId(e)},a=(await this.getDb()).transaction(P,"readwrite",{durability:"relaxed"});await a.store.put(s),await a.done}async getTimestamp(e){const s=await(await this.getDb()).get(P,this._getId(e));return s==null?void 0:s.timestamp}async expireEntries(e,n){const s=await this.getDb();let r=await s.transaction(P).store.index("timestamp").openCursor(null,"prev");const a=[];let i=0;for(;r;){const l=r.value;l.cacheName===this._cacheName&&(e&&l.timestamp<e||n&&i>=n?a.push(r.value):i++),r=await r.continue()}const o=[];for(const l of a)await s.delete(P,l.id),o.push(l.url);return o}_getId(e){return this._cacheName+"|"+Pe(e)}async getDb(){return this._db||(this._db=await U(En,1,{upgrade:this._upgradeDbAndDeleteOldDbs.bind(this)})),this._db}}class Cn{constructor(e,n={}){this._isRunning=!1,this._rerunRequested=!1,this._maxEntries=n.maxEntries,this._maxAgeSeconds=n.maxAgeSeconds,this._matchOptions=n.matchOptions,this._cacheName=e,this._timestampModel=new In(e)}async expireEntries(){if(this._isRunning){this._rerunRequested=!0;return}this._isRunning=!0;const e=this._maxAgeSeconds?Date.now()-this._maxAgeSeconds*1e3:0,n=await this._timestampModel.expireEntries(e,this._maxEntries),s=await self.caches.open(this._cacheName);for(const r of n)await s.delete(r,this._matchOptions);this._isRunning=!1,this._rerunRequested&&(this._rerunRequested=!1,Qe(this.expireEntries()))}async updateTimestamp(e){await this._timestampModel.setTimestamp(e,Date.now())}async isURLExpired(e){if(this._maxAgeSeconds){const n=await this._timestampModel.getTimestamp(e),s=Date.now()-this._maxAgeSeconds*1e3;return n!==void 0?n<s:!0}else return!1}async delete(){this._rerunRequested=!1,await this._timestampModel.expireEntries(1/0)}}function Sn(t){Ge.add(t)}class we{constructor(e={}){this.cachedResponseWillBeUsed=async({event:n,request:s,cacheName:r,cachedResponse:a})=>{if(!a)return null;const i=this._isResponseDateFresh(a),o=this._getCacheExpiration(r);Qe(o.expireEntries());const l=o.updateTimestamp(s.url);if(n)try{n.waitUntil(l)}catch{}return i?a:null},this.cacheDidUpdate=async({cacheName:n,request:s})=>{const r=this._getCacheExpiration(n);await r.updateTimestamp(s.url),await r.expireEntries()},this._config=e,this._maxAgeSeconds=e.maxAgeSeconds,this._cacheExpirations=new Map,e.purgeOnQuotaError&&Sn(()=>this.deleteCacheAndMetadata())}_getCacheExpiration(e){if(e===z.getRuntimeName())throw new h("expire-custom-caches-only");let n=this._cacheExpirations.get(e);return n||(n=new Cn(e,this._config),this._cacheExpirations.set(e,n)),n}_isResponseDateFresh(e){if(!this._maxAgeSeconds)return!0;const n=this._getDateHeaderTimestamp(e);if(n===null)return!0;const s=Date.now();return n>=s-this._maxAgeSeconds*1e3}_getDateHeaderTimestamp(e){if(!e.headers.has("date"))return null;const n=e.headers.get("date"),r=new Date(n).getTime();return isNaN(r)?null:r}async deleteCacheAndMetadata(){for(const[e,n]of this._cacheExpirations)await self.caches.delete(e),await n.delete();this._cacheExpirations=new Map}}try{self["workbox:cacheable-response:7.3.0"]&&_()}catch{}class Tn{constructor(e={}){this._statuses=e.statuses,this._headers=e.headers}isResponseCacheable(e){let n=!0;return this._statuses&&(n=this._statuses.includes(e.status)),this._headers&&n&&(n=Object.keys(this._headers).some(s=>e.headers.get(s)===this._headers[s])),n}}class et{constructor(e){this.cacheWillUpdate=async({response:n})=>this._cacheableResponse.isResponseCacheable(n)?n:null,this._cacheableResponse=new Tn(e)}}function An(){self.addEventListener("activate",()=>self.clients.claim())}const Rn=()=>{};var Be={};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const tt=function(t){const e=[];let n=0;for(let s=0;s<t.length;s++){let r=t.charCodeAt(s);r<128?e[n++]=r:r<2048?(e[n++]=r>>6|192,e[n++]=r&63|128):(r&64512)===55296&&s+1<t.length&&(t.charCodeAt(s+1)&64512)===56320?(r=65536+((r&1023)<<10)+(t.charCodeAt(++s)&1023),e[n++]=r>>18|240,e[n++]=r>>12&63|128,e[n++]=r>>6&63|128,e[n++]=r&63|128):(e[n++]=r>>12|224,e[n++]=r>>6&63|128,e[n++]=r&63|128)}return e},Dn=function(t){const e=[];let n=0,s=0;for(;n<t.length;){const r=t[n++];if(r<128)e[s++]=String.fromCharCode(r);else if(r>191&&r<224){const a=t[n++];e[s++]=String.fromCharCode((r&31)<<6|a&63)}else if(r>239&&r<365){const a=t[n++],i=t[n++],o=t[n++],l=((r&7)<<18|(a&63)<<12|(i&63)<<6|o&63)-65536;e[s++]=String.fromCharCode(55296+(l>>10)),e[s++]=String.fromCharCode(56320+(l&1023))}else{const a=t[n++],i=t[n++];e[s++]=String.fromCharCode((r&15)<<12|(a&63)<<6|i&63)}}return e.join("")},nt={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();const n=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let r=0;r<t.length;r+=3){const a=t[r],i=r+1<t.length,o=i?t[r+1]:0,l=r+2<t.length,c=l?t[r+2]:0,p=a>>2,d=(a&3)<<4|o>>4;let I=(o&15)<<2|c>>6,$=c&63;l||($=64,i||(I=64)),s.push(n[p],n[d],n[I],n[$])}return s.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(tt(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):Dn(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();const n=e?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let r=0;r<t.length;){const a=n[t.charAt(r++)],o=r<t.length?n[t.charAt(r)]:0;++r;const c=r<t.length?n[t.charAt(r)]:64;++r;const d=r<t.length?n[t.charAt(r)]:64;if(++r,a==null||o==null||c==null||d==null)throw new kn;const I=a<<2|o>>4;if(s.push(I),c!==64){const $=o<<4&240|c>>2;if(s.push($),d!==64){const xt=c<<6&192|d;s.push(xt)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}};class kn extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const vn=function(t){const e=tt(t);return nt.encodeByteArray(e,!0)},st=function(t){return vn(t).replace(/\./g,"")},Nn=function(t){try{return nt.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function On(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Mn=()=>On().__FIREBASE_DEFAULTS__,xn=()=>{if(typeof process>"u"||typeof Be>"u")return;const t=Be.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},Pn=()=>{if(typeof document>"u")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=t&&Nn(t[1]);return e&&JSON.parse(e)},Bn=()=>{try{return Rn()||Mn()||xn()||Pn()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}},rt=()=>{var t;return(t=Bn())==null?void 0:t.config};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ln{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,n)=>{this.resolve=e,this.reject=n})}wrapCallback(e){return(n,s)=>{n?this.reject(n):this.resolve(s),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(n):e(n,s))}}}function at(){try{return typeof indexedDB=="object"}catch{return!1}}function it(){return new Promise((t,e)=>{try{let n=!0;const s="validate-browser-context-for-indexeddb-analytics-module",r=self.indexedDB.open(s);r.onsuccess=()=>{r.result.close(),n||self.indexedDB.deleteDatabase(s),t(!0)},r.onupgradeneeded=()=>{n=!1},r.onerror=()=>{var a;e(((a=r.error)==null?void 0:a.message)||"")}}catch(n){e(n)}})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Un="FirebaseError";class O extends Error{constructor(e,n,s){super(n),this.code=e,this.customData=s,this.name=Un,Object.setPrototypeOf(this,O.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,G.prototype.create)}}class G{constructor(e,n,s){this.service=e,this.serviceName=n,this.errors=s}create(e,...n){const s=n[0]||{},r=`${this.service}/${e}`,a=this.errors[e],i=a?$n(a,s):"Error",o=`${this.serviceName}: ${i} (${r}).`;return new O(r,o,s)}}function $n(t,e){return t.replace(Fn,(n,s)=>{const r=e[s];return r!=null?String(r):`<${s}?>`})}const Fn=/\{\$([^}]+)}/g;function ue(t,e){if(t===e)return!0;const n=Object.keys(t),s=Object.keys(e);for(const r of n){if(!s.includes(r))return!1;const a=t[r],i=e[r];if(Le(a)&&Le(i)){if(!ue(a,i))return!1}else if(a!==i)return!1}for(const r of s)if(!n.includes(r))return!1;return!0}function Le(t){return t!==null&&typeof t=="object"}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ot(t){return t&&t._delegate?t._delegate:t}class T{constructor(e,n,s){this.name=e,this.instanceFactory=n,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const C="[DEFAULT]";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Hn{constructor(e,n){this.name=e,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const n=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(n)){const s=new Ln;if(this.instancesDeferred.set(n,s),this.isInitialized(n)||this.shouldAutoInitialize())try{const r=this.getOrInitializeService({instanceIdentifier:n});r&&s.resolve(r)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(e){const n=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),s=(e==null?void 0:e.optional)??!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(r){if(s)return null;throw r}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(Kn(e))try{this.getOrInitializeService({instanceIdentifier:C})}catch{}for(const[n,s]of this.instancesDeferred.entries()){const r=this.normalizeInstanceIdentifier(n);try{const a=this.getOrInitializeService({instanceIdentifier:r});s.resolve(a)}catch{}}}}clearInstance(e=C){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...e.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=C){return this.instances.has(e)}getOptions(e=C){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:n={}}=e,s=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const r=this.getOrInitializeService({instanceIdentifier:s,options:n});for(const[a,i]of this.instancesDeferred.entries()){const o=this.normalizeInstanceIdentifier(a);s===o&&i.resolve(r)}return r}onInit(e,n){const s=this.normalizeInstanceIdentifier(n),r=this.onInitCallbacks.get(s)??new Set;r.add(e),this.onInitCallbacks.set(s,r);const a=this.instances.get(s);return a&&e(a,s),()=>{r.delete(e)}}invokeOnInitCallbacks(e,n){const s=this.onInitCallbacks.get(n);if(s)for(const r of s)try{r(e,n)}catch{}}getOrInitializeService({instanceIdentifier:e,options:n={}}){let s=this.instances.get(e);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:jn(e),options:n}),this.instances.set(e,s),this.instancesOptions.set(e,n),this.invokeOnInitCallbacks(s,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,s)}catch{}return s||null}normalizeInstanceIdentifier(e=C){return this.component?this.component.multipleInstances?e:C:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function jn(t){return t===C?void 0:t}function Kn(t){return t.instantiationMode==="EAGER"}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Wn{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const n=this.getProvider(e.name);if(n.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);n.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const n=new Hn(e,this);return this.providers.set(e,n),n}getProviders(){return Array.from(this.providers.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var u;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(u||(u={}));const Vn={debug:u.DEBUG,verbose:u.VERBOSE,info:u.INFO,warn:u.WARN,error:u.ERROR,silent:u.SILENT},qn=u.INFO,zn={[u.DEBUG]:"log",[u.VERBOSE]:"log",[u.INFO]:"info",[u.WARN]:"warn",[u.ERROR]:"error"},Gn=(t,e,...n)=>{if(e<t.logLevel)return;const s=new Date().toISOString(),r=zn[e];if(r)console[r](`[${s}]  ${t.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Jn{constructor(e){this.name=e,this._logLevel=qn,this._logHandler=Gn,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in u))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?Vn[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,u.DEBUG,...e),this._logHandler(this,u.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,u.VERBOSE,...e),this._logHandler(this,u.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,u.INFO,...e),this._logHandler(this,u.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,u.WARN,...e),this._logHandler(this,u.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,u.ERROR,...e),this._logHandler(this,u.ERROR,...e)}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Yn{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(Qn(n)){const s=n.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(n=>n).join(" ")}}function Qn(t){const e=t.getComponent();return(e==null?void 0:e.type)==="VERSION"}const he="@firebase/app",Ue="0.14.8";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const w=new Jn("@firebase/app"),Xn="@firebase/app-compat",Zn="@firebase/analytics-compat",es="@firebase/analytics",ts="@firebase/app-check-compat",ns="@firebase/app-check",ss="@firebase/auth",rs="@firebase/auth-compat",as="@firebase/database",is="@firebase/data-connect",os="@firebase/database-compat",cs="@firebase/functions",ls="@firebase/functions-compat",us="@firebase/installations",hs="@firebase/installations-compat",ds="@firebase/messaging",fs="@firebase/messaging-compat",ps="@firebase/performance",gs="@firebase/performance-compat",ms="@firebase/remote-config",bs="@firebase/remote-config-compat",ws="@firebase/storage",ys="@firebase/storage-compat",_s="@firebase/firestore",Es="@firebase/ai",Is="@firebase/firestore-compat",Cs="firebase";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const de="[DEFAULT]",Ss={[he]:"fire-core",[Xn]:"fire-core-compat",[es]:"fire-analytics",[Zn]:"fire-analytics-compat",[ns]:"fire-app-check",[ts]:"fire-app-check-compat",[ss]:"fire-auth",[rs]:"fire-auth-compat",[as]:"fire-rtdb",[is]:"fire-data-connect",[os]:"fire-rtdb-compat",[cs]:"fire-fn",[ls]:"fire-fn-compat",[us]:"fire-iid",[hs]:"fire-iid-compat",[ds]:"fire-fcm",[fs]:"fire-fcm-compat",[ps]:"fire-perf",[gs]:"fire-perf-compat",[ms]:"fire-rc",[bs]:"fire-rc-compat",[ws]:"fire-gcs",[ys]:"fire-gcs-compat",[_s]:"fire-fst",[Is]:"fire-fst-compat",[Es]:"fire-vertex","fire-js":"fire-js",[Cs]:"fire-js-all"};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const K=new Map,Ts=new Map,fe=new Map;function $e(t,e){try{t.container.addComponent(e)}catch(n){w.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,n)}}function N(t){const e=t.name;if(fe.has(e))return w.debug(`There were multiple attempts to register component ${e}.`),!1;fe.set(e,t);for(const n of K.values())$e(n,t);for(const n of Ts.values())$e(n,t);return!0}function ye(t,e){const n=t.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),t.container.getProvider(e)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const As={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},E=new G("app","Firebase",As);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Rs{constructor(e,n,s){this._isDeleted=!1,this._options={...e},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new T("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw E.create("app-deleted",{appName:this._name})}}function ct(t,e={}){let n=t;typeof e!="object"&&(e={name:e});const s={name:de,automaticDataCollectionEnabled:!0,...e},r=s.name;if(typeof r!="string"||!r)throw E.create("bad-app-name",{appName:String(r)});if(n||(n=rt()),!n)throw E.create("no-options");const a=K.get(r);if(a){if(ue(n,a.options)&&ue(s,a.config))return a;throw E.create("duplicate-app",{appName:r})}const i=new Wn(r);for(const l of fe.values())i.addComponent(l);const o=new Rs(n,s,i);return K.set(r,o),o}function Ds(t=de){const e=K.get(t);if(!e&&t===de&&rt())return ct();if(!e)throw E.create("no-app",{appName:t});return e}function v(t,e,n){let s=Ss[t]??t;n&&(s+=`-${n}`);const r=s.match(/\s|\//),a=e.match(/\s|\//);if(r||a){const i=[`Unable to register library "${s}" with version "${e}":`];r&&i.push(`library name "${s}" contains illegal characters (whitespace or "/")`),r&&a&&i.push("and"),a&&i.push(`version name "${e}" contains illegal characters (whitespace or "/")`),w.warn(i.join(" "));return}N(new T(`${s}-version`,()=>({library:s,version:e}),"VERSION"))}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ks="firebase-heartbeat-database",vs=1,B="firebase-heartbeat-store";let ne=null;function lt(){return ne||(ne=U(ks,vs,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(B)}catch(n){console.warn(n)}}}}).catch(t=>{throw E.create("idb-open",{originalErrorMessage:t.message})})),ne}async function Ns(t){try{const n=(await lt()).transaction(B),s=await n.objectStore(B).get(ut(t));return await n.done,s}catch(e){if(e instanceof O)w.warn(e.message);else{const n=E.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});w.warn(n.message)}}}async function Fe(t,e){try{const s=(await lt()).transaction(B,"readwrite");await s.objectStore(B).put(e,ut(t)),await s.done}catch(n){if(n instanceof O)w.warn(n.message);else{const s=E.create("idb-set",{originalErrorMessage:n==null?void 0:n.message});w.warn(s.message)}}}function ut(t){return`${t.name}!${t.options.appId}`}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Os=1024,Ms=30;class xs{constructor(e){this.container=e,this._heartbeatsCache=null;const n=this.container.getProvider("app").getImmediate();this._storage=new Bs(n),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){var e,n;try{const r=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),a=He();if(((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((n=this._heartbeatsCache)==null?void 0:n.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===a||this._heartbeatsCache.heartbeats.some(i=>i.date===a))return;if(this._heartbeatsCache.heartbeats.push({date:a,agent:r}),this._heartbeatsCache.heartbeats.length>Ms){const i=Ls(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(i,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(s){w.warn(s)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const n=He(),{heartbeatsToSend:s,unsentEntries:r}=Ps(this._heartbeatsCache.heartbeats),a=st(JSON.stringify({version:2,heartbeats:s}));return this._heartbeatsCache.lastSentHeartbeatDate=n,r.length>0?(this._heartbeatsCache.heartbeats=r,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),a}catch(n){return w.warn(n),""}}}function He(){return new Date().toISOString().substring(0,10)}function Ps(t,e=Os){const n=[];let s=t.slice();for(const r of t){const a=n.find(i=>i.agent===r.agent);if(a){if(a.dates.push(r.date),je(n)>e){a.dates.pop();break}}else if(n.push({agent:r.agent,dates:[r.date]}),je(n)>e){n.pop();break}s=s.slice(1)}return{heartbeatsToSend:n,unsentEntries:s}}class Bs{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return at()?it().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const n=await Ns(this.app);return n!=null&&n.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const s=await this.read();return Fe(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const s=await this.read();return Fe(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:[...s.heartbeats,...e.heartbeats]})}else return}}function je(t){return st(JSON.stringify({version:2,heartbeats:t})).length}function Ls(t){if(t.length===0)return-1;let e=0,n=t[0].date;for(let s=1;s<t.length;s++)t[s].date<n&&(n=t[s].date,e=s);return e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Us(t){N(new T("platform-logger",e=>new Yn(e),"PRIVATE")),N(new T("heartbeat",e=>new xs(e),"PRIVATE")),v(he,Ue,t),v(he,Ue,"esm2020"),v("fire-js","")}Us("");var $s="firebase",Fs="12.9.0";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */v($s,Fs,"app");const ht="@firebase/installations",_e="0.6.19";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const dt=1e4,ft=`w:${_e}`,pt="FIS_v2",Hs="https://firebaseinstallations.googleapis.com/v1",js=60*60*1e3,Ks="installations",Ws="Installations";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Vs={"missing-app-config-values":'Missing App configuration value: "{$valueName}"',"not-registered":"Firebase Installation is not registered.","installation-not-found":"Firebase Installation not found.","request-failed":'{$requestName} request failed with error "{$serverCode} {$serverStatus}: {$serverMessage}"',"app-offline":"Could not process request. Application offline.","delete-pending-registration":"Can't delete installation while there is a pending registration request."},A=new G(Ks,Ws,Vs);function gt(t){return t instanceof O&&t.code.includes("request-failed")}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function mt({projectId:t}){return`${Hs}/projects/${t}/installations`}function bt(t){return{token:t.token,requestStatus:2,expiresIn:zs(t.expiresIn),creationTime:Date.now()}}async function wt(t,e){const s=(await e.json()).error;return A.create("request-failed",{requestName:t,serverCode:s.code,serverMessage:s.message,serverStatus:s.status})}function yt({apiKey:t}){return new Headers({"Content-Type":"application/json",Accept:"application/json","x-goog-api-key":t})}function qs(t,{refreshToken:e}){const n=yt(t);return n.append("Authorization",Gs(e)),n}async function _t(t){const e=await t();return e.status>=500&&e.status<600?t():e}function zs(t){return Number(t.replace("s","000"))}function Gs(t){return`${pt} ${t}`}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Js({appConfig:t,heartbeatServiceProvider:e},{fid:n}){const s=mt(t),r=yt(t),a=e.getImmediate({optional:!0});if(a){const c=await a.getHeartbeatsHeader();c&&r.append("x-firebase-client",c)}const i={fid:n,authVersion:pt,appId:t.appId,sdkVersion:ft},o={method:"POST",headers:r,body:JSON.stringify(i)},l=await _t(()=>fetch(s,o));if(l.ok){const c=await l.json();return{fid:c.fid||n,registrationStatus:2,refreshToken:c.refreshToken,authToken:bt(c.authToken)}}else throw await wt("Create Installation",l)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Et(t){return new Promise(e=>{setTimeout(e,t)})}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ys(t){return btoa(String.fromCharCode(...t)).replace(/\+/g,"-").replace(/\//g,"_")}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Qs=/^[cdef][\w-]{21}$/,pe="";function Xs(){try{const t=new Uint8Array(17);(self.crypto||self.msCrypto).getRandomValues(t),t[0]=112+t[0]%16;const n=Zs(t);return Qs.test(n)?n:pe}catch{return pe}}function Zs(t){return Ys(t).substr(0,22)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function J(t){return`${t.appName}!${t.appId}`}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const It=new Map;function Ct(t,e){const n=J(t);St(n,e),er(n,e)}function St(t,e){const n=It.get(t);if(n)for(const s of n)s(e)}function er(t,e){const n=tr();n&&n.postMessage({key:t,fid:e}),nr()}let S=null;function tr(){return!S&&"BroadcastChannel"in self&&(S=new BroadcastChannel("[Firebase] FID Change"),S.onmessage=t=>{St(t.data.key,t.data.fid)}),S}function nr(){It.size===0&&S&&(S.close(),S=null)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const sr="firebase-installations-database",rr=1,R="firebase-installations-store";let se=null;function Ee(){return se||(se=U(sr,rr,{upgrade:(t,e)=>{switch(e){case 0:t.createObjectStore(R)}}})),se}async function W(t,e){const n=J(t),r=(await Ee()).transaction(R,"readwrite"),a=r.objectStore(R),i=await a.get(n);return await a.put(e,n),await r.done,(!i||i.fid!==e.fid)&&Ct(t,e.fid),e}async function Tt(t){const e=J(t),s=(await Ee()).transaction(R,"readwrite");await s.objectStore(R).delete(e),await s.done}async function Y(t,e){const n=J(t),r=(await Ee()).transaction(R,"readwrite"),a=r.objectStore(R),i=await a.get(n),o=e(i);return o===void 0?await a.delete(n):await a.put(o,n),await r.done,o&&(!i||i.fid!==o.fid)&&Ct(t,o.fid),o}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ie(t){let e;const n=await Y(t.appConfig,s=>{const r=ar(s),a=ir(t,r);return e=a.registrationPromise,a.installationEntry});return n.fid===pe?{installationEntry:await e}:{installationEntry:n,registrationPromise:e}}function ar(t){const e=t||{fid:Xs(),registrationStatus:0};return At(e)}function ir(t,e){if(e.registrationStatus===0){if(!navigator.onLine){const r=Promise.reject(A.create("app-offline"));return{installationEntry:e,registrationPromise:r}}const n={fid:e.fid,registrationStatus:1,registrationTime:Date.now()},s=or(t,n);return{installationEntry:n,registrationPromise:s}}else return e.registrationStatus===1?{installationEntry:e,registrationPromise:cr(t)}:{installationEntry:e}}async function or(t,e){try{const n=await Js(t,e);return W(t.appConfig,n)}catch(n){throw gt(n)&&n.customData.serverCode===409?await Tt(t.appConfig):await W(t.appConfig,{fid:e.fid,registrationStatus:0}),n}}async function cr(t){let e=await Ke(t.appConfig);for(;e.registrationStatus===1;)await Et(100),e=await Ke(t.appConfig);if(e.registrationStatus===0){const{installationEntry:n,registrationPromise:s}=await Ie(t);return s||n}return e}function Ke(t){return Y(t,e=>{if(!e)throw A.create("installation-not-found");return At(e)})}function At(t){return lr(t)?{fid:t.fid,registrationStatus:0}:t}function lr(t){return t.registrationStatus===1&&t.registrationTime+dt<Date.now()}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ur({appConfig:t,heartbeatServiceProvider:e},n){const s=hr(t,n),r=qs(t,n),a=e.getImmediate({optional:!0});if(a){const c=await a.getHeartbeatsHeader();c&&r.append("x-firebase-client",c)}const i={installation:{sdkVersion:ft,appId:t.appId}},o={method:"POST",headers:r,body:JSON.stringify(i)},l=await _t(()=>fetch(s,o));if(l.ok){const c=await l.json();return bt(c)}else throw await wt("Generate Auth Token",l)}function hr(t,{fid:e}){return`${mt(t)}/${e}/authTokens:generate`}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ce(t,e=!1){let n;const s=await Y(t.appConfig,a=>{if(!Rt(a))throw A.create("not-registered");const i=a.authToken;if(!e&&pr(i))return a;if(i.requestStatus===1)return n=dr(t,e),a;{if(!navigator.onLine)throw A.create("app-offline");const o=mr(a);return n=fr(t,o),o}});return n?await n:s.authToken}async function dr(t,e){let n=await We(t.appConfig);for(;n.authToken.requestStatus===1;)await Et(100),n=await We(t.appConfig);const s=n.authToken;return s.requestStatus===0?Ce(t,e):s}function We(t){return Y(t,e=>{if(!Rt(e))throw A.create("not-registered");const n=e.authToken;return br(n)?{...e,authToken:{requestStatus:0}}:e})}async function fr(t,e){try{const n=await ur(t,e),s={...e,authToken:n};return await W(t.appConfig,s),n}catch(n){if(gt(n)&&(n.customData.serverCode===401||n.customData.serverCode===404))await Tt(t.appConfig);else{const s={...e,authToken:{requestStatus:0}};await W(t.appConfig,s)}throw n}}function Rt(t){return t!==void 0&&t.registrationStatus===2}function pr(t){return t.requestStatus===2&&!gr(t)}function gr(t){const e=Date.now();return e<t.creationTime||t.creationTime+t.expiresIn<e+js}function mr(t){const e={requestStatus:1,requestTime:Date.now()};return{...t,authToken:e}}function br(t){return t.requestStatus===1&&t.requestTime+dt<Date.now()}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function wr(t){const e=t,{installationEntry:n,registrationPromise:s}=await Ie(e);return s?s.catch(console.error):Ce(e).catch(console.error),n.fid}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function yr(t,e=!1){const n=t;return await _r(n),(await Ce(n,e)).token}async function _r(t){const{registrationPromise:e}=await Ie(t);e&&await e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Er(t){if(!t||!t.options)throw re("App Configuration");if(!t.name)throw re("App Name");const e=["projectId","apiKey","appId"];for(const n of e)if(!t.options[n])throw re(n);return{appName:t.name,projectId:t.options.projectId,apiKey:t.options.apiKey,appId:t.options.appId}}function re(t){return A.create("missing-app-config-values",{valueName:t})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Dt="installations",Ir="installations-internal",Cr=t=>{const e=t.getProvider("app").getImmediate(),n=Er(e),s=ye(e,"heartbeat");return{app:e,appConfig:n,heartbeatServiceProvider:s,_delete:()=>Promise.resolve()}},Sr=t=>{const e=t.getProvider("app").getImmediate(),n=ye(e,Dt).getImmediate();return{getId:()=>wr(n),getToken:r=>yr(n,r)}};function Tr(){N(new T(Dt,Cr,"PUBLIC")),N(new T(Ir,Sr,"PRIVATE"))}Tr();v(ht,_e);v(ht,_e,"esm2020");/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const kt="BDOU99-h67HcA6JeFXHbSNMu7e2yNNu3RzoMj8TM4W88jITfq7ZmPvIM1Iv-4_l2LxQcYwhqby2xGpWwzjfAnG4",Ar="https://fcmregistrations.googleapis.com/v1",vt="FCM_MSG",Rr="google.c.a.c_id",Dr=3,kr=1;var V;(function(t){t[t.DATA_MESSAGE=1]="DATA_MESSAGE",t[t.DISPLAY_NOTIFICATION=3]="DISPLAY_NOTIFICATION"})(V||(V={}));/**
 * @license
 * Copyright 2018 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License"); you may not use this file except
 * in compliance with the License. You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under the License
 * is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express
 * or implied. See the License for the specific language governing permissions and limitations under
 * the License.
 */var q;(function(t){t.PUSH_RECEIVED="push-received",t.NOTIFICATION_CLICKED="notification-clicked"})(q||(q={}));/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function g(t){const e=new Uint8Array(t);return btoa(String.fromCharCode(...e)).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_")}function vr(t){const e="=".repeat((4-t.length%4)%4),n=(t+e).replace(/\-/g,"+").replace(/_/g,"/"),s=atob(n),r=new Uint8Array(s.length);for(let a=0;a<s.length;++a)r[a]=s.charCodeAt(a);return r}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ae="fcm_token_details_db",Nr=5,Ve="fcm_token_object_Store";async function Or(t){if("databases"in indexedDB&&!(await indexedDB.databases()).map(a=>a.name).includes(ae))return null;let e=null;return(await U(ae,Nr,{upgrade:async(s,r,a,i)=>{if(r<2||!s.objectStoreNames.contains(Ve))return;const o=i.objectStore(Ve),l=await o.index("fcmSenderId").get(t);if(await o.clear(),!!l){if(r===2){const c=l;if(!c.auth||!c.p256dh||!c.endpoint)return;e={token:c.fcmToken,createTime:c.createTime??Date.now(),subscriptionOptions:{auth:c.auth,p256dh:c.p256dh,endpoint:c.endpoint,swScope:c.swScope,vapidKey:typeof c.vapidKey=="string"?c.vapidKey:g(c.vapidKey)}}}else if(r===3){const c=l;e={token:c.fcmToken,createTime:c.createTime,subscriptionOptions:{auth:g(c.auth),p256dh:g(c.p256dh),endpoint:c.endpoint,swScope:c.swScope,vapidKey:g(c.vapidKey)}}}else if(r===4){const c=l;e={token:c.fcmToken,createTime:c.createTime,subscriptionOptions:{auth:g(c.auth),p256dh:g(c.p256dh),endpoint:c.endpoint,swScope:c.swScope,vapidKey:g(c.vapidKey)}}}}}})).close(),await H(ae),await H("fcm_vapid_details_db"),await H("undefined"),Mr(e)?e:null}function Mr(t){if(!t||!t.subscriptionOptions)return!1;const{subscriptionOptions:e}=t;return typeof t.createTime=="number"&&t.createTime>0&&typeof t.token=="string"&&t.token.length>0&&typeof e.auth=="string"&&e.auth.length>0&&typeof e.p256dh=="string"&&e.p256dh.length>0&&typeof e.endpoint=="string"&&e.endpoint.length>0&&typeof e.swScope=="string"&&e.swScope.length>0&&typeof e.vapidKey=="string"&&e.vapidKey.length>0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const xr="firebase-messaging-database",Pr=1,D="firebase-messaging-store";let ie=null;function Se(){return ie||(ie=U(xr,Pr,{upgrade:(t,e)=>{switch(e){case 0:t.createObjectStore(D)}}})),ie}async function Te(t){const e=Re(t),s=await(await Se()).transaction(D).objectStore(D).get(e);if(s)return s;{const r=await Or(t.appConfig.senderId);if(r)return await Ae(t,r),r}}async function Ae(t,e){const n=Re(t),r=(await Se()).transaction(D,"readwrite");return await r.objectStore(D).put(e,n),await r.done,e}async function Br(t){const e=Re(t),s=(await Se()).transaction(D,"readwrite");await s.objectStore(D).delete(e),await s.done}function Re({appConfig:t}){return t.appId}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Lr={"missing-app-config-values":'Missing App configuration value: "{$valueName}"',"only-available-in-window":"This method is available in a Window context.","only-available-in-sw":"This method is available in a service worker context.","permission-default":"The notification permission was not granted and dismissed instead.","permission-blocked":"The notification permission was not granted and blocked instead.","unsupported-browser":"This browser doesn't support the API's required to use the Firebase SDK.","indexed-db-unsupported":"This browser doesn't support indexedDb.open() (ex. Safari iFrame, Firefox Private Browsing, etc)","failed-service-worker-registration":"We are unable to register the default service worker. {$browserErrorMessage}","token-subscribe-failed":"A problem occurred while subscribing the user to FCM: {$errorInfo}","token-subscribe-no-token":"FCM returned no token when subscribing the user to push.","token-unsubscribe-failed":"A problem occurred while unsubscribing the user from FCM: {$errorInfo}","token-update-failed":"A problem occurred while updating the user from FCM: {$errorInfo}","token-update-no-token":"FCM returned no token when updating the user to push.","use-sw-after-get-token":"The useServiceWorker() method may only be called once and must be called before calling getToken() to ensure your service worker is used.","invalid-sw-registration":"The input to useServiceWorker() must be a ServiceWorkerRegistration.","invalid-bg-handler":"The input to setBackgroundMessageHandler() must be a function.","invalid-vapid-key":"The public VAPID key must be a string.","use-vapid-key-after-get-token":"The usePublicVapidKey() method may only be called once and must be called before calling getToken() to ensure your VAPID key is used."},f=new G("messaging","Messaging",Lr);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ur(t,e){const n=await ke(t),s=Ot(e),r={method:"POST",headers:n,body:JSON.stringify(s)};let a;try{a=await(await fetch(De(t.appConfig),r)).json()}catch(i){throw f.create("token-subscribe-failed",{errorInfo:i==null?void 0:i.toString()})}if(a.error){const i=a.error.message;throw f.create("token-subscribe-failed",{errorInfo:i})}if(!a.token)throw f.create("token-subscribe-no-token");return a.token}async function $r(t,e){const n=await ke(t),s=Ot(e.subscriptionOptions),r={method:"PATCH",headers:n,body:JSON.stringify(s)};let a;try{a=await(await fetch(`${De(t.appConfig)}/${e.token}`,r)).json()}catch(i){throw f.create("token-update-failed",{errorInfo:i==null?void 0:i.toString()})}if(a.error){const i=a.error.message;throw f.create("token-update-failed",{errorInfo:i})}if(!a.token)throw f.create("token-update-no-token");return a.token}async function Nt(t,e){const s={method:"DELETE",headers:await ke(t)};try{const a=await(await fetch(`${De(t.appConfig)}/${e}`,s)).json();if(a.error){const i=a.error.message;throw f.create("token-unsubscribe-failed",{errorInfo:i})}}catch(r){throw f.create("token-unsubscribe-failed",{errorInfo:r==null?void 0:r.toString()})}}function De({projectId:t}){return`${Ar}/projects/${t}/registrations`}async function ke({appConfig:t,installations:e}){const n=await e.getToken();return new Headers({"Content-Type":"application/json",Accept:"application/json","x-goog-api-key":t.apiKey,"x-goog-firebase-installations-auth":`FIS ${n}`})}function Ot({p256dh:t,auth:e,endpoint:n,vapidKey:s}){const r={web:{endpoint:n,auth:e,p256dh:t}};return s!==kt&&(r.web.applicationPubKey=s),r}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Fr=7*24*60*60*1e3;async function Hr(t){const e=await Kr(t.swRegistration,t.vapidKey),n={vapidKey:t.vapidKey,swScope:t.swRegistration.scope,endpoint:e.endpoint,auth:g(e.getKey("auth")),p256dh:g(e.getKey("p256dh"))},s=await Te(t.firebaseDependencies);if(s){if(Wr(s.subscriptionOptions,n))return Date.now()>=s.createTime+Fr?jr(t,{token:s.token,createTime:Date.now(),subscriptionOptions:n}):s.token;try{await Nt(t.firebaseDependencies,s.token)}catch(r){console.warn(r)}return ze(t.firebaseDependencies,n)}else return ze(t.firebaseDependencies,n)}async function qe(t){const e=await Te(t.firebaseDependencies);e&&(await Nt(t.firebaseDependencies,e.token),await Br(t.firebaseDependencies));const n=await t.swRegistration.pushManager.getSubscription();return n?n.unsubscribe():!0}async function jr(t,e){try{const n=await $r(t.firebaseDependencies,e),s={...e,token:n,createTime:Date.now()};return await Ae(t.firebaseDependencies,s),n}catch(n){throw n}}async function ze(t,e){const s={token:await Ur(t,e),createTime:Date.now(),subscriptionOptions:e};return await Ae(t,s),s.token}async function Kr(t,e){const n=await t.pushManager.getSubscription();return n||t.pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:vr(e)})}function Wr(t,e){const n=e.vapidKey===t.vapidKey,s=e.endpoint===t.endpoint,r=e.auth===t.auth,a=e.p256dh===t.p256dh;return n&&s&&r&&a}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Vr(t){const e={from:t.from,collapseKey:t.collapse_key,messageId:t.fcmMessageId};return qr(e,t),zr(e,t),Gr(e,t),e}function qr(t,e){if(!e.notification)return;t.notification={};const n=e.notification.title;n&&(t.notification.title=n);const s=e.notification.body;s&&(t.notification.body=s);const r=e.notification.image;r&&(t.notification.image=r);const a=e.notification.icon;a&&(t.notification.icon=a)}function zr(t,e){e.data&&(t.data=e.data)}function Gr(t,e){var r,a,i,o;if(!e.fcmOptions&&!((r=e.notification)!=null&&r.click_action))return;t.fcmOptions={};const n=((a=e.fcmOptions)==null?void 0:a.link)??((i=e.notification)==null?void 0:i.click_action);n&&(t.fcmOptions.link=n);const s=(o=e.fcmOptions)==null?void 0:o.analytics_label;s&&(t.fcmOptions.analyticsLabel=s)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Jr(t){return typeof t=="object"&&!!t&&Rr in t}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Yr(t){return new Promise(e=>{setTimeout(e,t)})}async function Qr(t,e){const n=Xr(e,await t.firebaseDependencies.installations.getId());Zr(t,n,e.productId)}function Xr(t,e){var s,r;const n={};return t.from&&(n.project_number=t.from),t.fcmMessageId&&(n.message_id=t.fcmMessageId),n.instance_id=e,t.notification?n.message_type=V.DISPLAY_NOTIFICATION.toString():n.message_type=V.DATA_MESSAGE.toString(),n.sdk_platform=Dr.toString(),n.package_name=self.origin.replace(/(^\w+:|^)\/\//,""),t.collapse_key&&(n.collapse_key=t.collapse_key),n.event=kr.toString(),(s=t.fcmOptions)!=null&&s.analytics_label&&(n.analytics_label=(r=t.fcmOptions)==null?void 0:r.analytics_label),n}function Zr(t,e,n){const s={};s.event_time_ms=Math.floor(Date.now()).toString(),s.source_extension_json_proto3=JSON.stringify({messaging_client_event:e}),n&&(s.compliance_data=ea(n)),t.logEvents.push(s)}function ea(t){return{privacy_context:{prequest:{origin_associated_product_id:t}}}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ta(t,e){var r;const{newSubscription:n}=t;if(!n){await qe(e);return}const s=await Te(e.firebaseDependencies);await qe(e),e.vapidKey=((r=s==null?void 0:s.subscriptionOptions)==null?void 0:r.vapidKey)??kt,await Hr(e)}async function na(t,e){const n=aa(t);if(!n)return;e.deliveryMetricsExportedToBigQueryEnabled&&await Qr(e,n);const s=await Mt();if(oa(s))return ca(s,n);if(n.notification&&await la(ra(n)),!!e&&e.onBackgroundMessageHandler){const r=Vr(n);typeof e.onBackgroundMessageHandler=="function"?await e.onBackgroundMessageHandler(r):e.onBackgroundMessageHandler.next(r)}}async function sa(t){var i,o;const e=(o=(i=t.notification)==null?void 0:i.data)==null?void 0:o[vt];if(e){if(t.action)return}else return;t.stopImmediatePropagation(),t.notification.close();const n=ua(e);if(!n)return;const s=new URL(n,self.location.href),r=new URL(self.location.origin);if(s.host!==r.host)return;let a=await ia(s);if(a?a=await a.focus():(a=await self.clients.openWindow(n),await Yr(3e3)),!!a)return e.messageType=q.NOTIFICATION_CLICKED,e.isFirebaseMessaging=!0,a.postMessage(e)}function ra(t){const e={...t.notification};return e.data={[vt]:t},e}function aa({data:t}){if(!t)return null;try{return t.json()}catch{return null}}async function ia(t){const e=await Mt();for(const n of e){const s=new URL(n.url,self.location.href);if(t.host===s.host)return n}return null}function oa(t){return t.some(e=>e.visibilityState==="visible"&&!e.url.startsWith("chrome-extension://"))}function ca(t,e){e.isFirebaseMessaging=!0,e.messageType=q.PUSH_RECEIVED;for(const n of t)n.postMessage(e)}function Mt(){return self.clients.matchAll({type:"window",includeUncontrolled:!0})}function la(t){const{actions:e}=t,{maxActions:n}=Notification;return e&&n&&e.length>n&&console.warn(`This browser only supports ${n} actions. The remaining actions will not be displayed.`),self.registration.showNotification(t.title??"",t)}function ua(t){var n,s;const e=((n=t.fcmOptions)==null?void 0:n.link)??((s=t.notification)==null?void 0:s.click_action);return e||(Jr(t.data)?self.location.origin:null)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ha(t){if(!t||!t.options)throw oe("App Configuration Object");if(!t.name)throw oe("App Name");const e=["projectId","apiKey","appId","messagingSenderId"],{options:n}=t;for(const s of e)if(!n[s])throw oe(s);return{appName:t.name,projectId:n.projectId,apiKey:n.apiKey,appId:n.appId,senderId:n.messagingSenderId}}function oe(t){return f.create("missing-app-config-values",{valueName:t})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class da{constructor(e,n,s){this.deliveryMetricsExportedToBigQueryEnabled=!1,this.onBackgroundMessageHandler=null,this.onMessageHandler=null,this.logEvents=[],this.isLogServiceStarted=!1;const r=ha(e);this.firebaseDependencies={app:e,appConfig:r,installations:n,analyticsProvider:s}}_delete(){return Promise.resolve()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const fa=t=>{const e=new da(t.getProvider("app").getImmediate(),t.getProvider("installations-internal").getImmediate(),t.getProvider("analytics-internal"));return self.addEventListener("push",n=>{n.waitUntil(na(n,e))}),self.addEventListener("pushsubscriptionchange",n=>{n.waitUntil(ta(n,e))}),self.addEventListener("notificationclick",n=>{n.waitUntil(sa(n))}),e};function pa(){N(new T("messaging-sw",fa,"PUBLIC"))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ga(){return at()&&await it()&&"PushManager"in self&&"Notification"in self&&ServiceWorkerRegistration.prototype.hasOwnProperty("showNotification")&&PushSubscription.prototype.hasOwnProperty("getKey")}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ma(t,e){if(self.document!==void 0)throw f.create("only-available-in-sw");return t.onBackgroundMessageHandler=e,()=>{t.onBackgroundMessageHandler=null}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ba(t=Ds()){return ga().then(e=>{if(!e)throw f.create("unsupported-browser")},e=>{throw f.create("indexed-db-unsupported")}),ye(ot(t),"messaging-sw").getImmediate()}function wa(t,e){return t=ot(t),ma(t,e)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */pa();const ya="imgbb-images-v3",_a="imgbb-images-v2",Ea="external-images";function Ia(t){var e;if(t.status!==200||!((e=t.headers.get("content-type"))!=null&&e.startsWith("image/")))throw new Error(`ImgBB image request failed (${t.status})`);return t}An();self.addEventListener("message",t=>{var e;((e=t.data)==null?void 0:e.type)==="SKIP_WAITING"&&self.skipWaiting()});on([{"revision":"70486f1940894592919b8e9bf7e45971","url":"index.html"},{"revision":"29b1ca7d548ba9883c36cbaa551d1bd0","url":"firebase-messaging-token-sw.js"},{"revision":null,"url":"assets/workbox-window.prod.es5-vqzQaGvo.js"},{"revision":null,"url":"assets/webp_enc_simd-Dkio_HSy.js"},{"revision":null,"url":"assets/webp_enc_simd-CFvKQ_80.wasm"},{"revision":null,"url":"assets/webp_enc-CznDCDP2.js"},{"revision":null,"url":"assets/webp_enc-BpZvKflB.wasm"},{"revision":null,"url":"assets/useWorkspaceGuard-NZyDq8Fa.js"},{"revision":null,"url":"assets/upload-Bw5u_GOP.js"},{"revision":null,"url":"assets/trips-DY2OcCJK.css"},{"revision":null,"url":"assets/trips-D9eT38K0.js"},{"revision":null,"url":"assets/trending-up-qJ9SaYpO.js"},{"revision":null,"url":"assets/storage-B4Dl2nNE.js"},{"revision":null,"url":"assets/shield-check-DIe6d8dQ.js"},{"revision":null,"url":"assets/send-D7xeiu0L.js"},{"revision":null,"url":"assets/save-DGx3gZ3i.js"},{"revision":null,"url":"assets/route-block-B_A1xBdJ.js"},{"revision":null,"url":"assets/pencil-BkUIjlsF.js"},{"revision":null,"url":"assets/participants-Dvhv4LeI.js"},{"revision":null,"url":"assets/participants-DgEiRi8G.css"},{"revision":null,"url":"assets/packing-Dssz7A8t.js"},{"revision":null,"url":"assets/packing-CBhryaIS.js"},{"revision":null,"url":"assets/notifications-CcJekhlU.js"},{"revision":null,"url":"assets/notifications-CBp2VkR8.css"},{"revision":null,"url":"assets/notifications-BD25m98_.js"},{"revision":null,"url":"assets/login-1cglqeMq.js"},{"revision":null,"url":"assets/lock-B-VG3buP.js"},{"revision":null,"url":"assets/locations-DJpB9PrO.js"},{"revision":null,"url":"assets/locations-CIwaOcuf.css"},{"revision":null,"url":"assets/locationTrack-yMqmMfTQ.js"},{"revision":null,"url":"assets/list-nz8WrtWc.js"},{"revision":null,"url":"assets/leaflet-Dgihpmma.css"},{"revision":null,"url":"assets/leaflet-CopLC4TZ.js"},{"revision":null,"url":"assets/itinerary-DX_FYSf9.js"},{"revision":null,"url":"assets/index-DgEUoFDZ.css"},{"revision":null,"url":"assets/index-CSkOIN2s.js"},{"revision":null,"url":"assets/index-CNFMp0qB.js"},{"revision":null,"url":"assets/image-off--Lonse3o.js"},{"revision":null,"url":"assets/encodeWebp-CTKYzgfd.js"},{"revision":null,"url":"assets/copy-SJalkJhb.js"},{"revision":null,"url":"assets/config-BLMJcct9.js"},{"revision":null,"url":"assets/clipboardImage-BfjeQqvl.js"},{"revision":null,"url":"assets/check-Bv-_ogI2.js"},{"revision":null,"url":"assets/auth-BXgzHTGQ.js"},{"revision":null,"url":"assets/add-BNlA9ChB.js"},{"revision":null,"url":"assets/_id_-HdZNQAig.js"},{"revision":null,"url":"assets/_...all_-fO_y6Q3V.js"},{"revision":null,"url":"assets/Wallet-DFU2Wu2N.js"},{"revision":null,"url":"assets/Wallet-Btslu9QV.css"},{"revision":null,"url":"assets/Settings-BQ_UTQAH.css"},{"revision":null,"url":"assets/Settings-B-7qXMya.js"},{"revision":null,"url":"assets/Itinerary-rF8lkQie.js"},{"revision":null,"url":"assets/Itinerary-PxpHEls1.css"},{"revision":null,"url":"assets/FrontendBottomDrawer-DbrIXSZS.js"},{"revision":null,"url":"assets/FrontendBottomDrawer-DVY_ANfP.css"},{"revision":null,"url":"assets/Converter-BuSREI1Z.js"},{"revision":null,"url":"assets/AdminItineraryWorkspace-rGFSHNiS.css"},{"revision":null,"url":"assets/AdminItineraryWorkspace-BwNQ_3fZ.js"},{"revision":null,"url":"assets/AdminItineraryItemForm-Dbdj1a0x.js"},{"revision":null,"url":"assets/AdminDrawer-C5sARTzn.css"},{"revision":null,"url":"assets/AdminDrawer-Bz29k5gD.js"},{"revision":null,"url":"assets/AdminDataTable-B0ybGclJ.js"},{"revision":null,"url":"assets/AdminDataTable-Ar_pQYnc.css"},{"revision":null,"url":"assets/AdminConfigWorkspace-CPMBjYRr.js"},{"revision":"3782339b23eb7ae7622f07fa8a797cba","url":"192.png"},{"revision":"48f42c40e27f65f7bea0b7d9169659b2","url":"512.png"},{"revision":"3fc4f5f73743281eda2eab414a6dc9e2","url":"manifest.webmanifest"}]);L(new cn(rn("/index.html"),{denylist:[/^\/api(?:\/|$)/,/\/[^/?]+\.[^/?]+(?:\?|$)/]}));L(({request:t,url:e})=>t.destination==="image"&&t.mode==="cors"&&e.origin==="https://i.ibb.co",new Ye({cacheName:ya,fetchOptions:{cache:"no-cache"},plugins:[{fetchDidSucceed:async({response:t})=>Ia(t)},new we({maxEntries:160,maxAgeSeconds:60*60*24*30})]}));L(({request:t,url:e})=>t.destination==="image"&&e.origin==="https://i.ibb.co",new un({cacheName:_a,fetchOptions:{cache:"no-cache"},plugins:[{async fetchDidSucceed({response:t}){if(t.type!=="opaque"&&!t.ok)throw new Error(`ImgBB image request failed (${t.status})`);return t}},new et({statuses:[0,200]}),new we({maxEntries:100,maxAgeSeconds:60*60*24*30})]}));L(({url:t})=>t.origin==="https://firebasestorage.googleapis.com",new Ye({cacheName:Ea,plugins:[new we({maxEntries:100,maxAgeSeconds:60*60*24*30}),new et({statuses:[0,200]})]}));const Ca={apiKey:"AIzaSyA30W2hG77pT06xcBjrKbJd66yyEP9jk2U",authDomain:"guidebook-jeju.firebaseapp.com",projectId:"guidebook-jeju",storageBucket:"guidebook-jeju.firebasestorage.app",messagingSenderId:"537972388759",appId:"1:537972388759:web:eb81ce2b9d0db4fab14ad2"},Sa=ct(Ca),Ta=ba(Sa),Aa="itineraryUpdated",Ra="guidebook-sync-signals",Da="/__guidebook_pending_itinerary_sync__",ka=async t=>{await(await caches.open(Ra)).put(Da,new Response(JSON.stringify(t||{}),{headers:{"Content-Type":"application/json"}}))},va=async t=>{const e=await clients.matchAll({type:"window",includeUncontrolled:!0});if(!e.length){await ka(t);return}e.forEach(n=>n.postMessage(t))};wa(Ta,t=>{var s,r,a,i;if(console.log("【Guidebook 背景收到推播】",t),((s=t.data)==null?void 0:s.type)===Aa)return va(t.data);if(t.notification)return;const e=((r=t.data)==null?void 0:r.title)||"旅程新動態",n={body:((a=t.data)==null?void 0:a.body)||"收到一則新訊息",icon:"/192.png",badge:"/192.png",image:(i=t.data)==null?void 0:i.image};self.registration.showNotification(e,n)});
