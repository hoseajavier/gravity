import Form from "next/form";
import Link from "./app-link";
import { Icon } from "./icon";

export function AdminSearch({ action, query, placeholder, count }: { action: string; query: string; placeholder: string; count: number }) {
  return <div className="admin-list-toolbar"><Form action={action} className="admin-search" role="search"><label><Icon name="search" size={18}/><input type="search" name="q" aria-label={placeholder} placeholder={placeholder} defaultValue={query} maxLength={100}/></label><button type="submit">Cari</button>{query && <Link href={action} className="admin-clear-search">Reset</Link>}</Form><span className="admin-result-count">{count} data ditampilkan{query && <> untuk <strong>“{query}”</strong></>}</span></div>;
}

