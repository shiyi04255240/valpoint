// Same-origin workspace transport. Document fields use lossless Firestore Value JSON.
export const FORMAT = 'valoplant-workspace';
export const SCHEMA_VERSION = 1;
const copy = value => structuredClone(value);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
export function bytesToBase64(bytes) {
  if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64');
  let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}
export function base64ToBytes(s) {
  if (typeof s !== 'string' || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(s)) throw new Error('Invalid base64 data');
  return typeof Buffer !== 'undefined' ? new Uint8Array(Buffer.from(s, 'base64')) : Uint8Array.from(atob(s), c => c.charCodeAt(0));
}
function validPath(path, document = false) {
  return typeof path === 'string' && path.length > 0 && path.length < 8192 && !path.startsWith('/') && !path.endsWith('/') && !path.split('/').some(p => !p || p === '.' || p === '..' || p.includes('\0')) && (!document || path.split('/').length % 2 === 0);
}
function validateValue(v, depth = 0) {
  if (depth > 100 || !v || typeof v !== 'object' || Array.isArray(v) || Object.keys(v).length !== 1) throw new Error('Invalid typed document value');
  const [type, value] = Object.entries(v)[0];
  switch (type) {
    case 'nullValue': if (value !== null && value !== 'NULL_VALUE') throw new Error('Invalid null'); break;
    case 'stringValue': case 'referenceValue': if (typeof value !== 'string') throw new Error('Invalid string'); break;
    case 'booleanValue': if (typeof value !== 'boolean') throw new Error('Invalid boolean'); break;
    case 'integerValue': if (!/^-?\d+$/.test(String(value))) throw new Error('Invalid integer'); break;
    case 'doubleValue': if (!(typeof value === 'number' && Number.isFinite(value)) && !['NaN', 'Infinity', '-Infinity'].includes(value)) throw new Error('Invalid double'); break;
    case 'timestampValue': if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) throw new Error('Invalid timestamp'); break;
    case 'bytesValue': base64ToBytes(value); break;
    case 'geoPointValue': if (!value || !Number.isFinite(value.latitude) || !Number.isFinite(value.longitude) || Math.abs(value.latitude) > 90 || Math.abs(value.longitude) > 180) throw new Error('Invalid geopoint'); break;
    case 'vectorValue': if (!Array.isArray(value) || value.some(n => !Number.isFinite(n))) throw new Error('Invalid vector'); break;
    case 'arrayValue': if (!value || (value.values !== undefined && !Array.isArray(value.values))) throw new Error('Invalid array'); for (const x of value.values || []) validateValue(x, depth + 1); break;
    case 'mapValue': if (!value || !value.fields || typeof value.fields !== 'object' || Array.isArray(value.fields)) throw new Error('Invalid map'); for (const x of Object.values(value.fields)) validateValue(x, depth + 1); break;
    default: throw new Error(`Unsupported value type: ${type}`);
  }
}
export function validateState(input) {
  if (!input || input.schemaVersion !== 1 || (input.format && input.format !== FORMAT)) throw new Error('Unsupported workspace format or schema version');
  if (!input.documents || typeof input.documents !== 'object' || Array.isArray(input.documents) || !input.blobs || typeof input.blobs !== 'object' || Array.isArray(input.blobs)) throw new Error('Workspace documents and blobs are required');
  for (const [path, doc] of Object.entries(input.documents)) {
    if (!validPath(path, true) || !doc?.fields || typeof doc.fields !== 'object' || Array.isArray(doc.fields)) throw new Error('Invalid document: ' + path);
    for (const v of Object.values(doc.fields)) validateValue(v);
  }
  for (const [path, blob] of Object.entries(input.blobs)) {
    if (!validPath(path) || !blob || !Number.isSafeInteger(blob.size) || blob.size < 0 || typeof blob.contentType !== 'string') throw new Error('Invalid blob: ' + path);
    if (blob.base64 !== undefined && base64ToBytes(blob.base64).length !== blob.size) throw new Error('Blob size mismatch: ' + path);
    if (blob.base64 === undefined && !/^[a-f0-9]{64}$/.test(blob.sha256 || '')) throw new Error('Missing blob contents: ' + path);
  }
  return copy(input);
}
function seed() { return { fields: {
  documentId:{stringValue:'local-workspace'},uids:{arrayValue:{values:[{stringValue:'local-workspace'}]}},playerName:{stringValue:'Local Workspace'},
  emailAddress:{nullValue:null},riotUuid:{nullValue:null},favoredAgents:{arrayValue:{values:[]}},favoredLineups:{arrayValue:{values:[]}},labels:{arrayValue:{values:[]}}
} }; }
export function createWorkspaceStore({fetchImpl = null, endpoint = '/__local/v1'} = {}) {
  let state = {schemaVersion:1,workspaceId:'local-workspace',revision:0,documents:{},blobs:{},mode:'temporary'}, token, started = false, pending = 0, lastError = null, failedWrite = null, queue = Promise.resolve();
  const listeners = new Set(), memoryBlobs = new Map();
  const emit = () => { for (const listener of [...listeners]) { try { listener(status()); } catch (error) { console.error(error); } } };
  const status = () => ({schemaVersion:1,workspaceId:state.workspaceId,revision:state.revision,mode:state.mode,ready:started,pending,dirty:pending > 0||!!failedWrite,failedWrites:!!failedWrite,error:lastError,recoveryEnabled:state.recoveryEnabled,recovered:state.recovered,capabilities:state.capabilities||{},backupPath:state.backupPath});
  async function api(route, method = 'GET', body, binary = false) {
    const response = await fetchImpl(endpoint + route, {method,headers:{...(method !== 'GET' && token ? {'X-Valoplant-Session':token} : {}),...(body !== undefined ? {'Content-Type':binary ? 'application/octet-stream' : 'application/json'} : {})},body:body === undefined ? undefined : binary ? body : JSON.stringify(body),credentials:'same-origin'});
    if (!response.ok) { const detail=await response.text();let problem;try{problem=JSON.parse(detail);}catch{}const error=new Error(`Workspace ${response.status}: ${problem?.message||problem?.error||detail}`);error.code=problem?.error||(response.status===409?'aborted':response.status===400||response.status===422?'invalid-argument':'unavailable');error.httpStatus=response.status;throw error; }
    return binary && method === 'GET' ? new Uint8Array(await response.arrayBuffer()) : response.json();
  }
  let ready;
  async function bootstrap() {
    if (!ready) ready = (async () => {
      if (fetchImpl) { const result = await api('/bootstrap'); token = result.sessionToken; state = validateState(result); }
      if (!own(state.documents,'users/local-workspace')) {
        const write = {path:'users/local-workspace',...seed()};
        if (fetchImpl) {const result = await api('/commit','POST',{baseRevision:state.revision,requestId:uid(),writes:[write],blobWrites:[]});state.revision=result.revision;}
        else state.revision++;
        state.documents[write.path] = {fields:write.fields};
      }
      started = true; emit(); return status();
    })().catch(error => {lastError=error.message;emit();throw error;});
    return ready;
  }
  function enqueue(fn,allowFailed=false) {
    pending++; emit();
    const work = queue.then(async () => {await bootstrap();if(failedWrite&&!allowFailed)throw new Error('An earlier write is still unsaved. Retry or explicitly discard it before continuing.');return fn();});
    queue = work.catch(() => {});
    return work.then(value => {if(!failedWrite)lastError=null;return value;}, error => {if(!failedWrite&&error.code!=='saved-workspace-exists')lastError=error.message;throw error;}).finally(() => {pending--;emit();});
  }
  async function commitMutation(fn,retrying=false) {
    const draft = copy(state); await fn(draft);
    const writes=[],blobWrites=[];
    for (const path of new Set([...Object.keys(state.documents),...Object.keys(draft.documents)])) if (JSON.stringify(state.documents[path]) !== JSON.stringify(draft.documents[path])) writes.push(own(draft.documents,path)?{path,...draft.documents[path]}:{path,delete:true});
    for (const path of new Set([...Object.keys(state.blobs),...Object.keys(draft.blobs)])) if (JSON.stringify(state.blobs[path]) !== JSON.stringify(draft.blobs[path])) blobWrites.push(own(draft.blobs,path)?{path,...draft.blobs[path]}:{path,delete:true});
    if (!writes.length && !blobWrites.length) return;
    validateState(draft);
    const body={baseRevision:state.revision,requestId:uid(),writes,blobWrites};
    const commit=async(retry=false)=>{
      try{if(fetchImpl){const result=await api('/commit','POST',body);draft.revision=result.revision;}else draft.revision++;state=draft;emit();}
      catch(error){if(retry&&error.httpStatus===409){const fresh=await api('/bootstrap');token=fresh.sessionToken||token;state=validateState(fresh);await commitMutation(fn,true);return;}throw error;}
    };
    // A rebased retry is a new in-flight request. Retain that exact request
    // before sending, so a lost response retries its ID instead of replaying
    // the original transform against already-committed data.
    if(retrying&&failedWrite)failedWrite={operation:commit,message:failedWrite.message};
    // Only the retained request gets one rebase when explicitly retried. A
    // freshly constructed request must surface another conflict to the user.
    await retainFailed(commit,false);
  }
  async function retainFailed(operation,retrying=false){try{return await operation(retrying);}catch(error){if(!['invalid-argument','saved-workspace-exists'].includes(error.code)&&!failedWrite){failedWrite={operation,message:error.message};lastError=error.message;emit();}throw error;}}
  async function mutate(fn){return enqueue(()=>commitMutation(fn));}
  async function retryFailedWrites(){return enqueue(async()=>{if(!failedWrite)return status();const failure=failedWrite;await failure.operation(true);failedWrite=null;lastError=null;emit();return status();},true);}
  async function discardFailedWrites(){return enqueue(async()=>{if(fetchImpl&&failedWrite){const fresh=await api('/bootstrap');token=fresh.sessionToken||token;state=validateState(fresh);}failedWrite=null;lastError=null;emit();return status();},true);}
  async function stageBlob(bytes) {
    bytes = new Uint8Array(bytes);
    let info;
    await bootstrap();
    if (fetchImpl) info=await api('/blobs','PUT',bytes,true);
    else { const hash = globalThis.crypto?.subtle ? Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('') : '0'.repeat(64); info={sha256:hash,size:bytes.length};memoryBlobs.set(info.sha256,bytes); }
    return info;
  }
  async function putBlob(path,bytes,metadata={}) {
    if (!validPath(path)) throw new Error('Invalid blob path');
    return enqueue(()=>retainFailed(async retry=>{const info=await stageBlob(bytes);const blob={...info,contentType:metadata.contentType||'application/octet-stream',metadata:copy(metadata.customMetadata||{})};await commitMutation(draft=>{draft.blobs[path]=blob;},retry);return copy(blob);}));
  }
  async function readBlob(path) {
    await bootstrap(); const blob=state.blobs[path]; if (!blob) throw Object.assign(new Error('Object does not exist: '+path),{code:'storage/object-not-found'});
    if (fetchImpl) return api('/blobs?sha256='+encodeURIComponent(blob.sha256),'GET',undefined,true);
    return new Uint8Array(memoryBlobs.get(blob.sha256));
  }
  async function exportState() {
    await flush(); const result={format:FORMAT,schemaVersion:1,workspaceId:state.workspaceId,exportedAt:new Date().toISOString(),documents:copy(state.documents),blobs:copy(state.blobs)};
    for (const [path, blob] of Object.entries(result.blobs)) blob.base64=bytesToBase64(await readBlob(path));
    return result;
  }
  async function importState(input) {
    const validated=validateState(input);
    // Portable imports must carry bytes, not references to another installation.
    for(const [path,blob] of Object.entries(validated.blobs)) if(blob.base64===undefined) throw new Error('Portable backup is missing blob contents: '+path);
    return enqueue(()=>retainFailed(async retry=>{
      const blobs={};
      for(const [path,blob] of Object.entries(validated.blobs)) {
        const bytes=base64ToBytes(blob.base64); let info;
        if(fetchImpl) info=await api('/blobs','PUT',bytes,true);
        else {const sha256=globalThis.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join(''):'0'.repeat(64);info={sha256,size:bytes.length};memoryBlobs.set(sha256,bytes);}
        if(blob.sha256 && blob.sha256!==info.sha256) throw Object.assign(new Error('Blob checksum mismatch: '+path),{code:'invalid-argument'});
        blobs[path]={...info,contentType:blob.contentType,metadata:copy(blob.metadata||{})};
      }
      const workspace={schemaVersion:1,documents:validated.documents,blobs};
      if(!own(workspace.documents,'users/local-workspace'))workspace.documents['users/local-workspace']=seed();
      const replace=async(retry=false)=>{let revision;if(fetchImpl){try{revision=(await api('/import','POST',{baseRevision:state.revision,workspace})).revision;}catch(error){if(!retry||error.httpStatus!==409)throw error;const fresh=await api('/bootstrap');token=fresh.sessionToken||token;state=validateState(fresh);revision=JSON.stringify(state.documents)===JSON.stringify(workspace.documents)&&JSON.stringify(state.blobs)===JSON.stringify(workspace.blobs)?state.revision:(await api('/import','POST',{baseRevision:state.revision,workspace})).revision;}}else revision=state.revision+1;state={...state,...workspace,revision};emit();return status();};
      return retainFailed(replace,retry);
    }));
  }
  async function flush() {await bootstrap();await queue;if(failedWrite)throw new Error('Unsaved write requires retry or explicit discard: '+failedWrite.message);return status();}
  async function setMode(mode,options={}) {
    if(!['temporary','persistent'].includes(mode))throw new Error('Unknown workspace mode');
    return enqueue(()=>retainFailed(async()=>{if(fetchImpl){const result=await api('/mode','POST',{mode,...(options.replaceExisting?{replaceExisting:true}:{}),...(options.restoreExisting?{restoreExisting:true}:{})});token=result.sessionToken||token;state=validateState(result);}else state.mode=mode;emit();return status();}));
  }
  async function setRecovery(enabled){return enqueue(()=>retainFailed(async()=>{if(!fetchImpl)throw new Error('Recovery requires the local service');const result=await api('/recovery','POST',{enabled:!!enabled});token=result.sessionToken||token;state=validateState(result);emit();return status();}));}
  async function finish(){await flush();return fetchImpl?api('/finish','POST',{baseRevision:state.revision}):status();}
  return {bootstrap,get ready(){return bootstrap();},status,subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener);},documents:()=>copy(state.documents),blobs:()=>copy(state.blobs),mutate,stageBlob,putBlob,readBlob,blobURL:path=>endpoint+'/blobs?path='+encodeURIComponent(path),exportState,importState,flush,retryFailedWrites,discardFailedWrites,setMode,setRecovery,finish};
}
export const workspace = createWorkspaceStore();
export const bootstrap = () => workspace.bootstrap();
export const ready = workspace.ready;
export const status = () => workspace.status();
export const subscribe = listener => workspace.subscribe(listener);
export const exportState = () => workspace.exportState();
export const importState = state => workspace.importState(state);
export const flush = () => workspace.flush();
export const retryFailedWrites = () => workspace.retryFailedWrites();
export const discardFailedWrites = () => workspace.discardFailedWrites();
export const setMode = (mode,options) => workspace.setMode(mode,options);
export const setRecovery = enabled => workspace.setRecovery(enabled);
export const finish = () => workspace.finish();
