import { useEffect, useState } from 'react';
import { api } from '../../api/client';

let cached = null; // shared promise: the server is asked once per page load

/**
 * Whether the server accepts self-service sign-up. `null` while unknown, so signed-out screens
 * can hold back the "Create an account" link instead of offering one that would be refused.
 */
export default function useRegistrationOpen() {
  const [open, setOpen] = useState(null);
  useEffect(() => {
    let alive = true;
    cached ??= api.authOptions().then(
      (r) => !!r.registration,
      () => {
        cached = null; // retry on the next mount
        return false;
      }
    );
    cached.then((v) => alive && setOpen(v));
    return () => {
      alive = false;
    };
  }, []);
  return open;
}
