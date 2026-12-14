import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useLogout } from "@/api/generated/endpoints.ts";

/**
 * Log the current account out
 *
 * @returns a function that ends the session, drops every cached query and leaves the app
 */
export function useSignOut(): () => Promise<void> {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const logout = useLogout();

    return async () => {
        await logout.mutateAsync();
        queryClient.clear();
        await navigate({ to: "/" });
    };
}
