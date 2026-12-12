import { toast } from 'react-toastify';
import { useLogoutMutation } from '@/features/auth/api/auth';
import { errorMessage } from '@/shared/api/errors';

export default function Header({ username }: { username: string }) {
  const logout = useLogoutMutation();
  return (
    <header className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 flex justify-between items-center shadow-md">
      <div className="text-lg">{username}</div>
      <button
        disabled={logout.isPending}
        onClick={() =>
          logout.mutate(undefined, {
            onError: (error) => toast.error(errorMessage(error)),
          })
        }
        className="bg-red-600 text-white font-semibold py-2 px-4 rounded-lg disabled:opacity-50"
      >
        Logout
      </button>
    </header>
  );
}
