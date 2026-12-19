/// <reference types="vite/client" />
export const publicDemo = import.meta.env.MODE === "public-demo";
export async function apiRequest(path:string,init?:RequestInit):Promise<Response>{
  if(publicDemo){const {demoRequest}=await import("./publicDemo.mjs");return demoRequest(path,init);}
  return fetch(path,init);
}
