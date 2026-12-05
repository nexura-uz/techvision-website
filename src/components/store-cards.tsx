import { Clock, MapPin, Navigation, Phone, Store as StoreIcon } from "lucide-react";
import Image from "next/image";
import { type Store, mediaUrl } from "@/lib/api";
import { formatPhone, mapHref, telHref, town } from "@/lib/format";

/** Compact shop cards for the homepage: town, address, hours, phones, directions and a call. The maps stay on /contact. */
export function StoreCards({ stores, narrow = false }: { stores: Store[]; narrow?: boolean }) {
  return (
    <ul className={narrow ? "grid gap-4 sm:grid-cols-2" : `grid gap-4 ${stores.length > 1 ? "md:grid-cols-2" : "max-w-xl"} xl:grid-cols-3`}>
      {stores.map((s) => (
        <li key={s.id} className="card flex flex-col gap-2.5 p-5 text-sm [&_p_svg]:mt-0.5 [&_p_svg]:size-4 [&_p_svg]:flex-none [&_p_svg]:text-muted">
          <div className="mb-1 flex items-center gap-3">
            {s.image ? (
              <Image src={mediaUrl(s.image)} alt="" width={56} height={56} className="size-14 flex-none rounded-lg object-cover" />
            ) : (
              <span className="grid size-11 flex-none place-items-center rounded-lg bg-stage"><StoreIcon className="size-5" aria-hidden /></span>
            )}
            <div className="min-w-0">
              <h3 className="text-base font-bold">{town(s)}</h3>
              {s.name !== town(s) && <p className="truncate text-muted">{s.name}</p>}
            </div>
          </div>
          <p className="flex gap-2"><MapPin aria-hidden />{s.address}</p>
          {s.working_hours && <p className="flex gap-2"><Clock aria-hidden />{s.working_hours}</p>}
          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            <a href={mapHref(s)} target="_blank" rel="noreferrer" className="btn btn-primary"><Navigation className="size-4" aria-hidden /> Yo'l ko'rsatish</a>
            <a href={telHref(s.phone)} className="btn btn-outline"><Phone className="size-4" aria-hidden /> {formatPhone(s.phone)}</a>
          </div>
        </li>
      ))}
    </ul>
  );
}
