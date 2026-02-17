"use client";

import { useState, useEffect } from "react";
import { isClerkEnabled } from "@/lib/auth/isClerkEnabled";
import { Header } from "@/components/layout/Header";
import { Skeleton } from "@/components/ui/Skeleton";

interface DashboardStats {
  doctors: number;
  appointments: number;
  todayAppointments: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch('/api/dashboard/today');
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard data');
        }
        const data = await response.json();
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  const statsData = [
    {
      title: "Active Doctors",
      value: stats?.doctors ?? 0,
      description: "Currently available doctors",
      icon: "👨‍⚕️"
    },
    {
      title: "Today&apos;s Appointments",
      value: stats?.todayAppointments ?? 0,
      description: "Appointments scheduled for today",
      icon: "📅"
    },
    {
      title: "Total Appointments",
      value: stats?.appointments ?? 0,
      description: "All-time appointments",
      icon: "📊"
    }
  ];

  return (
    <div className="p-6 space-y-6">
      <Header 
        title="Dashboard" 
        subtitle="Hospital queue management overview"
      />
      
      {!isClerkEnabled() && (
        <div className="bg-amber-50 border border-amber-200 rounded-md p-4">
          <div className="flex items-center">
            <div className="text-amber-400 mr-3">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-medium text-amber-800">Authentication Disabled</h3>
              <p className="text-sm text-amber-700 mt-1">
                Clerk keys are not configured. Dashboard is running without authentication.
              </p>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} height="120px" />
          ))}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-800">Failed to load dashboard data: {error}</div>
        </div>
      )}

      {!loading && !error && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {statsData.map((stat) => (
            <div key={stat.title} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="text-3xl mr-4">{stat.icon}</div>
                <div className="flex-1">
                  <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-sm font-medium text-gray-900">{stat.title}</div>
                  <div className="text-sm text-gray-500">{stat.description}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <a
            href="/admin/queue"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="text-2xl mr-3">📋</div>
            <div>
              <div className="font-medium">View Queue</div>
              <div className="text-sm text-gray-500">Today&apos;s appointments</div>
            </div>
          </a>
          <a
            href="/admin/doctors"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="text-2xl mr-3">👨‍⚕️</div>
            <div>
              <div className="font-medium">Manage Doctors</div>
              <div className="text-sm text-gray-500">Add or edit doctors</div>
            </div>
          </a>
          <a
            href="/admin/appointments"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="text-2xl mr-3">📅</div>
            <div>
              <div className="font-medium">All Appointments</div>
              <div className="text-sm text-gray-500">View appointment history</div>
            </div>
          </a>
          <div className="flex items-center p-4 border border-gray-200 rounded-lg bg-gray-50">
            <div className="text-2xl mr-3">📱</div>
            <div>
              <div className="font-medium">WhatsApp Bot</div>
              <div className="text-sm text-gray-500">Active and running</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

