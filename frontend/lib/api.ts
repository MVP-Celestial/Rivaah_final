const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  status: number;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  
  console.log("[v0] API Request:", endpoint);
  console.log("[v0] Token exists:", !!token);
  console.log("[v0] Token value (first 50 chars):", token?.substring(0, 50));

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  console.log("[v0] Request headers:", headers);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();
    
    console.log("[v0] Response status:", response.status);
    console.log("[v0] Response data:", data);

    if (!response.ok) {
      return {
        error: data.error || 'Something went wrong',
        status: response.status,
      };
    }

    return {
      data,
      status: response.status,
    };
  } catch (error) {
    console.log("[v0] Request error:", error);
    return {
      error: error instanceof Error ? error.message : 'Network error',
      status: 0,
    };
  }
}

// Auth API
export const authApi = {
  signup: (data: { name: string; email: string; password: string; phone?: string }) =>
    request<{ message: string; user: { id: string; email: string; name: string }; access_token: string }>(
      '/api/auth/signup',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    ),

  login: (data: { email: string; password: string }) =>
    request<{ access_token: string; user: { id: string; email: string; name: string; role: string } }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    ),

  getMe: () =>
    request<{ user: { id: string; email: string; name: string; role: string } }>('/api/auth/me'),
};

// Tasks API
export interface Task {
  id: string;
  text: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export const tasksApi = {
  getTasks: () =>
    request<{ tasks: Task[] }>('/api/tasks'),

  createTask: (data: { text: string; completed?: boolean }) =>
    request<{ message: string; task: Task }>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateTask: (id: string, data: { text?: string; completed?: boolean }) =>
    request<{ message: string; task: Task }>(`/api/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteTask: (id: string) =>
    request<{ message: string }>(`/api/tasks/${id}`, {
      method: 'DELETE',
    }),
};

// Events API
export interface Event {
  id: string;
  name: string;
  dateTime: string;
  vendors: string;
  budget: string;
  guests: string;
  created_at: string;
  updated_at: string;
}

export const eventsApi = {
  getEvents: () =>
    request<{ events: Event[] }>('/api/events'),

  createEvent: (data: {
    name: string;
    dateTime: string;
    vendors: string;
    budget: string;
    guests: string;
  }) =>
    request<{ message: string; event: Event }>('/api/events', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateEvent: (
    id: string,
    data: {
      name?: string;
      dateTime?: string;
      vendors?: string;
      budget?: string;
      guests?: string;
    }
  ) =>
    request<{ message: string; event: Event }>(`/api/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteEvent: (id: string) =>
    request<{ message: string }>(`/api/events/${id}`, {
      method: 'DELETE',
    }),
};

// Budgets API
export interface BudgetItem {
  id: string;
  category: string;
  estimated: number;
  actual: number;
  created_at: string;
  updated_at: string;
}

export const budgetsApi = {
  getBudgetSettings: () =>
    request<{ total_budget: number }>('/api/budgets/settings'),

  updateBudgetSettings: (total_budget: number) =>
    request<{ message: string; total_budget: number }>('/api/budgets/settings', {
      method: 'PUT',
      body: JSON.stringify({ total_budget }),
    }),

  getBudgetItems: () =>
    request<{ items: BudgetItem[] }>('/api/budgets/items'),

  createBudgetItem: (data: { category: string; estimated: number; actual: number }) =>
    request<{ message: string; item: BudgetItem }>('/api/budgets/items', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateBudgetItem: (
    id: string,
    data: { category?: string; estimated?: number; actual?: number }
  ) =>
    request<{ message: string; item: BudgetItem }>(`/api/budgets/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteBudgetItem: (id: string) =>
    request<{ message: string }>(`/api/budgets/items/${id}`, {
      method: 'DELETE',
    }),
};

// Vendors API
export interface Vendor {
  id: string;
  name: string;
  category: string;
  description: string;
  state: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  price_range: {
    min: number;
    max: number;
    currency: string;
  };
  rating: number;
  reviews_count: number;
  images: string[];
  services: string[];
  is_verified: boolean;
  is_featured: boolean;
}

export interface VendorsResponse {
  vendors: Vendor[];
  pagination: {
    page: number;
    per_page: number;
    total: number;
    pages: number;
  };
}

export interface VendorFilters {
  state?: string;
  city?: string;
  category?: string;
  page?: number;
  per_page?: number;
}

export const vendorsApi = {
  getVendors: (filters: VendorFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.state) params.append('state', filters.state);
    if (filters.city) params.append('city', filters.city);
    if (filters.category) params.append('category', filters.category);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.per_page) params.append('per_page', filters.per_page.toString());

    const queryString = params.toString();
    return request<VendorsResponse>(`/api/vendors${queryString ? `?${queryString}` : ''}`);
  },

  getVendor: (id: string) => request<Vendor>(`/api/vendors/${id}`),

  getCategories: () => request<{ categories: string[] }>('/api/vendors/categories'),

  getLocations: () =>
    request<{ locations: { state: string; cities: string[] }[] }>('/api/vendors/locations'),

  createVendor: (data: Partial<Vendor>) =>
    request<Vendor>('/api/vendors', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Profile API
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  profile_picture: string | null;
  location: string | null;
  wedding_date: string | null;
  partner_name: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export const profileApi = {
  getProfile: () =>
    request<{ user: UserProfile }>('/api/profile'),

  updateProfile: (data: {
    name?: string;
    phone?: string;
    profile_picture?: string;
    location?: string;
    wedding_date?: string;
    partner_name?: string;
    bio?: string;
  }) =>
    request<{ message: string; user: UserProfile }>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  updateProfilePicture: (profile_picture: string) =>
    request<{ message: string; profile_picture: string }>('/api/profile/picture', {
      method: 'PUT',
      body: JSON.stringify({ profile_picture }),
    }),
};
