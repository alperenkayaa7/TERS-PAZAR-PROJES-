export default function Divider({ label }: { label?: string }) {
    return (
      <div className="relative py-2 text-center text-xs text-gray-400">
        {label ? <span className="bg-black px-2">{label}</span> : null}
        <div className="-z-10 -mt-3 h-px w-full bg-white/10" />
      </div>
    );
  }
  