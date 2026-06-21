import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import toast from "react-hot-toast";
import { Zap } from "lucide-react";

interface FormData { email: string; full_name: string; password: string; }

export default function RegisterPage() {
  const { register, handleSubmit } = useForm<FormData>();
  const navigate = useNavigate();

  const onSubmit = async (data: FormData) => {
    try {
      await api.post("/auth/register", data);
      toast.success("Account created — please sign in");
      navigate("/login");
    } catch {
      toast.error("Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="w-full max-w-md p-8 bg-gray-900 rounded-2xl border border-gray-800">
        <div className="flex items-center gap-3 mb-8">
          <Zap className="text-stellar-500" size={28} />
          <h1 className="text-2xl font-bold text-white">Create Account</h1>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Full Name</label>
            <input
              {...register("full_name", { required: true })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-stellar-500"
              placeholder="Jane Doe"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Email</label>
            <input
              {...register("email", { required: true })}
              type="email"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-stellar-500"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Password</label>
            <input
              {...register("password", { required: true })}
              type="password"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-stellar-500"
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="w-full bg-stellar-600 hover:bg-stellar-700 text-white font-medium py-2 rounded-lg transition-colors">
            Create account
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-500">
          Already have an account? <Link to="/login" className="text-stellar-500 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
