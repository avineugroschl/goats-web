// The court as players see it in the app's court list, drawn after the real
// capture (public/site/phones/list.jpg): dark row, photo left, name, address,
// "N baskets · Indoor · Public" (Private in coral), hours. Used on the review
// step so "this is how it looks in the app" is true (2026-11-28).

export function AppCourtCard({
  photo, name, address, hoops, setting, access, hours,
}: {
  photo: string | null;
  name: string;
  address: string;
  hoops: number;
  setting: string | null;
  access: string | null;
  hours: string;
}) {
  const facts = [`${hoops} ${hoops === 1 ? "basket" : "baskets"}`, setting].filter(Boolean) as string[];
  return (
    <div className="rounded-media bg-surface-dark p-3 sm:p-4" aria-label="Preview of the court in the app">
      <div className="flex overflow-hidden rounded-[14px] bg-surface-raised">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="aspect-square w-[34%] shrink-0 object-cover" />
        ) : (
          <span className="aspect-square w-[34%] shrink-0 bg-white/10" />
        )}
        <div className="min-w-0 flex-1 px-3 py-2.5 sm:px-4 sm:py-3">
          <p className="truncate text-[16px] font-bold leading-tight text-white sm:text-[18px]">{name || "Your court"}</p>
          <p className="mt-1 truncate text-[12px] text-white/55 sm:text-[13px]">{address}</p>
          <p className="mt-1.5 truncate text-[12px] text-white/85 sm:text-[13px]">
            {facts.join(" · ")}
            {access && (
              <>
                {" · "}
                <span className={access === "Private" ? "text-coral" : ""}>{access}</span>
              </>
            )}
          </p>
          <p className="mt-1.5 truncate text-[12px] text-white/55 sm:text-[13px]">{hours}</p>
        </div>
      </div>
    </div>
  );
}
