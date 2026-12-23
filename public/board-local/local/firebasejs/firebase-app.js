const apps = new Map();
export const SDK_VERSION = '12.2.1-local';
export class FirebaseError extends Error {constructor(code,message,customData={}){super(message);this.name='FirebaseError';this.code=code;this.customData=customData;}}
export function initializeApp(options={},nameOrConfig='[DEFAULT]') {const name=typeof nameOrConfig==='string'?nameOrConfig:nameOrConfig.name||'[DEFAULT]';if(apps.has(name))return apps.get(name);const app={name,options:{...options},automaticDataCollectionEnabled:false};apps.set(name,app);return app;}
export function getApp(name='[DEFAULT]'){if(!apps.has(name))throw new FirebaseError('app/no-app',`No app named ${name}`);return apps.get(name);}
export const getApps=()=>[...apps.values()];
export async function deleteApp(app){apps.delete(app.name);}
export function registerVersion(){}
export function setLogLevel(){}
export function onLog(){return()=>{};}
