"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
type Field={name:string;label:string;value?:string|number;type?:string;min?:number;max?:number;options?:{value:string;label:string}[]};
export function AdminOperationForm({endpoint,values={},fields,submitLabel="Simpan perubahan"}:{endpoint:string;values?:Record<string,string|number>;fields:Field[];submitLabel?:string}) {
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[saved,setSaved]=useState(false);
  const router=useRouter();
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();const form=event.currentTarget; const data:Record<string,unknown>={...values};
    for(const field of fields) {const value=new FormData(form).get(field.name);data[field.name]=field.type==="number"?Number(value):value;}
    setBusy(true);setError("");setSaved(false);
    try{const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const result=await response.json();if(!response.ok)throw Error(result.error||"Perubahan gagal.");setSaved(true);router.refresh();}
    catch(cause){setError(cause instanceof Error?cause.message:"Koneksi terputus.");}finally{setBusy(false);}
  }
  return <form className="admin-operation-form" onSubmit={submit}><fieldset disabled={busy}>{fields.map(field=><label key={field.name}><span>{field.label}</span>{field.options?<select name={field.name} defaultValue={field.value??""} required><option value="" disabled>Pilih {field.label.toLowerCase()}</option>{field.options.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select>:<input name={field.name} type={field.type??"text"} defaultValue={field.value??""} min={field.min} max={field.max} maxLength={250} required/>}</label>)}</fieldset>{error&&<p role="alert" className="form-error">{error}</p>}{saved&&<p role="status">Perubahan tersimpan.</p>}<button type="submit" className="button button-red" disabled={busy}>{busy?"Menyimpan…":submitLabel}</button></form>;
}
