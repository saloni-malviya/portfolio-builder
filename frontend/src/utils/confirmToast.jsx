import toast from 'react-hot-toast';

/** Show an interactive toast confirmation instead of browser alert/confirm popups. */
export function showDeleteConfirmToast(message, onConfirm) {
  toast(
    (t) => (
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 text-sm">
        <span className="font-medium text-slate-800">{message}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => toast.dismiss(t.id)}
            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={async () => {
              toast.dismiss(t.id);
              await onConfirm();
            }}
            className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    ),
    { id: 'delete-confirm', duration: 8000 }
  );
}
