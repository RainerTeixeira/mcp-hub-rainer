import { redirect } from 'next/navigation';

// Redireciona imediatamente para a página de registro correta
export default function DashboardRegisterPage() {
  redirect('/auth/register');
}

