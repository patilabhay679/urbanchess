/*!
 * Stockfish.js 19 (c) 2026, Chess.com, LLC
 * https://github.com/nmrugg/stockfish.js
 * License: GPLv3
 *
 * Based on Stockfish (c) T. Romstad, M. Costalba, J. Kiiski, G. Linscott and other contributors.
 * https://github.com/official-stockfish/Stockfish
 *
 * Nets by Chris Bao (sscg13)
 * https://tests.stockfishchess.org/nns?network_name=nn-61e7af4bb97d
 */

(function () {

var IS_ASYNCIFY = 1;
var enginePartsCount = 0;
var isASMEngine = 0;
var engineTotalBytes=1845971;

var Stockfish;
function INIT_ENGINE() {
var Stockfish=(()=>{var _scriptName=globalThis.document?.currentScript?.src;return async function(moduleArg={}){var Module=moduleArg;var aa=!!globalThis.window,ba=!!globalThis.WorkerGlobalScope,h=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";
typeof global!=="undefined"&&Object.prototype.toString.call(global.process)==="[object process]"&&typeof fetch!=="undefined"&&(typeof XMLHttpRequest==="undefined"&&(global.XMLHttpRequest=function(){var a,b={readyState:0,status:0,onerror:null,onreadystatechange:null,onload:null,open:function(c,d){a=d},send:function(){require("fs").readFile(a,function(c,d){b.readyState=4;c?(console.error(c),b.status=404,b.onerror(c)):(b.status=200,b.response=d,b.onreadystatechange(),b.onload())})}};return b}),fetch=
null);Module.print=function(a){Module.listener?Module.listener(a):console.log(a)};Module.printErr=function(a){Module.listener?Module.listener(a):console.error(a)};Module.terminate=function(){typeof PThread!=="undefined"&&PThread.Ha()};var ca=[],da="./this.program",k=(a,b)=>{throw b;};typeof __filename!="undefined"?_scriptName=__filename:ba&&(_scriptName=self.location.href);var p="",ea,r;
if(h){var fs=require("node:fs");p=__dirname+"/";r=a=>{a=fa(a)?new URL(a):a;return fs.readFileSync(a)};ea=async a=>{a=fa(a)?new URL(a):a;return fs.readFileSync(a,void 0)};process.argv.length>1&&(da=process.argv[1].replace(/\\/g,"/"));ca=process.argv.slice(2);k=(a,b)=>{process.exitCode=a;throw b;}}else if(aa||ba){try{p=(new URL(".",_scriptName)).href}catch{}ba&&(r=a=>{var b=new XMLHttpRequest;b.open("GET",a,!1);b.responseType="arraybuffer";b.send(null);return new Uint8Array(b.response)});ea=async a=>
{a=await fetch(a,{credentials:"same-origin"});if(a.ok)return a.arrayBuffer();throw Error(a.status+" : "+a.url);}}var ia=console.log.bind(console),u=console.error.bind(console),v,w=!1,fa=a=>a.startsWith("file://");function ja(){if(!y?.buffer?.resizable){var a=z.buffer;y=new Int8Array(a);A=new Int16Array(a);B=new Uint8Array(a);C=new Int32Array(a);E=new Uint32Array(a);ka=new Float64Array(a);F=new BigInt64Array(a)}}
function G(a){a=`Aborted(${a})`;u(a);w=!0;throw new WebAssembly.RuntimeError(a+". Build with -sASSERTIONS for more info.");}var la;async function ma(a){if(!v)try{var b=await ea(a);return new Uint8Array(b)}catch{}if(a==la&&v)a=new Uint8Array(v);else if(r)a=r(a);else throw"both async and sync fetching of the wasm failed";return a}async function na(a,b){try{var c=await ma(a);return await WebAssembly.instantiate(c,b)}catch(d){u(`failed to asynchronously prepare wasm: ${d}`),G(d)}}
async function oa(a){var b=la;if(!v&&!h)try{var c=fetch(b,{credentials:"same-origin"});return await WebAssembly.instantiateStreaming(c,a)}catch(d){u(`wasm streaming compile failed: ${d}`),u("falling back to ArrayBuffer instantiation")}return na(b,a)}class H{name="ExitStatus";constructor(a){this.message=`Program terminated with exit(${a})`;this.status=a}}
var y,C,J=()=>{var a=C[+I>>2];I+=4;return a},pa=(a,b)=>{for(var c=0,d=a.length-1;d>=0;d--){var e=a[d];e==="."?a.splice(d,1):e===".."?(a.splice(d,1),c++):c&&(a.splice(d,1),c--)}if(b)for(;c;c--)a.unshift("..");return a},qa=a=>{var b=a.charAt(0)==="/",c=a.slice(-1)==="/";(a=pa(a.split("/").filter(d=>!!d),!b).join("/"))||b||(a=".");a&&c&&(a+="/");return(b?"/":"")+a},ra=a=>{var b=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/.exec(a).slice(1);a=b[0];b=b[1];if(!a&&!b)return".";b&&=b.slice(0,
-1);return a+b},sa=()=>{if(h){var a=require("node:crypto");return b=>(a.randomFillSync(b),0)}return b=>(crypto.getRandomValues(b),0)},ta=a=>(ta=sa())(a),ua=(...a)=>{for(var b="",c=!1,d=a.length-1;d>=-1&&!c;d--){c=d>=0?a[d]:"/";if(typeof c!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!c)return"";b=c+"/"+b;c=c.charAt(0)==="/"}b=pa(b.split("/").filter(e=>!!e),!c).join("/");return(c?"/":"")+b||"."},va=globalThis.TextDecoder&&new TextDecoder,K=(a,b=0)=>{var c=b;for(var d=
c+NaN;a[c]&&!(c>=d);)++c;if(c-b>16&&a.buffer&&va)return va.decode(a.subarray(b,c));for(d="";b<c;){var e=a[b++];if(e&128){var f=a[b++]&63;if((e&224)==192)d+=String.fromCharCode((e&31)<<6|f);else{var g=a[b++]&63;e=(e&240)==224?(e&15)<<12|f<<6|g:(e&7)<<18|f<<12|g<<6|a[b++]&63;e<65536?d+=String.fromCharCode(e):(e-=65536,d+=String.fromCharCode(55296|e>>10,56320|e&1023))}}else d+=String.fromCharCode(e)}return d},wa=[],xa=a=>{for(var b=0,c=0;c<a.length;++c){var d=a.charCodeAt(c);d<=127?b++:d<=2047?b+=2:
d>=55296&&d<=57343?(b+=4,++c):b+=3}return b},L=(a,b,c,d)=>{if(!(d>0))return 0;var e=c;d=c+d-1;for(var f=0;f<a.length;++f){var g=a.codePointAt(f);if(g<=127){if(c>=d)break;b[c++]=g}else if(g<=2047){if(c+1>=d)break;b[c++]=192|g>>6;b[c++]=128|g&63}else if(g<=65535){if(c+2>=d)break;b[c++]=224|g>>12;b[c++]=128|g>>6&63;b[c++]=128|g&63}else{if(c+3>=d)break;b[c++]=240|g>>18;b[c++]=128|g>>12&63;b[c++]=128|g>>6&63;b[c++]=128|g&63;f++}}b[c]=0;return c-e},ya=[];
function za(a,b){ya[a]={input:[],output:[],R:b};Aa(a,Ba)}
var Ba={open(a){var b=ya[a.node.rdev];if(!b)throw new M(43);a.tty=b;a.seekable=!1},close(a){a.tty.R.fsync(a.tty)},fsync(a){a.tty.R.fsync(a.tty)},read(a,b,c,d){if(!a.tty||!a.tty.R.ha)throw new M(60);for(var e=0,f=0;f<d;f++){try{var g=a.tty.R.ha(a.tty)}catch(l){throw new M(29);}if(g===void 0&&!e)throw new M(6);if(g===null||g===void 0)break;e++;b[c+f]=g;if(g===10)break}e&&(a.node.atime=Date.now());return e},write(a,b,c,d){if(!a.tty||!a.tty.R.ea)throw new M(60);try{for(var e=0;e<d;e++)a.tty.R.ea(a.tty,
b[c+e])}catch(f){throw new M(29);}d&&(a.node.mtime=a.node.ctime=Date.now());return e}},Ca={ha(){a:{if(!wa.length){var a=null;if(h){var b=Buffer.alloc(256),c=0,d=process.stdin.fd;try{c=fs.readSync(d,b,0,256)}catch(e){if(e.toString().includes("EOF"))c=0;else throw e;}c>0&&(a=b.slice(0,c).toString("utf-8"))}else globalThis.window?.prompt&&(a=window.prompt("Input: "),a!==null&&(a+="\n"));if(!a){a=null;break a}b=Array(xa(a)+1);a=L(a,b,0,b.length);b.length=a;wa=b}a=wa.shift()}return a},ea(a,b){b===null||
b===10?(ia(K(a.output)),a.output=[]):b!=0&&a.output.push(b)},fsync(a){a.output?.length>0&&(ia(K(a.output)),a.output=[])},qa(){return{Aa:25856,Ca:5,za:191,Ba:35387,ya:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},ra(){return 0},sa(){return[24,80]}},Da={ea(a,b){b===null||b===10?(u(K(a.output)),a.output=[]):b!=0&&a.output.push(b)},fsync(a){a.output?.length>0&&(u(K(a.output)),a.output=[])}},N={N:null,P(){return N.createNode(null,"/",16895,0)},createNode(a,b,c,d){if((c&
61440)===24576||(c&61440)===4096)throw new M(63);N.N||(N.N={dir:{node:{T:N.G.T,S:N.G.S,lookup:N.G.lookup,V:N.G.V,rename:N.G.rename,unlink:N.G.unlink,rmdir:N.G.rmdir,readdir:N.G.readdir,symlink:N.G.symlink},stream:{M:N.F.M}},file:{node:{T:N.G.T,S:N.G.S},stream:{M:N.F.M,read:N.F.read,write:N.F.write,ja:N.F.ja,la:N.F.la}},link:{node:{T:N.G.T,S:N.G.S,readlink:N.G.readlink},stream:{}},ga:{node:{T:N.G.T,S:N.G.S},stream:Ea}});c=Fa(a,b,c,d);(c.mode&61440)===16384?(c.G=N.N.dir.node,c.F=N.N.dir.stream,c.I=
{}):(c.mode&61440)===32768?(c.G=N.N.file.node,c.F=N.N.file.stream,c.J=0,c.I=N.na??(N.na=new Uint8Array(0))):(c.mode&61440)===40960?(c.G=N.N.link.node,c.F=N.N.link.stream):(c.mode&61440)===8192&&(c.G=N.N.ga.node,c.F=N.N.ga.stream);c.atime=c.mtime=c.ctime=Date.now();a&&(a.I[b]=c,a.atime=a.mtime=a.ctime=c.atime);return c},G:{T(a){var b={};b.dev=(a.mode&61440)===8192?a.id:1;b.ino=a.id;b.mode=a.mode;b.nlink=1;b.uid=0;b.gid=0;b.rdev=a.rdev;(a.mode&61440)===16384?b.size=4096:(a.mode&61440)===32768?b.size=
a.J:(a.mode&61440)===40960?b.size=a.link.length:b.size=0;b.atime=new Date(a.atime);b.mtime=new Date(a.mtime);b.ctime=new Date(a.ctime);b.blksize=4096;b.blocks=Math.ceil(b.size/b.blksize);return b},S(a,b){for(var c of["mode","atime","mtime","ctime"])b[c]!=null&&(a[c]=b[c]);b.size!==void 0&&(b=b.size,a.J!=b&&(c=a.I,a.I=new Uint8Array(b),a.I.set(c.subarray(0,Math.min(b,a.J))),a.J=b))},lookup(){N.X||(N.X=new M(44),N.X.stack="<generic error, no stack>");throw N.X;},V(a,b,c,d){return N.createNode(a,b,c,
d)},rename(a,b,c){try{var d=O(b,c)}catch(f){}if(d){if((a.mode&61440)===16384)for(var e in d.I)throw new M(55);e=Ga(d.parent.id,d.name);if(P[e]===d)P[e]=d.U;else for(e=P[e];e;){if(e.U===d){e.U=d.U;break}e=e.U}}delete a.parent.I[a.name];b.I[c]=a;a.name=c;b.ctime=b.mtime=a.parent.ctime=a.parent.mtime=Date.now()},unlink(a,b){delete a.I[b];a.ctime=a.mtime=Date.now()},rmdir(a,b){var c=O(a,b),d;for(d in c.I)throw new M(55);delete a.I[b];a.ctime=a.mtime=Date.now()},readdir(a){return[".","..",...Object.keys(a.I)]},
symlink(a,b,c){a=N.createNode(a,b,41471,0);a.link=c;return a},readlink(a){if((a.mode&61440)!==40960)throw new M(28);return a.link}},F:{read(a,b,c,d,e){if(e>=a.node.J)return 0;d=Math.min(a.node.J-e,d);b.set(a.node.I.subarray(e,e+d),c);return d},write(a,b,c,d,e,f){b.buffer===y.buffer&&(f=!1);if(!d)return 0;a=a.node;a.mtime=a.ctime=Date.now();if(f)a.I=b.subarray(c,c+d),a.J=d;else if(a.J||e){f=e+d;var g=a.I.length;g>=f||(f=Math.max(f,g*(g<1048576?2:1.125)>>>0),g&&(f=Math.max(f,256)),g=a.I.subarray(0,
a.J),a.I=new Uint8Array(f),a.I.set(g));a.I.set(b.subarray(c,c+d),e);a.J=Math.max(a.J,e+d)}else a.I=b.slice(c,c+d),a.J=d;return d},M(a,b,c){c===1?b+=a.position:c===2&&(a.node.mode&61440)===32768&&(b+=a.node.J);if(b<0)throw new M(28);return b},ja(a,b,c,d,e){if((a.node.mode&61440)!==32768)throw new M(43);a=a.node.I;if(e&2||a.buffer!==y.buffer){d=!0;G();e=void 0;if(!e)throw new M(48);if(a){if(c>0||c+b<a.length)a.subarray?a=a.subarray(c,c+b):a=Array.prototype.slice.call(a,c,c+b);y.set(a,e)}}else d=!1,
e=a.byteOffset;return{Ga:e,xa:d}},la(a,b,c,d){N.F.write(a,b,0,d,c,!1);return 0}}},Ha=a=>{var b=0;a&&(b|=365);return b},Ia=null,Ja={},Q=[],Ka=1,P=null,La=!1,Ma=!0,M=class{name="ErrnoError";constructor(a){this.L=a}},Na=class{shared={};node=null;get flags(){return this.shared.flags}set flags(a){this.shared.flags=a}get position(){return this.shared.position}set position(a){this.shared.position=a}},Oa=class{G={};F={};W=null;listeners=null;fa=0;constructor(a,b,c,d){a||=this;this.parent=a;this.P=a.P;this.id=
Ka++;this.name=b;this.mode=c;this.rdev=d;this.atime=this.mtime=this.ctime=Date.now()}get read(){return(this.mode&365)===365}set read(a){a?this.mode|=365:this.mode&=-366}get write(){return(this.mode&146)===146}set write(a){a?this.mode|=146:this.mode&=-147}va(){if(this.listeners){var a;for(b of this.listeners)b.exclusive?(a||=[]).push(b):b.ma(32);if(a){var b=(this.fa||0)%a.length;this.fa=b+1;a[b].ma(32)}}}};
function R(a,b={}){if(!a)throw new M(44);b.Z??(b.Z=!0);a.charAt(0)==="/"||(a="//"+a);var c=0;a:for(;c<40;c++){a=a.split("/").filter(l=>!!l);for(var d=Ia,e="/",f=0;f<a.length;f++){var g=f===a.length-1;if(g&&b.parent)break;if(a[f]!==".")if(a[f]==="..")if(e=ra(e),d===d.parent){a=e+"/"+a.slice(f+1).join("/");c--;continue a}else d=d.parent;else{e=qa(e+"/"+a[f]);try{d=O(d,a[f])}catch(l){if(l?.L===44&&g&&b.ua)return{path:e};throw l;}!d.W||g&&!b.Z||(d=d.W.root);if((d.mode&61440)===40960&&(!g||b.Y)){if(!d.G.readlink)throw new M(52);
d=d.G.readlink(d);d.charAt(0)==="/"||(d=ra(e)+"/"+d);a=d+"/"+a.slice(f+1).join("/");continue a}}}return{path:e,node:d}}throw new M(32);}function Ga(a,b){for(var c=0,d=0;d<b.length;d++)c=(c<<5)-c+b.charCodeAt(d)|0;return(a+c>>>0)%P.length}function O(a,b){var c=(a.mode&61440)===16384?(c=Pa(a,"x"))?c:a.G.lookup?0:2:54;if(c)throw new M(c);for(c=P[Ga(a.id,b)];c;c=c.U){var d=c.name;if(c.parent.id===a.id&&d===b)return c}return a.G.lookup(a,b)}
function Fa(a,b,c,d){a=new Oa(a,b,c,d);b=Ga(a.parent.id,a.name);a.U=P[b];return P[b]=a}function Pa(a,b){return Ma?0:b.includes("r")&&!(a.mode&292)||b.includes("w")&&!(a.mode&146)||b.includes("x")&&!(a.mode&73)?2:0}function Qa(a,b){if((a.mode&61440)!==16384)return 54;try{return O(a,b),20}catch(c){}return Pa(a,"wx")}function S(a){a=Q[a];if(!a)throw new M(8);return a}function Ra(a,b=-1){a=Object.assign(new Na,a);if(b==-1)a:{for(b=0;b<=4096;b++)if(!Q[b])break a;throw new M(33);}a.fd=b;return Q[b]=a}
function Sa(a,b=-1){a=Ra(a,b);a.F?.Ea?.(a);return a}function Ta(a,b){var c=void 0,d=c?null:a;c??=a.G.S;if(!c)throw new M(63);try{c(d,b)}catch(e){if(e instanceof RangeError)throw new M(22);throw e;}}var Ea={open(a){a.F=Ja[a.node.rdev].F;a.F.open?.(a)},M(){throw new M(70);}};function Aa(a,b){Ja[a]={F:b}}
function Ua(a,b){var c=b==="/";if(c&&Ia)throw new M(10);if(!c&&b){var d=R(b,{Z:!1});b=d.path;d=d.node;if(d.W)throw new M(10);if((d.mode&61440)!==16384)throw new M(54);}b={type:a,Fa:{},ka:b,ta:[]};a=a.P(b);a.P=b;b.root=a;c?Ia=a:d&&(d.W=b,d.P&&d.P.ta.push(b))}function Va(a,b,c){var d=R(a,{parent:!0}).node;a=a&&a.match(/([^\/]+|\/)\/*$/)[1];if(!a)throw new M(28);if(a==="."||a==="..")throw new M(20);var e=Qa(d,a);if(e)throw new M(e);if(!d.G.V)throw new M(63);return d.G.V(d,a,b,c)}
function T(a){return Va(a,16895,0)}function Wa(a,b,c){typeof c=="undefined"&&(c=b,b=438);Va(a,b|8192,c)}function Xa(a,b){if(!ua(a))throw new M(44);var c=R(b,{parent:!0}).node;if(!c)throw new M(44);b=b&&b.match(/([^\/]+|\/)\/*$/)[1];var d=Qa(c,b);if(d)throw new M(d);if(!c.G.symlink)throw new M(63);c.G.symlink(c,b,a)}
function Ya(a,b,c=438){if(a==="")throw new M(44);if(typeof b=="string"){var d={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090}[b];if(typeof d=="undefined")throw Error(`Unknown file open mode: ${b}`);b=d}c=b&64?c&4095|32768:0;if(typeof a=="object")d=a;else{var e=a.endsWith("/");var f=R(a,{Y:!(b&131072),ua:!0});d=f.node;a=f.path}f=!1;if(b&64)if(d){if(b&128)throw new M(20);}else{if(e)throw new M(31);d=Va(a,c|511,0);f=!0}if(!d)throw new M(44);(d.mode&61440)===8192&&(b&=-513);if(b&65536&&(d.mode&61440)!==
16384)throw new M(54);if(!f&&(d?(d.mode&61440)===40960?e=32:(e=["r","w","rw"][b&3],b&512&&(e+="w"),e=(d.mode&61440)===16384&&(e!=="r"||b&576)?31:Pa(d,e)):e=44,e))throw new M(e);if(b&512&&!f){e=d;e=typeof e=="string"?R(e,{Y:!0}).node:e;if((e.mode&61440)===16384)throw new M(31);if((e.mode&61440)!==32768)throw new M(28);if(a=Pa(e,"w"))throw new M(a);Ta(e,{size:0,timestamp:Date.now()})}a:{for(e=d;;){if(e===e.parent){e=e.P.ka;var g=g?e[e.length-1]!=="/"?`${e}/${g}`:e+g:e;break a}g=g?`${e.name}/${g}`:e.name;
e=e.parent}g=void 0}b=Ra({node:d,path:g,flags:b&-131713,seekable:!0,position:0,F:d.F,wa:[],error:!1});b.F.open&&b.F.open(b);f&&(c&=511,d=typeof d=="string"?R(d,{Y:!0}).node:d,Ta(d,{mode:c&4095|d.mode&-4096,ctime:Date.now(),Da:void 0}));return b}function Za(a,b,c){if(a.fd===null)throw new M(8);if(!a.seekable||!a.F.M)throw new M(70);if(c!=0&&c!=1&&c!=2)throw new M(28);a.position=a.F.M(a,b,c);a.wa=[]}
function $a(a,b,c,d){var e=void 0;if(d<0||e<0)throw new M(28);if(a.fd===null)throw new M(8);if((a.flags&2097155)===0)throw new M(8);if((a.node.mode&61440)===16384)throw new M(31);if(!a.F.write)throw new M(28);a.seekable&&a.flags&1024&&Za(a,0,2);var f=typeof e!="undefined";if(!f)e=a.position;else if(!a.seekable)throw new M(70);b=a.F.write(a,b,c,d,e,void 0);f||(a.position+=b);return b}
function U(a,b){a=qa("/dev/"+a);var c=Ha(!!b);U.ia??(U.ia=64);var d=U.ia++<<8|0;Aa(d,{open(e){e.seekable=!1},close(){},read(e,f,g,l){for(var q=0,m=0;m<l;m++){try{var t=b()}catch(n){throw new M(29);}if(t===void 0&&!q)throw new M(6);if(t===null||t===void 0)break;q++;f[g+m]=t}q&&(e.node.atime=Date.now());return q},write(e,f,g,l){for(var q=0;q<l;q++)try{(void 0)(f[g+q])}catch(m){throw new M(29);}l&&(e.node.mtime=e.node.ctime=Date.now());return q}});Wa(a,c,d)}
var V={},B,E,F,I=void 0,A,W={},ab=a=>{if(!w)try{return a()}catch(b){b instanceof H||b=="unwind"||k(1,b)}finally{}},bb=[],ka,cb={},eb=()=>{if(!db){var a={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",_:da},b;for(b in cb)cb[b]===void 0?delete a[b]:a[b]=cb[b];var c=[];for(b in a)c.push(`${b}=${a[b]}`);db=c}return db},db,gb=a=>{var b=xa(a)+1,c=fb(b);L(a,B,c,b);return c},hb=a=>{try{a()}catch(b){G(b)}};
function ib(a){var b=(...c)=>{mb.push(a);try{return a(...c)}finally{w||(mb.pop(),X&&Y===1&&!mb.length&&(Y=0,hb(nb),typeof Fibers!="undefined"&&Fibers.Ja()))}};ob.set(a,b);return b}var Y=0,X=null,pb=0,mb=[],qb=new Map,rb=new Map,ob=new Map,sb=0,tb=null,ub=[];function vb(){return new Promise((a,b)=>{tb={resolve:a,reject:b}})}function wb(){var a=xb(10485772),b=a+12;E[a>>2]=b;E[a+4>>2]=b+10485760;b=mb[0];if(!qb.has(b)){var c=sb++;qb.set(b,c);rb.set(c,b)}b=qb.get(b);C[a+8>>2]=b;return a}
function yb(){var a=rb.get(C[X+8>>2]);a=ob.get(a);return ab(a)}
function zb(a){if(!w){if(Y===0){var b=!1,c=!1;a((d=0)=>{if(!w&&(pb=d,b=!0,c)){Y=2;hb(()=>Ab(X));typeof MainLoop!="undefined"&&MainLoop.oa&&MainLoop.resume();d=!1;try{var e=yb()}catch(l){e=l,d=!0}var f=!1;if(!X){var g=tb;g&&(tb=null,(d?g.reject:g.resolve)(e),f=!0)}if(d&&!f)throw e;}});c=!0;b||(Y=1,X=wb(),typeof MainLoop!="undefined"&&MainLoop.oa&&MainLoop.pause(),hb(()=>Bb(X)))}else Y===2?(Y=0,hb(Cb),Db(X),X=null,ub.forEach(ab)):G(`invalid state: ${Y}`);return pb}}var Eb=a=>zb(async b=>{b(await a())});
P=Array(4096);Ua(N,"/");T("/tmp");T("/home");T("/home/web_user");(function(){T("/dev");Aa(259,{read:()=>0,write:(d,e,f,g)=>g,M:()=>0});Wa("/dev/null",259);za(1280,Ca);za(1536,Da);Wa("/dev/tty",1280);Wa("/dev/tty1",1536);var a=new Uint8Array(1024),b=0,c=()=>{b||(ta(a),b=a.byteLength);return a[--b]};U("random",c);U("urandom",c);T("/dev/shm");T("/dev/shm/tmp")})();
(function(){T("/proc");var a=T("/proc/self");T("/proc/self/fd");Ua({P(){var b=Fa(a,"fd",16895,73);b.F={M:N.F.M};b.G={lookup(c,d){c=+d;var e=S(c);c={parent:null,P:{ka:"fake"},G:{readlink:()=>e.path},id:c+1};return c.parent=c},readdir(){return Array.from(Q.entries()).filter(([,c])=>c).map(([c])=>c.toString())}};return b}},"/proc/self/fd")})();Module.print&&(ia=Module.print);Module.printErr&&(u=Module.printErr);Module.wasmBinary&&(v=Module.wasmBinary);
Module.ccall=(a,b,c,d,e)=>{function f(n){q&&Fb(q);return b==="string"?n?K(B,n):"":b==="boolean"?!!n:n}var g={string:n=>{var x=0;n!==null&&n!==void 0&&n!==0&&(x=gb(n));return x},array:n=>{var x=fb(n.length);y.set(n,x);return x}};a=Module["_"+a];var l=[],q=0;if(d)for(var m=0;m<d.length;m++){var t=g[c[m]];t?(q||=Gb(),l[m]=t(d[m])):l[m]=d[m]}c=X;d=a(...l);e=e?.async;if(X!=c)return vb().then(f);d=f(d);return e?Promise.resolve(d):d};
var Hb={1222568:()=>{try{Module.onDoneSearching()}catch(a){}}},Ib,Db,Jb,xb,Fb,fb,Gb,dynCall_vi,dynCall_vii,dynCall_iii,dynCall_v,Bb,nb,Ab,Cb,z,Lb={b:function(a,b,c){I=c;try{var d=S(a);switch(b){case 0:var e=J();if(e<0)break;for(;Q[e];)e++;return Sa(d,e).fd;case 1:case 2:return 0;case 3:return d.flags;case 4:return e=J(),d.flags=d.flags&-289793|e&289792,0;case 12:return e=J(),A[e+0>>1]=2,0;case 13:case 14:return 0}return-28}catch(f){if(typeof V=="undefined"||f.name!=="ErrnoError")throw f;return-f.L}},
r:function(a,b,c){I=c;try{var d=S(a);switch(b){case 21509:return d.tty?0:-59;case 21505:if(!d.tty)return-59;if(d.tty.R.qa){a=[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];var e=J();C[e>>2]=25856;C[e+4>>2]=5;C[e+8>>2]=191;C[e+12>>2]=35387;for(var f=0;f<32;f++)y[e+f+17]=a[f]||0}return 0;case 21510:case 21511:case 21512:return d.tty?0:-59;case 21506:case 21507:case 21508:if(!d.tty)return-59;if(d.tty.R.ra)for(e=J(),a=[],f=0;f<32;f++)a.push(y[e+f+17]);return 0;case 21519:if(!d.tty)return-59;
e=J();return C[e>>2]=0;case 21520:return d.tty?-28:-59;case 21537:case 21531:e=J();if(!d.F.pa)throw new M(59);return d.F.pa(d,b,e);case 21523:if(!d.tty)return-59;d.tty.R.sa&&(f=[24,80],e=J(),A[e>>1]=f[0],A[e+2>>1]=f[1]);return 0;case 21524:return d.tty?0:-59;case 21515:return d.tty?0:-59;default:return-28}}catch(g){if(typeof V=="undefined"||g.name!=="ErrnoError")throw g;return-g.L}},d:function(a,b,c,d){I=d;try{b=b?K(B,b):"";var e=b;if(e.charAt(0)==="/")b=e;else{var f=a===-100?"/":S(a).path;if(e.length==
0)throw new M(44);b=f+"/"+e}var g=d?J():0;c&64&&(g&=-19);return Ya(b,c,g).fd}catch(l){if(typeof V=="undefined"||l.name!=="ErrnoError")throw l;return-l.L}},i:()=>G(""),h:()=>{},k:(a,b)=>{W[a]&&(clearTimeout(W[a].id),delete W[a]);if(!b)return 0;var c=setTimeout(()=>{delete W[a];ab(()=>Jb(a,performance.now()))},b);W[a]={id:c,Ia:b};return 0},l:(a,b,c,d)=>{var e=(new Date).getFullYear(),f=(new Date(e,0,1)).getTimezoneOffset();e=(new Date(e,6,1)).getTimezoneOffset();E[a>>2]=Math.max(f,e)*60;C[b>>2]=Number(f!=
e);b=g=>{var l=Math.abs(g);return`UTC${g>=0?"-":"+"}${String(Math.floor(l/60)).padStart(2,"0")}${String(l%60).padStart(2,"0")}`};a=b(f);b=b(e);e<f?(L(a,B,c,17),L(b,B,d,17)):(L(a,B,d,17),L(b,B,c,17))},e:function(a,b,c){if(!(a>=0&&a<=3))return 28;F[c>>3]=BigInt(Math.round((a===0?Date.now():performance.now())*1E3*1E3));return 0},j:(a,b,c)=>{bb.length=0;for(var d;d=B[b++];){var e=d!=105;e&=d!=112;c+=e&&c%8?4:0;bb.push(d==112?E[c>>2]:d==106?F[c>>3]:d==105?C[c>>2]:ka[c>>3]);c+=e?8:4}return Hb[a](...bb)},
f:a=>{var b=B.length;a>>>=0;if(a>2147483648)return!1;for(var c=1;c<=4;c*=2){var d=b*(1+.2/c);d=Math.min(d,a+100663296);a:{d=(Math.min(2147483648,Math.ceil(Math.max(a,d)/65536)*65536)-z.buffer.byteLength+65535)/65536|0;try{z.grow(d);ja();var e=1;break a}catch(f){}e=void 0}if(e)return!0}return!1},s:function(a){return Eb(()=>new Promise(b=>setTimeout(b,a)))},m:(a,b)=>{var c=0,d=0,e;for(e of eb()){var f=b+c;E[a+d>>2]=f;c+=L(e,B,f,Infinity)+1;d+=4}return 0},n:(a,b)=>{var c=eb();E[a>>2]=c.length;a=0;for(var d of c)a+=
xa(d)+1;E[b>>2]=a;return 0},a:a=>{k(a,new H(a))},c:function(a){try{var b=S(a);if(b.fd===null)throw new M(8);b.da&&(b.da=null);b.node?.va();try{b.F.close&&b.F.close(b)}catch(c){throw c;}finally{Q[b.fd]=null}b.fd=null;return 0}catch(c){if(typeof V=="undefined"||c.name!=="ErrnoError")throw c;return c.L}},q:function(a,b,c,d){try{a:{var e=S(a);a=b;for(var f,g=b=0;g<c;g++){var l=E[a>>2],q=E[a+4>>2];a+=8;try{var m=e,t=l,n=q,x=f,Kb=y;if(n<0||x<0)throw new M(28);if(m.fd===null)throw new M(8);if((m.flags&2097155)===
1)throw new M(8);if((m.node.mode&61440)===16384)throw new M(31);if(!m.F.read)throw new M(28);var jb=typeof x!="undefined";if(!jb)x=m.position;else if(!m.seekable)throw new M(70);var kb=m.F.read(m,Kb,t,n,x);jb||(m.position+=kb);var ha=kb}catch(D){if(b>0&&D instanceof M&&(D.L==6||D.L==6))break;throw D;}if(ha<0){var lb=-1;break a}b+=ha;if(ha<q)break;typeof f!="undefined"&&(f+=ha)}lb=b}E[d>>2]=lb;return 0}catch(D){if(typeof V=="undefined"||D.name!=="ErrnoError")throw D;return D.L}},o:function(a,b,c,d){b=
b<-9007199254740992||b>9007199254740992?NaN:Number(b);try{if(isNaN(b))return 22;var e=S(a);Za(e,b,c);F[d>>3]=BigInt(e.position);e.da&&!b&&c===0&&(e.da=null);return 0}catch(f){if(typeof V=="undefined"||f.name!=="ErrnoError")throw f;return f.L}},p:function(a,b,c,d){try{var e=S(a);a=b;if(c==1)var f=$a(e,y,E[a>>2],E[a+4>>2]);else{for(var g=b=0,l=a;g<c;g++,l+=8)b+=E[l+4>>2];var q=new Uint8Array(b);for(g=l=0;g<c;g++,a+=8){var m=E[a>>2],t=E[a+4>>2];q.set(B.subarray(m,m+t),l);l+=t}f=$a(e,q,0,b)}E[d>>2]=f;
return 0}catch(n){if(typeof V=="undefined"||n.name!=="ErrnoError")throw n;return n.L}},g:a=>{k(a,new H(a))}};function Mb(a=[]){var b=Ib;a.unshift(da);var c=a.length,d=fb((c+1)*4),e=d,f;for(f of a)E[e>>2]=gb(f),e+=4;E[e>>2]=0;try{var g=b(c,d);k(g,new H(g))}catch(l){l instanceof H||l=="unwind"||k(1,l)}}var Z;
Z=await (async function(){function a(d){var e=Z=d.exports;d={};for(let [f,g]of Object.entries(e))typeof g=="function"?(e=ib(g),d[f]=e):d[f]=g;d=Z=d;Ib=Module._main=d.v;Module._command=d.w;Module._isSearching=d.x;Db=d.y;Jb=d.z;xb=d.A;Fb=d.B;fb=d.C;Gb=d.D;dynCall_vi=d.E;dynCall_vii=d.H;dynCall_iii=d.K;dynCall_v=d.O;Bb=d._;nb=d.$;Ab=d.aa;Cb=d.ba;z=d.t;ja();return Z}var b={a:Lb},c=Module.instantiateWasm;if(c)return new Promise(d=>{c(b,e=>d(a(e)))});la??=Module.locateFile?Module.locateFile("stockfish.wasm",
p):p+"stockfish.wasm";return function(d){return a(d.instance)}(await oa(b))}());await (async function(a=ca){w||(Module.noFSInit||La||(La=!0,Xa("/dev/tty","/dev/stdin"),Xa("/dev/tty","/dev/stdout"),Xa("/dev/tty1","/dev/stderr"),Ya("/dev/stdin",0),Ya("/dev/stdout",1),Ya("/dev/stderr",1)),Z.u(),Ma=!1,Mb(a))}());
;return Module}})();if(typeof exports==="object"&&typeof module==="object"){module.exports=Stockfish;module.exports.default=Stockfish}else if(typeof define==="function"&&define["amd"])define([],()=>Stockfish);
return Stockfish;
}

///NOTE: Since emscripten 3.1.58, pthread workers no longer use a separate
///worker.js file. They load this very script, and are detected by the
///"em-pthread" worker name (web) or workerData (Node.js). Emscripten's
///built-in runtime bootstraps them: it receives the shared wasm module and
///memory via postMessage and runs the thread entry point itself.
///
///That bootstrap lives at the top level of the generated module
///(`isPthread && Stockfish()`), which we wrap inside INIT_ENGINE(). In a
///pthread worker nothing else calls INIT_ENGINE(), so we must call it here;
///doing so runs the module and registers the worker's onmessage handler,
///after which it idles until the main thread posts the load/run commands.
var isPthreadWorker = (typeof globalThis !== "undefined" && typeof globalThis.name === "string" && globalThis.name.indexOf("em-pthread") === 0) ||
    (typeof global !== "undefined" && Object.prototype.toString.call(global.process) === "[object process]" && require("node:worker_threads").workerData === "em-pthread");

if (isPthreadWorker) {
    /// Pthread worker: create the module to run the built-in bootstrap.
    INIT_ENGINE();
/// Is it a web worker?
} else if (typeof onmessage !== "undefined" && (typeof window === "undefined" || typeof window.document === "undefined") || typeof global !== "undefined" && Object.prototype.toString.call(global.process) === "[object process]") {
    (function ()
    {
        var isNode = typeof global !== "undefined" && Object.prototype.toString.call(global.process) === "[object process]";
        var engine = {};
        var startUpQueue = [];
        var queue = [];
        var wasmPath;
        var queueTimer;
        
        function completer(line)
        {
            var completions = [
                "compiler",
                "d",
                "eval",
                "flip",
                "go ",
                "isready",
                "ponderhit",
                "position fen ",
                "position startpos",
                "position startpos moves ",
                "quit",
                "setoption name Clear Hash value true",
                "setoption name Hash value ",
                "setoption name Minimum Thinking Time value ",
                "setoption name Move Overhead value ",
                "setoption name MultiPV value ",
                "setoption name Ponder value ",
                "setoption name Skill Level value ",
                "setoption name Slow Mover value ",
                "setoption name Threads value ",
                "setoption name UCI_Chess960 value false",
                "setoption name UCI_Chess960 value true",
                "setoption name UCI_LimitStrength value true",
                "setoption name UCI_LimitStrength value false",
                "setoption name UCI_Elo value ",
                "setoption name UCI_ShowWDL value true",
                "setoption name UCI_ShowWDL value false",
                "setoption name nodestime value ",
                "stop",
                "uci",
                "ucinewgame"
            ];
            var completionsMid = [
                "binc ",
                "btime ",
                "confidence ",
                "depth ",
                "infinite ",
                "mate ",
                "maxdepth ",
                "maxtime ",
                "mindepth ",
                "mintime ",
                "moves ", /// for position fen ... moves
                "movestogo ",
                "movetime ",
                "ponder ",
                "searchmoves ",
                "shallow ",
                "winc ",
                "wtime "
            ];
            
            function filter(c)
            {
                return c.toLowerCase().indexOf(line.toLowerCase()) === 0;
            }
            
            /// This looks for completions starting at the very beginning of the line.
            /// If the user has typed nothing, it will match everything.
            var hits = completions.filter(filter);
            
            if (!hits.length) {
                /// Just get the last word.
                line = line.replace(/^.*\s/, "");
                if (line) {
                    /// Find completion mid line too.
                    hits = completionsMid.filter(filter);
                } else {
                    /// If no word has been typed, show all options.
                    hits = completionsMid;
                }
            }
            
            return [hits, line];
        }
        
        function sendCommand(cmd)
        {
            ///NOTE: The single-threaded engine (IS_ASYNCIFY truthy) uses the
            ///on-demand command() ccall; ASYNCIFY suspends/resumes around any
            ///blocking work, and main() has already returned. The multithreaded
            ///engine pushes commands onto the glue queue (uci() in glue.cpp),
            ///which uciP->loop() on the (proxy) main thread consumes.
            var fn = IS_ASYNCIFY ? "command" : "uci";
            engine.ccall(fn, null, ["string"], [cmd], {async: IS_ASYNCIFY && /^go\b/.test(cmd)});
            ///NOTE: The engine must be fully initialized before we can close the Pthreads. so we have to check this here, not in onmessage.sendCommand
            if (cmd === "quit") {
                /// Close the Pthreads.
                try {
                    engine.terminate();
                } catch (e) {}
                try {
                    self.close();
                } catch (e) {}
                try {
                    process.exit();
                } catch (e) {}
            }
            return true;
        }
        
        function processQueue()
        {
            while (queue.length && (!engine._isSearching || !engine._isSearching())) {
                sendCommand(queue.shift());
            }
        }
        
        function processCommand(cmd)
        {
            cmd = cmd.trim();
            /// Certain commands need to be blocked.
            if (cmd.substring(0, 2) === "go" || cmd.substring(0, 9) === "setoption") {
                queue.push(cmd);
            } else {
                sendCommand(cmd);
            }
            processQueue();
        }
        
        function processStartUpQueue()
        {
            var i = 0;
            (function loop()
            {
                var cmd;
                while (i < startUpQueue.length) {
                    cmd = startUpQueue[i++];
                    if (cmd.startsWith("sleep ")) {
                        return setTimeout(loop, cmd.slice(6));
                    } else {
                        processCommand(cmd);
                    }
                }
            }());
        }
        
        function checkIfReady()
        {
            if (engine._isReady && !engine._isReady()) {
                return setTimeout(checkIfReady, 10);
            }
            
            if (!IS_ASYNCIFY) {
                engine.onDoneSearching = processQueue;
            } else {
                engine.onDoneSearching = function ()
                {
                    /// The delay is only necessary for the single-threaded engine.
                    setTimeout(processQueue, 1);
                };
            }
            engine.processCommand = processCommand;
            if (startUpQueue.length) {
                processStartUpQueue();
            }
        }
        
        if (isNode) {
            /// Was it called directly?
            ///NOTE: Node.js v14-19 needs --experimental-wasm-threads --experimental-wasm-simd
            
            (function ()
            {
                var p = require("path");
                
                wasmPath = p.join(__dirname, p.basename(__filename, p.extname(__filename)) + ".wasm");
                engine = {
                    locateFile: function (path)
                    {
                        if (path.indexOf(".wasm") > -1) {
                            if (path.indexOf(".wasm.map") > -1) {
                                /// Set the path to the wasm map.
                                return wasmPath + ".map"
                            }
                            /// Set the path to the wasm binary.
                            return wasmPath;
                        }
                        /// Set path to worker
                        
                        return __filename;
                    },
                    listener: function onMessage(line)
                    {
                        process.stdout.write(line + "\n");
                    },
                };
                
                if (enginePartsCount > 0) {
                    /// Prepare the wasm data because it is in parts.
                    engine.wasmBinary = (function assembleWASM()
                    {
                        var fs = require("fs");
                        var ext = p.extname(wasmPath);
                        var basename = wasmPath.slice(0, -ext.length);
                        var i;
                        var buffers = [];
                        
                        for (i = 0; i < enginePartsCount; ++i) {
                            buffers.push(fs.readFileSync(basename + "-part-" + i + ".wasm"));
                        }
                        
                        return Buffer.concat(buffers);
                    }());
                }
            }());
            
            startUpQueue = process.argv.slice(2);
            
            /// Was this executed directly?
            if (require.main === module) {
                INIT_ENGINE()(engine).then(checkIfReady);
                
                require("readline").createInterface({
                    input: process.stdin,
                    output: process.stdout,
                    completer: completer,
                    historySize: 100,
                }).on("line", function online(cmd)
                {
                    if (cmd) {
                        if (engine.processCommand) {
                            engine.processCommand(cmd);
                        } else {
                            startUpQueue.push(cmd);
                        }
                        if (cmd === "quit") {
                            process.exit();
                        }
                    }
                }).on("close", function onend()
                {
                    process.exit();
                }).setPrompt("");
            } else {
                module.exports = function initSF()
                {
                    INIT_ENGINE()(engine).then(checkIfReady);
                    engine.processCommand = function (cmd)
                    {
                        startUpQueue.push(cmd);
                    };
                    return engine;
                };
            }
        } else {
            (function ()
            {
                var progressPort;
                
                function formatSpeed(bytesPerSec)
                {
                    if (bytesPerSec < 1024) {
                        return Math.round(bytesPerSec) + " B/s";
                    }
                    if (bytesPerSec < 1048576) {
                        return (bytesPerSec / 1024).toFixed(1) + " KB/s";
                    }
                    return (bytesPerSec / 1048576).toFixed(1) + " MB/s";
                }
                
                function formatEta(s)
                {
                    if (!s || s < 0) {
                        return "";
                    }
                    if (s < 60) {
                        return Math.ceil(s) + " sec";
                    }
                    return Math.round(s / 60) + " min";
                }
                
                function calcProgressData(loaded, total, startTime)
                {
                    /// To avoid dividing by zero, we round up to 1 ms.
                    var elapsed = (Date.now() - startTime) || 1;
                    var speedBytesPerSec = loaded / (elapsed / 1000);
                    var eta = 0;
                    
                    if (speedBytesPerSec > 0 && loaded < total) {
                        eta = (total - loaded) / speedBytesPerSec;
                    }
                    
                    return {
                        percent: loaded / total,
                        loaded: loaded,
                        total: total,
                        speedBytesPerSec: speedBytesPerSec,
                        speedText: formatSpeed(speedBytesPerSec),
                        eta: eta,
                        etaText: formatEta(eta),
                    };
                }
                
                function loadSplitEngine(onLoaded)
                {
                    function fetchBinary(path, cb, onProg)
                    {
                        var req = new XMLHttpRequest();
                        
                        req.open("GET", path);
                        req.setRequestHeader("Content-Type", "application/octet-stream");
                        req.responseType = "blob";
                        
                        req.send();
                        
                        req.onload = function ()
                        {
                            if (req.status >= 400) {
                                throw new Error("ERROR " + req.status + ": Unable to download " + path);
                            } else {
                                cb(req.response);
                            }
                        };
                        req.onerror = function (err)
                        {
                            throw err;
                        };
                        
                        req.onprogress = onProg;
                    }
                    
                    function loadParts(totalParts)
                    {
                        var doneCount = 0;
                        var i;
                        var parts = [];
                        var ext = wasmPath.slice((wasmPath.lastIndexOf(".") - 1 >>> 0) + 1);
                        var basename = wasmPath.slice(0, -ext.length);
                        var progress = [];
                        var startTime = Date.now();
                        
                        function createOnDownload(num)
                        {
                            return function onDownload(data)
                            {
                                var wasmBlob;
                                ++doneCount;
                                parts[num] = data;
                                if (doneCount === totalParts) {
                                    wasmBlob = URL.createObjectURL(new Blob(parts, {type: "application/wasm"}));
                                    onLoaded(wasmBlob);
                                }
                            };
                        }
                        
                        function updateProgress()
                        {
                            var loaded = 0;
                            progress.forEach(function (el)
                            {
                                loaded += el.loaded;
                            });
                            var data = calcProgressData(loaded, engineTotalBytes, startTime);
                            progressPort.postMessage(data);
                            if (data.percent === 1) {
                                progressPort.close();
                                progressPort = null;
                            }
                        }
                        
                        function createOnProgress(num)
                        {
                            progress[num] = {
                                total: 0,
                                loaded: 0,
                            };
                            return function onProg(e)
                            {
                                progress[num].total = e.total;
                                progress[num].loaded = e.loaded;
                                if (progressPort) {
                                    updateProgress();
                                }
                            }
                        }
                        for (i = 0; i < totalParts; ++i) {
                            fetchBinary(basename + "-part-" + i + ext, createOnDownload(i), createOnProgress(i));
                        }
                    }
                    loadParts(enginePartsCount);
                }
                
                var args = self.location.hash.substr(1).split(",");
                wasmPath = decodeURIComponent(args[0] || location.origin + location.pathname.replace(/\.js$/i, ".wasm"));
                
                if (enginePartsCount > 0) {
                    loadSplitEngine(beginEngineInitialization);
                } else {
                    beginEngineInitialization();
                }
                
                function beginEngineInitialization(wasmBlob)
                {
                    engine = {
                        locateFile: function (path)
                        {
                            if (path.indexOf(".wasm") > -1) {
                                if (path.indexOf(".wasm.map") > -1) {
                                    /// Set the path to the wasm map.
                                    return wasmPath + ".map"
                                }
                                /// Set the path to the wasm binary.
                                return wasmBlob || wasmPath;
                            }
                            /// Pthread workers load this very script.
                            return self.location.href;
                        },
                        listener: function onMessage(line)
                        {
                            postMessage(line);
                        },
                    };
                    
                    /// If the WASM file is not split, we can process the bytecode while streaming it with WebAssembly.instantiateStreaming().
                    if (!enginePartsCount) {
                        var updateTimer;
                        var updateData;
                        
                        function updateDelayed(data)
                        {
                            updateData = data;
                            if (!updateTimer) {
                                updateTimer = setTimeout(function ()
                                {
                                    updateTimer = null;
                                    progressPort.postMessage(updateData);
                                    
                                    if (updateData.percent >= 1) {
                                        progressPort.close();
                                        progressPort = null;
                                    }
                                }, 4);
                            }
                        }
                        
                        function fetchWasmWithProgress(url, onProgress, onError)
                        {
                            return fetch(url).then(function onFetch(response)
                            {
                                var startTime = Date.now();
                                
                                if (!response.ok) {
                                    throw new Error("HTTP " + response.status + ": " + response.statusText);
                                }
                                
                                var totalBytes = engineTotalBytes;
                                
                                var loadedBytes = 0;
                                var reader = response.body.getReader();
                                
                                var progressStream = new ReadableStream({
                                    start: function (controller)
                                    {
                                        function push()
                                        {
                                            reader.read().then(function onRead(result)
                                            {
                                                var done = result.done;
                                                var value = result.value;
                                                
                                                if (done) {
                                                    onProgress(startTime, totalBytes, totalBytes);
                                                    controller.close();
                                                    return;
                                                }
                                                loadedBytes += value.byteLength;
                                                onProgress(startTime, loadedBytes, totalBytes);
                                                controller.enqueue(value);
                                                push();
                                            }).catch(function onReadError(err)
                                            {
                                                controller.error(err);
                                                if (typeof onError === "function") {
                                                    onError(err);
                                                }
                                            });
                                        }
                                        push();
                                    }
                                });
                                
                                /// Preserve original headers (Wasm compilation is strict about content-type)
                                var headers = new Headers(response.headers);
                                
                                return new Response(progressStream, {
                                    status: response.status,
                                    statusText: response.statusText,
                                    headers: headers
                                });
                            });
                        }
                        
                        function createProgressHandler()
                        {
                            return function onProgress(startTime, loaded, total)
                            {
                                if (progressPort) {
                                    updateDelayed(calcProgressData(loaded, total, startTime));
                                }
                            };
                        }
                        
                        if (!isASMEngine) {
                            engine.instantiateWasm = function (info, receiveInstance)
                            {
                                var onProgress = createProgressHandler();
                                
                                return fetchWasmWithProgress(wasmPath, onProgress).then(function onFetch(response)
                                {
                                    /// Stream directly to WebAssembly
                                    return WebAssembly.instantiateStreaming(response, info);
                                }).then(function onInstantiate(result)
                                {
                                    /// Hand off to Emscripten
                                    receiveInstance(result.instance, result.module);
                                    return result.instance.exports;
                                }).catch(function onError(e)
                                {
                                    console.error("WASM streaming failed:", e);
                                    throw e;
                                });
                            };
                        }
                    }
                    
                    INIT_ENGINE()(engine).then(checkIfReady).catch(function (e)
                    {
                        /// Web Workers will not trigger the error event when errors occur in promises, so we need to create a new context and throw an error there.
                        setTimeout(function throwError()
                        {
                            throw e;
                        }, 1);
                    });
                }
                
                /// Make sure that this is only added once.
                if (!onmessage) {
                    onmessage = function (event)
                    {
                        /// For backwards compatibility, the engine can inform the frontend of the ability to output download progress.
                        if (event.data === "setoption name CanOutputEngineDownloadProgress") {
                            postMessage("info WillOutputEngineDownloadProgress");
                        } else if (event.data.progressPort) {
                            progressPort = event.data.progressPort;
                        } else {
                            if (engine.processCommand) {
                                engine.processCommand(event.data);
                            } else {
                                startUpQueue.push(event.data);
                            }
                            ///NOTE: We check this here, not just in engine.processCommand, because the engine might never finish loading.
                            if (event.data === "quit") {
                                try {
                                    self.close();
                                } catch (e) {}
                            }
                        }
                    };
                }
            }());
        }
    }());
} else {
    ///NOTE: If it's a normal browser, the client can use the engine without polluting the global scope.
    if (typeof document === "object" && document.currentScript) {
        document.currentScript._exports = INIT_ENGINE();
    } else {
        Stockfish = INIT_ENGINE();
    }
}
}());
