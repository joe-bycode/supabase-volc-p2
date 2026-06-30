'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function Users() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    identity: '',
    firstName: '',
    lastName: '',
    email: '',
    city: '',
    country: '',
    occupation: '',
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    city: '',
    country: '',
    occupation: '',
  });

  async function fetchUsers() {
    try {
      setLoading(true);
      const res = await fetch('/functions/api/supabase', { method: 'GET' });
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      setUsers(json.users ?? []);
    } catch (e) {
      setError(
        `Failed to fetch users: ${e instanceof Error ? e.message : 'Unknown error'}`
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('/functions/api/supabase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      setUsers((prev) => [json.user ?? form, ...prev]);
      setForm({
        identity: '',
        firstName: '',
        lastName: '',
        email: '',
        city: '',
        country: '',
        occupation: '',
      });
    } catch (e) {
      setError(
        `Failed to create user: ${e instanceof Error ? e.message : 'Unknown error'}`
      );
    } finally {
      setCreating(false);
    }
  }

  function startEdit(user: any) {
    setEditingId(user.identity ?? '');
    setEditForm({
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      email: user.email ?? '',
      city: user.city ?? '',
      country: user.country ?? '',
      occupation: user.occupation ?? '',
    });
  }

  async function saveEdit() {
    if (editingId == null) return;
    try {
      const res = await fetch(`/functions/api/supabase?id=${encodeURIComponent(editingId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      setUsers((prev) =>
        prev.map((u) => (u.identity === editingId ? json.user ?? u : u))
      );
      setEditingId(null);
    } catch (e) {
      setError(
        `Failed to update user: ${e instanceof Error ? e.message : 'Unknown error'}`
      );
    }
  }

  async function removeUser(id: string) {
    try {
      const res = await fetch(`/functions/api/supabase?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error(await res.text());
      setUsers((prev) => prev.filter((u) => u.identity !== id));
    } catch (e) {
      setError(
        `Failed to delete user: ${e instanceof Error ? e.message : 'Unknown error'}`
      );
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-300 bg-black">
        <div className="w-16 h-16 border-t-4 border-blue-500 border-solid rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen text-gray-300 bg-black">
      <div className="w-full max-w-5xl p-8 bg-gray-900 rounded-lg shadow-xl">
        <h1 className="mb-6 text-3xl font-bold text-gray-100">
          <a
            href="https://docs.byteplus.com/en/docs/byteplus-cdn/docs-overview-of-edge-function"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            Supabase Database CRUD
          </a>
        </h1>

        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 mb-6 md:grid-cols-3">
          <input
            className="p-2 text-sm bg-gray-800 border border-gray-700 rounded"
            placeholder="Identity"
            value={form.identity}
            onChange={(e) => setForm((f) => ({ ...f, identity: e.target.value }))}
          />
          <input
            className="p-2 text-sm bg-gray-800 border border-gray-700 rounded"
            placeholder="First Name"
            value={form.firstName}
            onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
          />
          <input
            className="p-2 text-sm bg-gray-800 border border-gray-700 rounded"
            placeholder="Last Name"
            value={form.lastName}
            onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
          />
          <input
            className="p-2 text-sm bg-gray-800 border border-gray-700 rounded"
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
          <input
            className="p-2 text-sm bg-gray-800 border border-gray-700 rounded"
            placeholder="City"
            value={form.city}
            onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
          />
          <input
            className="p-2 text-sm bg-gray-800 border border-gray-700 rounded"
            placeholder="Country"
            value={form.country}
            onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
          />
          <input
            className="p-2 text-sm bg-gray-800 border border-gray-700 rounded"
            placeholder="Occupation"
            value={form.occupation}
            onChange={(e) => setForm((f) => ({ ...f, occupation: e.target.value }))}
          />
          <div className="md:col-span-3">
            <Button type="submit" disabled={creating} className="w-full">Create</Button>
          </div>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-800">
                <th className="p-3 text-left">Identity</th>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Location</th>
                <th className="p-3 text-left">Occupation</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            {error ? (
              <tbody>
                <tr>
                  <td colSpan={5} className="p-3 text-center text-red-500">
                    {error}
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                {users.map((user: any) => {
                  const isEditing = editingId === user.identity;
                  return (
                    <tr key={user.identity ?? user.id} className="border-b border-gray-700">
                      <td className="p-3">{user.identity}</td>
                      <td className="p-3">
                        {isEditing ? (
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              className="p-2 text-sm bg-gray-800 border border-gray-700 rounded"
                              placeholder="First Name"
                              value={editForm.firstName}
                              onChange={(e) => setEditForm((f) => ({ ...f, firstName: e.target.value }))}
                            />
                            <input
                              className="p-2 text-sm bg-gray-800 border border-gray-700 rounded"
                              placeholder="Last Name"
                              value={editForm.lastName}
                              onChange={(e) => setEditForm((f) => ({ ...f, lastName: e.target.value }))}
                            />
                          </div>
                        ) : (
                          `${user.firstName} ${user.lastName}`
                        )}
                      </td>
                      <td className="p-3">
                        {isEditing ? (
                          <input
                            className="p-2 text-sm bg-gray-800 border border-gray-700 rounded w-full"
                            placeholder="Email"
                            value={editForm.email}
                            onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                          />
                        ) : (
                          user.email
                        )}
                      </td>
                      <td className="p-3">
                        {isEditing ? (
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              className="p-2 text-sm bg-gray-800 border border-gray-700 rounded"
                              placeholder="City"
                              value={editForm.city}
                              onChange={(e) => setEditForm((f) => ({ ...f, city: e.target.value }))}
                            />
                            <input
                              className="p-2 text-sm bg-gray-800 border border-gray-700 rounded"
                              placeholder="Country"
                              value={editForm.country}
                              onChange={(e) => setEditForm((f) => ({ ...f, country: e.target.value }))}
                            />
                          </div>
                        ) : (
                          `${user.city}, ${user.country}`
                        )}
                      </td>
                      <td className="p-3">
                        {isEditing ? (
                          <input
                            className="p-2 text-sm bg-gray-800 border border-gray-700 rounded w-full"
                            placeholder="Occupation"
                            value={editForm.occupation}
                            onChange={(e) => setEditForm((f) => ({ ...f, occupation: e.target.value }))}
                          />
                        ) : (
                          user.occupation
                        )}
                      </td>
                      <td className="p-3">
                        {isEditing ? (
                          <div className="flex gap-2">
                            <Button variant="secondary" onClick={saveEdit}>Save</Button>
                            <Button variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <Button variant="outline" onClick={() => startEdit(user)}>Edit</Button>
                            <Button variant="destructive" onClick={() => removeUser(user.identity)}>Delete</Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
