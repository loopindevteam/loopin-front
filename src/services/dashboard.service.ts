import { ApiClient } from "@/api/api";
import { DashboardData } from "@/types/dashboard";

export class DashboardService {
    private api: ApiClient;

    constructor(apiBaseURL?: string) {
        const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL;
        this.api = new ApiClient(baseURL);
    }

    async getDashboardData(): Promise<DashboardData> {
        return this.api.get("/dashboard");
    }
}