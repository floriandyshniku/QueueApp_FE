export const UserRole = {
  Business: 'Business',
  Client: 'Client',
  Admin: 'Admin',
  Employee: 'Employee',
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

export const QueueItemStatus = {
  Waiting: 'Waiting',
  Approved: 'Approved',
  Completed: 'Completed',
  Cancelled: 'Cancelled',
} as const;

export type QueueItemStatus = typeof QueueItemStatus[keyof typeof QueueItemStatus];

export interface User {
  id: number;
  username: string;
  email: string;
  passwordHash: string;
  businessName?: string;
  phone?: string;
  address?: string;
  role: UserRole;
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
  workingHoursStart?: number; // Start hour (0-23), default 9
  workingHoursEnd?: number; // End hour (0-23), default 18
}

export interface ServiceType {
  id: string;
  name: string;
  durationMinutes: number;
  description?: string;
  price?: number;
  isActive: boolean;
  createdAt: string;
  userId: number;
}

export interface Employee {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  createdAt: string;
  businessId: number;
  shopId: number;
  shop?: Shop;
}

export interface Shop {
  id: number;
  name: string;
  address?: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
  businessId: number;
}

export interface Booking {
  id: string;
  description: string;
  clientName?: string; // Client's name for the booking
  status: QueueItemStatus;
  startTime?: string; // When service actually starts (set by business)
  endTime?: string; // When service actually ends (set by business)
  requestedDate?: string; // Date and time requested by client
  userId: number;
  clientId?: number;
  employeeId?: number; // Employee ID (optional)
  user?: User; // Business user
  client?: User; // Client user
  employee?: Employee; // Employee who will handle the booking
  serviceTypeId: string;
  serviceType?: ServiceType;
  createdAt?: string;
}

export interface BusinessSubscription {
  id: number;
  clientId: number;
  businessId: number;
  subscribedAt: string;
  isActive: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role?: UserRole;
  businessName?: string;
  phone?: string;
  address?: string;
}

export interface RegisterClientRequest {
  username: string;
  email: string;
  password: string;
  phone?: string;
}

export interface AddBookingRequest {
  description: string;
  serviceTypeId: string;
  clientId?: number;
  requestedDate?: string; // ISO date string
  employeeId?: number; // Employee ID (optional)
}

export interface CreateServiceTypeRequest {
  name: string;
  durationMinutes: number;
  description?: string;
  price?: number;
}

export interface UpdateServiceTypeRequest {
  name?: string;
  durationMinutes?: number;
  description?: string;
  price?: number;
}

