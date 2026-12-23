import {workspace,bytesToBase64,base64ToBytes} from '../store.js';
import {getApp,FirebaseError} from './firebase-app.js';
const services=new WeakMap();
export function getStorage(app=getApp(),bucket){bucket=(bucket||app.options.storageBucket||'local-workspace').replace(/^gs:\/\//,'').replace(/\/$/,'');if(!services.has(app))services.set(app,new Map());const byBucket=services.get(app);if(!byBucket.has(bucket))byBucket.set(bucket,{app,bucket,maxUploadRetryTime:120000,maxOperationRetryTime:120000});return byBucket.get(bucket);}
export class StorageReference {
  constructor(storage,path=''){this.storage=storage;this.bucket=storage.bucket;this.fullPath=path.replace(/^\/+|\/+$/g,'');this.name=this.fullPath.split('/').at(-1)||'';}
  get root(){return new StorageReference(this.storage,'');}get parent(){return this.fullPath?new StorageReference(this.storage,this.fullPath.split('/').slice(0,-1).join('/')):null;}
  toString(){return `gs://${this.bucket}${this.fullPath?'/'+this.fullPath:''}`;}
}
export function ref(service,path=''){
  if(service instanceof StorageReference){if(!path)return service;path=service.fullPath+'/'+path;service=service.storage;}
  if(/^gs:\/\//.test(path)){const url=new URL(path);service=getStorage(service.app,url.hostname);path=decodeURIComponent(url.pathname);}
  else if(/^https?:/.test(path)){const url=new URL(path,globalThis.location?.href);if(globalThis.location&&url.origin!==location.origin)throw new FirebaseError('storage/invalid-url','External storage URLs are unavailable offline');if(url.pathname.endsWith('/blobs')){const raw=url.searchParams.get('path')||'';const at=raw.indexOf('/');service=getStorage(service.app,raw.slice(0,at));path=raw.slice(at+1);}else{const m=url.pathname.match(/\/b\/([^/]+)\/o\/(.+)$/);if(!m)throw new FirebaseError('storage/invalid-url','Invalid storage URL');service=getStorage(service.app,decodeURIComponent(m[1]));path=decodeURIComponent(m[2]);}}
  if(typeof path!=='string'||path.split('/').some(p=>p==='.'||p==='..'||p.includes('\0')))throw new FirebaseError('storage/invalid-argument','Invalid storage path');
  return new StorageReference(service,path);
}
const key=reference=>reference.bucket+'/'+reference.fullPath;
function metadata(reference,blob){return {bucket:reference.bucket,fullPath:reference.fullPath,name:reference.name,size:blob.size,contentType:blob.contentType,customMetadata:blob.metadata||{},generation:blob.sha256,metageneration:'1',timeCreated:blob.timeCreated||'',updated:blob.updated||'',md5Hash:null};}
export async function getMetadata(reference){await workspace.ready;await workspace.flush();const blob=workspace.blobs()[key(reference)];if(!blob)throw new FirebaseError('storage/object-not-found','Storage object not found');return metadata(reference,blob);}
export async function getDownloadURL(reference){await getMetadata(reference);return typeof location==='undefined'?'data:application/octet-stream;base64,'+bytesToBase64(await workspace.readBlob(key(reference))):new URL(workspace.blobURL(key(reference)),location.href).href;}
export const getBytes=async(reference,maxDownloadSizeBytes)=>{const bytes=await workspace.readBlob(key(reference));if(maxDownloadSizeBytes&&bytes.length>maxDownloadSizeBytes)throw new FirebaseError('storage/max-download-size-exceeded','Object exceeds the download size limit');return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);};
export const getBlob=async(reference,max)=>new Blob([await getBytes(reference,max)],{type:(await getMetadata(reference)).contentType});
export async function deleteObject(reference){await workspace.mutate(draft=>{if(!draft.blobs[key(reference)])throw new FirebaseError('storage/object-not-found','Storage object not found');delete draft.blobs[key(reference)];});}
export async function updateMetadata(reference,changes){await workspace.mutate(draft=>{const blob=draft.blobs[key(reference)];if(!blob)throw new FirebaseError('storage/object-not-found','Storage object not found');if(changes.contentType!==undefined)blob.contentType=changes.contentType;if(changes.customMetadata!==undefined)blob.metadata=changes.customMetadata;});return getMetadata(reference);}
export function uploadBytesResumable(reference,data,options={}){
  let total=typeof data?.size==='number'?data.size:data?.byteLength||0,active=true,paused=false,resolve,reject;const observers=new Set();
  const task={snapshot:{bytesTransferred:0,totalBytes:total,state:'running',metadata:{},ref:reference,task:null},
    then(onFulfilled,onRejected){return promise.then(onFulfilled,onRejected);},catch(onRejected){return promise.catch(onRejected);},finally(callback){return promise.finally(callback);},
    on(event,next,error,complete){if(event!=='state_changed')throw new FirebaseError('storage/invalid-argument','Unsupported upload event');if(typeof next==='object'){({next,error,complete}=next);}const observer={next,error,complete};observers.add(observer);queueMicrotask(()=>{if(!observers.has(observer))return;next?.(task.snapshot);if(task.snapshot.state==='success')complete?.();});return()=>observers.delete(observer);},
    pause(){if(!active||paused)return false;paused=true;task.snapshot={...task.snapshot,state:'paused'};notify();return true;},
    resume(){if(!active||!paused)return false;paused=false;task.snapshot={...task.snapshot,state:'running'};notify();return true;},
    cancel(){if(!active)return false;active=false;const error=new FirebaseError('storage/canceled','Upload canceled');task.snapshot={...task.snapshot,state:'canceled'};reject(error);for(const o of observers)o.error?.(error);return true;}
  };
  task.snapshot.task=task;const promise=new Promise((r,j)=>{resolve=r;reject=j;});
  const notify=()=>{for(const o of observers)o.next?.(task.snapshot);};
  queueMicrotask(async()=>{try{const bytes=data instanceof Blob?new Uint8Array(await data.arrayBuffer()):data instanceof ArrayBuffer?new Uint8Array(data):new Uint8Array(data.buffer||data,data.byteOffset||0,data.byteLength);if(!active)return;
    // A paused task resumes without a polling timer.
    if(paused)await new Promise(r=>{const observer={next:s=>{if(s.state!=='paused'){observers.delete(observer);r();}}};observers.add(observer);});if(!active)return;
    const blob=await workspace.putBlob(key(reference),bytes,options);if(!active)return;active=false;task.snapshot={...task.snapshot,totalBytes:bytes.length,bytesTransferred:bytes.length,state:'success',metadata:metadata(reference,blob)};notify();for(const o of observers)o.complete?.();resolve(task.snapshot);
  }catch(error){active=false;task.snapshot={...task.snapshot,state:'error'};for(const o of observers)o.error?.(error);reject(error);}});
  return task;
}
export const uploadBytes=(reference,data,metadata)=>Promise.resolve(uploadBytesResumable(reference,data,metadata));
export const StringFormat=Object.freeze({RAW:'raw',BASE64:'base64',BASE64URL:'base64url',DATA_URL:'data_url'});
export function uploadString(reference,value,format='raw',metadata={}){let bytes;if(format==='raw')bytes=new TextEncoder().encode(value);else if(format==='data_url'){const [header,payload]=value.split(',');metadata={contentType:header.slice(5).split(';')[0],...metadata};bytes=header.includes(';base64')?base64ToBytes(payload):new TextEncoder().encode(decodeURIComponent(payload));}else bytes=base64ToBytes(format==='base64url'?value.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(value.length/4)*4,'='):value);return uploadBytes(reference,bytes,metadata);}
export async function listAll(reference){await workspace.ready;const prefix=key(reference)+(reference.fullPath?'/':'');const paths=Object.keys(workspace.blobs()).filter(p=>p.startsWith(prefix)),items=[],prefixes=new Set();for(const path of paths){const suffix=path.slice(prefix.length);if(suffix.includes('/'))prefixes.add(suffix.split('/')[0]);else items.push(ref(reference,suffix));}return {items,prefixes:[...prefixes].map(p=>ref(reference,p))};}
export const list=listAll;
export function connectStorageEmulator(){}export function setMaxUploadRetryTime(storage,time){storage.maxUploadRetryTime=time;}export function setMaxOperationRetryTime(storage,time){storage.maxOperationRetryTime=time;}
