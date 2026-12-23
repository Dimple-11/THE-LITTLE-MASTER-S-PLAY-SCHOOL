import { useRef, useState } from 'react';

export function useStaffWrite() {
  const pending = useRef(false);
  const [failed, setFailed] = useState(false);

  async function save(write: () => Promise<void>) {
    if (pending.current) return false;
    pending.current = true;
    setFailed(false);
    try {
      await write();
      return true;
    } catch {
      setFailed(true);
      return false;
    } finally {
      pending.current = false;
    }
  }

  const warning = failed && (
    <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
      Could not confirm this change. Check your connection and permissions, then refresh before retrying.
    </p>
  );
  return { save, warning };
}
