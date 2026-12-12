try{self["workbox:core:7.3.0"]&&_()}catch{}const Ft=(t,...e)=>{let n=t;return e.length>0&&(n+=` :: ${JSON.stringify(e)}`),n},Ht=Ft;class d extends Error{constructor(e,n){const s=Ht(e,n);super(s),this.name=e,this.details=n}}const m={googleAnalytics:"googleAnalytics",precache:"precache-v2",prefix:"workbox",runtime:"runtime",suffix:typeof registration<"u"?registration.scope:""},Q=t=>[m.prefix,t,m.suffix].filter(e=>e&&e.length>0).join("-"),jt=t=>{for(const e of Object.keys(m))t(e)},z={updateDetails:t=>{jt(e=>{typeof t[e]=="string"&&(m[e]=t[e])})},getGoogleAnalyticsName:t=>t||Q(m.googleAnalytics),getPrecacheName:t=>t||Q(m.precache),getPrefix:()=>m.prefix,getRuntimeName:t=>t||Q(m.runtime),getSuffix:()=>m.suffix};function ke(t,e){const n=e();return t.waitUntil(n),n}try{self["workbox:precaching:7.3.0"]&&_()}catch{}const Kt="__WB_REVISION__";function Wt(t){if(!t)throw new d("add-to-cache-list-unexpected-type",{entry:t});if(typeof t=="string"){const a=new URL(t,location.href);return{cacheKey:a.href,url:a.href}}const{revision:e,url:n}=t;if(!n)throw new d("add-to-cache-list-unexpected-type",{entry:t});if(!e){const a=new URL(n,location.href);return{cacheKey:a.href,url:a.href}}const s=new URL(n,location.href),r=new URL(n,location.href);return s.searchParams.set(Kt,e),{cacheKey:s.href,url:r.href}}class Vt{constructor(){this.updatedURLs=[],this.notUpdatedURLs=[],this.handlerWillStart=async({request:e,state:n})=>{n&&(n.originalRequest=e)},this.cachedResponseWillBeUsed=async({event:e,state:n,cachedResponse:s})=>{if(e.type==="install"&&n&&n.originalRequest&&n.originalRequest instanceof Request){const r=n.originalRequest.url;s?this.notUpdatedURLs.push(r):this.updatedURLs.push(r)}return s}}}class qt{constructor({precacheController:e}){this.cacheKeyWillBeUsed=async({request:n,params:s})=>{const r=(s==null?void 0:s.cacheKey)||this._precacheController.getCacheKeyForURL(n.url);return r?new Request(r,{headers:n.headers}):n},this._precacheController=e}}let O;function zt(){if(O===void 0){const t=new Response("");if("body"in t)try{new Response(t.body),O=!0}catch{O=!1}O=!1}return O}async function Gt(t,e){let n=null;if(t.url&&(n=new URL(t.url).origin),n!==self.location.origin)throw new d("cross-origin-copy-response",{origin:n});const s=t.clone(),a={headers:new Headers(s.headers),status:s.status,statusText:s.statusText},i=zt()?s.body:await s.blob();return new Response(i,a)}const Jt=t=>new URL(String(t),location.href).href.replace(new RegExp(`^${location.origin}`),"");function ve(t,e){const n=new URL(t);for(const s of e)n.searchParams.delete(s);return n.href}async function Yt(t,e,n,s){const r=ve(e.url,n);if(e.url===r)return t.match(e,s);const a=Object.assign(Object.assign({},s),{ignoreSearch:!0}),i=await t.keys(e,a);for(const o of i){const c=ve(o.url,n);if(r===c)return t.match(o,s)}}let Qt=class{constructor(){this.promise=new Promise((e,n)=>{this.resolve=e,this.reject=n})}};const Qe=new Set;async function Xt(){for(const t of Qe)await t()}function Zt(t){return new Promise(e=>setTimeout(e,t))}try{self["workbox:strategies:7.3.0"]&&_()}catch{}function F(t){return typeof t=="string"?new Request(t):t}class en{constructor(e,n){this._cacheKeys={},Object.assign(this,n),this.event=n.event,this._strategy=e,this._handlerDeferred=new Qt,this._extendLifetimePromises=[],this._plugins=[...e.plugins],this._pluginStateMap=new Map;for(const s of this._plugins)this._pluginStateMap.set(s,{});this.event.waitUntil(this._handlerDeferred.promise)}async fetch(e){const{event:n}=this;let s=F(e);if(s.mode==="navigate"&&n instanceof FetchEvent&&n.preloadResponse){const i=await n.preloadResponse;if(i)return i}const r=this.hasCallback("fetchDidFail")?s.clone():null;try{for(const i of this.iterateCallbacks("requestWillFetch"))s=await i({request:s.clone(),event:n})}catch(i){if(i instanceof Error)throw new d("plugin-error-request-will-fetch",{thrownErrorMessage:i.message})}const a=s.clone();try{let i;i=await fetch(s,s.mode==="navigate"?void 0:this._strategy.fetchOptions);for(const o of this.iterateCallbacks("fetchDidSucceed"))i=await o({event:n,request:a,response:i});return i}catch(i){throw r&&await this.runCallbacks("fetchDidFail",{error:i,event:n,originalRequest:r.clone(),request:a.clone()}),i}}async fetchAndCachePut(e){const n=await this.fetch(e),s=n.clone();return this.waitUntil(this.cachePut(e,s)),n}async cacheMatch(e){const n=F(e);let s;const{cacheName:r,matchOptions:a}=this._strategy,i=await this.getCacheKey(n,"read"),o=Object.assign(Object.assign({},a),{cacheName:r});s=await caches.match(i,o);for(const c of this.iterateCallbacks("cachedResponseWillBeUsed"))s=await c({cacheName:r,matchOptions:a,cachedResponse:s,request:i,event:this.event})||void 0;return s}async cachePut(e,n){const s=F(e);await Zt(0);const r=await this.getCacheKey(s,"write");if(!n)throw new d("cache-put-with-no-response",{url:Jt(r.url)});const a=await this._ensureResponseSafeToCache(n);if(!a)return!1;const{cacheName:i,matchOptions:o}=this._strategy,c=await self.caches.open(i),l=this.hasCallback("cacheDidUpdate"),f=l?await Yt(c,r.clone(),["__WB_REVISION__"],o):null;try{await c.put(r,l?a.clone():a)}catch(u){if(u instanceof Error)throw u.name==="QuotaExceededError"&&await Xt(),u}for(const u of this.iterateCallbacks("cacheDidUpdate"))await u({cacheName:i,oldResponse:f,newResponse:a.clone(),request:r,event:this.event});return!0}async getCacheKey(e,n){const s=`${e.url} | ${n}`;if(!this._cacheKeys[s]){let r=e;for(const a of this.iterateCallbacks("cacheKeyWillBeUsed"))r=F(await a({mode:n,request:r,event:this.event,params:this.params}));this._cacheKeys[s]=r}return this._cacheKeys[s]}hasCallback(e){for(const n of this._strategy.plugins)if(e in n)return!0;return!1}async runCallbacks(e,n){for(const s of this.iterateCallbacks(e))await s(n)}*iterateCallbacks(e){for(const n of this._strategy.plugins)if(typeof n[e]=="function"){const s=this._pluginStateMap.get(n);yield a=>{const i=Object.assign(Object.assign({},a),{state:s});return n[e](i)}}}waitUntil(e){return this._extendLifetimePromises.push(e),e}async doneWaiting(){for(;this._extendLifetimePromises.length;){const e=this._extendLifetimePromises.splice(0),s=(await Promise.allSettled(e)).find(r=>r.status==="rejected");if(s)throw s.reason}}destroy(){this._handlerDeferred.resolve(null)}async _ensureResponseSafeToCache(e){let n=e,s=!1;for(const r of this.iterateCallbacks("cacheWillUpdate"))if(n=await r({request:this.request,response:n,event:this.event})||void 0,s=!0,!n)break;return s||n&&n.status!==200&&(n=void 0),n}}class Xe{constructor(e={}){this.cacheName=z.getRuntimeName(e.cacheName),this.plugins=e.plugins||[],this.fetchOptions=e.fetchOptions,this.matchOptions=e.matchOptions}handle(e){const[n]=this.handleAll(e);return n}handleAll(e){e instanceof FetchEvent&&(e={event:e,request:e.request});const n=e.event,s=typeof e.request=="string"?new Request(e.request):e.request,r="params"in e?e.params:void 0,a=new en(this,{event:n,request:s,params:r}),i=this._getResponse(a,s,n),o=this._awaitComplete(i,a,s,n);return[i,o]}async _getResponse(e,n,s){await e.runCallbacks("handlerWillStart",{event:s,request:n});let r;try{if(r=await this._handle(n,e),!r||r.type==="error")throw new d("no-response",{url:n.url})}catch(a){if(a instanceof Error){for(const i of e.iterateCallbacks("handlerDidError"))if(r=await i({error:a,event:s,request:n}),r)break}if(!r)throw a}for(const a of e.iterateCallbacks("handlerWillRespond"))r=await a({event:s,request:n,response:r});return r}async _awaitComplete(e,n,s,r){let a,i;try{a=await e}catch{}try{await n.runCallbacks("handlerDidRespond",{event:r,request:s,response:a}),await n.doneWaiting()}catch(o){o instanceof Error&&(i=o)}if(await n.runCallbacks("handlerDidComplete",{event:r,request:s,response:a,error:i}),n.destroy(),i)throw i}}class y extends Xe{constructor(e={}){e.cacheName=z.getPrecacheName(e.cacheName),super(e),this._fallbackToNetwork=e.fallbackToNetwork!==!1,this.plugins.push(y.copyRedirectedCacheableResponsesPlugin)}async _handle(e,n){const s=await n.cacheMatch(e);return s||(n.event&&n.event.type==="install"?await this._handleInstall(e,n):await this._handleFetch(e,n))}async _handleFetch(e,n){let s;const r=n.params||{};if(this._fallbackToNetwork){const a=r.integrity,i=e.integrity,o=!i||i===a;s=await n.fetch(new Request(e,{integrity:e.mode!=="no-cors"?i||a:void 0})),a&&o&&e.mode!=="no-cors"&&(this._useDefaultCacheabilityPluginIfNeeded(),await n.cachePut(e,s.clone()))}else throw new d("missing-precache-entry",{cacheName:this.cacheName,url:e.url});return s}async _handleInstall(e,n){this._useDefaultCacheabilityPluginIfNeeded();const s=await n.fetch(e);if(!await n.cachePut(e,s.clone()))throw new d("bad-precaching-response",{url:e.url,status:s.status});return s}_useDefaultCacheabilityPluginIfNeeded(){let e=null,n=0;for(const[s,r]of this.plugins.entries())r!==y.copyRedirectedCacheableResponsesPlugin&&(r===y.defaultPrecacheCacheabilityPlugin&&(e=s),r.cacheWillUpdate&&n++);n===0?this.plugins.push(y.defaultPrecacheCacheabilityPlugin):n>1&&e!==null&&this.plugins.splice(e,1)}}y.defaultPrecacheCacheabilityPlugin={async cacheWillUpdate({response:t}){return!t||t.status>=400?null:t}};y.copyRedirectedCacheableResponsesPlugin={async cacheWillUpdate({response:t}){return t.redirected?await Gt(t):t}};class tn{constructor({cacheName:e,plugins:n=[],fallbackToNetwork:s=!0}={}){this._urlsToCacheKeys=new Map,this._urlsToCacheModes=new Map,this._cacheKeysToIntegrities=new Map,this._strategy=new y({cacheName:z.getPrecacheName(e),plugins:[...n,new qt({precacheController:this})],fallbackToNetwork:s}),this.install=this.install.bind(this),this.activate=this.activate.bind(this)}get strategy(){return this._strategy}precache(e){this.addToCacheList(e),this._installAndActiveListenersAdded||(self.addEventListener("install",this.install),self.addEventListener("activate",this.activate),this._installAndActiveListenersAdded=!0)}addToCacheList(e){const n=[];for(const s of e){typeof s=="string"?n.push(s):s&&s.revision===void 0&&n.push(s.url);const{cacheKey:r,url:a}=Wt(s),i=typeof s!="string"&&s.revision?"reload":"default";if(this._urlsToCacheKeys.has(a)&&this._urlsToCacheKeys.get(a)!==r)throw new d("add-to-cache-list-conflicting-entries",{firstEntry:this._urlsToCacheKeys.get(a),secondEntry:r});if(typeof s!="string"&&s.integrity){if(this._cacheKeysToIntegrities.has(r)&&this._cacheKeysToIntegrities.get(r)!==s.integrity)throw new d("add-to-cache-list-conflicting-integrities",{url:a});this._cacheKeysToIntegrities.set(r,s.integrity)}if(this._urlsToCacheKeys.set(a,r),this._urlsToCacheModes.set(a,i),n.length>0){const o=`Workbox is precaching URLs without revision info: ${n.join(", ")}
This is generally NOT safe. Learn more at https://bit.ly/wb-precache`;console.warn(o)}}}install(e){return ke(e,async()=>{const n=new Vt;this.strategy.plugins.push(n);for(const[a,i]of this._urlsToCacheKeys){const o=this._cacheKeysToIntegrities.get(i),c=this._urlsToCacheModes.get(a),l=new Request(a,{integrity:o,cache:c,credentials:"same-origin"});await Promise.all(this.strategy.handleAll({params:{cacheKey:i},request:l,event:e}))}const{updatedURLs:s,notUpdatedURLs:r}=n;return{updatedURLs:s,notUpdatedURLs:r}})}activate(e){return ke(e,async()=>{const n=await self.caches.open(this.strategy.cacheName),s=await n.keys(),r=new Set(this._urlsToCacheKeys.values()),a=[];for(const i of s)r.has(i.url)||(await n.delete(i),a.push(i.url));return{deletedURLs:a}})}getURLsToCacheKeys(){return this._urlsToCacheKeys}getCachedURLs(){return[...this._urlsToCacheKeys.keys()]}getCacheKeyForURL(e){const n=new URL(e,location.href);return this._urlsToCacheKeys.get(n.href)}getIntegrityForCacheKey(e){return this._cacheKeysToIntegrities.get(e)}async matchPrecache(e){const n=e instanceof Request?e.url:e,s=this.getCacheKeyForURL(n);if(s)return(await self.caches.open(this.strategy.cacheName)).match(s)}createHandlerBoundToURL(e){const n=this.getCacheKeyForURL(e);if(!n)throw new d("non-precached-url",{url:e});return s=>(s.request=new Request(e),s.params=Object.assign({cacheKey:n},s.params),this.strategy.handle(s))}}let X;const ge=()=>(X||(X=new tn),X);try{self["workbox:routing:7.3.0"]&&_()}catch{}const Ze="GET",j=t=>t&&typeof t=="object"?t:{handle:t};class k{constructor(e,n,s=Ze){this.handler=j(n),this.match=e,this.method=s}setCatchHandler(e){this.catchHandler=j(e)}}class nn extends k{constructor(e,n,s){const r=({url:a})=>{const i=e.exec(a.href);if(i&&!(a.origin!==location.origin&&i.index!==0))return i.slice(1)};super(r,n,s)}}class sn{constructor(){this._routes=new Map,this._defaultHandlerMap=new Map}get routes(){return this._routes}addFetchListener(){self.addEventListener("fetch",e=>{const{request:n}=e,s=this.handleRequest({request:n,event:e});s&&e.respondWith(s)})}addCacheListener(){self.addEventListener("message",e=>{if(e.data&&e.data.type==="CACHE_URLS"){const{payload:n}=e.data,s=Promise.all(n.urlsToCache.map(r=>{typeof r=="string"&&(r=[r]);const a=new Request(...r);return this.handleRequest({request:a,event:e})}));e.waitUntil(s),e.ports&&e.ports[0]&&s.then(()=>e.ports[0].postMessage(!0))}})}handleRequest({request:e,event:n}){const s=new URL(e.url,location.href);if(!s.protocol.startsWith("http"))return;const r=s.origin===location.origin,{params:a,route:i}=this.findMatchingRoute({event:n,request:e,sameOrigin:r,url:s});let o=i&&i.handler;const c=e.method;if(!o&&this._defaultHandlerMap.has(c)&&(o=this._defaultHandlerMap.get(c)),!o)return;let l;try{l=o.handle({url:s,request:e,event:n,params:a})}catch(u){l=Promise.reject(u)}const f=i&&i.catchHandler;return l instanceof Promise&&(this._catchHandler||f)&&(l=l.catch(async u=>{if(f)try{return await f.handle({url:s,request:e,event:n,params:a})}catch(I){I instanceof Error&&(u=I)}if(this._catchHandler)return this._catchHandler.handle({url:s,request:e,event:n});throw u})),l}findMatchingRoute({url:e,sameOrigin:n,request:s,event:r}){const a=this._routes.get(s.method)||[];for(const i of a){let o;const c=i.match({url:e,sameOrigin:n,request:s,event:r});if(c)return o=c,(Array.isArray(o)&&o.length===0||c.constructor===Object&&Object.keys(c).length===0||typeof c=="boolean")&&(o=void 0),{route:i,params:o}}return{}}setDefaultHandler(e,n=Ze){this._defaultHandlerMap.set(n,j(e))}setCatchHandler(e){this._catchHandler=j(e)}registerRoute(e){this._routes.has(e.method)||this._routes.set(e.method,[]),this._routes.get(e.method).push(e)}unregisterRoute(e){if(!this._routes.has(e.method))throw new d("unregister-route-but-not-found-with-method",{method:e.method});const n=this._routes.get(e.method).indexOf(e);if(n>-1)this._routes.get(e.method).splice(n,1);else throw new d("unregister-route-route-not-registered")}}let P;const rn=()=>(P||(P=new sn,P.addFetchListener(),P.addCacheListener()),P);function L(t,e,n){let s;if(typeof t=="string"){const a=new URL(t,location.href),i=({url:o})=>o.href===a.href;s=new k(i,e,n)}else if(t instanceof RegExp)s=new nn(t,e,n);else if(typeof t=="function")s=new k(t,e,n);else if(t instanceof k)s=t;else throw new d("unsupported-route-type",{moduleName:"workbox-routing",funcName:"registerRoute",paramName:"capture"});return rn().registerRoute(s),s}function an(t,e=[]){for(const n of[...t.searchParams.keys()])e.some(s=>s.test(n))&&t.searchParams.delete(n);return t}function*on(t,{ignoreURLParametersMatching:e=[/^utm_/,/^fbclid$/],directoryIndex:n="index.html",cleanURLs:s=!0,urlManipulation:r}={}){const a=new URL(t,location.href);a.hash="",yield a.href;const i=an(a,e);if(yield i.href,n&&i.pathname.endsWith("/")){const o=new URL(i.href);o.pathname+=n,yield o.href}if(s){const o=new URL(i.href);o.pathname+=".html",yield o.href}if(r){const o=r({url:a});for(const c of o)yield c.href}}class cn extends k{constructor(e,n){const s=({request:r})=>{const a=e.getURLsToCacheKeys();for(const i of on(r.url,n)){const o=a.get(i);if(o){const c=e.getIntegrityForCacheKey(o);return{cacheKey:o,integrity:c}}}};super(s,e.strategy)}}function ln(t){const e=ge(),n=new cn(e,t);L(n)}function hn(t){return ge().createHandlerBoundToURL(t)}function un(t){ge().precache(t)}function dn(t,e){un(t),ln(e)}class fn extends k{constructor(e,{allowlist:n=[/./],denylist:s=[]}={}){super(r=>this._match(r),e),this._allowlist=n,this._denylist=s}_match({url:e,request:n}){if(n&&n.mode!=="navigate")return!1;const s=e.pathname+e.search;for(const r of this._denylist)if(r.test(s))return!1;return!!this._allowlist.some(r=>r.test(s))}}class et extends Xe{async _handle(e,n){let s=await n.cacheMatch(e),r;if(!s)try{s=await n.fetchAndCachePut(e)}catch(a){a instanceof Error&&(r=a)}if(!s)throw new d("no-response",{url:e.url,error:r});return s}}function tt(t){t.then(()=>{})}const pn=(t,e)=>e.some(n=>t instanceof n);let Ne,Me;function gn(){return Ne||(Ne=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function mn(){return Me||(Me=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const nt=new WeakMap,ce=new WeakMap,st=new WeakMap,Z=new WeakMap,me=new WeakMap;function wn(t){const e=new Promise((n,s)=>{const r=()=>{t.removeEventListener("success",a),t.removeEventListener("error",i)},a=()=>{n(w(t.result)),r()},i=()=>{s(t.error),r()};t.addEventListener("success",a),t.addEventListener("error",i)});return e.then(n=>{n instanceof IDBCursor&&nt.set(n,t)}).catch(()=>{}),me.set(e,t),e}function bn(t){if(ce.has(t))return;const e=new Promise((n,s)=>{const r=()=>{t.removeEventListener("complete",a),t.removeEventListener("error",i),t.removeEventListener("abort",i)},a=()=>{n(),r()},i=()=>{s(t.error||new DOMException("AbortError","AbortError")),r()};t.addEventListener("complete",a),t.addEventListener("error",i),t.addEventListener("abort",i)});ce.set(t,e)}let le={get(t,e,n){if(t instanceof IDBTransaction){if(e==="done")return ce.get(t);if(e==="objectStoreNames")return t.objectStoreNames||st.get(t);if(e==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return w(t[e])},set(t,e,n){return t[e]=n,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function yn(t){le=t(le)}function _n(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...n){const s=t.call(ee(this),e,...n);return st.set(s,e.sort?e.sort():[e]),w(s)}:mn().includes(t)?function(...e){return t.apply(ee(this),e),w(nt.get(this))}:function(...e){return w(t.apply(ee(this),e))}}function En(t){return typeof t=="function"?_n(t):(t instanceof IDBTransaction&&bn(t),pn(t,gn())?new Proxy(t,le):t)}function w(t){if(t instanceof IDBRequest)return wn(t);if(Z.has(t))return Z.get(t);const e=En(t);return e!==t&&(Z.set(t,e),me.set(e,t)),e}const ee=t=>me.get(t);function U(t,e,{blocked:n,upgrade:s,blocking:r,terminated:a}={}){const i=indexedDB.open(t,e),o=w(i);return s&&i.addEventListener("upgradeneeded",c=>{s(w(i.result),c.oldVersion,c.newVersion,w(i.transaction),c)}),n&&i.addEventListener("blocked",c=>n(c.oldVersion,c.newVersion,c)),o.then(c=>{a&&c.addEventListener("close",()=>a()),r&&c.addEventListener("versionchange",l=>r(l.oldVersion,l.newVersion,l))}).catch(()=>{}),o}function H(t,{blocked:e}={}){const n=indexedDB.deleteDatabase(t);return e&&n.addEventListener("blocked",s=>e(s.oldVersion,s)),w(n).then(()=>{})}const In=["get","getKey","getAll","getAllKeys","count"],Cn=["put","add","delete","clear"],te=new Map;function Oe(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if(te.get(e))return te.get(e);const n=e.replace(/FromIndex$/,""),s=e!==n,r=Cn.includes(n);if(!(n in(s?IDBIndex:IDBObjectStore).prototype)||!(r||In.includes(n)))return;const a=async function(i,...o){const c=this.transaction(i,r?"readwrite":"readonly");let l=c.store;return s&&(l=l.index(o.shift())),(await Promise.all([l[n](...o),r&&c.done]))[0]};return te.set(e,a),a}yn(t=>({...t,get:(e,n,s)=>Oe(e,n)||t.get(e,n,s),has:(e,n)=>!!Oe(e,n)||t.has(e,n)}));try{self["workbox:expiration:7.3.0"]&&_()}catch{}const Sn="workbox-expiration",x="cache-entries",Pe=t=>{const e=new URL(t,location.href);return e.hash="",e.href};class Tn{constructor(e){this._db=null,this._cacheName=e}_upgradeDb(e){const n=e.createObjectStore(x,{keyPath:"id"});n.createIndex("cacheName","cacheName",{unique:!1}),n.createIndex("timestamp","timestamp",{unique:!1})}_upgradeDbAndDeleteOldDbs(e){this._upgradeDb(e),this._cacheName&&H(this._cacheName)}async setTimestamp(e,n){e=Pe(e);const s={url:e,timestamp:n,cacheName:this._cacheName,id:this._getId(e)},a=(await this.getDb()).transaction(x,"readwrite",{durability:"relaxed"});await a.store.put(s),await a.done}async getTimestamp(e){const s=await(await this.getDb()).get(x,this._getId(e));return s==null?void 0:s.timestamp}async expireEntries(e,n){const s=await this.getDb();let r=await s.transaction(x).store.index("timestamp").openCursor(null,"prev");const a=[];let i=0;for(;r;){const c=r.value;c.cacheName===this._cacheName&&(e&&c.timestamp<e||n&&i>=n?a.push(r.value):i++),r=await r.continue()}const o=[];for(const c of a)await s.delete(x,c.id),o.push(c.url);return o}_getId(e){return this._cacheName+"|"+Pe(e)}async getDb(){return this._db||(this._db=await U(Sn,1,{upgrade:this._upgradeDbAndDeleteOldDbs.bind(this)})),this._db}}class Rn{constructor(e,n={}){this._isRunning=!1,this._rerunRequested=!1,this._maxEntries=n.maxEntries,this._maxAgeSeconds=n.maxAgeSeconds,this._matchOptions=n.matchOptions,this._cacheName=e,this._timestampModel=new Tn(e)}async expireEntries(){if(this._isRunning){this._rerunRequested=!0;return}this._isRunning=!0;const e=this._maxAgeSeconds?Date.now()-this._maxAgeSeconds*1e3:0,n=await this._timestampModel.expireEntries(e,this._maxEntries),s=await self.caches.open(this._cacheName);for(const r of n)await s.delete(r,this._matchOptions);this._isRunning=!1,this._rerunRequested&&(this._rerunRequested=!1,tt(this.expireEntries()))}async updateTimestamp(e){await this._timestampModel.setTimestamp(e,Date.now())}async isURLExpired(e){if(this._maxAgeSeconds){const n=await this._timestampModel.getTimestamp(e),s=Date.now()-this._maxAgeSeconds*1e3;return n!==void 0?n<s:!0}else return!1}async delete(){this._rerunRequested=!1,await this._timestampModel.expireEntries(1/0)}}function An(t){Qe.add(t)}class we{constructor(e={}){this.cachedResponseWillBeUsed=async({event:n,request:s,cacheName:r,cachedResponse:a})=>{if(!a)return null;const i=this._isResponseDateFresh(a),o=this._getCacheExpiration(r);tt(o.expireEntries());const c=o.updateTimestamp(s.url);if(n)try{n.waitUntil(c)}catch{}return i?a:null},this.cacheDidUpdate=async({cacheName:n,request:s})=>{const r=this._getCacheExpiration(n);await r.updateTimestamp(s.url),await r.expireEntries()},this._config=e,this._maxAgeSeconds=e.maxAgeSeconds,this._cacheExpirations=new Map,e.purgeOnQuotaError&&An(()=>this.deleteCacheAndMetadata())}_getCacheExpiration(e){if(e===z.getRuntimeName())throw new d("expire-custom-caches-only");let n=this._cacheExpirations.get(e);return n||(n=new Rn(e,this._config),this._cacheExpirations.set(e,n)),n}_isResponseDateFresh(e){if(!this._maxAgeSeconds)return!0;const n=this._getDateHeaderTimestamp(e);if(n===null)return!0;const s=Date.now();return n>=s-this._maxAgeSeconds*1e3}_getDateHeaderTimestamp(e){if(!e.headers.has("date"))return null;const n=e.headers.get("date"),r=new Date(n).getTime();return isNaN(r)?null:r}async deleteCacheAndMetadata(){for(const[e,n]of this._cacheExpirations)await self.caches.delete(e),await n.delete();this._cacheExpirations=new Map}}try{self["workbox:cacheable-response:7.3.0"]&&_()}catch{}class Dn{constructor(e={}){this._statuses=e.statuses,this._headers=e.headers}isResponseCacheable(e){let n=!0;return this._statuses&&(n=this._statuses.includes(e.status)),this._headers&&n&&(n=Object.keys(this._headers).some(s=>e.headers.get(s)===this._headers[s])),n}}class rt{constructor(e){this.cacheWillUpdate=async({response:n})=>this._cacheableResponse.isResponseCacheable(n)?n:null,this._cacheableResponse=new Dn(e)}}function kn(){self.addEventListener("activate",()=>self.clients.claim())}const vn=()=>{};var xe={};/**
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
 */const at=function(t){const e=[];let n=0;for(let s=0;s<t.length;s++){let r=t.charCodeAt(s);r<128?e[n++]=r:r<2048?(e[n++]=r>>6|192,e[n++]=r&63|128):(r&64512)===55296&&s+1<t.length&&(t.charCodeAt(s+1)&64512)===56320?(r=65536+((r&1023)<<10)+(t.charCodeAt(++s)&1023),e[n++]=r>>18|240,e[n++]=r>>12&63|128,e[n++]=r>>6&63|128,e[n++]=r&63|128):(e[n++]=r>>12|224,e[n++]=r>>6&63|128,e[n++]=r&63|128)}return e},Nn=function(t){const e=[];let n=0,s=0;for(;n<t.length;){const r=t[n++];if(r<128)e[s++]=String.fromCharCode(r);else if(r>191&&r<224){const a=t[n++];e[s++]=String.fromCharCode((r&31)<<6|a&63)}else if(r>239&&r<365){const a=t[n++],i=t[n++],o=t[n++],c=((r&7)<<18|(a&63)<<12|(i&63)<<6|o&63)-65536;e[s++]=String.fromCharCode(55296+(c>>10)),e[s++]=String.fromCharCode(56320+(c&1023))}else{const a=t[n++],i=t[n++];e[s++]=String.fromCharCode((r&15)<<12|(a&63)<<6|i&63)}}return e.join("")},it={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();const n=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let r=0;r<t.length;r+=3){const a=t[r],i=r+1<t.length,o=i?t[r+1]:0,c=r+2<t.length,l=c?t[r+2]:0,f=a>>2,u=(a&3)<<4|o>>4;let I=(o&15)<<2|l>>6,$=l&63;c||($=64,i||(I=64)),s.push(n[f],n[u],n[I],n[$])}return s.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(at(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):Nn(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();const n=e?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let r=0;r<t.length;){const a=n[t.charAt(r++)],o=r<t.length?n[t.charAt(r)]:0;++r;const l=r<t.length?n[t.charAt(r)]:64;++r;const u=r<t.length?n[t.charAt(r)]:64;if(++r,a==null||o==null||l==null||u==null)throw new Mn;const I=a<<2|o>>4;if(s.push(I),l!==64){const $=o<<4&240|l>>2;if(s.push($),u!==64){const $t=l<<6&192|u;s.push($t)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}};class Mn extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const On=function(t){const e=at(t);return it.encodeByteArray(e,!0)},ot=function(t){return On(t).replace(/\./g,"")},Pn=function(t){try{return it.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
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
 */function xn(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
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
 */const Bn=()=>xn().__FIREBASE_DEFAULTS__,Ln=()=>{if(typeof process>"u"||typeof xe>"u")return;const t=xe.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},Un=()=>{if(typeof document>"u")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=t&&Pn(t[1]);return e&&JSON.parse(e)},$n=()=>{try{return vn()||Bn()||Ln()||Un()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}},ct=()=>{var t;return(t=$n())==null?void 0:t.config};/**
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
 */class Fn{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,n)=>{this.resolve=e,this.reject=n})}wrapCallback(e){return(n,s)=>{n?this.reject(n):this.resolve(s),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(n):e(n,s))}}}function lt(){try{return typeof indexedDB=="object"}catch{return!1}}function ht(){return new Promise((t,e)=>{try{let n=!0;const s="validate-browser-context-for-indexeddb-analytics-module",r=self.indexedDB.open(s);r.onsuccess=()=>{r.result.close(),n||self.indexedDB.deleteDatabase(s),t(!0)},r.onupgradeneeded=()=>{n=!1},r.onerror=()=>{var a;e(((a=r.error)==null?void 0:a.message)||"")}}catch(n){e(n)}})}/**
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
 */const Hn="FirebaseError";class M extends Error{constructor(e,n,s){super(n),this.code=e,this.customData=s,this.name=Hn,Object.setPrototypeOf(this,M.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,G.prototype.create)}}class G{constructor(e,n,s){this.service=e,this.serviceName=n,this.errors=s}create(e,...n){const s=n[0]||{},r=`${this.service}/${e}`,a=this.errors[e],i=a?jn(a,s):"Error",o=`${this.serviceName}: ${i} (${r}).`;return new M(r,o,s)}}function jn(t,e){return t.replace(Kn,(n,s)=>{const r=e[s];return r!=null?String(r):`<${s}?>`})}const Kn=/\{\$([^}]+)}/g;function he(t,e){if(t===e)return!0;const n=Object.keys(t),s=Object.keys(e);for(const r of n){if(!s.includes(r))return!1;const a=t[r],i=e[r];if(Be(a)&&Be(i)){if(!he(a,i))return!1}else if(a!==i)return!1}for(const r of s)if(!n.includes(r))return!1;return!0}function Be(t){return t!==null&&typeof t=="object"}/**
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
 */function ut(t){return t&&t._delegate?t._delegate:t}class T{constructor(e,n,s){this.name=e,this.instanceFactory=n,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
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
 */class Wn{constructor(e,n){this.name=e,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const n=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(n)){const s=new Fn;if(this.instancesDeferred.set(n,s),this.isInitialized(n)||this.shouldAutoInitialize())try{const r=this.getOrInitializeService({instanceIdentifier:n});r&&s.resolve(r)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(e){const n=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),s=(e==null?void 0:e.optional)??!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(r){if(s)return null;throw r}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(qn(e))try{this.getOrInitializeService({instanceIdentifier:C})}catch{}for(const[n,s]of this.instancesDeferred.entries()){const r=this.normalizeInstanceIdentifier(n);try{const a=this.getOrInitializeService({instanceIdentifier:r});s.resolve(a)}catch{}}}}clearInstance(e=C){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...e.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=C){return this.instances.has(e)}getOptions(e=C){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:n={}}=e,s=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const r=this.getOrInitializeService({instanceIdentifier:s,options:n});for(const[a,i]of this.instancesDeferred.entries()){const o=this.normalizeInstanceIdentifier(a);s===o&&i.resolve(r)}return r}onInit(e,n){const s=this.normalizeInstanceIdentifier(n),r=this.onInitCallbacks.get(s)??new Set;r.add(e),this.onInitCallbacks.set(s,r);const a=this.instances.get(s);return a&&e(a,s),()=>{r.delete(e)}}invokeOnInitCallbacks(e,n){const s=this.onInitCallbacks.get(n);if(s)for(const r of s)try{r(e,n)}catch{}}getOrInitializeService({instanceIdentifier:e,options:n={}}){let s=this.instances.get(e);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:Vn(e),options:n}),this.instances.set(e,s),this.instancesOptions.set(e,n),this.invokeOnInitCallbacks(s,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,s)}catch{}return s||null}normalizeInstanceIdentifier(e=C){return this.component?this.component.multipleInstances?e:C:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function Vn(t){return t===C?void 0:t}function qn(t){return t.instantiationMode==="EAGER"}/**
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
 */class zn{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const n=this.getProvider(e.name);if(n.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);n.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const n=new Wn(e,this);return this.providers.set(e,n),n}getProviders(){return Array.from(this.providers.values())}}/**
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
 */var h;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(h||(h={}));const Gn={debug:h.DEBUG,verbose:h.VERBOSE,info:h.INFO,warn:h.WARN,error:h.ERROR,silent:h.SILENT},Jn=h.INFO,Yn={[h.DEBUG]:"log",[h.VERBOSE]:"log",[h.INFO]:"info",[h.WARN]:"warn",[h.ERROR]:"error"},Qn=(t,e,...n)=>{if(e<t.logLevel)return;const s=new Date().toISOString(),r=Yn[e];if(r)console[r](`[${s}]  ${t.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Xn{constructor(e){this.name=e,this._logLevel=Jn,this._logHandler=Qn,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in h))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?Gn[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,h.DEBUG,...e),this._logHandler(this,h.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,h.VERBOSE,...e),this._logHandler(this,h.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,h.INFO,...e),this._logHandler(this,h.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,h.WARN,...e),this._logHandler(this,h.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,h.ERROR,...e),this._logHandler(this,h.ERROR,...e)}}/**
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
 */class Zn{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(es(n)){const s=n.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(n=>n).join(" ")}}function es(t){const e=t.getComponent();return(e==null?void 0:e.type)==="VERSION"}const ue="@firebase/app",Le="0.14.8";/**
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
 */const b=new Xn("@firebase/app"),ts="@firebase/app-compat",ns="@firebase/analytics-compat",ss="@firebase/analytics",rs="@firebase/app-check-compat",as="@firebase/app-check",is="@firebase/auth",os="@firebase/auth-compat",cs="@firebase/database",ls="@firebase/data-connect",hs="@firebase/database-compat",us="@firebase/functions",ds="@firebase/functions-compat",fs="@firebase/installations",ps="@firebase/installations-compat",gs="@firebase/messaging",ms="@firebase/messaging-compat",ws="@firebase/performance",bs="@firebase/performance-compat",ys="@firebase/remote-config",_s="@firebase/remote-config-compat",Es="@firebase/storage",Is="@firebase/storage-compat",Cs="@firebase/firestore",Ss="@firebase/ai",Ts="@firebase/firestore-compat",Rs="firebase";/**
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
 */const de="[DEFAULT]",As={[ue]:"fire-core",[ts]:"fire-core-compat",[ss]:"fire-analytics",[ns]:"fire-analytics-compat",[as]:"fire-app-check",[rs]:"fire-app-check-compat",[is]:"fire-auth",[os]:"fire-auth-compat",[cs]:"fire-rtdb",[ls]:"fire-data-connect",[hs]:"fire-rtdb-compat",[us]:"fire-fn",[ds]:"fire-fn-compat",[fs]:"fire-iid",[ps]:"fire-iid-compat",[gs]:"fire-fcm",[ms]:"fire-fcm-compat",[ws]:"fire-perf",[bs]:"fire-perf-compat",[ys]:"fire-rc",[_s]:"fire-rc-compat",[Es]:"fire-gcs",[Is]:"fire-gcs-compat",[Cs]:"fire-fst",[Ts]:"fire-fst-compat",[Ss]:"fire-vertex","fire-js":"fire-js",[Rs]:"fire-js-all"};/**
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
 */const K=new Map,Ds=new Map,fe=new Map;function Ue(t,e){try{t.container.addComponent(e)}catch(n){b.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,n)}}function N(t){const e=t.name;if(fe.has(e))return b.debug(`There were multiple attempts to register component ${e}.`),!1;fe.set(e,t);for(const n of K.values())Ue(n,t);for(const n of Ds.values())Ue(n,t);return!0}function be(t,e){const n=t.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),t.container.getProvider(e)}/**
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
 */const ks={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},E=new G("app","Firebase",ks);/**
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
 */class vs{constructor(e,n,s){this._isDeleted=!1,this._options={...e},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new T("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw E.create("app-deleted",{appName:this._name})}}function dt(t,e={}){let n=t;typeof e!="object"&&(e={name:e});const s={name:de,automaticDataCollectionEnabled:!0,...e},r=s.name;if(typeof r!="string"||!r)throw E.create("bad-app-name",{appName:String(r)});if(n||(n=ct()),!n)throw E.create("no-options");const a=K.get(r);if(a){if(he(n,a.options)&&he(s,a.config))return a;throw E.create("duplicate-app",{appName:r})}const i=new zn(r);for(const c of fe.values())i.addComponent(c);const o=new vs(n,s,i);return K.set(r,o),o}function Ns(t=de){const e=K.get(t);if(!e&&t===de&&ct())return dt();if(!e)throw E.create("no-app",{appName:t});return e}function v(t,e,n){let s=As[t]??t;n&&(s+=`-${n}`);const r=s.match(/\s|\//),a=e.match(/\s|\//);if(r||a){const i=[`Unable to register library "${s}" with version "${e}":`];r&&i.push(`library name "${s}" contains illegal characters (whitespace or "/")`),r&&a&&i.push("and"),a&&i.push(`version name "${e}" contains illegal characters (whitespace or "/")`),b.warn(i.join(" "));return}N(new T(`${s}-version`,()=>({library:s,version:e}),"VERSION"))}/**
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
 */const Ms="firebase-heartbeat-database",Os=1,B="firebase-heartbeat-store";let ne=null;function ft(){return ne||(ne=U(Ms,Os,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(B)}catch(n){console.warn(n)}}}}).catch(t=>{throw E.create("idb-open",{originalErrorMessage:t.message})})),ne}async function Ps(t){try{const n=(await ft()).transaction(B),s=await n.objectStore(B).get(pt(t));return await n.done,s}catch(e){if(e instanceof M)b.warn(e.message);else{const n=E.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});b.warn(n.message)}}}async function $e(t,e){try{const s=(await ft()).transaction(B,"readwrite");await s.objectStore(B).put(e,pt(t)),await s.done}catch(n){if(n instanceof M)b.warn(n.message);else{const s=E.create("idb-set",{originalErrorMessage:n==null?void 0:n.message});b.warn(s.message)}}}function pt(t){return`${t.name}!${t.options.appId}`}/**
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
 */const xs=1024,Bs=30;class Ls{constructor(e){this.container=e,this._heartbeatsCache=null;const n=this.container.getProvider("app").getImmediate();this._storage=new $s(n),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){var e,n;try{const r=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),a=Fe();if(((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((n=this._heartbeatsCache)==null?void 0:n.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===a||this._heartbeatsCache.heartbeats.some(i=>i.date===a))return;if(this._heartbeatsCache.heartbeats.push({date:a,agent:r}),this._heartbeatsCache.heartbeats.length>Bs){const i=Fs(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(i,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(s){b.warn(s)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const n=Fe(),{heartbeatsToSend:s,unsentEntries:r}=Us(this._heartbeatsCache.heartbeats),a=ot(JSON.stringify({version:2,heartbeats:s}));return this._heartbeatsCache.lastSentHeartbeatDate=n,r.length>0?(this._heartbeatsCache.heartbeats=r,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),a}catch(n){return b.warn(n),""}}}function Fe(){return new Date().toISOString().substring(0,10)}function Us(t,e=xs){const n=[];let s=t.slice();for(const r of t){const a=n.find(i=>i.agent===r.agent);if(a){if(a.dates.push(r.date),He(n)>e){a.dates.pop();break}}else if(n.push({agent:r.agent,dates:[r.date]}),He(n)>e){n.pop();break}s=s.slice(1)}return{heartbeatsToSend:n,unsentEntries:s}}class $s{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return lt()?ht().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const n=await Ps(this.app);return n!=null&&n.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const s=await this.read();return $e(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const s=await this.read();return $e(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:[...s.heartbeats,...e.heartbeats]})}else return}}function He(t){return ot(JSON.stringify({version:2,heartbeats:t})).length}function Fs(t){if(t.length===0)return-1;let e=0,n=t[0].date;for(let s=1;s<t.length;s++)t[s].date<n&&(n=t[s].date,e=s);return e}/**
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
 */function Hs(t){N(new T("platform-logger",e=>new Zn(e),"PRIVATE")),N(new T("heartbeat",e=>new Ls(e),"PRIVATE")),v(ue,Le,t),v(ue,Le,"esm2020"),v("fire-js","")}Hs("");var js="firebase",Ks="12.9.0";/**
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
 */v(js,Ks,"app");const gt="@firebase/installations",ye="0.6.19";/**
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
 */const mt=1e4,wt=`w:${ye}`,bt="FIS_v2",Ws="https://firebaseinstallations.googleapis.com/v1",Vs=60*60*1e3,qs="installations",zs="Installations";/**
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
 */const Gs={"missing-app-config-values":'Missing App configuration value: "{$valueName}"',"not-registered":"Firebase Installation is not registered.","installation-not-found":"Firebase Installation not found.","request-failed":'{$requestName} request failed with error "{$serverCode} {$serverStatus}: {$serverMessage}"',"app-offline":"Could not process request. Application offline.","delete-pending-registration":"Can't delete installation while there is a pending registration request."},R=new G(qs,zs,Gs);function yt(t){return t instanceof M&&t.code.includes("request-failed")}/**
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
 */function _t({projectId:t}){return`${Ws}/projects/${t}/installations`}function Et(t){return{token:t.token,requestStatus:2,expiresIn:Ys(t.expiresIn),creationTime:Date.now()}}async function It(t,e){const s=(await e.json()).error;return R.create("request-failed",{requestName:t,serverCode:s.code,serverMessage:s.message,serverStatus:s.status})}function Ct({apiKey:t}){return new Headers({"Content-Type":"application/json",Accept:"application/json","x-goog-api-key":t})}function Js(t,{refreshToken:e}){const n=Ct(t);return n.append("Authorization",Qs(e)),n}async function St(t){const e=await t();return e.status>=500&&e.status<600?t():e}function Ys(t){return Number(t.replace("s","000"))}function Qs(t){return`${bt} ${t}`}/**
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
 */async function Xs({appConfig:t,heartbeatServiceProvider:e},{fid:n}){const s=_t(t),r=Ct(t),a=e.getImmediate({optional:!0});if(a){const l=await a.getHeartbeatsHeader();l&&r.append("x-firebase-client",l)}const i={fid:n,authVersion:bt,appId:t.appId,sdkVersion:wt},o={method:"POST",headers:r,body:JSON.stringify(i)},c=await St(()=>fetch(s,o));if(c.ok){const l=await c.json();return{fid:l.fid||n,registrationStatus:2,refreshToken:l.refreshToken,authToken:Et(l.authToken)}}else throw await It("Create Installation",c)}/**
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
 */function Tt(t){return new Promise(e=>{setTimeout(e,t)})}/**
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
 */function Zs(t){return btoa(String.fromCharCode(...t)).replace(/\+/g,"-").replace(/\//g,"_")}/**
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
 */const er=/^[cdef][\w-]{21}$/,pe="";function tr(){try{const t=new Uint8Array(17);(self.crypto||self.msCrypto).getRandomValues(t),t[0]=112+t[0]%16;const n=nr(t);return er.test(n)?n:pe}catch{return pe}}function nr(t){return Zs(t).substr(0,22)}/**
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
 */const Rt=new Map;function At(t,e){const n=J(t);Dt(n,e),sr(n,e)}function Dt(t,e){const n=Rt.get(t);if(n)for(const s of n)s(e)}function sr(t,e){const n=rr();n&&n.postMessage({key:t,fid:e}),ar()}let S=null;function rr(){return!S&&"BroadcastChannel"in self&&(S=new BroadcastChannel("[Firebase] FID Change"),S.onmessage=t=>{Dt(t.data.key,t.data.fid)}),S}function ar(){Rt.size===0&&S&&(S.close(),S=null)}/**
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
 */const ir="firebase-installations-database",or=1,A="firebase-installations-store";let se=null;function _e(){return se||(se=U(ir,or,{upgrade:(t,e)=>{switch(e){case 0:t.createObjectStore(A)}}})),se}async function W(t,e){const n=J(t),r=(await _e()).transaction(A,"readwrite"),a=r.objectStore(A),i=await a.get(n);return await a.put(e,n),await r.done,(!i||i.fid!==e.fid)&&At(t,e.fid),e}async function kt(t){const e=J(t),s=(await _e()).transaction(A,"readwrite");await s.objectStore(A).delete(e),await s.done}async function Y(t,e){const n=J(t),r=(await _e()).transaction(A,"readwrite"),a=r.objectStore(A),i=await a.get(n),o=e(i);return o===void 0?await a.delete(n):await a.put(o,n),await r.done,o&&(!i||i.fid!==o.fid)&&At(t,o.fid),o}/**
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
 */async function Ee(t){let e;const n=await Y(t.appConfig,s=>{const r=cr(s),a=lr(t,r);return e=a.registrationPromise,a.installationEntry});return n.fid===pe?{installationEntry:await e}:{installationEntry:n,registrationPromise:e}}function cr(t){const e=t||{fid:tr(),registrationStatus:0};return vt(e)}function lr(t,e){if(e.registrationStatus===0){if(!navigator.onLine){const r=Promise.reject(R.create("app-offline"));return{installationEntry:e,registrationPromise:r}}const n={fid:e.fid,registrationStatus:1,registrationTime:Date.now()},s=hr(t,n);return{installationEntry:n,registrationPromise:s}}else return e.registrationStatus===1?{installationEntry:e,registrationPromise:ur(t)}:{installationEntry:e}}async function hr(t,e){try{const n=await Xs(t,e);return W(t.appConfig,n)}catch(n){throw yt(n)&&n.customData.serverCode===409?await kt(t.appConfig):await W(t.appConfig,{fid:e.fid,registrationStatus:0}),n}}async function ur(t){let e=await je(t.appConfig);for(;e.registrationStatus===1;)await Tt(100),e=await je(t.appConfig);if(e.registrationStatus===0){const{installationEntry:n,registrationPromise:s}=await Ee(t);return s||n}return e}function je(t){return Y(t,e=>{if(!e)throw R.create("installation-not-found");return vt(e)})}function vt(t){return dr(t)?{fid:t.fid,registrationStatus:0}:t}function dr(t){return t.registrationStatus===1&&t.registrationTime+mt<Date.now()}/**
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
 */async function fr({appConfig:t,heartbeatServiceProvider:e},n){const s=pr(t,n),r=Js(t,n),a=e.getImmediate({optional:!0});if(a){const l=await a.getHeartbeatsHeader();l&&r.append("x-firebase-client",l)}const i={installation:{sdkVersion:wt,appId:t.appId}},o={method:"POST",headers:r,body:JSON.stringify(i)},c=await St(()=>fetch(s,o));if(c.ok){const l=await c.json();return Et(l)}else throw await It("Generate Auth Token",c)}function pr(t,{fid:e}){return`${_t(t)}/${e}/authTokens:generate`}/**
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
 */async function Ie(t,e=!1){let n;const s=await Y(t.appConfig,a=>{if(!Nt(a))throw R.create("not-registered");const i=a.authToken;if(!e&&wr(i))return a;if(i.requestStatus===1)return n=gr(t,e),a;{if(!navigator.onLine)throw R.create("app-offline");const o=yr(a);return n=mr(t,o),o}});return n?await n:s.authToken}async function gr(t,e){let n=await Ke(t.appConfig);for(;n.authToken.requestStatus===1;)await Tt(100),n=await Ke(t.appConfig);const s=n.authToken;return s.requestStatus===0?Ie(t,e):s}function Ke(t){return Y(t,e=>{if(!Nt(e))throw R.create("not-registered");const n=e.authToken;return _r(n)?{...e,authToken:{requestStatus:0}}:e})}async function mr(t,e){try{const n=await fr(t,e),s={...e,authToken:n};return await W(t.appConfig,s),n}catch(n){if(yt(n)&&(n.customData.serverCode===401||n.customData.serverCode===404))await kt(t.appConfig);else{const s={...e,authToken:{requestStatus:0}};await W(t.appConfig,s)}throw n}}function Nt(t){return t!==void 0&&t.registrationStatus===2}function wr(t){return t.requestStatus===2&&!br(t)}function br(t){const e=Date.now();return e<t.creationTime||t.creationTime+t.expiresIn<e+Vs}function yr(t){const e={requestStatus:1,requestTime:Date.now()};return{...t,authToken:e}}function _r(t){return t.requestStatus===1&&t.requestTime+mt<Date.now()}/**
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
 */async function Er(t){const e=t,{installationEntry:n,registrationPromise:s}=await Ee(e);return s?s.catch(console.error):Ie(e).catch(console.error),n.fid}/**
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
 */async function Ir(t,e=!1){const n=t;return await Cr(n),(await Ie(n,e)).token}async function Cr(t){const{registrationPromise:e}=await Ee(t);e&&await e}/**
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
 */function Sr(t){if(!t||!t.options)throw re("App Configuration");if(!t.name)throw re("App Name");const e=["projectId","apiKey","appId"];for(const n of e)if(!t.options[n])throw re(n);return{appName:t.name,projectId:t.options.projectId,apiKey:t.options.apiKey,appId:t.options.appId}}function re(t){return R.create("missing-app-config-values",{valueName:t})}/**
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
 */const Mt="installations",Tr="installations-internal",Rr=t=>{const e=t.getProvider("app").getImmediate(),n=Sr(e),s=be(e,"heartbeat");return{app:e,appConfig:n,heartbeatServiceProvider:s,_delete:()=>Promise.resolve()}},Ar=t=>{const e=t.getProvider("app").getImmediate(),n=be(e,Mt).getImmediate();return{getId:()=>Er(n),getToken:r=>Ir(n,r)}};function Dr(){N(new T(Mt,Rr,"PUBLIC")),N(new T(Tr,Ar,"PRIVATE"))}Dr();v(gt,ye);v(gt,ye,"esm2020");/**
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
 */const Ot="BDOU99-h67HcA6JeFXHbSNMu7e2yNNu3RzoMj8TM4W88jITfq7ZmPvIM1Iv-4_l2LxQcYwhqby2xGpWwzjfAnG4",kr="https://fcmregistrations.googleapis.com/v1",Pt="FCM_MSG",vr="google.c.a.c_id",Nr=3,Mr=1;var V;(function(t){t[t.DATA_MESSAGE=1]="DATA_MESSAGE",t[t.DISPLAY_NOTIFICATION=3]="DISPLAY_NOTIFICATION"})(V||(V={}));/**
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
 */function g(t){const e=new Uint8Array(t);return btoa(String.fromCharCode(...e)).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_")}function Or(t){const e="=".repeat((4-t.length%4)%4),n=(t+e).replace(/\-/g,"+").replace(/_/g,"/"),s=atob(n),r=new Uint8Array(s.length);for(let a=0;a<s.length;++a)r[a]=s.charCodeAt(a);return r}/**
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
 */const ae="fcm_token_details_db",Pr=5,We="fcm_token_object_Store";async function xr(t){if("databases"in indexedDB&&!(await indexedDB.databases()).map(a=>a.name).includes(ae))return null;let e=null;return(await U(ae,Pr,{upgrade:async(s,r,a,i)=>{if(r<2||!s.objectStoreNames.contains(We))return;const o=i.objectStore(We),c=await o.index("fcmSenderId").get(t);if(await o.clear(),!!c){if(r===2){const l=c;if(!l.auth||!l.p256dh||!l.endpoint)return;e={token:l.fcmToken,createTime:l.createTime??Date.now(),subscriptionOptions:{auth:l.auth,p256dh:l.p256dh,endpoint:l.endpoint,swScope:l.swScope,vapidKey:typeof l.vapidKey=="string"?l.vapidKey:g(l.vapidKey)}}}else if(r===3){const l=c;e={token:l.fcmToken,createTime:l.createTime,subscriptionOptions:{auth:g(l.auth),p256dh:g(l.p256dh),endpoint:l.endpoint,swScope:l.swScope,vapidKey:g(l.vapidKey)}}}else if(r===4){const l=c;e={token:l.fcmToken,createTime:l.createTime,subscriptionOptions:{auth:g(l.auth),p256dh:g(l.p256dh),endpoint:l.endpoint,swScope:l.swScope,vapidKey:g(l.vapidKey)}}}}}})).close(),await H(ae),await H("fcm_vapid_details_db"),await H("undefined"),Br(e)?e:null}function Br(t){if(!t||!t.subscriptionOptions)return!1;const{subscriptionOptions:e}=t;return typeof t.createTime=="number"&&t.createTime>0&&typeof t.token=="string"&&t.token.length>0&&typeof e.auth=="string"&&e.auth.length>0&&typeof e.p256dh=="string"&&e.p256dh.length>0&&typeof e.endpoint=="string"&&e.endpoint.length>0&&typeof e.swScope=="string"&&e.swScope.length>0&&typeof e.vapidKey=="string"&&e.vapidKey.length>0}/**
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
 */const Lr="firebase-messaging-database",Ur=1,D="firebase-messaging-store";let ie=null;function Ce(){return ie||(ie=U(Lr,Ur,{upgrade:(t,e)=>{switch(e){case 0:t.createObjectStore(D)}}})),ie}async function Se(t){const e=Re(t),s=await(await Ce()).transaction(D).objectStore(D).get(e);if(s)return s;{const r=await xr(t.appConfig.senderId);if(r)return await Te(t,r),r}}async function Te(t,e){const n=Re(t),r=(await Ce()).transaction(D,"readwrite");return await r.objectStore(D).put(e,n),await r.done,e}async function $r(t){const e=Re(t),s=(await Ce()).transaction(D,"readwrite");await s.objectStore(D).delete(e),await s.done}function Re({appConfig:t}){return t.appId}/**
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
 */const Fr={"missing-app-config-values":'Missing App configuration value: "{$valueName}"',"only-available-in-window":"This method is available in a Window context.","only-available-in-sw":"This method is available in a service worker context.","permission-default":"The notification permission was not granted and dismissed instead.","permission-blocked":"The notification permission was not granted and blocked instead.","unsupported-browser":"This browser doesn't support the API's required to use the Firebase SDK.","indexed-db-unsupported":"This browser doesn't support indexedDb.open() (ex. Safari iFrame, Firefox Private Browsing, etc)","failed-service-worker-registration":"We are unable to register the default service worker. {$browserErrorMessage}","token-subscribe-failed":"A problem occurred while subscribing the user to FCM: {$errorInfo}","token-subscribe-no-token":"FCM returned no token when subscribing the user to push.","token-unsubscribe-failed":"A problem occurred while unsubscribing the user from FCM: {$errorInfo}","token-update-failed":"A problem occurred while updating the user from FCM: {$errorInfo}","token-update-no-token":"FCM returned no token when updating the user to push.","use-sw-after-get-token":"The useServiceWorker() method may only be called once and must be called before calling getToken() to ensure your service worker is used.","invalid-sw-registration":"The input to useServiceWorker() must be a ServiceWorkerRegistration.","invalid-bg-handler":"The input to setBackgroundMessageHandler() must be a function.","invalid-vapid-key":"The public VAPID key must be a string.","use-vapid-key-after-get-token":"The usePublicVapidKey() method may only be called once and must be called before calling getToken() to ensure your VAPID key is used."},p=new G("messaging","Messaging",Fr);/**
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
 */async function Hr(t,e){const n=await De(t),s=Bt(e),r={method:"POST",headers:n,body:JSON.stringify(s)};let a;try{a=await(await fetch(Ae(t.appConfig),r)).json()}catch(i){throw p.create("token-subscribe-failed",{errorInfo:i==null?void 0:i.toString()})}if(a.error){const i=a.error.message;throw p.create("token-subscribe-failed",{errorInfo:i})}if(!a.token)throw p.create("token-subscribe-no-token");return a.token}async function jr(t,e){const n=await De(t),s=Bt(e.subscriptionOptions),r={method:"PATCH",headers:n,body:JSON.stringify(s)};let a;try{a=await(await fetch(`${Ae(t.appConfig)}/${e.token}`,r)).json()}catch(i){throw p.create("token-update-failed",{errorInfo:i==null?void 0:i.toString()})}if(a.error){const i=a.error.message;throw p.create("token-update-failed",{errorInfo:i})}if(!a.token)throw p.create("token-update-no-token");return a.token}async function xt(t,e){const s={method:"DELETE",headers:await De(t)};try{const a=await(await fetch(`${Ae(t.appConfig)}/${e}`,s)).json();if(a.error){const i=a.error.message;throw p.create("token-unsubscribe-failed",{errorInfo:i})}}catch(r){throw p.create("token-unsubscribe-failed",{errorInfo:r==null?void 0:r.toString()})}}function Ae({projectId:t}){return`${kr}/projects/${t}/registrations`}async function De({appConfig:t,installations:e}){const n=await e.getToken();return new Headers({"Content-Type":"application/json",Accept:"application/json","x-goog-api-key":t.apiKey,"x-goog-firebase-installations-auth":`FIS ${n}`})}function Bt({p256dh:t,auth:e,endpoint:n,vapidKey:s}){const r={web:{endpoint:n,auth:e,p256dh:t}};return s!==Ot&&(r.web.applicationPubKey=s),r}/**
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
 */const Kr=7*24*60*60*1e3;async function Wr(t){const e=await qr(t.swRegistration,t.vapidKey),n={vapidKey:t.vapidKey,swScope:t.swRegistration.scope,endpoint:e.endpoint,auth:g(e.getKey("auth")),p256dh:g(e.getKey("p256dh"))},s=await Se(t.firebaseDependencies);if(s){if(zr(s.subscriptionOptions,n))return Date.now()>=s.createTime+Kr?Vr(t,{token:s.token,createTime:Date.now(),subscriptionOptions:n}):s.token;try{await xt(t.firebaseDependencies,s.token)}catch(r){console.warn(r)}return qe(t.firebaseDependencies,n)}else return qe(t.firebaseDependencies,n)}async function Ve(t){const e=await Se(t.firebaseDependencies);e&&(await xt(t.firebaseDependencies,e.token),await $r(t.firebaseDependencies));const n=await t.swRegistration.pushManager.getSubscription();return n?n.unsubscribe():!0}async function Vr(t,e){try{const n=await jr(t.firebaseDependencies,e),s={...e,token:n,createTime:Date.now()};return await Te(t.firebaseDependencies,s),n}catch(n){throw n}}async function qe(t,e){const s={token:await Hr(t,e),createTime:Date.now(),subscriptionOptions:e};return await Te(t,s),s.token}async function qr(t,e){const n=await t.pushManager.getSubscription();return n||t.pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:Or(e)})}function zr(t,e){const n=e.vapidKey===t.vapidKey,s=e.endpoint===t.endpoint,r=e.auth===t.auth,a=e.p256dh===t.p256dh;return n&&s&&r&&a}/**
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
 */function Gr(t){const e={from:t.from,collapseKey:t.collapse_key,messageId:t.fcmMessageId};return Jr(e,t),Yr(e,t),Qr(e,t),e}function Jr(t,e){if(!e.notification)return;t.notification={};const n=e.notification.title;n&&(t.notification.title=n);const s=e.notification.body;s&&(t.notification.body=s);const r=e.notification.image;r&&(t.notification.image=r);const a=e.notification.icon;a&&(t.notification.icon=a)}function Yr(t,e){e.data&&(t.data=e.data)}function Qr(t,e){var r,a,i,o;if(!e.fcmOptions&&!((r=e.notification)!=null&&r.click_action))return;t.fcmOptions={};const n=((a=e.fcmOptions)==null?void 0:a.link)??((i=e.notification)==null?void 0:i.click_action);n&&(t.fcmOptions.link=n);const s=(o=e.fcmOptions)==null?void 0:o.analytics_label;s&&(t.fcmOptions.analyticsLabel=s)}/**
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
 */function Xr(t){return typeof t=="object"&&!!t&&vr in t}/**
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
 */function Zr(t){return new Promise(e=>{setTimeout(e,t)})}async function ea(t,e){const n=ta(e,await t.firebaseDependencies.installations.getId());na(t,n,e.productId)}function ta(t,e){var s,r;const n={};return t.from&&(n.project_number=t.from),t.fcmMessageId&&(n.message_id=t.fcmMessageId),n.instance_id=e,t.notification?n.message_type=V.DISPLAY_NOTIFICATION.toString():n.message_type=V.DATA_MESSAGE.toString(),n.sdk_platform=Nr.toString(),n.package_name=self.origin.replace(/(^\w+:|^)\/\//,""),t.collapse_key&&(n.collapse_key=t.collapse_key),n.event=Mr.toString(),(s=t.fcmOptions)!=null&&s.analytics_label&&(n.analytics_label=(r=t.fcmOptions)==null?void 0:r.analytics_label),n}function na(t,e,n){const s={};s.event_time_ms=Math.floor(Date.now()).toString(),s.source_extension_json_proto3=JSON.stringify({messaging_client_event:e}),n&&(s.compliance_data=sa(n)),t.logEvents.push(s)}function sa(t){return{privacy_context:{prequest:{origin_associated_product_id:t}}}}/**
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
 */async function ra(t,e){var r;const{newSubscription:n}=t;if(!n){await Ve(e);return}const s=await Se(e.firebaseDependencies);await Ve(e),e.vapidKey=((r=s==null?void 0:s.subscriptionOptions)==null?void 0:r.vapidKey)??Ot,await Wr(e)}async function aa(t,e){const n=ca(t);if(!n)return;e.deliveryMetricsExportedToBigQueryEnabled&&await ea(e,n);const s=await Lt();if(ha(s))return ua(s,n);if(n.notification&&await da(oa(n)),!!e&&e.onBackgroundMessageHandler){const r=Gr(n);typeof e.onBackgroundMessageHandler=="function"?await e.onBackgroundMessageHandler(r):e.onBackgroundMessageHandler.next(r)}}async function ia(t){var i,o;const e=(o=(i=t.notification)==null?void 0:i.data)==null?void 0:o[Pt];if(e){if(t.action)return}else return;t.stopImmediatePropagation(),t.notification.close();const n=fa(e);if(!n)return;const s=new URL(n,self.location.href),r=new URL(self.location.origin);if(s.host!==r.host)return;let a=await la(s);if(a?a=await a.focus():(a=await self.clients.openWindow(n),await Zr(3e3)),!!a)return e.messageType=q.NOTIFICATION_CLICKED,e.isFirebaseMessaging=!0,a.postMessage(e)}function oa(t){const e={...t.notification};return e.data={[Pt]:t},e}function ca({data:t}){if(!t)return null;try{return t.json()}catch{return null}}async function la(t){const e=await Lt();for(const n of e){const s=new URL(n.url,self.location.href);if(t.host===s.host)return n}return null}function ha(t){return t.some(e=>e.visibilityState==="visible"&&!e.url.startsWith("chrome-extension://"))}function ua(t,e){e.isFirebaseMessaging=!0,e.messageType=q.PUSH_RECEIVED;for(const n of t)n.postMessage(e)}function Lt(){return self.clients.matchAll({type:"window",includeUncontrolled:!0})}function da(t){const{actions:e}=t,{maxActions:n}=Notification;return e&&n&&e.length>n&&console.warn(`This browser only supports ${n} actions. The remaining actions will not be displayed.`),self.registration.showNotification(t.title??"",t)}function fa(t){var n,s;const e=((n=t.fcmOptions)==null?void 0:n.link)??((s=t.notification)==null?void 0:s.click_action);return e||(Xr(t.data)?self.location.origin:null)}/**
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
 */function pa(t){if(!t||!t.options)throw oe("App Configuration Object");if(!t.name)throw oe("App Name");const e=["projectId","apiKey","appId","messagingSenderId"],{options:n}=t;for(const s of e)if(!n[s])throw oe(s);return{appName:t.name,projectId:n.projectId,apiKey:n.apiKey,appId:n.appId,senderId:n.messagingSenderId}}function oe(t){return p.create("missing-app-config-values",{valueName:t})}/**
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
 */class ga{constructor(e,n,s){this.deliveryMetricsExportedToBigQueryEnabled=!1,this.onBackgroundMessageHandler=null,this.onMessageHandler=null,this.logEvents=[],this.isLogServiceStarted=!1;const r=pa(e);this.firebaseDependencies={app:e,appConfig:r,installations:n,analyticsProvider:s}}_delete(){return Promise.resolve()}}/**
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
 */const ma=t=>{const e=new ga(t.getProvider("app").getImmediate(),t.getProvider("installations-internal").getImmediate(),t.getProvider("analytics-internal"));return self.addEventListener("push",n=>{n.waitUntil(aa(n,e))}),self.addEventListener("pushsubscriptionchange",n=>{n.waitUntil(ra(n,e))}),self.addEventListener("notificationclick",n=>{n.waitUntil(ia(n))}),e};function wa(){N(new T("messaging-sw",ma,"PUBLIC"))}/**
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
 */async function ba(){return lt()&&await ht()&&"PushManager"in self&&"Notification"in self&&ServiceWorkerRegistration.prototype.hasOwnProperty("showNotification")&&PushSubscription.prototype.hasOwnProperty("getKey")}/**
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
 */function ya(t,e){if(self.document!==void 0)throw p.create("only-available-in-sw");return t.onBackgroundMessageHandler=e,()=>{t.onBackgroundMessageHandler=null}}/**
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
 */function _a(t=Ns()){return ba().then(e=>{if(!e)throw p.create("unsupported-browser")},e=>{throw p.create("indexed-db-unsupported")}),be(ut(t),"messaging-sw").getImmediate()}function Ea(t,e){return t=ut(t),ya(t,e)}/**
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
 */wa();const Ia="imgbb-images-v3",Ca="imgbb-images-v2",Sa="external-images",ze="_gb_image",Ge="_gb_retry";function Je(t){var s;const e=new URL(t),n=(s=e.searchParams.get(ze))==null?void 0:s.startsWith("retry-");return(e.searchParams.has(Ge)||n)&&(e.search=e.search.slice(1).split("&").filter(r=>!r.startsWith(`${Ge}=`)&&!(n&&r.startsWith(`${ze}=`))).join("&")),e.href}function Ta(t){var e;if(t.status!==200||!((e=t.headers.get("content-type"))!=null&&e.startsWith("image/")))throw new Error(`ImgBB image request failed (${t.status})`);return t}function Ye(t,e=t.url){return[e,t.mode,t.credentials,t.headers.get("accept")].join(`
`)}class Ut extends et{constructor(){super(...arguments),this.downloads=new Map}async _handle(e,n){const s=await n.cacheMatch(e).catch(()=>{});if(s)return s;const r=Je(e.url);if(r===e.url){const o=await this.findPreviousRetry(e,n).catch(()=>{});if(o)return n.waitUntil(n.cachePut(e,o.clone()).catch(()=>{})),o}const a=Ye(e);let i=this.downloads.get(a);if(!i){const o=n.fetch(e),c=this.downloads.get(Ye(e,r)),l=o.then(async f=>{const u=[n.cachePut(e,f.clone())];r!==e.url&&u.push(Promise.resolve(c==null?void 0:c.saved).then(()=>n.cachePut(new Request(r,e),f.clone()))),await Promise.allSettled(u)},()=>{}).finally(()=>this.downloads.delete(a));i={response:o,saved:l},this.downloads.set(a,i)}return n.waitUntil(i.saved),(await i.response).clone()}async findPreviousRetry(e,n){const a=(await(await caches.open(this.cacheName)).keys(e,{ignoreSearch:!0})).reverse().find(i=>i.url!==e.url&&Je(i.url)===e.url);return a&&n.cacheMatch(a)}}kn();self.addEventListener("message",t=>{var e;((e=t.data)==null?void 0:e.type)==="SKIP_WAITING"&&self.skipWaiting()});dn([{"revision":"15b3b969dd6db145e0cdfe27bc7bf997","url":"index.html"},{"revision":"29b1ca7d548ba9883c36cbaa551d1bd0","url":"firebase-messaging-token-sw.js"},{"revision":null,"url":"assets/workbox-window.prod.es5-vqzQaGvo.js"},{"revision":null,"url":"assets/webp_enc_simd-Dkio_HSy.js"},{"revision":null,"url":"assets/webp_enc_simd-CFvKQ_80.wasm"},{"revision":null,"url":"assets/webp_enc-CznDCDP2.js"},{"revision":null,"url":"assets/webp_enc-BpZvKflB.wasm"},{"revision":null,"url":"assets/useWorkspaceGuard-B9HDkv6d.js"},{"revision":null,"url":"assets/upload-CpBt7xJr.js"},{"revision":null,"url":"assets/trips-DnMCdmUt.js"},{"revision":null,"url":"assets/trips-DY2OcCJK.css"},{"revision":null,"url":"assets/trending-up-DORJnV0K.js"},{"revision":null,"url":"assets/storage-B4Dl2nNE.js"},{"revision":null,"url":"assets/shield-check-DCCApplP.js"},{"revision":null,"url":"assets/send-FGVye3AJ.js"},{"revision":null,"url":"assets/save-BSNPOhiE.js"},{"revision":null,"url":"assets/route-block-B_A1xBdJ.js"},{"revision":null,"url":"assets/pencil-gUaZDWHf.js"},{"revision":null,"url":"assets/participants-DgEiRi8G.css"},{"revision":null,"url":"assets/participants-DTAY1M4A.js"},{"revision":null,"url":"assets/packing-Di-6HSl3.js"},{"revision":null,"url":"assets/packing-BdkWqHkm.js"},{"revision":null,"url":"assets/notifications-D-9PTPlY.js"},{"revision":null,"url":"assets/notifications-CBp2VkR8.css"},{"revision":null,"url":"assets/notifications-B9ubSYfx.js"},{"revision":null,"url":"assets/login-y3yU5fsB.js"},{"revision":null,"url":"assets/lock-Hj3Js-JF.js"},{"revision":null,"url":"assets/locations-CIwaOcuf.css"},{"revision":null,"url":"assets/locations-B35zD_Fi.js"},{"revision":null,"url":"assets/locationTrack-UoavLkPd.js"},{"revision":null,"url":"assets/list-C6QY3lPP.js"},{"revision":null,"url":"assets/leaflet-Dgihpmma.css"},{"revision":null,"url":"assets/leaflet-BxtgG_Yk.js"},{"revision":null,"url":"assets/itinerary-Ctr9RfRx.js"},{"revision":null,"url":"assets/index-Dl3z3D77.css"},{"revision":null,"url":"assets/index-DcElJWVp.js"},{"revision":null,"url":"assets/index-8Rf05hKq.js"},{"revision":null,"url":"assets/image-off-BuC-w6EN.js"},{"revision":null,"url":"assets/encodeWebp-C8omA9Xz.js"},{"revision":null,"url":"assets/copy-6GC7F11i.js"},{"revision":null,"url":"assets/config-CK8RLuBX.js"},{"revision":null,"url":"assets/clipboardImage-BfjeQqvl.js"},{"revision":null,"url":"assets/check-CqJJ24Vf.js"},{"revision":null,"url":"assets/auth-B-aT4BTK.js"},{"revision":null,"url":"assets/add-BwSWbDhI.js"},{"revision":null,"url":"assets/_id_-B2qDDC9A.js"},{"revision":null,"url":"assets/_...all_-fFsJQO5S.js"},{"revision":null,"url":"assets/Wallet-Btslu9QV.css"},{"revision":null,"url":"assets/Wallet-BB9x9dCJ.js"},{"revision":null,"url":"assets/Settings-DzFb8xy2.js"},{"revision":null,"url":"assets/Settings-Cp8Ic-of.css"},{"revision":null,"url":"assets/Itinerary-PxpHEls1.css"},{"revision":null,"url":"assets/Itinerary-CvBesRsN.js"},{"revision":null,"url":"assets/FrontendBottomDrawer-DVY_ANfP.css"},{"revision":null,"url":"assets/FrontendBottomDrawer-CTHI4eqf.js"},{"revision":null,"url":"assets/Converter-x8kPa1wJ.js"},{"revision":null,"url":"assets/AdminItineraryWorkspace-rGFSHNiS.css"},{"revision":null,"url":"assets/AdminItineraryWorkspace-jizzJEYm.js"},{"revision":null,"url":"assets/AdminItineraryItemForm-DcIUbIsR.js"},{"revision":null,"url":"assets/AdminDrawer-D3LXjA8G.js"},{"revision":null,"url":"assets/AdminDrawer-C5sARTzn.css"},{"revision":null,"url":"assets/AdminDataTable-M0FG2bmx.js"},{"revision":null,"url":"assets/AdminDataTable-Ar_pQYnc.css"},{"revision":null,"url":"assets/AdminConfigWorkspace-bLbG3ixX.js"},{"revision":"3782339b23eb7ae7622f07fa8a797cba","url":"192.png"},{"revision":"48f42c40e27f65f7bea0b7d9169659b2","url":"512.png"},{"revision":"3fc4f5f73743281eda2eab414a6dc9e2","url":"manifest.webmanifest"}]);L(new fn(hn("/index.html"),{denylist:[/^\/api(?:\/|$)/,/\/[^/?]+\.[^/?]+(?:\?|$)/]}));L(({request:t,url:e})=>t.destination==="image"&&t.mode==="cors"&&e.origin==="https://i.ibb.co",new Ut({cacheName:Ia,fetchOptions:{cache:"reload"},plugins:[{fetchDidSucceed:async({response:t})=>Ta(t)},new we({maxEntries:160})]}));L(({request:t,url:e})=>t.destination==="image"&&e.origin==="https://i.ibb.co",new et({cacheName:Ca,fetchOptions:{cache:"no-cache"},plugins:[{async fetchDidSucceed({response:t}){if(t.type!=="opaque"&&!t.ok)throw new Error(`ImgBB image request failed (${t.status})`);return t}},new rt({statuses:[0,200]}),new we({maxEntries:100,maxAgeSeconds:60*60*24*30})]}));L(({request:t,url:e})=>t.destination==="image"&&e.origin==="https://firebasestorage.googleapis.com",new Ut({cacheName:Sa,fetchOptions:{cache:"reload"},plugins:[{fetchDidSucceed:async({response:t})=>{var e;if(t.type==="opaque"||t.ok&&((e=t.headers.get("content-type"))!=null&&e.startsWith("image/")))return t;throw new Error(`Storage image request failed (${t.status})`)}},new we({maxEntries:100}),new rt({statuses:[0,200]})]}));const Ra={apiKey:"AIzaSyA30W2hG77pT06xcBjrKbJd66yyEP9jk2U",authDomain:"guidebook-jeju.firebaseapp.com",projectId:"guidebook-jeju",storageBucket:"guidebook-jeju.firebasestorage.app",messagingSenderId:"537972388759",appId:"1:537972388759:web:eb81ce2b9d0db4fab14ad2"},Aa=dt(Ra),Da=_a(Aa),ka="itineraryUpdated",va="guidebook-sync-signals",Na="/__guidebook_pending_itinerary_sync__",Ma=async t=>{await(await caches.open(va)).put(Na,new Response(JSON.stringify(t||{}),{headers:{"Content-Type":"application/json"}}))},Oa=async t=>{const e=await clients.matchAll({type:"window",includeUncontrolled:!0});if(!e.length){await Ma(t);return}e.forEach(n=>n.postMessage(t))};Ea(Da,t=>{var s,r,a,i;if(console.log("【Guidebook 背景收到推播】",t),((s=t.data)==null?void 0:s.type)===ka)return Oa(t.data);if(t.notification)return;const e=((r=t.data)==null?void 0:r.title)||"旅程新動態",n={body:((a=t.data)==null?void 0:a.body)||"收到一則新訊息",icon:"/192.png",badge:"/192.png",image:(i=t.data)==null?void 0:i.image};self.registration.showNotification(e,n)});
