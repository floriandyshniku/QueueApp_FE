import type {
  User,
  LoginRequest,
  RegisterRequest,
  RegisterClientRequest,
  Booking,
  AddBookingRequest,
  ServiceType,
  CreateServiceTypeRequest,
  UpdateServiceTypeRequest,
  Employee,
  Shop,
} from '../types';

const API_BASE = '/api';

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Request failed');
  }

  return response.json();
}

// User API
export const userApi = {
  login: async (data: LoginRequest): Promise<User> => {
    return request<User>('/user/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  register: async (data: RegisterRequest): Promise<User> => {
    return request<User>('/user/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  registerClient: async (data: RegisterClientRequest): Promise<User> => {
    return request<User>('/user/register/client', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getUserById: async (id: number): Promise<User> => {
    return request<User>(`/user/${id}`);
  },

  updateWorkingHours: async (userId: number, data: { workingHoursStart?: number; workingHoursEnd?: number }): Promise<{ message: string }> => {
    return request<{ message: string }>(`/user/${userId}/working-hours`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

// Booking API
export const bookingApi = {
  getBookings: async (userId: number): Promise<Booking[]> => {
    return request<Booking[]>(`/booking/${userId}`);
  },

  getAllBookings: async (userId: number): Promise<Booking[]> => {
    return request<Booking[]>(`/booking/${userId}/all`);
  },

  getStats: async (userId: number): Promise<{ waitingCount: number }> => {
    return request<{ waitingCount: number }>(`/booking/${userId}/stats`);
  },

  addBooking: async (userId: number, data: AddBookingRequest): Promise<Booking> => {
    return request<Booking>(`/booking/${userId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getClientBookings: async (clientId: number): Promise<Booking[]> => {
    return request<Booking[]>(`/booking/client/${clientId}`);
  },

  getAvailableSlots: async (businessId: number, date: string, employeeId?: number): Promise<{ date: string; slots: string[] }> => {
    const employeeParam = employeeId ? `&employeeId=${employeeId}` : '';
    return request<{ date: string; slots: string[] }>(`/booking/${businessId}/available-slots?date=${encodeURIComponent(date)}${employeeParam}`);
  },

  getBookingsByShop: async (businessId: number, shopId: number): Promise<Booking[]> => {
    return request<Booking[]>(`/booking/${businessId}/shop/${shopId}`);
  },

  getBookingsByEmployee: async (businessId: number, employeeId: number): Promise<Booking[]> => {
    return request<Booking[]>(`/booking/${businessId}/employee/${employeeId}`);
  },

  callNext: async (userId: number): Promise<Booking> => {
    return request<Booking>(`/booking/${userId}/call-next`, {
      method: 'POST',
    });
  },

  approve: async (userId: number, id: string): Promise<Booking> => {
    return request<Booking>(`/booking/${userId}/${id}/approve`, {
      method: 'POST',
    });
  },

  complete: async (userId: number, id: string): Promise<Booking> => {
    return request<Booking>(`/booking/${userId}/${id}/complete`, {
      method: 'POST',
    });
  },

  remove: async (userId: number, id: string): Promise<void> => {
    return request<void>(`/booking/${userId}/${id}`, {
      method: 'DELETE',
    });
  },
};

// ServiceType API
export const serviceTypeApi = {
  getServiceTypes: async (userId: number): Promise<ServiceType[]> => {
    return request<ServiceType[]>(`/servicetype/${userId}`);
  },

  getServiceType: async (userId: number, id: string): Promise<ServiceType> => {
    return request<ServiceType>(`/servicetype/${userId}/${id}`);
  },

  createServiceType: async (
    userId: number,
    data: CreateServiceTypeRequest
  ): Promise<ServiceType> => {
    return request<ServiceType>(`/servicetype/${userId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateServiceType: async (
    userId: number,
    id: string,
    data: UpdateServiceTypeRequest
  ): Promise<void> => {
    return request<void>(`/servicetype/${userId}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deactivateServiceType: async (userId: number, id: string): Promise<void> => {
    return request<void>(`/servicetype/${userId}/${id}/deactivate`, {
      method: 'POST',
    });
  },

  activateServiceType: async (userId: number, id: string): Promise<void> => {
    return request<void>(`/servicetype/${userId}/${id}/activate`, {
      method: 'POST',
    });
  },

  deleteServiceType: async (userId: number, id: string): Promise<void> => {
    return request<void>(`/servicetype/${userId}/${id}`, {
      method: 'DELETE',
    });
  },
};

// BusinessSubscription API
export const businessSubscriptionApi = {
  searchBusinesses: async (searchTerm: string): Promise<User[]> => {
    return request<User[]>(`/businesssubscription/search?q=${encodeURIComponent(searchTerm)}`);
  },

  subscribe: async (clientId: number, businessId: number): Promise<{ message: string }> => {
    return request<{ message: string }>(`/businesssubscription/subscribe/${clientId}/${businessId}`, {
      method: 'POST',
    });
  },

  getSubscribedBusinesses: async (clientId: number): Promise<User[]> => {
    return request<User[]>(`/businesssubscription/subscribed/${clientId}`);
  },

  unsubscribe: async (clientId: number, businessId: number): Promise<void> => {
    return request<void>(`/businesssubscription/unsubscribe/${clientId}/${businessId}`, {
      method: 'DELETE',
    });
  },

  checkSubscription: async (clientId: number, businessId: number): Promise<{ isSubscribed: boolean }> => {
    return request<{ isSubscribed: boolean }>(`/businesssubscription/check/${clientId}/${businessId}`);
  },
};

// Employee API
export const employeeApi = {
  getEmployees: async (businessId: number): Promise<Employee[]> => {
    return request<Employee[]>(`/employee/${businessId}`);
  },

  getEmployee: async (businessId: number, id: number): Promise<Employee> => {
    return request<Employee>(`/employee/${businessId}/${id}`);
  },

  createEmployee: async (businessId: number, data: { name: string; email: string; password: string; phone?: string; shopId: number }): Promise<Employee> => {
    return request<Employee>(`/employee/${businessId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  getEmployeesByShop: async (businessId: number, shopId: number): Promise<Employee[]> => {
    return request<Employee[]>(`/employee/${businessId}/shop/${shopId}`);
  },

  updateEmployee: async (businessId: number, id: number, data: { name?: string; phone?: string; email?: string }): Promise<void> => {
    return request<void>(`/employee/${businessId}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deactivateEmployee: async (businessId: number, id: number): Promise<void> => {
    return request<void>(`/employee/${businessId}/${id}/deactivate`, {
      method: 'POST',
    });
  },

  activateEmployee: async (businessId: number, id: number): Promise<void> => {
    return request<void>(`/employee/${businessId}/${id}/activate`, {
      method: 'POST',
    });
  },

  deleteEmployee: async (businessId: number, id: number): Promise<void> => {
    return request<void>(`/employee/${businessId}/${id}`, {
      method: 'DELETE',
    });
  },
};

// Shop API
export const shopApi = {
  getShops: async (businessId: number): Promise<Shop[]> => {
    return request<Shop[]>(`/shop/${businessId}`);
  },
  
  getAllShops: async (): Promise<Shop[]> => {
    return request<Shop[]>(`/shop/all`);
  },

  getShop: async (businessId: number, id: number): Promise<Shop> => {
    return request<Shop>(`/shop/${businessId}/${id}`);
  },

  createShop: async (businessId: number, data: { name: string; address?: string; phone?: string }): Promise<Shop> => {
    return request<Shop>(`/shop/${businessId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateShop: async (businessId: number, id: number, data: { name?: string; address?: string; phone?: string }): Promise<void> => {
    return request<void>(`/shop/${businessId}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deactivateShop: async (businessId: number, id: number): Promise<void> => {
    return request<void>(`/shop/${businessId}/${id}/deactivate`, {
      method: 'POST',
    });
  },

  activateShop: async (businessId: number, id: number): Promise<void> => {
    return request<void>(`/shop/${businessId}/${id}/activate`, {
      method: 'POST',
    });
  },

  deleteShop: async (businessId: number, id: number): Promise<void> => {
    return request<void>(`/shop/${businessId}/${id}`, {
      method: 'DELETE',
    });
  },
};

// ShopSubscription API
export const shopSubscriptionApi = {
  subscribe: async (clientId: number, shopId: number): Promise<{ message: string }> => {
    return request<{ message: string }>(`/shopsubscription/subscribe/${clientId}/${shopId}`, {
      method: 'POST',
    });
  },

  getSubscribedShops: async (clientId: number): Promise<Shop[]> => {
    return request<Shop[]>(`/shopsubscription/subscribed/${clientId}`);
  },

  unsubscribe: async (clientId: number, shopId: number): Promise<void> => {
    return request<void>(`/shopsubscription/unsubscribe/${clientId}/${shopId}`, {
      method: 'DELETE',
    });
  },

  checkSubscription: async (clientId: number, shopId: number): Promise<{ isSubscribed: boolean }> => {
    return request<{ isSubscribed: boolean }>(`/shopsubscription/check/${clientId}/${shopId}`);
  },
};

