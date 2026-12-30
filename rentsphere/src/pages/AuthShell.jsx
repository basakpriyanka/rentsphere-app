export default function AuthShell({ title, sub, children }) {
  return (
    <div className="wrap flex justify-center py-12">
      <div className="card w-full max-w-md p-6 sm:p-8"><h1 className="text-2xl font-extrabold">{title}</h1><p className="mb-6 mt-1 text-sm text-slate-500">{sub}</p>{children}</div>
    </div>
  );
}
