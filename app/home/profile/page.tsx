"use client"
import React from 'react';
import { useEffect, useState } from 'react';
import { supabase } from "@/lib/supabaseClient";
import { fetchAllUsers, type User } from "./actions";

const Profile = () => {

      const [session, setSession] = useState<unknown>(null);
      const [users, setUsers] = useState<User[]>([]);
      const [loading, setLoading] = useState(true);
      console.log(session);

      useEffect(() => {
      const getSession = async () => {
        supabase.auth.getSession().then(({ data: { session } }) => {
          setSession(session ?? null);
        }); 
      }
      const getUsers = async () => {
            try {
              // Fetch all users using Drizzle
              const allUsers = await fetchAllUsers();
              setUsers(allUsers);
              setLoading(false);
            } catch (error) {
              console.error(error);
              setLoading(false);
            }
      };
      getUsers();
      getSession();
      }, []);
    

  return (
    <div className="p-8">
      <h1>Users</h1>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <ul>
          {users.map((user) => (
            <li key={user.id}>{user.username} ({user.email})</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Profile