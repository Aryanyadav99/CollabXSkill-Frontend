import { useState } from "react";
import { X } from "lucide-react";

const SuperCollabModal = ({ isOpen, onClose, onSubmit, isSubmitting, remaining }) => {
  const [message, setMessage] = useState("");

  if (!isOpen) return null;

  const submit = async () => {
    const ok = await onSubmit(message);
    if (ok !== false) {
      setMessage("");
    }
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/35 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[2rem] border border-[#d6c9ff] bg-[#faf7ff]/95 p-6 shadow-[0_30px_100px_rgba(109,40,217,0.12)] backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Premium action</p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">Super Collab</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full bg-[#f2e8ff] text-[#6d28d9] transition hover:bg-[#e9ddff]"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          {typeof remaining === "number" ? (
            <>
              Super collabs sent right now:{" "}
              <span className="font-semibold text-[#6d28d9]">{remaining}</span>
            </>
          ) : (
            <span>Super collab usage is synced from backend.</span>
          )}
        </p>
        <textarea
          className="mt-4 w-full rounded-[1.25rem] border border-[#d6c9ff] bg-[#f8f3ff] p-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#7c3aed]"
          rows={4}
          placeholder="Hey, loved your backend architecture work. Let's build together..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#d6c9ff] bg-[#f8f3ff] px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-[#f2e8ff]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={isSubmitting || !message.trim()}
            className="rounded-full bg-[#6d28d9] px-4 py-2 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(109,40,217,0.2)] disabled:opacity-50"
          >
            {isSubmitting ? "Sending..." : "Send Super Collab"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuperCollabModal;
