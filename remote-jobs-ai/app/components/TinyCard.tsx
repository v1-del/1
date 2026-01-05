export default function TinyCard({
  label,
  title,
  desc,
}: {
  label: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="text-[11px] micro text-white/60">{label}</div>
      <div className="mt-1 text-sm">{title}</div>
      <div className="mt-1 text-[12px] leading-5 text-white/60">{desc}</div>
    </div>
  );
}
