import {getApp,FirebaseError} from './firebase-app.js';
const instances=new WeakMap();
export function getFunctions(app=getApp(),region='us-central1'){if(!instances.has(app))instances.set(app,new Map());const regions=instances.get(app);if(!regions.has(region))regions.set(region,{app,region});return regions.get(region);}
export function httpsCallable(_functions,name){return async()=>{throw new FirebaseError('functions/unavailable',`Cloud function ${name} requires an online service and is unavailable in this offline workspace.`);};}
export const httpsCallableFromURL=httpsCallable;
export function connectFunctionsEmulator(){}
