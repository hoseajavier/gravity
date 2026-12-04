import { operationsUser, operationFailure, saveShowtime, refreshOperations } from "@/lib/admin-operations";
export async function POST(request: Request) {
  const denied=await operationsUser(request); if(denied) return denied;
  try { const body=await request.json(); if(!body || typeof body!=="object") throw new Error(); const show=await saveShowtime(body); refreshOperations(); return Response.json({id:show.id}); }
  catch(error) { return operationFailure(error); }
}
