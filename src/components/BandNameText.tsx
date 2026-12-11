interface BandNameTextProps {
  name: string;
}

export function BandNameText({ name }: BandNameTextProps) {
  const match = name.match(/amanah/i);
  if (!match || match.index === undefined) {
    return <>{name}</>;
  }

  const idx = match.index;
  return (
    <>
      {name.slice(0, idx)}
      <span className="text-[1.45em] leading-none -mr-[0.04em]">{name[idx]}</span>
      {name.slice(idx + 1)}
    </>
  );
}
