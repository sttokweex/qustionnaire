import { toast } from 'react-toastify';
import { useLogoutMutation } from '@/features/auth/api/auth';
import { errorMessage } from '@/shared/api/errors';
import { Button } from '@/shared/ui';
import { Link } from 'react-router-dom';
export default function Header({ username }: { username: string }) {
  const logout = useLogoutMutation();
  return (
    <header className="flex min-h-[68px] items-center justify-between border-b border-[var(--border)] bg-white px-6 sm:px-10">
      <Link
        to="/home"
        className="text-lg font-semibold tracking-tight text-[var(--foreground)]"
      >
        Опросник<span className="ml-1 text-[var(--accent)]">.</span>
      </Link>
      <div className="flex items-center gap-3">
        <span className="text-sm text-[var(--secondary)]">{username}</span>
        <Button
          variant="secondary"
          onClick={() =>
            logout.mutate(undefined, {
              onError: (error) => toast.error(errorMessage(error)),
            })
          }
          disabled={logout.isPending}
        >
          Выйти
        </Button>
      </div>
    </header>
  );
}
